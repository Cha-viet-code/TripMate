module.exports = {
  preset: '@react-native/jest-preset',
  // Kiểm thử Rules chạy riêng bằng `npm run test:rules` (cần Firebase Emulator).
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/__tests__/rules/'],
};
