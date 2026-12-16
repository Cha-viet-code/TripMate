/**
 * Cấu hình môi trường Firebase.
 *
 * Khóa của app Android nằm trong android/app/google-services.json (tải từ
 * Firebase Console, KHÔNG đưa lên Git nếu môn học yêu cầu). File này chỉ chứa
 * cờ bật Emulator để chạy thử không cần project thật.
 */
export const firebaseEnv = {
  /** Đặt true để app kết nối Firebase Emulator Suite trên máy dev. */
  useEmulator: false,
  /** 10.0.2.2 = localhost của máy tính khi chạy trên máy ảo Android. */
  emulatorHost: '10.0.2.2',
  authPort: 9099,
  firestorePort: 8080,
} as const;
