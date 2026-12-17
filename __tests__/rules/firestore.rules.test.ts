/// <reference types="node" />
/**
 * T06, T07, T09 · Kiểm thử Firestore Rules bằng Emulator.
 * Chạy: npm run test:rules  (tự bật Firestore Emulator qua firebase emulators:exec)
 */
import { readFileSync } from 'fs';
import { resolve } from 'path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  setLogLevel,
  Timestamp,
  updateDoc,
  where,
  type Firestore,
} from 'firebase/firestore';

const A = 'demoA';
const B = 'demoB';
const TRIP = 'danang2026';
const TRIP2 = 'dalat2026';

let env: RulesTestEnvironment;

const tripData = (over: Record<string, unknown> = {}) => ({
  title: 'Đà Nẵng 2026',
  destination: 'Đà Nẵng',
  startDate: '2026-10-10',
  endDate: '2026-10-13',
  travelerCount: 2,
  budgetVnd: 6_000_000,
  status: 'active',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...over,
});

const activityData = (over: Record<string, unknown> = {}) => ({
  date: '2026-10-10',
  startTime: '10:00',
  title: 'Biển Mỹ Khê',
  locationText: 'Bãi biển Mỹ Khê',
  note: 'Mang khăn tắm',
  isDone: false,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...over,
});

const expenseData = (over: Record<string, unknown> = {}) => ({
  spentDate: '2026-10-10',
  title: 'Ăn sáng',
  category: 'an_uong',
  amountVnd: 120_000,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...over,
});

const dbAs = (uid: string | null): Firestore =>
  (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore() as unknown as Firestore;

const tripRef = (db: Firestore, uid = A, t = TRIP) => doc(db, 'users', uid, 'trips', t);
const actRef = (db: Firestore, id = 'act1', uid = A, t = TRIP) =>
  doc(db, 'users', uid, 'trips', t, 'activities', id);
const expRef = (db: Firestore, id = 'exp1', uid = A, t = TRIP) =>
  doc(db, 'users', uid, 'trips', t, 'expenses', id);

beforeAll(async () => {
  setLogLevel('error'); // ẩn cảnh báo PERMISSION_DENIED mong đợi
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080').split(':');
  env = await initializeTestEnvironment({
    projectId: 'demo-tripmate',
    firestore: {
      rules: readFileSync(resolve(__dirname, '../../firestore.rules'), 'utf8'),
      host,
      port: Number(port),
    },
  });
});

afterAll(async () => {
  await env?.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
  // Dữ liệu nền: chuyến của A (có 1 hoạt động, 1 khoản chi) và chuyến thứ hai.
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore() as unknown as Firestore;
    await setDoc(tripRef(db), tripData());
    await setDoc(tripRef(db, A, TRIP2), tripData({ title: 'Đà Lạt', destination: 'Đà Lạt' }));
    await setDoc(actRef(db), activityData());
    await setDoc(expRef(db), expenseData());
    await setDoc(tripRef(db, B, 'tripB'), tripData({ title: 'Chuyến của B' }));
  });
});

describe('Chủ sở hữu', () => {
  it('tạo, đọc và sửa chuyến của mình', async () => {
    const db = dbAs(A);
    await assertSucceeds(setDoc(tripRef(db, A, 'new'), tripData()));
    await assertSucceeds(getDoc(tripRef(db)));
    await assertSucceeds(updateDoc(tripRef(db), { title: 'Đà Nẵng mới', updatedAt: serverTimestamp() }));
  });

  it('truy vấn danh sách phải lọc status == active', async () => {
    const db = dbAs(A);
    const trips = collection(db, 'users', A, 'trips');
    await assertSucceeds(getDocs(query(trips, where('status', '==', 'active'))));
    await assertFails(getDocs(trips));
  });

  it('thêm, sửa, đánh dấu, xóa hoạt động và khoản chi', async () => {
    const db = dbAs(A);
    await assertSucceeds(setDoc(actRef(db, 'act2'), activityData({ startTime: '08:00' })));
    await assertSucceeds(updateDoc(actRef(db), { isDone: true, updatedAt: serverTimestamp() }));
    await assertSucceeds(getDocs(collection(db, 'users', A, 'trips', TRIP, 'activities')));
    await assertSucceeds(deleteDoc(actRef(db, 'act2')));
    await assertSucceeds(setDoc(expRef(db, 'exp2'), expenseData({ amountVnd: 1_200_000, category: 'luu_tru' })));
    await assertSucceeds(updateDoc(expRef(db), { amountVnd: 150_000, updatedAt: serverTimestamp() }));
    await assertSucceeds(getDocs(collection(db, 'users', A, 'trips', TRIP, 'expenses')));
    await assertSucceeds(deleteDoc(expRef(db, 'exp2')));
  });

  it('ca biên T10: chuyến một ngày, ngân sách 0, khoản chi 1 tỷ', async () => {
    const db = dbAs(A);
    await assertSucceeds(
      setDoc(tripRef(db, A, 'one'), tripData({ startDate: '2026-10-10', endDate: '2026-10-10', budgetVnd: 0, travelerCount: 1 })),
    );
    await assertSucceeds(setDoc(expRef(db, 'big'), expenseData({ amountVnd: 1_000_000_000 })));
  });
});

