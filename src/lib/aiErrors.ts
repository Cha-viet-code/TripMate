export type AiFailure = { ok: false; code: string; message: string };

const fail = (code: string, message: string): AiFailure => ({ ok: false, code, message });

/**
 * Đổi lỗi của Firebase AI SDK thành thông báo cho người dùng.
 * SDK gắn mã `fetch-error` cho hầu hết lỗi HTTP (401, 403, 429…), nên phải xét mã trạng thái
 * trước; chỉ coi là lỗi mạng khi không nhận được phản hồi nào từ máy chủ.
 */
export function describeAiError(err: unknown): AiFailure {
  const e = (err ?? {}) as {
    name?: string;
    code?: string;
    message?: string;
    customErrorData?: { status?: number };
  };
  const status = e.customErrorData?.status;
  const text = `${e.code ?? ''} ${e.message ?? ''}`;

  if (status === 401 || /app.?check/i.test(text)) {
    return fail(
      'ai/app-check',
      'Firebase chưa xác thực được ứng dụng (App Check). Kiểm tra debug token hoặc Play Integrity trong Firebase Console.',
    );
  }
  if (status === 429 || /quota|resource.exhausted/i.test(text)) {
    return fail('ai/quota', 'AI đang quá tải hoặc hết lượt miễn phí hôm nay. Thử lại sau ít phút.');
  }
  if (status === 403 || /permission|api-not-enabled/i.test(text)) {
    return fail(
      'ai/not-enabled',
      'Dự án Firebase chưa cho phép gọi AI. Kiểm tra Firebase AI Logic trong Firebase Console.',
    );
  }
  if (status !== undefined && status >= 500) {
    return fail('ai/unavailable', 'Máy chủ AI đang bận. Thử lại sau ít phút.');
  }
  if (status === undefined && (e.name === 'AbortError' || /network|timeout|timed out|failed to fetch/i.test(text))) {
    return fail('ai/network', 'Không kết nối được AI. Kiểm tra mạng rồi thử lại.');
  }
  return fail('ai/unknown', 'AI chưa trả lời được. Hãy thử lại.');
}
