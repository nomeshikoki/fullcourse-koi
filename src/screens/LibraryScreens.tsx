import { useState } from 'react';
import type { Cuisine, Rank, SaveData, ScenarioData } from '../types';
import { CHARACTERS, CUISINE_LABEL, ENCYCLOPEDIA, GLOSSARY, SCENARIOS, allScenes, findScene, scenarioOfScene, uniqueScenes } from '../data';
import CharacterArt from '../components/CharacterArt';
import { ConfirmDialog, RichText } from '../components/ui';
import { Still } from './EndingReview';

const Head = ({ title, onBack }: { title: string; onBack: () => void }) => (
  <header className="sub-head"><button className="icon-btn" onClick={onBack} aria-label="戻る">←</button><h2>{title}</h2></header>
);

/* ---------- マナー図鑑 ---------- */
export function EncyclopediaScreen({ save, onBack }: { save: SaveData; onBack: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const got = ENCYCLOPEDIA.filter(e => save.encyclopediaUnlocked.includes(e.id)).length;
  const groups: Cuisine[] = ['french', 'washoku'];
  return (
    <div className="screen">
      <Head title="マナー図鑑" onBack={onBack} />
      <p className="lead">ストーリーや練習で出会ったマナーが登録されます。（{got} / {ENCYCLOPEDIA.length}）</p>
      {groups.map(g => {
        const list = ENCYCLOPEDIA.filter(e => e.cuisine === g);
        const gotG = list.filter(e => save.encyclopediaUnlocked.includes(e.id)).length;
        return (
          <section key={g} className="enc-group">
            <h3 className="section-title">{CUISINE_LABEL[g]}のマナー（{gotG} / {list.length}）</h3>
            <div className="enc-list">
              {list.map((e, n) => {
                const unlocked = save.encyclopediaUnlocked.includes(e.id);
                const items = uniqueScenes(allScenes().filter(x => x.encyclopediaId === e.id));
                return (
                  <div key={e.id} className={`card enc ${unlocked ? '' : 'locked'}`}>
                    <button className="enc-head" disabled={!unlocked} onClick={() => setOpen(open === e.id ? null : e.id)}>
                      <span className="enc-no">No.{String(n + 1).padStart(2, '0')}</span>
                      <span className="enc-title">{unlocked ? e.title : '？？？'}</span>
                      {unlocked && <span className="enc-arrow">{open === e.id ? '−' : '+'}</span>}
                    </button>
                    {unlocked && open === e.id && (
                      <div className="enc-body">
                        {items.map(s => (
                          <div key={s.id} className="enc-item">
                            <p className="miss-correct"><b>正しいマナー</b>{s.explain}</p>
                            <p className="miss-reason"><b>理由</b>{s.reason}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
      <h3 className="section-title">用語集</h3>
      <div className="card">
        {GLOSSARY.map(g => (
          <div key={g.term} className="gloss-row"><b>{g.term}</b><span className="muted"> {g.reading}</span><p>{g.description}</p></div>
        ))}
      </div>
    </div>
  );
}

/* ---------- ギャラリー ---------- */
export function GalleryScreen({ save, onBack }: { save: SaveData; onBack: () => void }) {
  const [still, setStill] = useState<ScenarioData | null>(null);
  const ranks: Rank[] = ['S', 'A', 'B', 'C'];
  return (
    <div className="screen">
      <Head title="ギャラリー" onBack={onBack} />
      {CHARACTERS.map(c => {
        const list = SCENARIOS.filter(sc => sc.characterId === c.id);
        return (
          <div key={c.id} className={`card gallery-card ${c.available ? '' : 'locked'}`}>
            <CharacterArt variant={c.art} silhouette={!c.available} face="smile" className="char-thumb" />
            <div className="gallery-info">
              <div className="char-name">{c.available ? c.name : 'Coming Soon'}</div>
              {list.map(sc => {
                const got = new Set(save.clearedEndings.filter(e => e.scenarioId === sc.id).map(e => e.rank));
                const hasStill = save.unlockedStills.includes(sc.id);
                return (
                  <div key={sc.id} className="gallery-row">
                    <div className="gallery-label">{sc.label}</div>
                    <div className="rank-row">
                      {ranks.map(r => <span key={r} className={`rank-chip ${got.has(r) ? 'got' : ''}`}>{r}</span>)}
                    </div>
                    <button className="btn btn-ghost btn-sm" disabled={!hasStill} onClick={() => setStill(sc)}>{hasStill ? 'スチルを見る' : 'スチル（Sで解放）'}</button>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      {still && (
        <div className="sheet-backdrop" onClick={() => setStill(null)}>
          <div className="still-modal"><Still caption={still.stillCaption} cuisine={still.cuisine} dressColor={still.dressColor} variant={CHARACTERS.find(c => c.id === still.characterId)?.art} /><p className="muted center">タップで閉じる</p></div>
        </div>
      )}
    </div>
  );
}

/* ---------- 苦手リスト ---------- */
export function WeakScreen({ save, onRemove, onPractice, onBack }: { save: SaveData; onRemove: (id: string) => void; onPractice: () => void; onBack: () => void }) {
  const list = save.weakSceneIds.map(findScene).filter(Boolean);
  return (
    <div className="screen">
      <Head title="苦手リスト" onBack={onBack} />
      {list.length === 0 ? (
        <p className="lead">苦手リストは空です。ストーリーや練習で◎にならなかった場面が、ここに入ります。</p>
      ) : (
        <>
          <button className="btn btn-primary" onClick={onPractice}>苦手リストを練習する（{list.length}問）</button>
          {list.map(s => (
            <article key={s!.id} className="card miss">
              <div className="miss-head"><span className="miss-scene">{scenarioOfScene(s!.id)?.label}・場面{s!.index}・{s!.courseName}</span>
                <button className="link-btn" onClick={() => onRemove(s!.id)}>リストから外す</button></div>
              <p className="narration small"><RichText text={s!.promptText} /></p>
              <p className="miss-correct"><b>正しいマナー</b>{s!.explain}</p>
              <p className="miss-reason"><b>理由</b>{s!.reason}</p>
            </article>
          ))}
        </>
      )}
    </div>
  );
}

/* ---------- 出典・クレジット ---------- */
export function SourcesScreen({ onBack }: { onBack: () => void }) {
  return (
    <div className="screen">
      <Head title="出典・クレジット" onBack={onBack} />
      <div className="card">
        <h3>マナーの基準について</h3>
        <p>このゲームは、フランス料理の一般的なテーブルマナーを基準にしています。英国式と仏式で違うもの（スープをすくう向きなど）は、どちらかを不正解にせず、解説で違いを紹介しています。</p>
        <p>マナーは店や地域によって異なることがあります。実際のお店では、お店の方の案内に従ってください。</p>
        <h3>出典</h3>
        <p className="note">現在は試作版です。参考資料（テーブルマナーやプロトコールの書籍など）を選定中で、確定しだいここに掲載します。</p>
        <h3>クレジット</h3>
        <ul className="plain-list">
          <li>企画・制作：nomeshikoki</li>
          <li>イラスト：SVGによるオリジナル</li>
          <li>効果音：Web Audio APIで生成</li>
          <li>フォント：Shippori Mincho、Zen Kaku Gothic New（Google Fonts, SIL Open Font License）</li>
        </ul>
      </div>
    </div>
  );
}

/* ---------- 設定 ---------- */
export function SettingsScreen({ save, onChange, onReset, onBack }: {
  save: SaveData; onChange: (s: SaveData['settings']) => void; onReset: () => void; onBack: () => void;
}) {
  const st = save.settings;
  const [ask, setAsk] = useState(false);
  return (
    <div className="screen">
      <Head title="設定" onBack={onBack} />
      <div className="card settings">
        <div className="setting-row">
          <span>文字の大きさ</span>
          <div className="seg">
            <button className={st.fontScale === 'normal' ? 'on' : ''} onClick={() => onChange({ ...st, fontScale: 'normal' })}>標準</button>
            <button className={st.fontScale === 'large' ? 'on' : ''} onClick={() => onChange({ ...st, fontScale: 'large' })}>大</button>
          </div>
        </div>
        <label className="setting-row">
          <span>ハプニングの制限時間（10秒）<small>オフにすると時間切れになりません</small></span>
          <input type="checkbox" className="switch" checked={st.timerEnabled} onChange={e => onChange({ ...st, timerEnabled: e.target.checked })} />
        </label>
        <label className="setting-row">
          <span>効果音</span>
          <input type="checkbox" className="switch" checked={st.soundEnabled} onChange={e => onChange({ ...st, soundEnabled: e.target.checked })} />
        </label>
        <div className="setting-row">
          <span>セーブデータ<small>ギャラリー、図鑑、苦手リストがすべて消えます</small></span>
          <button className="btn btn-danger btn-sm" onClick={() => setAsk(true)}>削除</button>
        </div>
      </div>
      {ask && <ConfirmDialog danger message="セーブデータをすべて削除しますか？この操作は取り消せません。" okLabel="削除する" onOk={() => { setAsk(false); onReset(); }} onCancel={() => setAsk(false)} />}
    </div>
  );
}
