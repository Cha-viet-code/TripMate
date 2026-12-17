import {
  addDays,
  enumerateDates,
  isIsoDate,
  isoFromLocalDate,
  isTime,
  localDateFromIso,
  localDateFromTime,
  parseDisplayDate,
  timeFromLocalDate,
  todayInVietnam,
  weekdayShort,
} from '../../src/lib/dates';
import { shortVnd } from '../../src/lib/presets';
import { sortActivities, activitiesOutsideRange } from '../../src/lib/activities';
import { dayProgress } from '../../src/lib/progress';
import { balance, parseIntegerInput, totalSpent } from '../../src/lib/money';
import { formatDate, formatDateRange, formatVnd } from '../../src/lib/format';

// Bộ dữ liệu mẫu theo kịch bản xuyên suốt: Đà Nẵng 2026.
const day1 = [
  { id: 'a3', date: '2026-10-10', startTime: '16:00', isDone: false },
  { id: 'a1', date: '2026-10-10', startTime: '08:00', isDone: true },
  { id: 'a2', date: '2026-10-10', startTime: '10:00', isDone: false },
];
const expenses = [{ amountVnd: 120_000 }, { amountVnd: 1_200_000 }, { amountVnd: 80_000 }];

describe('U01 enumerateDates', () => {
  it('10/10 → 13/10 cho bốn ngày, gồm cả hai đầu', () => {
    expect(enumerateDates('2026-10-10', '2026-10-13')).toEqual([
      '2026-10-10', '2026-10-11', '2026-10-12', '2026-10-13',
    ]);
  });
  it('start = end cho một ngày', () => {
    expect(enumerateDates('2026-10-10', '2026-10-10')).toEqual(['2026-10-10']);
  });
  it('qua tháng và năm nhuận', () => {
    expect(enumerateDates('2028-02-28', '2028-03-01')).toEqual(['2028-02-28', '2028-02-29', '2028-03-01']);
  });
  it('end trước start hoặc dữ liệu sai thì trả rỗng', () => {
    expect(enumerateDates('2026-10-13', '2026-10-10')).toEqual([]);
    expect(enumerateDates('2026-02-30', '2026-03-01')).toEqual([]);
  });
});

describe('U02 sortActivities', () => {
  it('sắp theo date rồi startTime', () => {
    expect(sortActivities(day1).map(a => a.startTime)).toEqual(['08:00', '10:00', '16:00']);
  });
  it('trùng giờ thì dùng id để thứ tự ổn định (T10)', () => {
    const list = [
      { id: 'b', date: '2026-10-11', startTime: '09:00' },
      { id: 'a', date: '2026-10-11', startTime: '09:00' },
      { id: 'c', date: '2026-10-10', startTime: '23:00' },
    ];
    expect(sortActivities(list).map(a => a.id)).toEqual(['c', 'a', 'b']);
  });
  it('không sửa mảng gốc', () => {
    const copy = [...day1];
    sortActivities(day1);
    expect(day1).toEqual(copy);
  });
});

describe('U03 dayProgress', () => {
  it('ngày 1 của dữ liệu mẫu là 1/3', () => {
    expect(dayProgress(day1, '2026-10-10')).toEqual({ done: 1, total: 3 });
  });
  it('ngày không có hoạt động thì total = 0', () => {
    expect(dayProgress(day1, '2026-10-12')).toEqual({ done: 0, total: 0 });
  });
});

describe('U04 totalSpent, balance', () => {
  it('dữ liệu mẫu: tổng 1.400.000, còn 4.600.000', () => {
    expect(totalSpent(expenses)).toBe(1_400_000);
    expect(balance(6_000_000, expenses)).toBe(4_600_000);
  });
  it('ngân sách 0 cho số dư âm (vượt ngân sách)', () => {
    expect(balance(0, expenses)).toBe(-1_400_000);
  });
  it('không có khoản chi', () => {
    expect(totalSpent([])).toBe(0);
  });
});

