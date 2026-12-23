export const MESSAGES = {
  invalidCredential: 'Email hoặc mật khẩu không đúng.',
  emailInUse: 'Email này đã có tài khoản. Hãy đăng nhập.',
  network:
    'Không có kết nối. Dữ liệu sẽ đồng bộ khi có mạng trở lại; riêng đăng nhập và đăng ký cần có mạng.',
  tooMany: 'Thử quá nhiều lần. Vui lòng đợi một lúc rồi thử lại.',
  permission:
    'Bạn không có quyền xem nội dung này. Nếu chuyến vừa bị xóa khỏi danh sách, quay lại danh sách.',
  lateWrite:
    'Máy chủ đã từ chối một thay đổi bạn vừa lưu, nên dữ liệu trở về như trước. Hãy kiểm tra và nhập lại.',
  unknown: 'Đã có lỗi xảy ra. Thử lại; nếu vẫn lỗi, ghi lại mã lỗi trong log gỡ lỗi.',
} as const;

const BY_CODE: Record<string, string> = {
  'auth/invalid-credential': MESSAGES.invalidCredential,
  'auth/wrong-password': MESSAGES.invalidCredential,
  'auth/user-not-found': MESSAGES.invalidCredential,
  'auth/invalid-email': MESSAGES.invalidCredential,
  'auth/email-already-in-use': MESSAGES.emailInUse,
  'auth/network-request-failed': MESSAGES.network,
  'firestore/unavailable': MESSAGES.network,
  'auth/too-many-requests': MESSAGES.tooMany,
  'firestore/permission-denied': MESSAGES.permission,
};

/** Lấy mã lỗi từ lỗi Firebase (hoặc lỗi bất kỳ). */
export function errorCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = (err as { code: unknown }).code;
    if (typeof code === 'string') {
      return code;
    }
  }
  return 'unknown';
}

/** Ánh xạ mã lỗi hệ thống sang thông báo tiếng Việt. Không lộ mã thô. */
export function messageForCode(code: string): string {
  return BY_CODE[code] ?? MESSAGES.unknown;
}

export function toFailure(err: unknown): { ok: false; code: string; message: string } {
  const code = errorCode(err);
  if (__DEV__ && code !== 'unknown') {
    // Chỉ ghi mã lỗi, không ghi email hay mật khẩu.
    console.warn('[TripMate] error code:', code);
  }
  return { ok: false, code, message: messageForCode(code) };
}