describe('T06 · Cách ly tài khoản', () => {
  it('chưa đăng nhập bị từ chối mọi thao tác', async () => {
    const db = dbAs(null);
    await assertFails(getDoc(tripRef(db)));
    await assertFails(setDoc(tripRef(db, A, 'x'), tripData()));
    await assertFails(getDoc(actRef(db)));
    await assertFails(getDoc(expRef(db)));
    await assertFails(setDoc(expRef(db, 'x'), expenseData()));
  });

  it('UID B không đọc/ghi được chuyến, hoạt động, khoản chi của A', async () => {
    const db = dbAs(B);
    await assertFails(getDoc(tripRef(db)));
    await assertFails(updateDoc(tripRef(db), { title: 'hack', updatedAt: serverTimestamp() }));
    await assertFails(setDoc(tripRef(db, A, 'fromB'), tripData()));
    await assertFails(getDocs(query(collection(db, 'users', A, 'trips'), where('status', '==', 'active'))));
    await assertFails(getDoc(actRef(db)));
    await assertFails(setDoc(actRef(db, 'x'), activityData()));
    await assertFails(getDoc(expRef(db)));
    await assertFails(setDoc(expRef(db, 'x'), expenseData()));
    await assertFails(deleteDoc(expRef(db)));
  });

  it('B vẫn truy cập được dữ liệu của chính mình', async () => {
    await assertSucceeds(getDoc(tripRef(dbAs(B), B, 'tripB')));
  });

  it('không có quyền với tài liệu ngoài đường dẫn đã khai báo', async () => {
    const db = dbAs(A);
    await assertFails(setDoc(doc(db, 'users', A), { name: 'A' }));
    await assertFails(setDoc(doc(db, 'other', 'x'), { a: 1 }));
  });
});

describe('T07 · Xóa khỏi danh sách (lưu trữ)', () => {
  it('chuyển active → archived, sau đó chuyến và dữ liệu con bị từ chối', async () => {
    const db = dbAs(A);
    await assertSucceeds(updateDoc(tripRef(db), { status: 'archived', updatedAt: serverTimestamp() }));
    await assertFails(getDoc(tripRef(db)));
    await assertFails(updateDoc(tripRef(db), { status: 'active', updatedAt: serverTimestamp() }));
    await assertFails(getDoc(actRef(db)));
    await assertFails(setDoc(expRef(db, 'new'), expenseData()));
    await assertFails(getDocs(collection(db, 'users', A, 'trips', TRIP, 'expenses')));
    // Chuyến còn lại không bị ảnh hưởng.
    await assertSucceeds(getDoc(tripRef(db, A, TRIP2)));
  });

  it('không cho xóa vật lý chuyến từ app', async () => {
    await assertFails(deleteDoc(tripRef(dbAs(A))));
  });

  it('không tạo chuyến ở trạng thái archived', async () => {
    await assertFails(setDoc(tripRef(dbAs(A), A, 'arch'), tripData({ status: 'archived' })));
  });
});

