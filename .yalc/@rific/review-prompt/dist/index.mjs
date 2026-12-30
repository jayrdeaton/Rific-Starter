// src/reviewPrompt.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { requireOptionalNativeModule } from "expo";
import Constants from "expo-constants";
import { Platform } from "react-native";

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
var nativeStoreReview = () => requireOptionalNativeModule("ExpoStoreReview");
var createReviewPrompt = ({ minMoments = 3, minDays = 3, minDaysBetween = 120, storageKey = "@rific/review-prompt" } = {}) => {
  if (Platform.OS === "web") return { goodMoment: () => Promise.resolve(false) };
  const write = (state) => AsyncStorage.setItem(storageKey, JSON.stringify(state));
  const read = async () => {
    const stored = parseState(await AsyncStorage.getItem(storageKey));
    if (stored) return stored;
    const fresh = { firstOpenedAt: Date.now(), moments: 0 };
    await write(fresh);
    return fresh;
  };
  const countAndAsk = async () => {
    const before = await read();
    const state = { ...before, moments: before.moments + 1 };
    await write(state);
    const version = Constants.expoConfig?.version ?? "";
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
export {
  createReviewPrompt
};
