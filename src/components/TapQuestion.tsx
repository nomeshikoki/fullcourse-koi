import { useState, type ReactNode } from 'react';
import type { ChoiceOption, Grade, SceneData, TableItemId } from '../types';
import TableArt, { TABLE_ITEM_NAME, positionName } from './TableArt';

/**
 * 絵をタップして答える問題。
 * - pairTap があれば、フォークとナイフ（スプーン）を1本ずつ選んでから決定する
 * - なければ、1か所をタップしてから決定する
 * 絵（art）と操作部分（controls）を別々に返すので、置き場所は呼ぶ側で決める
 */
export function useTapQuestion(scene: SceneData, onAnswer: (option: ChoiceOption) => void, onTap?: () => void): { art: ReactNode; controls: ReactNode } {
  const [single, setSingle] = useState<{ item: TableItemId; option: ChoiceOption } | null>(null);
  const [left, setLeft] = useState<TableItemId | null>(null);
  const [right, setRight] = useState<TableItemId | null>(null);
  const items = scene.tableItems ?? [];
  const pair = scene.pairTap;

  if (pair) {
    const tap = (id: TableItemId) => {
      onTap?.();
      if (pair.left.includes(id)) setLeft(id);
      else if (pair.right.includes(id)) setRight(id);
    };
    const decide = () => {
      if (!left || !right) return;
      const hits = Number(left === pair.answer[0]) + Number(right === pair.answer[1]);
      const grade: Grade = hits === 2 ? 'best' : hits === 1 ? 'ok' : 'bad';
      const tpl = scene.choices.find(c => c.grade === grade)!;
      onAnswer({ ...tpl, label: `${TABLE_ITEM_NAME[left]}と${TABLE_ITEM_NAME[right]}`, targetItems: [left, right] });
      setLeft(null); setRight(null);
    };
    return {
      art: <TableArt table={scene.tableId} wide items={items} tappable={[...pair.left, ...pair.right]} selected={[left, right].filter(Boolean) as TableItemId[]} onTap={tap} />,
      controls: (
        <div className="tap-confirm">
          <div className="pick-row">
            <div className={`pick ${left ? 'on' : ''}`}><span>フォーク</span>{left ? positionName(left, items) : '左側から1本タップ'}</div>
            <div className={`pick ${right ? 'on' : ''}`}><span>ナイフ・スプーン</span>{right ? positionName(right, items) : '右側から1本タップ'}</div>
          </div>
          <button className="btn btn-primary" disabled={!left || !right} onClick={decide}>この2本に決める</button>
        </div>
      ),
    };
  }

  const tappable = scene.choices.flatMap(c => c.targetItems ?? []);
  const tap = (id: TableItemId) => {
    onTap?.();
    const option = scene.choices.find(c => c.targetItems?.includes(id));
    if (option) setSingle({ item: id, option });
  };
  return {
    art: <TableArt table={scene.tableId} items={items} tappable={tappable} selected={single ? [single.item] : []} onTap={tap} />,
    controls: (
      <div className="tap-confirm">
        <p className="tap-hint">{single ? <>選択中：<b>{positionName(single.item, items)}</b></> : '絵の中から、1か所をタップしてください。'}</p>
        <button className="btn btn-primary" disabled={!single} onClick={() => { if (single) { onAnswer(single.option); setSingle(null); } }}>これに決める</button>
      </div>
    ),
  };
}
