// Cấu hình Jest riêng cho kiểm thử Firestore Rules (môi trường Node, cần Emulator).
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/__tests__/rules'],
  transform: { '\\.[jt]sx?$': 'babel-jest' },
  testTimeout: 20000,
};
