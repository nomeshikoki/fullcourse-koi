import { useState } from 'react';
import type { AnswerRecord, CharacterId, Cuisine, ParamKey, Rank, SaveData, ScenarioId } from '../types';
import { CHARACTERS, ENDING_RULE, PARAM_TYPE, findScenario, findScene } from '../data';
import { GRADE_MARK } from '../lib/engine';
import { canShareFiles, makeShareImage, shareImage, xIntentUrl } from '../lib/share';
import CharacterArt from '../components/CharacterArt';
import { Radar, RichText } from '../components/ui';

export interface PlayResult {
  scenarioId: ScenarioId;
  characterId: CharacterId;
  answers: AnswerRecord[];
  rank: Rank;
  dominant: ParamKey;
  ratios: Record<ParamKey, number>;
  finalAffection: number;
  endedEarly: boolean;
}

export function Still({ caption, cuisine, dressColor, variant = 'mio' }: { caption: string; cuisine: Cuisine; dressColor: string; variant?: 'mio' | 'minato' }) {
  const night = cuisine === 'washoku' ? ['#14203a', '#3a3a5a'] : ['#1b1a3a', '#5a2a3c'];
  return (
    <div className="still">
      <svg viewBox="0 0 300 200" aria-hidden className="still-bg">
        <defs>
          <linearGradient id={`night-${cuisine}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={night[0]} /><stop offset="1" stopColor={night[1]} /></linearGradient>
        </defs>
        <rect width="300" height="200" fill={`url(#night-${cuisine})`} />
        {cuisine === 'washoku' ? (
          <>
            <circle cx="240" cy="42" r="18" fill="#f6efd9" opacity="0.9" />
            {Array.from({ length: 9 }).map((_, i) => (
              <g key={i}>
                <rect x={8 + i * 34} y={118 - (i % 2) * 6} width="14" height="20" rx="6" fill="#f3c98b" opacity="0.8" />
                <rect x={8 + i * 34} y={140 - (i % 2) * 6} width="14" height="20" rx="6" fill="#f3c98b" opacity="0.18" />
              </g>
            ))}
            <path d="M0 150 Q150 140 300 150 L300 200 L0 200 Z" fill="#1a2a3a" />
            <path d="M0 160 Q150 152 300 160" stroke="#6a7aa0" strokeWidth="1" fill="none" opacity="0.6" />
          </>
        ) : (
          <>
            {Array.from({ length: 26 }).map((_, i) => (
              <circle key={i} cx={(i * 53) % 300} cy={40 + ((i * 37) % 120)} r={3 + (i % 4) * 2} fill="#f3c98b" opacity={0.15 + (i % 5) * 0.07} />
            ))}
            <path d="M0 170 Q150 150 300 170 L300 200 L0 200 Z" fill="#2a1a26" />
          </>
        )}
      </svg>
      <CharacterArt variant={variant} face="smile" dressColor={dressColor} className="still-char" />
      <div className="still-caption">{caption}</div>
    </div>
  );
}

export function EndingScreen({ result, onNext }: { result: PlayResult; onNext: () => void }) {
  const ch = CHARACTERS.find(c => c.id === result.characterId)!;
  const sc = findScenario(result.scenarioId);
  const line = result.rank === 'C' ? sc.endingLines.C : sc.endingLines[result.rank][result.dominant];
  const face = result.rank === 'C' ? 'troubled' : result.rank === 'B' ? 'normal' : 'smile';
  return (
    <div className={`screen ending rank-${result.rank}`}>
      <div className="ending-rank">ENDING <b>{result.rank}</b></div>
      {result.rank === 'S' ? <Still caption={sc.stillCaption} cuisine={sc.cuisine} dressColor={sc.dressColor} variant={ch.art} /> : <div className={`ending-stage ending-${sc.cuisine}`}><CharacterArt variant={ch.art} face={face} dressColor={sc.dressColor} className="char" /></div>}
      <div className="dialog">
        <div className="speech"><span className="speech-name">{ch.name}</span><p>「{line}」</p></div>
        <p className="narration">{sc.endingScenes[result.rank]}</p>
        {result.rank === 'S' && <p className="unlock-note">スチルをギャラリーに登録しました</p>}
        <p className="unlock-note">次のプレイから、相手の「本音」が見えるようになります</p>
        <button className="btn btn-primary" onClick={onNext}>振り返りへ</button>
      </div>
    </div>
  );
}

export function ReviewScreen({ result, save, onToggleWeak, onRetry, onTitle }: {
  result: PlayResult; save: SaveData; onToggleWeak: (id: string) => void; onRetry: () => void; onTitle: () => void;
}) {
  const ch = CHARACTERS.find(c => c.id === result.characterId)!;
  const sc = findScenario(result.scenarioId);
  const misses = result.answers.filter(a => a.option.grade !== 'best');
  const [busy, setBusy] = useState(false);
  const [img, setImg] = useState<{ blob: Blob; url: string } | null>(null);
  const typeName = PARAM_TYPE[result.dominant];
  const text = `「フルコースの恋、作法はひとくち分」の${sc.label}、${ch.name}とのディナーはランク${result.rank}！ 私は「${typeName}」でした。`;

  const doShare = async () => {
    setBusy(true);
    const blob = await makeShareImage({ characterName: ch.name, scenarioLabel: sc.label, rank: result.rank, typeName, ratios: result.ratios });
    setImg({ blob, url: URL.createObjectURL(blob) });
    setBusy(false);
  };
  const closeImg = () => { if (img) URL.revokeObjectURL(img.url); setImg(null); };

  return (
    <div className="screen review">
      <header className="sub-head"><h2>振り返り</h2></header>
      <div className="review-summary card">
        <div className="review-score">
          <div><span className="label">ランク</span><b className="big">{result.rank}</b></div>
          <div><span className="label">最終好感度</span><b className="big">{result.finalAffection}</b></div>
        </div>
        {result.endedEarly && <p className="note">場面{ENDING_RULE.checkpoint.afterSceneIndex}の後の中間判定で、好感度が{ENDING_RULE.checkpoint.cThreshold}以下になりました。</p>}
        <Radar ratios={result.ratios} />
        <p className="type-name">あなたは <b>{typeName}</b></p>
      </div>

      <h3 className="section-title">{misses.length === 0 ? 'ミスはありませんでした！' : `見直したい場面（${misses.length}）`}</h3>
      {misses.map(a => {
        const s = findScene(a.sceneId)!;
        const weak = save.weakSceneIds.includes(s.id);
        return (
          <article key={s.id} className="card miss">
            <div className="miss-head">
              <span className={`grade grade-${a.option.grade}`}>{GRADE_MARK[a.option.grade]}</span>
              <span className="miss-scene">場面{s.index}・{s.courseName}</span>
            </div>
            <p className="narration small"><RichText text={s.promptText} /></p>
            <p className="miss-yours">あなたの選択：<RichText text={a.option.label} /></p>
            <p className="miss-correct"><b>正しいマナー</b>{s.explain}</p>
            <p className="miss-reason"><b>理由</b>{s.reason}</p>
            <label className="toggle">
              <input type="checkbox" checked={weak} onChange={() => onToggleWeak(s.id)} /> 苦手リストに入れる
            </label>
          </article>
        );
      })}

      <div className="review-actions">
        <button className="btn" disabled={busy} onClick={doShare}>{busy ? '画像を作成中…' : '結果をシェア画像にする'}</button>
        <button className="btn btn-primary" onClick={onRetry}>もう一度ディナーへ</button>
        <button className="btn btn-ghost" onClick={onTitle}>タイトルへ</button>
      </div>
      {img && (
        <div className="sheet-backdrop center-modal" onClick={closeImg}>
          <div className="dialog-box share-box" onClick={e => e.stopPropagation()}>
            <img src={img.url} alt={`${ch.name}とのディナー ランク${result.rank}の結果画像`} className="share-img" />
            <p className="note">画像を長押し（右クリック）しても保存できます。</p>
            {canShareFiles() && <button className="btn btn-primary" onClick={() => shareImage(img.blob, text)}>共有する</button>}
            <a className="btn" href={img.url} download="fullcourse-koi-result.png">画像を保存</a>
            <a className="btn btn-ghost" href={xIntentUrl(text)} target="_blank" rel="noreferrer">Xに投稿する（文章のみ）</a>
            <button className="link-btn" onClick={closeImg}>閉じる</button>
          </div>
        </div>
      )}
    </div>
  );
}
