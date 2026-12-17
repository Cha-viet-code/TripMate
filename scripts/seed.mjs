/**
 * Seed dữ liệu mẫu "Đà Nẵng 2026" vào Firebase Emulator.
 *
 *   Terminal 1: npm run emulators
 *   Terminal 2: npm run seed
 *
 * Chỉ chạy với Emulator (project demo-tripmate). Script từ chối chạy nếu không
 * có biến môi trường emulator để tránh xóa nhầm dữ liệu thật.
 */
import { initializeApp } from 'firebase/app';
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  doc,
  getFirestore,
  serverTimestamp,
  terminate,
  writeBatch,
} from 'firebase/firestore';

const PROJECT_ID = 'demo-tripmate';
const AUTH_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST ?? '127.0.0.1:9099';
const FS_HOST = process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080';

// Tài khoản giả, chỉ dùng cho demo trên Emulator (không phải email thật).
const ACCOUNTS = {
  A: { email: 'demo.a@tripmate.test', password: 'demo123456' },
  B: { email: 'demo.b@tripmate.test', password: 'demo123456' },
};

const app = initializeApp({ projectId: PROJECT_ID, apiKey: 'demo-key' });
const auth = getAuth(app);
connectAuthEmulator(auth, `http://${AUTH_HOST}`, { disableWarnings: true });
const db = getFirestore(app);
const [fsHost, fsPort] = FS_HOST.split(':');
connectFirestoreEmulator(db, fsHost, Number(fsPort));

async function clearEmulatorFirestore() {
  const url = `http://${FS_HOST}/emulator/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
  const res = await fetch(url, { method: 'DELETE' });
  if (!res.ok) {
    throw new Error(`Không xóa được dữ liệu Emulator: HTTP ${res.status}`);
  }
}

async function signInOrCreate({ email, password }) {
  try {
    return (await signInWithEmailAndPassword(auth, email, password)).user;
  } catch {
    return (await createUserWithEmailAndPassword(auth, email, password)).user;
  }
}

const stamps = () => ({ createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
const trip = (o) => ({ travelerCount: 2, status: 'active', ...o, ...stamps() });

async function seedA(uid) {
  const b = writeBatch(db);
  const t = (id) => doc(db, 'users', uid, 'trips', id);
  b.set(t('danang2026'), trip({
    title: 'Đà Nẵng 2026', destination: 'Đà Nẵng',
    startDate: '2026-10-10', endDate: '2026-10-13', budgetVnd: 6000000,
    members: ['An', 'Bình'],
  }));
  // Chuyến thứ hai cho T07.
  b.set(t('dalat2026'), trip({
    title: 'Đà Lạt 2026', destination: 'Đà Lạt',
    startDate: '2026-12-24', endDate: '2026-12-26', budgetVnd: 4000000,
  }));
  // Ghi chuyến trước: Rules của dữ liệu con đọc chuyến cha bằng get().
  await b.commit();

  const c = writeBatch(db);
  const act = (id, o) => c.set(doc(db, 'users', uid, 'trips', 'danang2026', 'activities', id), {
    date: '2026-10-10', locationText: '', note: '', isDone: false, ...o, ...stamps(),
  });
  act('act-0800', { startTime: '08:00', title: 'Đến Đà Nẵng', isDone: true });
  act('act-1000', { startTime: '10:00', title: 'Biển Mỹ Khê', locationText: 'Bãi biển Mỹ Khê', note: 'Mang khăn tắm' });
  act('act-1600', { startTime: '16:00', title: 'Cầu Rồng' });
  const exp = (id, o) => c.set(doc(db, 'users', uid, 'trips', 'danang2026', 'expenses', id), {
    spentDate: '2026-10-10', ...o, ...stamps(),
  });
  exp('exp-an-sang', { title: 'Ăn sáng', category: 'an_uong', amountVnd: 120000, paidBy: 'Bình' });
  exp('exp-khach-san', { title: 'Khách sạn', category: 'luu_tru', amountVnd: 1200000, paidBy: 'An' });
  exp('exp-di-chuyen', { title: 'Di chuyển', category: 'di_chuyen', amountVnd: 80000 });
  const pack = (id, o) => c.set(doc(db, 'users', uid, 'trips', 'danang2026', 'packing', id), {
    isPacked: false, ...o, ...stamps(),
  });
  pack('pack-cccd', { title: 'CCCD / hộ chiếu', group: 'giay_to', isPacked: true });
  pack('pack-do-boi', { title: 'Đồ bơi', group: 'quan_ao' });
  pack('pack-kem', { title: 'Kem chống nắng', group: 'suc_khoe' });
  await c.commit();
}

async function seedB(uid) {
  const b = writeBatch(db);
  b.set(doc(db, 'users', uid, 'trips', 'hue2026'), trip({
    title: 'Huế 2026', destination: 'Huế',
    startDate: '2026-11-01', endDate: '2026-11-02', travelerCount: 1, budgetVnd: 2000000,
  }));
  await b.commit();
}

async function main() {
  await clearEmulatorFirestore();
  // Ghi bằng chính tài khoản demo nên dữ liệu cũng đi qua Firestore Rules.
  const a = await signInOrCreate(ACCOUNTS.A);
  await seedA(a.uid);
  await signOut(auth);
  const bUser = await signInOrCreate(ACCOUNTS.B);
  await seedB(bUser.uid);
  await signOut(auth);

  console.log('Đã seed dữ liệu mẫu vào Emulator:');
  console.log(`  A  ${ACCOUNTS.A.email}  uid=${a.uid}`);
  console.log(`     users/${a.uid}/trips/danang2026 (3 hoạt động, 3 khoản chi: tổng 1.400.000, còn 4.600.000)`);
  console.log(`     users/${a.uid}/trips/dalat2026`);
  console.log(`  B  ${ACCOUNTS.B.email}  uid=${bUser.uid}`);
  console.log(`     users/${bUser.uid}/trips/hue2026`);
  console.log(`  Mật khẩu demo: ${ACCOUNTS.A.password}`);
  await terminate(db);
  process.exit(0);
}

main().catch(err => {
  console.error('Seed thất bại:', err?.code ?? err?.message ?? err);
  process.exit(1);
});
