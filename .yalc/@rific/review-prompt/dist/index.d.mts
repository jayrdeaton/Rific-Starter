interface ReviewPromptOptions {
    minMoments?: number;
    minDays?: number;
    minDaysBetween?: number;
    storageKey?: string;
}
interface ReviewPrompt {
    goodMoment: () => Promise<boolean>;
}
declare const createReviewPrompt: ({ minMoments, minDays, minDaysBetween, storageKey }?: ReviewPromptOptions) => ReviewPrompt;

export { createReviewPrompt };
export type { ReviewPrompt, ReviewPromptOptions };
