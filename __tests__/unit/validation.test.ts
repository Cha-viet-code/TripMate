import { validateActivity, validateExpense, validateLogin, validateRegister, validateTrip } from '../../src/lib/validation';
import { messageForCode, MESSAGES, errorCode } from '../../src/lib/errors';

const trip = {
  title: '  Đà Nẵng 2026 ',
  destination: 'Đà Nẵng',
  startDate: '10/10/2026',
  endDate: '13/10/2026',
  travelerCount: '2',
  budgetVnd: '6000000',
};

describe('M01/M02', () => {
  it('đăng nhập', () => {
    expect(validateLogin('abc', '')).toEqual({ email: 'Nhập email hợp lệ', password: 'Nhập mật khẩu' });
    expect(validateLogin('a@b.vn', 'x')).toEqual({});
  });
  it('đăng ký', () => {
    expect(validateRegister('a@b.vn', '12345', '12345').password).toBe('Mật khẩu cần ít nhất 6 ký tự');
    expect(validateRegister('a@b.vn', '123456', '123457').confirm).toBe('Mật khẩu nhập lại không khớp');
    expect(validateRegister('a@b.vn', '123456', '123456')).toEqual({});
  });
});

describe('M04 validateTrip (T02, T10)', () => {
  it('dữ liệu mẫu hợp lệ và bỏ khoảng trắng hai đầu', () => {
    const r = validateTrip(trip);
    expect(r).toEqual({
      ok: true,
      value: { title: 'Đà Nẵng 2026', destination: 'Đà Nẵng', startDate: '2026-10-10', endDate: '2026-10-13', travelerCount: 2, budgetVnd: 6_000_000, members: [] },
    });
  });
  it('ngày kết thúc trước ngày bắt đầu bị chặn', () => {
    const r = validateTrip({ ...trip, endDate: '09/10/2026' });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.errors.endDate).toBe('Ngày kết thúc phải sau hoặc cùng ngày bắt đầu');
  });
  it('ca biên: chuyến một ngày, ngân sách 0, số người 1', () => {
    expect(validateTrip({ ...trip, endDate: '10/10/2026', budgetVnd: '0', travelerCount: '1' }).ok).toBe(true);
  });
  it('số người 0, tên trống', () => {
    const r = validateTrip({ ...trip, travelerCount: '0', title: '   ' });
    expect(!r.ok && r.errors).toEqual({ travelerCount: 'Số người tối thiểu là 1', title: 'Nhập tên chuyến' });
  });
});

describe('M07 validateActivity', () => {
  const base = { date: '2026-10-10', startTime: '08:30', title: 'Biển Mỹ Khê', locationText: '', note: '', isDone: false };
  it('hợp lệ', () => {
    expect(validateActivity(base, '2026-10-10', '2026-10-13').ok).toBe(true);
  });
  it('ngày ngoài chuyến, giờ sai, tên quá dài (T12)', () => {
    const r = validateActivity({ ...base, date: '2026-10-14', startTime: '8h', title: 'x'.repeat(101) }, '2026-10-10', '2026-10-13');
    expect(!r.ok && r.errors).toEqual({ date: 'Ngày nằm ngoài chuyến', startTime: 'Chọn giờ bắt đầu', title: 'Nội dung quá dài' });
  });
});

describe('M09 validateExpense (T05)', () => {
  const base = { title: 'Ăn sáng', amountVnd: '120000', category: 'an_uong' as const, spentDate: '10/10/2026' };
  it('hợp lệ', () => {
    expect(validateExpense(base)).toEqual({ ok: true, value: { title: 'Ăn sáng', amountVnd: 120_000, category: 'an_uong', spentDate: '2026-10-10', paidBy: '', splitAmong: [] } });
  });
  it('chặn số tiền 0 và chưa chọn danh mục', () => {
    const r = validateExpense({ ...base, amountVnd: '0', category: '' });
    expect(!r.ok && r.errors).toEqual({ amountVnd: 'Số tiền phải lớn hơn 0', category: 'Chọn danh mục' });
  });
  it('chặn chữ trong ô số tiền (T12)', () => {
    const r = validateExpense({ ...base, amountVnd: '12abc' });
    expect(r.ok).toBe(false);
  });
});

describe('errors.ts ánh xạ mã lỗi', () => {
  it('lỗi đăng nhập dùng chung một thông báo', () => {
    expect(messageForCode('auth/wrong-password')).toBe(MESSAGES.invalidCredential);
    expect(messageForCode('auth/user-not-found')).toBe(MESSAGES.invalidCredential);
    expect(messageForCode('auth/invalid-credential')).toBe(MESSAGES.invalidCredential);
  });
  it('mã khác thì dùng thông báo chung, không lộ mã thô', () => {
    expect(messageForCode('firestore/internal')).toBe(MESSAGES.unknown);
  });
  it('errorCode đọc từ object có code', () => {
    expect(errorCode({ code: 'auth/too-many-requests' })).toBe('auth/too-many-requests');
    expect(errorCode(new Error('x'))).toBe('unknown');
  });
});
