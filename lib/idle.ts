/**
 * Ambient motion runs while someone is moving through the page and settles by itself
 * about five seconds after the last input, so nothing loops forever beside the text.
 */
export function watchActivity() {
  let last = performance.now();
  const wake = () => { last = performance.now(); };
  const types = ["pointermove", "pointerdown", "scroll", "keydown"] as const;
  types.forEach((t) => addEventListener(t, wake, { passive: true }));
  return {
    /** 1 while active, easing to 0 between 3.5 s and 5 s of stillness. */
    energy: (now: number) => Math.min(1, Math.max(0, 1 - (now - last - 3500) / 1500)),
    stop: () => types.forEach((t) => removeEventListener(t, wake)),
  };
}

/** Resolves once the page has loaded and the main thread has a quiet moment. */
export async function whenQuiet() {
  if (document.readyState !== "complete") await new Promise((r) => addEventListener("load", r, { once: true }));
  await new Promise<void>((r) => ("requestIdleCallback" in window ? requestIdleCallback(() => r(), { timeout: 1200 }) : setTimeout(r, 200)));
}
