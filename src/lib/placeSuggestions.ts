/** Phần thuần của AI gợi ý địa điểm: dựng câu hỏi và đọc kết quả JSON (kiểm thử được, không gọi mạng). */

export const PLACE_INTERESTS = [
  { value: 'am_thuc', label: 'Ẩm thực' },
  { value: 'thien_nhien', label: 'Thiên nhiên' },
  { value: 'van_hoa', label: 'Văn hóa, lịch sử' },
  { value: 'check_in', label: 'Check-in sống ảo' },
  { value: 'mua_sam', label: 'Mua sắm, chợ' },
  { value: 've_dem', label: 'Về đêm' },
  { value: 'gia_dinh', label: 'Đi cùng trẻ nhỏ' },
] as const;

export type PlaceInterest = (typeof PLACE_INTERESTS)[number]['value'];

export const TIME_SLOTS = ['sang', 'trua', 'chieu', 'toi'] as const;
export type TimeSlot = (typeof TIME_SLOTS)[number];

export const TIME_SLOT_LABELS: Record<TimeSlot, string> = {
  sang: 'Buổi sáng',
  trua: 'Buổi trưa',
  chieu: 'Buổi chiều',
  toi: 'Buổi tối',
};

/** Giờ bắt đầu mặc định khi thêm gợi ý vào lịch. */
export const TIME_SLOT_START: Record<TimeSlot, string> = {
  sang: '08:00',
  trua: '11:30',
  chieu: '14:30',
  toi: '19:00',
};

export interface PlaceSuggestion {
  name: string;
  area: string;
  description: string;
  bestTime: TimeSlot;
  /** Chi phí ước tính mỗi người (VND), 0 = miễn phí hoặc không rõ. */
  estimatedCostVnd: number;
}

export interface SuggestionRequest {
  destination: string;
  days: number;
  travelers: number;
  budgetVnd: number;
  interests: ReadonlyArray<PlaceInterest>;
  /** Tên các hoạt động đã có trong lịch, để AI không gợi ý trùng. */
  existing: ReadonlyArray<string>;
}

export const MAX_SUGGESTIONS = 8;

export function buildPlacePrompt(r: SuggestionRequest): string {
  const interests = PLACE_INTERESTS.filter(i => r.interests.includes(i.value)).map(i => i.label);
  const perPerson = r.travelers > 0 && r.budgetVnd > 0 ? Math.round(r.budgetVnd / r.travelers) : 0;
  return [
    `Bạn là hướng dẫn viên du lịch người Việt. Gợi ý ${MAX_SUGGESTIONS} địa điểm nên đến ở ${r.destination.trim()}, Việt Nam`,
    `cho chuyến ${r.days} ngày, ${r.travelers} người.`,
    perPerson > 0 ? `Ngân sách khoảng ${perPerson} VND mỗi người cho cả chuyến.` : '',
    interests.length > 0 ? `Ưu tiên: ${interests.join(', ')}.` : 'Gợi ý đa dạng: ăn uống, tham quan, cảnh đẹp.',
    r.existing.length > 0 ? `Đã có trong lịch, đừng gợi ý lại: ${r.existing.slice(0, 30).join('; ')}.` : '',
    'Chỉ gợi ý địa điểm có thật và còn hoạt động. Viết tiếng Việt có dấu.',
    'name: tên địa điểm ngắn gọn. area: khu vực hoặc địa chỉ ngắn. description: 1–2 câu vì sao nên đến và mẹo nhỏ.',
    'bestTime: một trong sang, trua, chieu, toi. estimatedCostVnd: số nguyên VND mỗi người, 0 nếu miễn phí.',
  ]
    .filter(Boolean)
    .join(' ');
}

const clip = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Đọc JSON từ AI một cách phòng thủ: bỏ mục thiếu tên, chuẩn hóa buổi và chi phí. */
export function parsePlaceSuggestions(text: string): PlaceSuggestion[] {
  let data: unknown;
  try {
    // Phòng khi mô hình bọc JSON trong ```json ... ```.
    data = JSON.parse(text.replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, ''));
  } catch {
    return [];
  }
  const list = Array.isArray(data) ? data : (data as { places?: unknown })?.places;
  if (!Array.isArray(list)) {
    return [];
  }
  const out: PlaceSuggestion[] = [];
  const seen = new Set<string>();
  for (const raw of list) {
    const p = (raw ?? {}) as Record<string, unknown>;
    const name = clip(p.name, 100);
    if (!name || seen.has(name.toLowerCase())) {
      continue;
    }
    seen.add(name.toLowerCase());
    const bestTime = TIME_SLOTS.find(s => s === p.bestTime) ?? 'sang';
    const cost = typeof p.estimatedCostVnd === 'number' && Number.isFinite(p.estimatedCostVnd) ? p.estimatedCostVnd : 0;
    out.push({
      name,
      area: clip(p.area, 150),
      description: clip(p.description, 400),
      bestTime,
      estimatedCostVnd: Math.max(0, Math.min(100_000_000, Math.round(cost))),
    });
  }
  return out.slice(0, MAX_SUGGESTIONS);
}
