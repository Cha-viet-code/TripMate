module.exports = {
  preset: '@react-native/jest-preset',
  // Kiểm thử Rules chạy riêng bằng `npm run test:rules` (cần Firebase Emulator).
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/__tests__/rules/'],
  // Các thư viện điều hướng phát hành dạng ES module, cần Babel chuyển đổi.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-screens|react-native-safe-area-context|react-native-pager-view|react-native-tab-view)/)',
  ],
};