describe('U05 formatVnd, formatDate', () => {
  it('1200000 → "1.200.000 ₫"', () => {
    expect(formatVnd(1_200_000)).toBe('1.200.000 ₫');
    expect(formatVnd(0)).toBe('0 ₫');
    expect(formatVnd(80_000)).toBe('80.000 ₫');
    expect(formatVnd(-1_400_000)).toBe('-1.400.000 ₫');
    expect(formatVnd(1_000_000_000)).toBe('1.000.000.000 ₫');
  });
  it('"2026-10-10" → "10/10/2026"', () => {
    expect(formatDate('2026-10-10')).toBe('10/10/2026');
    expect(formatDateRange('2026-10-10', '2026-10-13')).toBe('10/10/2026 – 13/10/2026');
    expect(formatDateRange('2026-10-10', '2026-10-10')).toBe('10/10/2026');
  });
});

describe('U06 activitiesOutsideRange', () => {
  const list = [
    { id: '1', date: '2026-10-10' },
    { id: '2', date: '2026-10-12' },
    { id: '3', date: '2026-10-13' },
  ];
  it('trả hoạt động rơi ngoài khoảng mới khi thu hẹp chuyến', () => {
    expect(activitiesOutsideRange(list, '2026-10-10', '2026-10-11').map(a => a.id)).toEqual(['2', '3']);
    expect(activitiesOutsideRange(list, '2026-10-11', '2026-10-13').map(a => a.id)).toEqual(['1']);
  });
  it('khoảng giữ nguyên thì không có hoạt động nào', () => {
    expect(activitiesOutsideRange(list, '2026-10-10', '2026-10-13')).toEqual([]);
  });
});

describe('Hàm hỗ trợ ngày giờ và số', () => {
  it('isIsoDate, isTime', () => {
    expect(isIsoDate('2026-10-10')).toBe(true);
    expect(isIsoDate('2026-13-01')).toBe(false);
    expect(isTime('08:30')).toBe(true);
    expect(isTime('24:00')).toBe(false);
    expect(isTime('8:30')).toBe(false);
  });
  it('parseDisplayDate', () => {
    expect(parseDisplayDate('10/10/2026')).toBe('2026-10-10');
    expect(parseDisplayDate('1/2/2026')).toBe('2026-02-01');
    expect(parseDisplayDate('31/02/2026')).toBeNull();
    expect(parseDisplayDate('2026-10-10')).toBeNull();
  });
  it('todayInVietnam dùng UTC+7', () => {
    expect(todayInVietnam(new Date('2026-10-09T17:30:00Z'))).toBe('2026-10-10');
    expect(todayInVietnam(new Date('2026-10-09T16:59:00Z'))).toBe('2026-10-09');
  });
  it('parseIntegerInput chỉ nhận chữ số', () => {
    expect(parseIntegerInput('1.200.000')).toBe(1_200_000);
    expect(parseIntegerInput('12a')).toBeNull();
    expect(parseIntegerInput('')).toBeNull();
    expect(parseIntegerInput('-5')).toBeNull();
  });
});

describe('weekdayShort', () => {
  it('trả thứ viết tắt tiếng Việt', () => {
    expect(weekdayShort('2026-10-10')).toBe('T7');
    expect(weekdayShort('2026-10-11')).toBe('CN');
    expect(weekdayShort('2026-10-12')).toBe('T2');
  });
  it('trả chuỗi rỗng khi sai định dạng', () => {
    expect(weekdayShort('10/10/2026')).toBe('');
  });
});

describe('Bộ chọn ngày/giờ và lựa chọn soạn sẵn', () => {
  it('đổi qua lại giữa YYYY-MM-DD và Date của bộ chọn mà không lệch ngày', () => {
    const d = localDateFromIso('2026-10-10');
    expect(d && isoFromLocalDate(d)).toBe('2026-10-10');
    expect(localDateFromIso('2026-02-30')).toBeNull();
  });

  it('đổi giờ HH:mm, giờ sai thì dùng 08:00', () => {
    expect(timeFromLocalDate(localDateFromTime('19:05'))).toBe('19:05');
    expect(timeFromLocalDate(localDateFromTime(''))).toBe('08:00');
  });

  it('cộng ngày qua tháng và năm', () => {
    expect(addDays('2026-10-30', 3)).toBe('2026-11-02');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('nhãn ngắn cho chip số tiền', () => {
    expect(shortVnd(50_000)).toBe('50k');
    expect(shortVnd(2_000_000)).toBe('2 tr');
    expect(shortVnd(1_500_000)).toBe('1,5 tr');
  });
});
