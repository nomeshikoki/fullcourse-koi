import { useMemo, useState } from 'react';
import type { ChoiceOption, Cuisine, PhaseType, SaveData, SceneData, TableItemId } from '../types';
import { CUISINE_LABEL, PHASE_LABEL, SCENARIOS, allScenes, scenarioOfScene } from '../data';
import { GRADE_MARK, shuffle } from '../lib/engine';
import { sfx } from '../lib/sound';
import TableArt, { positionName } from '../components/TableArt';
import { RichText } from '../components/ui';

type Range = 'all' | 'weak' | PhaseType;

interface Props {
  save: SaveData;
  onResult: (sceneId: string, encyclopediaId: string, correct: boolean) => void;
  onBack: () => void;
  initialRange?: Range;
}

export default function PracticeScreen({ save, onResult, onBack, initialRange }: Props) {
  const [queue, setQueue] = useState<SceneData[] | null>(null);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<ChoiceOption | null>(null);
  const [tapSel, setTapSel] = useState<ChoiceOption | null>(null);
  const [tapSelItem, setTapSelItem] = useState<TableItemId | null>(null);
  const [score, setScore] = useState(0);
  const [cuisine, setCuisine] = useState<Cuisine>('french');
  const scenesAll = allScenes();
  const inCuisine = SCENARIOS.filter(sc => sc.cuisine === cuisine).flatMap(sc => sc.scenes);

  const start = (r: Range) => {
    const list = r === 'all' ? inCuisine : r === 'weak' ? scenesAll.filter(s => save.weakSceneIds.includes(s.id)) : inCuisine.filter(s => s.phase === r);
    setQueue(list);
    setI(0); setPicked(null); setScore(0);
  };

  // 苦手リストから直接開いたとき
  const [auto, setAuto] = useState(initialRange);
  if (auto && !queue) { setAuto(undefined); start(auto); }

  const scene = queue?.[i];
  const choices = useMemo(() => (scene ? shuffle(scene.choices) : []), [scene]);

  if (!queue) {
    const weakN = save.weakSceneIds.length;
    return (
      <div className="screen">
        <header className="sub-head"><button className="icon-btn" onClick={onBack} aria-label="戻る">←</button><h2>練習モード</h2></header>
        <p className="lead">ストーリーなしで、マナーの問題だけを解きます。答えるとすぐに解説が出ます。好感度は変化しません。</p>
        <div className="seg seg-wide" role="tablist" aria-label="料理の種類">
          {(['french', 'washoku'] as Cuisine[]).map(c => (
            <button key={c} role="tab" aria-selected={cuisine === c} className={cuisine === c ? 'on' : ''} onClick={() => setCuisine(c)}>{CUISINE_LABEL[c]}</button>
          ))}
        </div>
        <div className="range-list">
          <button className="btn btn-primary" onClick={() => start('all')}>{CUISINE_LABEL[cuisine]}の全問（{inCuisine.length}問）</button>
          {(Object.keys(PHASE_LABEL) as PhaseType[]).map(p => (
            <button key={p} className="btn btn-ghost" onClick={() => start(p)}>{PHASE_LABEL[p]}（{inCuisine.filter(s => s.phase === p).length}問）</button>
          ))}
          <button className="btn" disabled={weakN === 0} onClick={() => start('weak')}>苦手リストだけ（{weakN}問）</button>
        </div>
      </div>
    );
  }

  if (!scene) {
    return (
      <div className="screen">
        <header className="sub-head"><h2>練習の結果</h2></header>
        <div className="card center">
          <p className="big">{score} / {queue.length}</p>
          <p>{score === queue.length ? '全問正解！ 本番も安心です。' : '◎にならなかった問題は、苦手リストに入りました。'}</p>
        </div>
        <div className="review-actions">
          <button className="btn btn-primary" onClick={() => setQueue(null)}>もう一度</button>
          <button className="btn btn-ghost" onClick={onBack}>タイトルへ</button>
        </div>
      </div>
    );
  }

  const answer = (c: ChoiceOption) => {
    setPicked(c);
    setTapSel(null);
    setTapSelItem(null);
    const ok = c.grade === 'best';
    if (ok) setScore(s => s + 1);
    onResult(scene.id, scene.encyclopediaId, ok);
    if (save.settings.soundEnabled) (ok ? sfx.good : c.grade === 'ok' ? sfx.ok : sfx.bad)();
  };
  const onTap = (id: TableItemId) => { const c = scene.choices.find(x => x.targetItems?.includes(id)); if (c) { setTapSel(c); setTapSelItem(id); } };

  return (
    <div className="screen practice">
      <header className="sub-head">
        <button className="icon-btn" onClick={() => setQueue(null)} aria-label="やめる">✕</button>
        <h2>練習 {i + 1}/{queue.length}</h2>
        <span className="muted">{scenarioOfScene(scene.id)?.label}・{scene.courseName}</span>
      </header>
      <div className="card">
        <p className="narration"><RichText text={scene.promptText} /></p>
        {scene.type === 'table_tap' && (
          <TableArt table={scene.tableId} items={scene.tableItems ?? []} tappable={picked ? [] : scene.choices.flatMap(c => c.targetItems ?? [])}
            selected={picked ? picked.targetItems : tapSelItem ? [tapSelItem] : []} onTap={picked ? undefined : onTap} />
        )}
        {!picked && (scene.type === 'table_tap' ? (
          <div className="tap-confirm">
            <p className="tap-hint">{tapSel ? <>選択中：<b>{positionName(tapSelItem!, scene.tableItems ?? [])}</b></> : '使うカトラリーをタップしてください。'}</p>
            <button className="btn btn-primary" disabled={!tapSel} onClick={() => tapSel && answer(tapSel)}>これに決める</button>
          </div>
        ) : (
          <div className="choices light">
            {choices.map(c => <button key={c.id} className="choice" onClick={() => answer(c)}><RichText text={c.label} /></button>)}
          </div>
        ))}
        {picked && (
          <div className="practice-feedback">
            <p className={`grade-line grade-${picked.grade}`}><span className="grade">{GRADE_MARK[picked.grade]}</span> <RichText text={picked.label} /></p>
            <p className="miss-correct"><b>正しいマナー</b>{scene.explain}</p>
            <p className="miss-reason"><b>理由</b>{scene.reason}</p>
            <button className="btn btn-primary" onClick={() => { setPicked(null); setI(x => x + 1); }}>{i === queue.length - 1 ? '結果を見る' : '次の問題へ'}</button>
          </div>
        )}
      </div>
    </div>
  );
}
