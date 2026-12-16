import type { Result } from '../../types/domain';
import { toFailure } from '../errors';

/**
 * Khi mất mạng, Promise ghi của Firestore chỉ resolve sau khi máy chủ xác nhận.
 * Bản ghi đã nằm trong cache cục bộ và hàng đợi đồng bộ, nên sau một khoảng
 * chờ ngắn ta coi như "đã xếp hàng" để giao diện không treo. Listener sẽ hiển
 * thị "Đang đồng bộ" nhờ metadata.hasPendingWrites.
 */
export async function runWrite<T>(
  write: Promise<unknown>,
  data: T,
  waitMs = 2500,
): Promise<Result<T>> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const queued = new Promise<'queued'>(resolve => {
    timer = setTimeout(() => resolve('queued'), waitMs);
  });
  try {
    await Promise.race([write, queued]);
    return { ok: true, data };
  } catch (err) {
    return toFailure(err);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
    // Lỗi đến muộn (ví dụ Rules từ chối khi có mạng lại) chỉ ghi log mã lỗi.
    write.catch(err => toFailure(err));
  }
}
