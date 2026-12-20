import { useEffect, useRef } from 'react';
import { useLocale } from './i18n/LanguageProvider';
import { tx } from './i18n/translate';

/** Words that finish "Make room for ..." (Arabic words carry their own "ل" so the phrase reads naturally). */
const WORDS = { en: ['play', 'laughs', 'friends', 'rematches'], ar: ['للعب', 'للضحك', 'للأصحاب', 'لجولة ثانية'] };
const HOLD = 2600, TYPE = 100, DELETE = 70, GAP = 400;
const chars = (w: string, n: number) => Array.from(w).slice(0, Math.max(0, n)).join('');

/** Pure function of time: which part of which word is on screen. */
export function wordAt(words: string[], t: number) {
  const segs = words.map(w => { const n = Array.from(w).length; return { w, n, type: n * TYPE, del: n * DELETE }; });
  const total = segs.reduce((a, s) => a + s.type + HOLD + s.del + GAP, 0);
  let x = ((t % total) + total) % total;
  for (const s of segs) {
    if (x < s.type) return chars(s.w, Math.ceil(x / TYPE)); x -= s.type;
    if (x < HOLD) return s.w; x -= HOLD;
    if (x < s.del) return chars(s.w, s.n - Math.ceil(x / DELETE)); x -= s.del;
    if (x < GAP) return ''; x -= GAP;
  }
  return words[0];
}

/** The hero headline: a lead line plus one giant gradient word that types itself. Static (and fully readable) with reduced motion. */
export default function HeroHeadline() {
  const locale = useLocale(), words = locale === 'ar-SA' ? WORDS.ar : WORDS.en, ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.textContent = words[0];
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
    const first = Array.from(words[0]).length * TYPE, t0 = performance.now() - first; // start with the first word fully typed
    let last = '';
    const tick = () => { const s = wordAt(words, performance.now() - t0); if (s !== last) { last = s; el.textContent = s; } };
    const timer = window.setInterval(tick, 40);
    return () => clearInterval(timer);
  }, [locale]);
  return <h1 className="hero-headline">
    <span className="hero-lead">{tx('Make room for')}</span>
    <span className="visually-hidden">{words[0]}</span>
    <span className="hero-word" aria-hidden="true"><span ref={ref} className="hero-typed">{words[0]}</span><span className="hero-caret"/></span>
  </h1>;
}
