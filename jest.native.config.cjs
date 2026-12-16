/** Native tests run on the React Native preset; web tests run on Vitest. */
module.exports = {
  preset: '@react-native/jest-preset',
  testTimeout: 20000,
  roots: ['<rootDir>/tests/native'],
  transform: {
    '[.](js|jsx|ts|tsx)$': ['babel-jest', { presets: ['module:@react-native/babel-preset'] }],
  },
  moduleNameMapper: {
    '^@expo/vector-icons/(Ionicons|MaterialIcons)$': '<rootDir>/tests/native/mocks/IconFont.tsx',
  },
};
