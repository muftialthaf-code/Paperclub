import { useId } from 'react';
import { BRAND, CLIP_PATH, sparkPath } from './brand';
import { tx } from './i18n/translate';

/** The Paperclub logo mark (decorative: the wordmark next to it carries the name). */
export function BrandMark({ size = 38 }: { size?: number }) {
  const id = useId().replace(/:/g, '');
  return <svg className="brand-mark" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={BRAND.indigo}/><stop offset=".55" stopColor={BRAND.violet}/><stop offset="1" stopColor={BRAND.magenta}/></linearGradient></defs>
    <rect width="48" height="48" rx="13" fill={`url(#${id})`}/>
    <path d={CLIP_PATH} fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d={sparkPath(36.5, 11.5, 4.4)} fill={BRAND.spark}/>
  </svg>;
}

/** Logo mark and wordmark for a Paperclub surface; a venue's own page shows just the venue's name. */
export function BrandName({ venueName }: { venueName?: string }) {
  if (venueName) return <>{venueName}</>;
  return <><BrandMark/><span className="wordmark">{tx('paperclub')}</span></>;
}
