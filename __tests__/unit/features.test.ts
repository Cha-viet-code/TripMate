import { minimizeTransfers, settle } from '../../src/lib/split';
import { budgetLevel, spendingByCategory } from '../../src/lib/spending';
import { foldVietnamese, missingSuggestions, suggestPacking, tripKind } from '../../src/lib/packing';
import { normalizeMembers } from '../../src/lib/validation';
import { activityStartMs, planReminders } from '../../src/lib/reminders';
import { buildPlacePrompt, parsePlaceSuggestions } from '../../src/lib/placeSuggestions';

const members = ['An', 'Bình', 'Chi'];
const e = (amountVnd: number, paidBy: string, splitAmong: string[] = []) => ({ amountVnd, paidBy, splitAmong });

describe('Chia tiền nhóm', () => {
  it('chia đều cả nhóm và tính ai nợ ai', () => {
    const s = settle(members, [e(900_000, 'An'), e(300_000, 'Bình')]);
    expect(s.balances).toEqual([
      { name: 'An', paid: 900_000, share: 400_000, net: 500_000 },
      { name: 'Bình', paid: 300_000, share: 400_000, net: -100_000 },
      { name: 'Chi', paid: 0, share: 400_000, net: -400_000 },
    ]);
    expect(s.transfers).toEqual([
      { from: 'Chi', to: 'An', amount: 400_000 },
      { from: 'Bình', to: 'An', amount: 100_000 },
    ]);
  });

  it('chỉ chia cho người được chọn', () => {
    const s = settle(members, [e(200_000, 'An', ['An', 'Chi'])]);
    expect(s.transfers).toEqual([{ from: 'Chi', to: 'An', amount: 100_000 }]);
  });

  it('phần lẻ không làm mất tiền', () => {
    const s = settle(members, [e(100_000, 'An')]);
    expect(s.balances.reduce((sum, b) => sum + b.share, 0)).toBe(100_000);
    expect(s.balances.reduce((sum, b) => sum + b.net, 0)).toBe(0);
  });

  it('khoản chưa ghi người trả được tách riêng', () => {
    const s = settle(members, [e(50_000, ''), e(70_000, 'Người lạ')]);
    expect(s.unassignedCount).toBe(2);
    expect(s.unassignedVnd).toBe(120_000);
    expect(s.transfers).toEqual([]);
  });

  it('ít lượt chuyển hơn so với chuyển từng cặp', () => {
    const t = minimizeTransfers([
      { name: 'A', net: 300 },
      { name: 'B', net: -100 },
      { name: 'C', net: -200 },
    ]);
    expect(t).toHaveLength(2);
  });

  it('chuẩn hóa tên thành viên', () => {
    expect(normalizeMembers([' An ', 'an', '', 'Bình  Minh'])).toEqual(['An', 'Bình Minh']);
  });
});

describe('Biểu đồ chi tiêu và cảnh báo ngân sách', () => {
  it('gom theo danh mục, nhiều nhất trước', () => {
    const r = spendingByCategory([
      { category: 'an_uong', amountVnd: 100 },
      { category: 'luu_tru', amountVnd: 300 },
      { category: 'an_uong', amountVnd: 100 },
    ]);
    expect(r).toEqual([
      { category: 'luu_tru', amount: 300, percent: 60 },
      { category: 'an_uong', amount: 200, percent: 40 },
    ]);
  });

  it('mức cảnh báo', () => {
    expect(budgetLevel(1_000_000, 500_000)).toBe('ok');
    expect(budgetLevel(1_000_000, 800_000)).toBe('near');
    expect(budgetLevel(1_000_000, 1_000_000)).toBe('near');
    expect(budgetLevel(1_000_000, 1_000_001)).toBe('over');
    expect(budgetLevel(0, 0)).toBe('none');
    expect(budgetLevel(0, 120_000)).toBe('none');
  });
});

