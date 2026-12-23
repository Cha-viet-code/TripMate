import type { IconName } from '../../assets/images';
import { hues, type HueColors } from '../../theme';
import type { ExpenseCategory } from '../../types/domain';

/** Icon và tông màu cố định của từng danh mục, dùng chung cho biểu đồ và danh sách. */
export const CATEGORY_STYLE: Record<ExpenseCategory, { icon: IconName; hue: HueColors }> = {
  an_uong: { icon: 'food', hue: hues.coral },
  di_chuyen: { icon: 'car', hue: hues.sky },
  luu_tru: { icon: 'bed', hue: hues.violet },
  tham_quan: { icon: 'camera', hue: hues.mango },
  khac: { icon: 'tag', hue: hues.leaf },
};
