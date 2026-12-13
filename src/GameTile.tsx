import { Users, Clock } from 'lucide-react';
import { glyphFor } from './GameGlyph';
import { games as allGames } from './engine';
import { tx } from './i18n/translate';

/**
 * Modern game artwork: a vivid gradient, abstract shapes and one large glass-badge icon.
 * Every game gets its own gradient and pattern, picked from its id so the look is stable. Presentation only.
 */
const hash = (id: string) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

function Shapes({ variant }: { variant: number }) {
  const w = { fill: '#fff' };
  const line = { fill: 'none', stroke: '#fff', strokeLinecap: 'round' as const };
  return <svg className="tile-shapes" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{[
    <><circle cx="205" cy="22" r="64" {...line} strokeWidth="16" opacity=".16"/><circle cx="34" cy="132" r="26" {...w} opacity=".14"/><circle cx="92" cy="22" r="5" {...w} opacity=".5"/><circle cx="112" cy="34" r="3" {...w} opacity=".4"/><circle cx="20" cy="40" r="3.5" {...w} opacity=".4"/></>,
    <><path d="M-10 150L90 -10M30 170L150 -20M80 175L200 0" {...line} strokeWidth="12" opacity=".13"/><path d="M196 118h18m-9-9v18" {...line} strokeWidth="4" opacity=".55"/><path d="M30 34h14m-7-7v14" {...line} strokeWidth="4" opacity=".45"/><circle cx="210" cy="40" r="7" {...w} opacity=".25"/></>,
    <><path d="M-6 120a70 70 0 0 1 70 40M-6 92a98 98 0 0 1 98 68M-6 64a126 126 0 0 1 126 96" {...line} strokeWidth="6" opacity=".15"/><path d="M168 30q10-14 20 0t20 0t20 0" {...line} strokeWidth="5" opacity=".5"/><circle cx="214" cy="128" r="22" {...w} opacity=".13"/></>,
    <><g {...w} opacity=".4">{[0, 1, 2, 3, 4].flatMap(r => [0, 1, 2, 3, 4, 5].map(c => <circle key={r * 6 + c} cx={150 + c * 16} cy={20 + r * 16} r="2.4"/>))}</g><path d="M30 150l34-60 34 60z" {...w} opacity=".14"/><circle cx="38" cy="38" r="12" {...line} strokeWidth="5" opacity=".4"/></>,
  ][variant]}</svg>;
}

export function GameTile({ id, hero = false }: { id: string; hero?: boolean }) {
  const h = hash(id), Icon = glyphFor(id);
  return <span className={'game-tile tone-' + (h % 8) + (hero ? ' hero' : '')} aria-hidden="true"><Shapes variant={(h >> 3) % 4}/><span className="tile-badge"><Icon size={hero ? 52 : 40} strokeWidth={1.7}/></span></span>;
}

/** The home-page hero: three real games as bold tiles with a few useful facts, instead of a paper drawing. */
export function HeroTiles() {
  const picks = ['np-truths', 'speed', 'five', 'np-hottakes', 'ladder'].map(id => allGames.find(g => g.id === id)).filter(Boolean).slice(0, 3) as typeof allGames;
  return <div className="hero-visual" aria-hidden="true">
    <span className="hero-glow"/>
    {picks.map((g, i) => <div key={g.id} className={'hero-card hero-card-' + i}><div className="hero-card-art"><GameTile id={g.id} hero/></div><div className="hero-card-body"><strong>{tx(g.name)}</strong><span><Users size={14}/>{tx(g.min)}{tx('–')}{tx(g.max)}<Clock size={14}/>{tx(g.time)}{tx(' min')}</span></div></div>)}
  </div>;
}
