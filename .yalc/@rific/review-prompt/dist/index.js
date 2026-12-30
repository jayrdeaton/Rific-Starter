"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  createReviewPrompt: () => createReviewPrompt
});
module.exports = __toCommonJS(index_exports);

// src/reviewPrompt.ts
var import_async_storage = __toESM(require("@react-native-async-storage/async-storage"));
var import_expo = require("expo");
var import_expo_constants = __toESM(require("expo-constants"));
var import_react_native = require("react-native");

// src/rules.ts
var DAY_MS = 24 * 60 * 60 * 1e3;
var isNumber = (value) => typeof value === "number" && Number.isFinite(value);
var parseState = (stored) => {
  if (!stored) return null;
  try {
    const state = JSON.parse(stored);
    return state && isNumber(state.firstOpenedAt) && isNumber(state.moments) ? state : null;
  } catch {
    return null;
  }
};
var shouldAsk = (state, now, version, { minMoments, minDays, minDaysBetween }) => state.moments >= minMoments && now - state.firstOpenedAt >= minDays * DAY_MS && state.askedVersion !== version && (state.askedAt === void 0 || now - state.askedAt >= minDaysBetween * DAY_MS);

// src/reviewPrompt.ts
var nativeStoreReview = () => (0, import_expo.requireOptionalNativeModule)("ExpoStoreReview");
var createReviewPrompt = ({ minMoments = 3, minDays = 3, minDaysBetween = 120, storageKey = "@rific/review-prompt" } = {}) => {
  if (import_react_native.Platform.OS === "web") return { goodMoment: () => Promise.resolve(false) };
  const write = (state) => import_async_storage.default.setItem(storageKey, JSON.stringify(state));
  const read = async () => {
    const stored = parseState(await import_async_storage.default.getItem(storageKey));
    if (stored) return stored;
    const fresh = { firstOpenedAt: Date.now(), moments: 0 };
    await write(fresh);
    return fresh;
  };
  const countAndAsk = async () => {
    const before = await read();
    const state = { ...before, moments: before.moments + 1 };
    await write(state);
    const version = import_expo_constants.default.expoConfig?.version ?? "";
    if (!shouldAsk(state, Date.now(), version, { minMoments, minDays, minDaysBetween })) return false;
    const storeReview = nativeStoreReview();
    if (!storeReview || !await storeReview.isAvailableAsync()) return false;
    await storeReview.requestReview();
    await write({ firstOpenedAt: state.firstOpenedAt, moments: 0, askedVersion: version, askedAt: Date.now() });
    return true;
  };
  let last = read().catch(() => null);
  const goodMoment = () => {
    const result = last.then(countAndAsk).catch(() => false);
    last = result;
    return result;
  };
  return { goodMoment };
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createReviewPrompt
});
