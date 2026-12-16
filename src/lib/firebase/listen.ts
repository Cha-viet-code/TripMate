import type { Result } from '../../types/domain';

export interface SnapshotMeta {
  /** true khi dữ liệu đang đọc từ cache cục bộ (mất mạng). */
  fromCache: boolean;
}
export type Failure = Extract<Result<never>, { ok: false }>;
export type OnData<T> = (data: T, meta: SnapshotMeta) => void;
export type OnError = (failure: Failure) => void;
