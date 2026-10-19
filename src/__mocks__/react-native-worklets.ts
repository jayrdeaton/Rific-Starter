/* global jest */

module.exports = {
  // worklets' own mock (so new APIs its consumers start calling, like 0.13's createSynchronizable and createShareable under Expo SDK 58, or
  // the scheduleOnRN @rific/scroll-view 1.1 calls back through, are covered), with the pieces these tests depend on pinned: values pass
  // straight through and UI/JS hops run inline.
  ...jest.requireActual('react-native-worklets/src/mock'),
  createSerializable: (value: unknown) => value,
  isWorkletFunction: () => false,
  runOnJS: (fn: unknown) => fn,
  runOnUI: (fn: unknown) => fn
}
