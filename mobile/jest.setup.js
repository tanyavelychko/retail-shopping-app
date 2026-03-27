// Required for Expo SDK 55+ compatibility with Jest
global.__ExpoImportMetaRegistry = {};

// Mock AsyncStorage — native module is unavailable in the Jest environment
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
