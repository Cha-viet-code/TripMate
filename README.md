# TripMate

Ứng dụng giúp người tổ chức chuyến du lịch tự túc **lập lịch theo ngày, đánh dấu việc đã làm và quản lý chi phí**. Bài tập lớn môn Lập trình ứng dụng di động đa nền tảng.

Stack: React Native CLI · TypeScript strict · React Navigation · React Native Firebase (Auth email/mật khẩu + Cloud Firestore) · Jest · `@firebase/rules-unit-testing`.

## Tính năng đã làm (P0)

| US | Nội dung | Màn hình |
|----|----------|----------|
| US00 | Đăng ký, đăng nhập, đăng xuất, khôi phục phiên. Đổi UID thì dựng lại điều hướng và gỡ listener cũ | M01 Đăng nhập · M02 Đăng ký |
| US01 | Tạo, xem, sửa chuyến; xóa khỏi danh sách (xóa mềm `status = archived`) | M03 Danh sách · M04 Form chuyến · M05 Tổng quan |
| US02 | Thêm, sửa, xóa hoạt động; lọc theo ngày; sắp theo giờ rồi id; chặn thu hẹp chuyến khi còn hoạt động rơi ngoài | M06 Lịch trình · M07 Form hoạt động |
| US03 | Đánh dấu / bỏ đánh dấu hoàn thành, tiến độ theo ngày | M06 |
| US04 | Thêm, sửa, xóa khoản chi; tổng chi, số dư, hiển thị số tiền vượt ngân sách | M08 Chi phí · M09 Form khoản chi |
| Chung | Đọc cache khi mất mạng, nhãn “Đang đồng bộ” cho bản ghi chờ máy chủ (T08) | mọi màn |

P1 (US05 lưu địa điểm, US06 chia sẻ lịch) chưa làm, theo cổng quyết định cuối tuần 3.

## Phiên bản công cụ

| Công cụ | Phiên bản |
|---------|-----------|
| Node.js | ≥ 22.11 |
| React Native | 0.88.1 (React 19.3) |
| JDK | 17 hoặc 21 (Firebase Emulator sắp yêu cầu JDK 25) |
| Android SDK | compileSdk/targetSdk 37, minSdk 24, build-tools 37.0.0 |
| React Native Firebase | 27.x |
| firebase-tools | 15.x (cài sẵn trong devDependencies, gọi bằng `npx firebase`) |

Giữ `package-lock.json` để hai máy cài giống nhau. Package ID Android: **`com.tripmate`** (đổi sau khi đã cấu hình Firebase thì phải tải lại `google-services.json`).

## Cài đặt

```bash
npm install
```

### Cấu hình Firebase (project dev)

