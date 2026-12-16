import { useState } from 'react';
import type { CharacterData, CharacterId, SaveData } from '../types';
import { CHARACTERS, PARAM_LABEL } from '../data';
import CharacterArt from '../components/CharacterArt';

export type MenuTarget = 'intro' | 'practice' | 'encyclopedia' | 'gallery' | 'weak' | 'sources' | 'settings';

export function TitleScreen({ save, onGo }: { save: SaveData; onGo: (t: MenuTarget) => void }) {
  const weak = save.weakSceneIds.length;
  return (
    <div className="screen title">
      <div className="title-hero">
        <div className="title-ornament">— Cours de manières —</div>
        <h1 className="title-main">フルコースの恋、<br />作法はひとくち分</h1>
        <p className="title-sub">高級フレンチで学ぶ、スマート・ディナー作法</p>
      </div>
      <nav className="menu">
        <button className="btn btn-primary btn-lg" onClick={() => onGo('intro')}>ストーリーを始める</button>
        <button className="btn" onClick={() => onGo('practice')}>練習モード</button>
        <div className="menu-grid">
          <button className="btn btn-ghost" onClick={() => onGo('encyclopedia')}>マナー図鑑</button>
          <button className="btn btn-ghost" onClick={() => onGo('gallery')}>ギャラリー</button>
          <button className="btn btn-ghost" onClick={() => onGo('weak')}>苦手リスト{weak > 0 && <span className="badge">{weak}</span>}</button>
          <button className="btn btn-ghost" onClick={() => onGo('settings')}>設定</button>
        </div>
        <button className="link-btn" onClick={() => onGo('sources')}>出典・クレジット</button>
      </nav>
    </div>
  );
}

export function IntroScreen({ onStart, onBack }: { onStart: (c: CharacterData) => void; onBack: () => void }) {
  const [picked, setPicked] = useState<CharacterId | null>(null);
  const [page, setPage] = useState(0);
  const ch = CHARACTERS.find(c => c.id === picked);

  if (ch) {
    const last = page >= ch.intro.length - 1;
    return (
      <div className="screen intro-story" onClick={() => (last ? onStart(ch) : setPage(p => p + 1))}>
        <div className="intro-text" key={page}>
          {ch.intro.slice(0, page + 1).map((l, i) => <p key={i} className={i === page ? 'fade-in' : ''}>{l}</p>)}
        </div>
        <div className="intro-next">{last ? 'タップしてディナーを始める' : 'タップして次へ ▼'}</div>
      </div>
    );
  }

  return (
    <div className="screen">
      <header className="sub-head"><button className="icon-btn" onClick={onBack} aria-label="戻る">←</button><h2>今日のお相手</h2></header>
      <div className="char-list">
        {CHARACTERS.map(c => (
          <button key={c.id} className={`char-card ${c.available ? '' : 'locked'}`} disabled={!c.available} onClick={() => setPicked(c.id)}>
            <CharacterArt silhouette={!c.available} face="smile" className="char-thumb" />
            <div className="char-info">
              <div className="char-name">{c.name}<span className="char-reading">{c.reading}</span></div>
              <p>{c.profile}</p>
              <div className="char-focus">{c.available ? `重視するポイント：${PARAM_LABEL[c.focusParam]}` : 'Coming Soon'}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
