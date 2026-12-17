/**
 * Paperclub brand mark: a paperclip (the club's name) with a spark of play, on the brand gradient.
 * One drawing, shared by the app header, the app icons, the printed certificate and the printed QR card.
 */
export const BRAND = { indigo: '#4f46e5', violet: '#7c3aed', magenta: '#c026d3', night: '#0b1020', spark: '#ffd166' } as const;
/** Paperclip outline in a 48 x 48 box. */
export const CLIP_PATH = 'M31 14V30a7 7 0 0 1-14 0V13a5 5 0 0 1 10 0V29a2.2 2.2 0 0 1-4.4 0V17';
/** Four-point spark centred on (cx, cy). */
export const sparkPath = (cx: number, cy: number, r: number) => `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`;

/** The mark as a standalone SVG string. `rounded` draws the squircle; otherwise a full-bleed square (for maskable and OS-rounded icons). `scale` shrinks the artwork inside the square for icon safe zones. */
export function markSvg(opts: { size?: number; rounded?: boolean; scale?: number; id?: string } = {}) {
  const { size = 48, rounded = true, scale = 1, id = 'pcg' } = opts, off = 24 * (1 - scale);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 48 48" role="img" aria-label="Paperclub"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${BRAND.indigo}"/><stop offset=".55" stop-color="${BRAND.violet}"/><stop offset="1" stop-color="${BRAND.magenta}"/></linearGradient></defs><rect width="48" height="48"${rounded ? ' rx="13"' : ''} fill="url(#${id})"/><g transform="translate(${off} ${off}) scale(${scale})"><path d="${CLIP_PATH}" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="${sparkPath(36.5, 11.5, 4.4)}" fill="${BRAND.spark}"/></g></svg>`;
}
