import { useEffect, useState } from 'react';
import type { Failure, OnData, OnError } from './listen';

export interface SubscriptionState<T> {
  data: T | undefined;
  loading: boolean;
  error: Failure | null;
  fromCache: boolean;
  /** Đăng ký lại listener (nút Thử lại). */
  retry: () => void;
}

/**
 * Đăng ký listener Firestore trong useEffect và luôn gỡ trong hàm dọn dẹp.
 * deps đổi (ví dụ uid hoặc tripId) thì listener cũ bị gỡ trước khi tạo mới.
 */
export function useSubscription<T>(
  subscribe: (onData: OnData<T>, onError: OnError) => () => void,
  deps: ReadonlyArray<unknown>,
): SubscriptionState<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Failure | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsubscribe = subscribe(
      (next, meta) => {
        setData(next);
        setFromCache(meta.fromCache);
        setLoading(false);
      },
      failure => {
        setError(failure);
        setLoading(false);
      },
    );
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  return { data, loading, error, fromCache, retry: () => setAttempt(a => a + 1) };
}
