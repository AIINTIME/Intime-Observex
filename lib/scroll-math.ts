export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
/** Maps `value` from [from, to] onto 0..1, clamped. */
export const span = (value: number, from: number, to: number) => clamp01((value - from) / (to - from));
export const easeInOut = (t: number) => t * t * (3 - 2 * t);

/**
 * How many screens of scrolling the modules view and the "How secure we are" section overlap. The modules stay pinned
 * and do not scroll away; "How secure" is pinned on top of them and its backdrop fades in over this stretch.
 */
export const SECTION_FADE_SCREENS = 1;
