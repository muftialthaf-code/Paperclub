import {tx} from './i18n/translate';
import React from 'react';
import { Pencil, Users, ArrowRight, Hourglass } from 'lucide-react';
import { isArabic } from './i18n/locale';
import { games } from './engine';
export type Collection = 'all' | 'paper' | 'none' | 'long';
export default function GameCollections({ value, onChange,allowedGames }: {
    allowedGames?:string[];
    value: Collection;
    onChange: (value: Collection) => void;
}) {
    const arabic = isArabic();
    const longCount = games.filter(g => g.collection === 'long' && (!allowedGames || allowedGames.includes(g.id))).length;
    return <div className="game-collections" aria-label={tx("Game collections")}><button className={`collection-card${value === 'paper' ? ' selected' : ''}`} onClick={() => onChange('paper')} aria-pressed={value === 'paper'}><span className="collection-icon"><Pencil size={24}/></span><span><strong>{tx("Paper & Pen")}</strong><small>{tx("Sketch, solve and create together. Just add paper and pens.")}</small><b>{tx(games.filter(g => g.collection === 'paper'&&(!allowedGames||allowedGames.includes(g.id))).length)}{tx(" games \u00B7 Explore ")}<ArrowRight size={14}/></b></span></button><button className={`collection-card${value === 'none' ? ' selected' : ''}`} onClick={() => onChange('none')} aria-pressed={value === 'none'}><span className="collection-icon"><Users size={24}/></span><span><strong>{tx("No Props Needed")}</strong><small>{tx("Just people, imagination and a little friendly competition.")}</small><b>{tx(games.filter(g => g.collection === 'none'&&(!allowedGames||allowedGames.includes(g.id))).length)}{tx(" games \u00B7 No materials \u00B7 Explore ")}<ArrowRight size={14}/></b></span></button>{longCount > 0 && <button className={`collection-card${value === 'long' ? ' selected' : ''}`} disabled={arabic} onClick={() => onChange('long')} aria-pressed={value === 'long'}><span className="collection-icon"><Hourglass size={24}/></span><span><strong>{tx("The Long Table")}<em className="new-badge">{tx("New")}</em></strong><small>{tx("Longer games for friends. One phone. About 30 to 45 minutes.")}</small><b>{arabic ? <span className="collection-note">{tx("English only for now")}</span> : <>{tx(longCount)}{tx(longCount === 1 ? " game \u00B7 Explore " : " games \u00B7 Explore ")}<ArrowRight size={14}/></>}</b></span></button>}</div>;
}
