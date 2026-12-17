import { useState } from 'react';
import type { AnswerRecord, CharacterId, ParamKey, Rank, SaveData } from '../types';
import { CHARACTERS, ENDING_RULE, PARAM_TYPE, findScene } from '../data';
import { GRADE_MARK } from '../lib/engine';
import { canShareFiles, makeShareImage, shareImage, xIntentUrl } from '../lib/share';
import CharacterArt from '../components/CharacterArt';
import { Radar, RichText } from '../components/ui';

export interface PlayResult {
  characterId: CharacterId;
  answers: AnswerRecord[];
  rank: Rank;
  dominant: ParamKey;
  ratios: Record<ParamKey, number>;
  finalAffection: number;
  endedEarly: boolean;
}

export function Still() {
  return (
    <div className="still">
      <svg viewBox="0 0 300 200" aria-hidden className="still-bg">
        <defs>
          <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1a3a" /><stop offset="1" stopColor="#5a2a3c" /></linearGradient>
        </defs>
        <rect width="300" height="200" fill="url(#night)" />
        {Array.from({ length: 26 }).map((_, i) => (
          <circle key={i} cx={(i * 53) % 300} cy={40 + ((i * 37) % 120)} r={3 + (i % 4) * 2} fill="#f3c98b" opacity={0.15 + (i % 5) * 0.07} />
        ))}
        <path d="M0 170 Q150 150 300 170 L300 200 L0 200 Z" fill="#2a1a26" />
      </svg>
      <CharacterArt face="smile" className="still-char" />
      <div className="still-caption">「来月、行ってみたいお店があるんだけど…一緒にどう？」</div>
    </div>
  );
}

export function EndingScreen({ result, onNext }: { result: PlayResult; onNext: () => void }) {
  const ch = CHARACTERS.find(c => c.id === result.characterId)!;
  const line = result.rank === 'C' ? ch.endingLines.C : ch.endingLines[result.rank][result.dominant];
  const face = result.rank === 'C' ? 'troubled' : result.rank === 'B' ? 'normal' : 'smile';
  return (
    <div className={`screen ending rank-${result.rank}`}>
      <div className="ending-rank">ENDING <b>{result.rank}</b></div>
      {result.rank === 'S' ? <Still /> : <div className="ending-stage"><CharacterArt face={face} className="char" /></div>}
      <div className="dialog">
        <div className="speech"><span className="speech-name">{ch.name}</span><p>「{line}」</p></div>
        <p className="narration">{ch.endingScenes[result.rank]}</p>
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
  const misses = result.answers.filter(a => a.option.grade !== 'best');
  const [busy, setBusy] = useState(false);
  const [img, setImg] = useState<{ blob: Blob; url: string } | null>(null);
  const typeName = PARAM_TYPE[result.dominant];
  const text = `「フルコースの恋、作法はひとくち分」で${ch.name}とのディナーはランク${result.rank}！ 私は「${typeName}」でした。`;

  const doShare = async () => {
    setBusy(true);
    const blob = await makeShareImage({ characterName: ch.name, rank: result.rank, typeName, ratios: result.ratios });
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
