/** Geometry shared by the web and native `CardStack`. */

/** The proportions of a bank card (ISO/IEC 7810 ID-1: 85.6 × 54 mm). */
export const CARD_ASPECT_RATIO = 1.586;

/** How much of a card shows when another card sits in front of it, in points. */
export const CARD_STRIP_HEIGHT = 56;

/** Height of the title row, in points. A trailing control is centered on it and may overflow it. */
export const CARD_HEADER_HEIGHT = 28;

/** Share of the stack's width that a card is tall, as a percentage. */
export const CARD_HEIGHT_PERCENT = 100 / CARD_ASPECT_RATIO;
