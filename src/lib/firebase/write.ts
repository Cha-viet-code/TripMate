import type { Result } from '../../types/domain';
import { toFailure } from '../errors';

type LateFailureListener = () => void;
const lateFailureListeners = new Set<LateFailureListener>();

/**
 * Nghe các bản ghi bị máy chủ từ chối SAU khi giao diện đã báo là lưu xong.
 * Trả hàm gỡ đăng ký.
 */
export function onLateWriteFailure(listener: LateFailureListener): () => void {
  lateFailureListeners.add(listener);
  return () => {
    lateFailureListeners.delete(listener);
  };
}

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
    const outcome = await Promise.race([write.then(() => 'saved' as const), queued]);
    if (outcome === 'queued') {
      // Firestore tự hoàn tác bản ghi bị từ chối, nên phải báo để người dùng biết dữ liệu đã đổi lại.
      write.catch(err => {
        toFailure(err);
        lateFailureListeners.forEach(notify => notify());
      });
    }
    return { ok: true, data };
  } catch (err) {
    return toFailure(err);
  } finally {
    clearTimeout(timer);
  }
}
