// Unicode isolates: the native counterpart of `<bdi>` and `dir="ltr"` inside a line of text.

/** Keeps `text` in its own direction, so "×2" or a signed number keeps its order in RTL. */
export const isolate = (text: string | number) => `⁨${text}⁩`;

/** Forces `text` to read left to right. */
export const isolateLtr = (text: string | number) => `⁦${text}⁩`;
