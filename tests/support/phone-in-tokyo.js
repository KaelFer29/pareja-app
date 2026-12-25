const ReactNativeEnvironment = require('@react-native/jest-preset/jest/react-native-env');

const HOME_ZONE = process.env.TZ;

module.exports = class PhoneInTokyo extends ReactNativeEnvironment {
  async setup() {
    process.env.TZ = 'Asia/Tokyo';
    await super.setup();
  }

  async teardown() {
    await super.teardown();
    process.env.TZ = HOME_ZONE;
  }
};