1. Tạo project trên [Firebase Console](https://console.firebase.google.com).
2. **Authentication → Sign-in method**: bật **Email/Password**.
3. **Firestore Database**: tạo database (chế độ production), rồi deploy Rules trong repo:
   `npx firebase login && npx firebase use --add && npx firebase deploy --only firestore:rules,firestore:indexes`
4. **Project settings → Your apps → Add app → Android**, package `com.tripmate`. Tải `google-services.json` và đặt tại `android/app/google-services.json`. File này đã nằm trong `.gitignore`.
5. Tạo hai tài khoản demo giả trong Authentication (không dùng email thật).
6. **AI Logic**: bật Gemini Developer API để dùng gợi ý địa điểm.
7. **App Check → Apps → `com.tripmate` → Manage debug tokens**: chạy bản debug, tìm dòng `Enter this debug secret` trong `adb logcat`, thêm token đó vào Console. Mỗi máy (hoặc mỗi lần cài lại app) có token riêng; không đưa token lên Git. Bản release cần đăng ký **Play Integrity** với SHA-256 của khóa ký.

Không đưa khóa service account, `.env` hay file cấu hình riêng lên Git.

### Chạy trên Android

```bash
npm start            # Metro
npm run android      # build và cài lên máy ảo / máy thật
```

### Chạy với Firebase Emulator (không cần project thật để thử)

App vẫn cần một `google-services.json` hợp lệ để khởi tạo SDK native, nhưng dữ liệu có thể đi vào Emulator:

1. Đặt `useEmulator: true` trong `src/lib/firebase/config.ts` (máy ảo Android dùng host `10.0.2.2`).
2. `npm run emulators` (Auth 9099, Firestore 8080).
3. `npm run seed` để dựng dữ liệu mẫu.

## Dữ liệu mẫu (seed)

`npm run seed` (khi Emulator đang chạy) xóa dữ liệu Emulator rồi ghi lại kịch bản xuyên suốt, **ghi qua Firestore Rules** bằng chính tài khoản demo:

- Tài khoản A `demo.a@tripmate.test`, B `demo.b@tripmate.test`, mật khẩu demo `demo123456` (chỉ dùng trên Emulator).
- A: chuyến `danang2026` · Đà Nẵng 2026 · 10–13/10/2026 · 2 người · 6.000.000 ₫. Ngày 10/10 có 08:00 Đến Đà Nẵng (đã xong), 10:00 Biển Mỹ Khê, 16:00 Cầu Rồng. Ba khoản chi 120.000 + 1.200.000 + 80.000 = 1.400.000 ₫, còn 4.600.000 ₫. Chuyến thứ hai `dalat2026` cho T07.
- B: chuyến `hue2026` cho T06.

Script từ chối chạy với project thật vì chỉ kết nối Emulator (`demo-tripmate`).

## Kiểm thử

```bash
npm run check                 # typecheck + lint + unit test (U01–U06, form, errors, M08)
npm run test:rules:emulator   # bật Firestore Emulator và chạy kiểm thử Rules (T06, T07, T09)
```

`npm run test:rules` chạy riêng phần Rules khi Emulator đã bật sẵn.

Kết quả gần nhất: 37 unit test và 16 ca kiểm thử Rules đều đạt.

## Cấu trúc mã

```
src/
  navigation/   RootNavigator  AuthStack  TripStack  types (route params)
  features/
    auth/       LoginScreen  RegisterScreen  authRepository  AuthContext
    trips/      TripListScreen  TripFormScreen  TripDetailScreen  TripOverviewScreen  tripRepository  hooks
    itinerary/  ScheduleScreen  ActivityFormScreen  activityRepository
    expenses/   ExpensesScreen  ExpenseFormScreen  expenseRepository
  components/   Button  TextField  TripCard  StatusBanner  EmptyState  ConfirmDialog  ChipGroup  SyncBadge …
  lib/          firebase/  dates  format  money  progress  activities  validation  errors
  types/        domain.ts
  theme.ts      colors · spacing · fontSize
firestore.rules  firestore.indexes.json  firebase.json  __tests__/{unit,rules}  scripts/seed.mjs
```

Quy ước: màn hình chỉ gọi repository; repository trả `Result<T>` và không ném lỗi ra màn hình; thông báo lỗi lấy từ `src/lib/errors.ts`; tiền là số nguyên VND, ngày lưu `YYYY-MM-DD`, giờ `HH:mm`.

## Hạn chế đã biết

- Ô ngày nhập tay dạng `dd/MM/yyyy` (chưa dùng thư viện chọn ngày). Ngày của hoạt động chọn từ danh sách ngày của chuyến.
- Biểu tượng và ảnh bìa là PNG tự vẽ từ `design/art.mjs` (xuất bằng `npm run assets`), chưa dùng thư viện icon hay ảnh chụp thật.
- Chỉ cấu hình Android. iOS cần thêm `GoogleService-Info.plist` và `use_frameworks! :linkage => :static` trong Podfile theo hướng dẫn rnfirebase.io.
- Rules không tự kiểm tra việc thu hẹp khoảng ngày với hoạt động đã có; ứng dụng làm việc này (U06) và cần kiểm thử thủ công ở T03.

## Hướng phát triển (P2)

Bản đồ, nhắc lịch, chia tiền, mời bạn đồng hành cùng chỉnh sửa chuyến.