describe('Checklist đồ cần mang', () => {
  it('nhận ra kiểu chuyến từ điểm đến', () => {
    expect(foldVietnamese('Đà Lạt')).toBe('da lat');
    expect(tripKind('Đà Lạt')).toBe('nui');
    expect(tripKind('Phú Quốc')).toBe('bien');
    expect(tripKind('Hà Nội')).toBe('thanh_pho');
  });

  it('số bộ quần áo theo số ngày và đồ riêng theo kiểu chuyến', () => {
    const titles = suggestPacking('Nha Trang', 3).map(s => s.title);
    expect(titles).toEqual(expect.arrayContaining(['Áo × 3', 'Quần × 2', 'Đồ bơi', 'Kem chống nắng']));
    expect(titles).not.toContain('Áo khoác ấm');
    expect(suggestPacking('Sa Pa', 20).map(s => s.title)).toEqual(expect.arrayContaining(['Áo × 7', 'Áo khoác ấm']));
  });

  it('chỉ thêm gợi ý chưa có', () => {
    const left = missingSuggestions(suggestPacking('Hà Nội', 2), ['cccd / ho chieu', 'Sạc dự phòng']);
    expect(left.map(s => s.title)).not.toContain('CCCD / hộ chiếu');
    expect(left.map(s => s.title)).not.toContain('Sạc dự phòng');
  });
});

describe('Nhắc lịch', () => {
  const acts = [
    { id: 'a1', date: '2026-10-10', startTime: '08:00', title: 'Ăn sáng', locationText: 'Chợ Hàn', isDone: false },
    { id: 'a2', date: '2026-10-10', startTime: '10:00', title: 'Bảo tàng', locationText: '', isDone: true },
    { id: 'a3', date: '2026-10-09', startTime: '10:00', title: 'Đã qua', locationText: '', isDone: false },
  ];
  const now = Date.UTC(2026, 9, 9, 12, 0); // 19:00 ngày 09/10 giờ Việt Nam

  it('đổi giờ Việt Nam sang UTC', () => {
    expect(activityStartMs('2026-10-10', '08:00')).toBe(Date.UTC(2026, 9, 10, 1, 0));
    expect(activityStartMs('2026-10-10', '8h')).toBeNull();
  });

  it('chỉ hẹn hoạt động chưa xong, chưa diễn ra, trừ số phút nhắc trước', () => {
    const r = planReminders('t1', acts, 30, now);
    expect(r).toEqual([
      { id: 'act-t1-a1', timestamp: Date.UTC(2026, 9, 10, 0, 30), title: 'Ăn sáng', body: '30 phút nữa, lúc 08:00 · Chợ Hàn' },
    ]);
    expect(planReminders('t1', acts, null, now)).toEqual([]);
  });
});

describe('AI gợi ý địa điểm (phần không gọi mạng)', () => {
  it('câu hỏi có điểm đến, số ngày, sở thích và hoạt động đã có', () => {
    const p = buildPlacePrompt({
      destination: 'Đà Nẵng',
      days: 4,
      travelers: 2,
      budgetVnd: 6_000_000,
      interests: ['am_thuc'],
      existing: ['Biển Mỹ Khê'],
    });
    expect(p).toContain('Đà Nẵng');
    expect(p).toContain('4 ngày, 2 người');
    expect(p).toContain('3000000 VND');
    expect(p).toContain('Ẩm thực');
    expect(p).toContain('Biển Mỹ Khê');
  });

  it('đọc JSON phòng thủ: bỏ mục thiếu tên, trùng tên, chuẩn hóa buổi và chi phí', () => {
    const r = parsePlaceSuggestions(
      '```json\n' +
        JSON.stringify({
          places: [
            { name: 'Bán đảo Sơn Trà', area: 'Sơn Trà', description: 'Ngắm voọc', bestTime: 'sang', estimatedCostVnd: 0 },
            { name: 'bán đảo sơn trà', bestTime: 'toi' },
            { name: '', bestTime: 'toi' },
            { name: 'Chợ Cồn', bestTime: 'dem', estimatedCostVnd: -5 },
          ],
        }) +
        '\n```',
    );
    expect(r).toEqual([
      { name: 'Bán đảo Sơn Trà', area: 'Sơn Trà', description: 'Ngắm voọc', bestTime: 'sang', estimatedCostVnd: 0 },
      { name: 'Chợ Cồn', area: '', description: '', bestTime: 'sang', estimatedCostVnd: 0 },
    ]);
    expect(parsePlaceSuggestions('không phải JSON')).toEqual([]);
  });
});