describe('T09 · Dữ liệu sai kiểu hoặc sai ràng buộc', () => {
  it('chuyến: ngày kết thúc trước bắt đầu, số người 0, ngân sách số thực/âm, tên trống, trường lạ', async () => {
    const db = dbAs(A);
    await assertFails(setDoc(tripRef(db, A, 'x1'), tripData({ endDate: '2026-10-09' })));
    await assertFails(setDoc(tripRef(db, A, 'x2'), tripData({ travelerCount: 0 })));
    await assertFails(setDoc(tripRef(db, A, 'x3'), tripData({ budgetVnd: 1000.5 })));
    await assertFails(setDoc(tripRef(db, A, 'x4'), tripData({ budgetVnd: -1 })));
    await assertFails(setDoc(tripRef(db, A, 'x5'), tripData({ title: '' })));
    await assertFails(setDoc(tripRef(db, A, 'x6'), tripData({ owner: 'B' })));
    await assertFails(setDoc(tripRef(db, A, 'x7'), tripData({ startDate: '10/10/2026' })));
    await assertFails(setDoc(tripRef(db, A, 'x8'), tripData({ title: 'x'.repeat(101) })));
  });

  it('timestamp do client tự đặt bị từ chối', async () => {
    const fake = Timestamp.fromDate(new Date('2020-01-01T00:00:00Z'));
    await assertFails(setDoc(tripRef(dbAs(A), A, 'ts'), tripData({ createdAt: fake, updatedAt: fake })));
  });

  it('hoạt động: ngày ngoài chuyến, giờ sai, isDone không phải bool, ghi chú quá dài', async () => {
    const db = dbAs(A);
    await assertFails(setDoc(actRef(db, 'y1'), activityData({ date: '2026-10-14' })));
    await assertFails(setDoc(actRef(db, 'y2'), activityData({ date: '2026-10-09' })));
    await assertFails(setDoc(actRef(db, 'y3'), activityData({ startTime: '24:00' })));
    await assertFails(setDoc(actRef(db, 'y4'), activityData({ isDone: 'yes' })));
    await assertFails(setDoc(actRef(db, 'y5'), activityData({ note: 'x'.repeat(501) })));
    await assertFails(setDoc(actRef(db, 'y6'), activityData({ title: '' })));
  });

  it('khoản chi: số tiền 0, âm, số thực, quá lớn, danh mục lạ', async () => {
    const db = dbAs(A);
    await assertFails(setDoc(expRef(db, 'z1'), expenseData({ amountVnd: 0 })));
    await assertFails(setDoc(expRef(db, 'z2'), expenseData({ amountVnd: -5 })));
    await assertFails(setDoc(expRef(db, 'z3'), expenseData({ amountVnd: 1.5 })));
    await assertFails(setDoc(expRef(db, 'z4'), expenseData({ amountVnd: 1_000_000_001 })));
    await assertFails(setDoc(expRef(db, 'z5'), expenseData({ category: 'mua_sam' })));
    await assertFails(setDoc(expRef(db, 'z6'), expenseData({ amountVnd: '120000' })));
  });

  it('không ghi hoạt động/khoản chi vào chuyến không tồn tại', async () => {
    const db = dbAs(A);
    await assertFails(setDoc(actRef(db, 'x', A, 'missing'), activityData()));
    await assertFails(setDoc(expRef(db, 'x', A, 'missing'), expenseData()));
  });
});

describe('Chia tiền nhóm và checklist đồ cần mang', () => {
  const packRef = (db: Firestore, id = 'p1') => doc(db, 'users', A, 'trips', TRIP, 'packing', id);
  const packData = (over: Record<string, unknown> = {}) => ({
    title: 'Kem chống nắng',
    group: 'suc_khoe',
    isPacked: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...over,
  });

  it('chuyến có thành viên, khoản chi có người trả và người cùng chịu', async () => {
    const db = dbAs(A);
    await assertSucceeds(setDoc(tripRef(db, A, 'group'), tripData({ members: ['An', 'Bình', 'Chi'] })));
    await assertSucceeds(setDoc(expRef(db, 'g1'), expenseData({ paidBy: 'An', splitAmong: ['An', 'Chi'] })));
    await assertFails(setDoc(tripRef(db, A, 'g2'), tripData({ members: 'An' })));
    await assertFails(setDoc(tripRef(db, A, 'g3'), tripData({ members: Array.from({ length: 21 }, (_, i) => `N${i}`) })));
    await assertFails(setDoc(expRef(db, 'g4'), expenseData({ paidBy: 'x'.repeat(41) })));
  });

  it('thêm, tích, xóa đồ cần mang; chặn nhóm lạ và trường lạ', async () => {
    const db = dbAs(A);
    await assertSucceeds(setDoc(packRef(db), packData()));
    await assertSucceeds(updateDoc(packRef(db), { isPacked: true, updatedAt: serverTimestamp() }));
    await assertSucceeds(deleteDoc(packRef(db)));
    await assertFails(setDoc(packRef(db, 'p2'), packData({ group: 'do_an' })));
    await assertFails(setDoc(packRef(db, 'p3'), packData({ title: '' })));
    await assertFails(setDoc(packRef(db, 'p4'), packData({ owner: 'B' })));
    await assertFails(setDoc(doc(dbAs(B), 'users', A, 'trips', TRIP, 'packing', 'p5'), packData()));
  });
});
