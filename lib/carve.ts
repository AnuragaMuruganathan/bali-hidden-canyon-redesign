/** Water-carved edges. One side of a photo is eroded with a smooth, scalloped contour. */
export type Side = "left" | "right" | "top" | "bottom";

const contour = (t: number, phase: number) =>
  0.5 +
  0.25 * Math.sin(t * 4.6 + phase) +
  0.16 * Math.sin(t * 10.7 + phase * 1.6 + 1.1) +
  0.07 * Math.sin(t * 23.3 + phase * 2.2 + 2.4) +
  0.03 * Math.sin(t * 51.7 - phase * 1.4);

/** `amp` = depth of the carving in %, `cut` = extra % still hidden behind the wall. */
export function carve(side: Side, amp = 9, phase = 0, cut = 0): string {
  const N = 64;
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const d = cut + amp * contour(t, phase);
    const a = (t * 100).toFixed(2);
    const near = d.toFixed(2);
    const far = (100 - d).toFixed(2);
    if (side === "left") pts.push(`${near}% ${a}%`);
    if (side === "right") pts.push(`${far}% ${a}%`);
    if (side === "top") pts.push(`${a}% ${near}%`);
    if (side === "bottom") pts.push(`${a}% ${far}%`);
  }
  const close = {
    left: ["100% 100%", "100% 0%"],
    right: ["0% 100%", "0% 0%"],
    top: ["100% 100%", "0% 100%"],
    bottom: ["100% 0%", "0% 0%"],
  }[side];
  return `polygon(${[...pts, ...close].join(",")})`;
}

/** Static edges shipped with the HTML so the shape is right before any script runs. */
export function carveCss(): string {
  const sides: Side[] = ["left", "right", "top", "bottom"];
  const desk = sides.map((s) => `.cv-${s}{clip-path:${carve(s, s === "top" || s === "bottom" ? 16 : 11)}}`).join("");
  const mob = sides.map((s) => `.cvm-${s}{clip-path:${carve(s, 12)}}`).join("");
  return `${desk}@media(max-width:899px){${mob}}`;
}
