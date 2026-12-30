import { useState } from 'react';
import type { CharacterId, Protagonist, Rank, SaveData, ScenarioData } from '../types';
import { CHARACTERS, PARAM_LABEL, SCENARIOS } from '../data';
import CharacterArt from '../components/CharacterArt';

export type MenuTarget = 'intro' | 'practice' | 'encyclopedia' | 'gallery' | 'weak' | 'sources' | 'settings';

export function TitleScreen({ save, onGo }: { save: SaveData; onGo: (t: MenuTarget) => void }) {
  const weak = save.weakSceneIds.length;
  return (
    <div className="screen title">
      <div className="title-hero">
        <div className="title-ornament">— Cours de manières —</div>
        <h1 className="title-main">フルコースの恋、<br />作法はひとくち分</h1>
        <p className="title-sub">フレンチと料亭で学ぶ、スマート・ディナー作法</p>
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

const RANK_ORDER: Rank[] = ['S', 'A', 'B', 'C'];

export function IntroScreen({ save, onStart, onBack }: { save: SaveData; onStart: (s: ScenarioData) => void; onBack: () => void }) {
  const [hero, setHero] = useState<Protagonist | null>(null);
  const [picked, setPicked] = useState<CharacterId | null>(null);
  const [scenario, setScenario] = useState<ScenarioData | null>(null);
  const [page, setPage] = useState(0);
  const ch = CHARACTERS.find(c => c.id === picked);

  if (scenario) {
    const last = page >= scenario.intro.length - 1;
    return (
      <div className={`screen intro-story intro-${scenario.cuisine}`} onClick={() => (last ? onStart(scenario) : setPage(p => p + 1))}>
        <div className="intro-label">{scenario.label}</div>
        <div className="intro-text" key={page}>
          {scenario.intro.slice(0, page + 1).map((l, i) => <p key={i} className={i === page ? 'fade-in' : ''}>{l}</p>)}
        </div>
        <div className="intro-next">{last ? 'タップしてディナーを始める' : 'タップして次へ ▼'}</div>
      </div>
    );
  }

  if (ch) {
    const list = SCENARIOS.filter(s => s.characterId === ch.id);
    return (
      <div className="screen">
        <header className="sub-head"><button className="icon-btn" onClick={() => setPicked(null)} aria-label="戻る">←</button><h2>どのお店へ行く？</h2></header>
        <div className="char-list">
          {list.map(sc => {
            const got = save.clearedEndings.filter(e => e.scenarioId === sc.id).map(e => e.rank);
            const best = RANK_ORDER.find(r => got.includes(r));
            return (
              <button key={sc.id} className={`venue-card venue-${sc.cuisine}`} onClick={() => setScenario(sc)}>
                <div className="venue-label">{sc.label}</div>
                <div className="venue-name">{sc.venue}</div>
                <p>{sc.summary}</p>
                <div className="venue-meta">全{sc.scenes.length}問{best ? `　最高ランク ${best}` : '　未プレイ'}</div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (!hero) {
    return (
      <div className="screen">
        <header className="sub-head"><button className="icon-btn" onClick={onBack} aria-label="戻る">←</button><h2>主人公を選ぶ</h2></header>
        <p className="lead">問題の多くは共通です。女性の主人公には、バッグの置き場所や口紅、香水など、女性ならではの場面が加わります。</p>
        <div className="char-list">
          <button className="hero-card" onClick={() => setHero('male')}>
            <div className="hero-title">男性の主人公</div>
            <p>お相手：白石 澪 ほか</p>
          </button>
          <button className="hero-card hero-female" onClick={() => setHero('female')}>
            <div className="hero-title">女性の主人公</div>
            <p>お相手：朝倉 湊 ほか</p>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <header className="sub-head"><button className="icon-btn" onClick={() => setHero(null)} aria-label="戻る">←</button><h2>今日のお相手</h2></header>
      <div className="char-list">
        {CHARACTERS.filter(c => c.forProtagonist === hero).map(c => (
          <button key={c.id} className={`char-card ${c.available ? '' : 'locked'}`} disabled={!c.available} onClick={() => setPicked(c.id)}>
            <CharacterArt variant={c.art} silhouette={!c.available} face="smile" className="char-thumb" />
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
