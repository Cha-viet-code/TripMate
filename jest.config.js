
module.exports = {
  preset: '@react-native/jest-preset',

  testPathIgnorePatterns: [
    '/node_modules/',
    '<rootDir>/__tests__/rules/',
  ],

  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-screens|react-native-safe-area-context|react-native-pager-view|react-native-tab-view)/)',
  ],
};
