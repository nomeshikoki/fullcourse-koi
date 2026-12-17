import type { TableItemId } from '../types';

/** 振り返り・図鑑で使う、用途つきの名前 */
export const TABLE_ITEM_NAME: Record<TableItemId, string> = {
  fork_appetizer: '前菜用のフォーク',
  fork_fish: '魚用のフォーク',
  fork_meat: '肉用のフォーク',
  knife_appetizer: '前菜用のナイフ',
  spoon_soup: 'スープ用のスプーン',
  knife_fish: '魚用のナイフ（フィッシュスプーン）',
  knife_meat: '肉用のナイフ',
  dessert: 'デザート用のスプーンとフォーク',
  bread: 'パン皿',
  butter_knife: 'バターナイフ',
  glasses: 'グラス',
};

const LEFT: TableItemId[] = ['fork_appetizer', 'fork_fish', 'fork_meat'];
const RIGHT: TableItemId[] = ['knife_appetizer', 'spoon_soup', 'knife_fish', 'knife_meat'];
const KIND: Partial<Record<TableItemId, string>> = { spoon_soup: 'スプーン', knife_fish: '平たいナイフ', knife_meat: 'ギザギザのナイフ', knife_appetizer: 'ナイフ' };

/** プレイ中に見せる、位置だけの名前（用途は答えになるので出さない） */
export function positionName(id: TableItemId, items: TableItemId[]): string {
  const l = LEFT.filter(x => items.includes(x));
  const r = RIGHT.filter(x => items.includes(x));
  if (l.includes(id)) return `左側・外から${l.indexOf(id) + 1}本目のフォーク`;
  if (r.includes(id)) return `右側・外から${r.indexOf(id) + 1}本目の${KIND[id]}`;
  if (id === 'dessert') return 'お皿の奥に横向きに置かれたスプーンとフォーク';
  if (id === 'bread') return '左上の小皿';
  if (id === 'butter_knife') return '左上の小皿にのった小さなナイフ';
  return 'グラス';
}

interface Props {
  items: TableItemId[];
  selected?: TableItemId[];
  tappable?: TableItemId[];
  onTap?: (id: TableItemId) => void;
}

const fork = (x: number) => (
  <g>
    <rect x={x - 2.2} y={150} width={4.4} height={62} rx={2} />
    <rect x={x - 6} y={130} width={12} height={22} rx={5} />
    {[-5, -1.7, 1.7, 5].map(d => <rect key={d} x={x + d - 0.9} y={110} width={1.8} height={24} rx={0.9} />)}
  </g>
);
const knife = (x: number, serrated = false) => (
  <g>
    <rect x={x - 2.5} y={156} width={5} height={58} rx={2.4} />
    <path d={`M${x - 2.5} 158 L${x - 2.5} 112 Q${x + 5} 116 ${x + 4} 140 L${x + 2.5} 158 Z`} />
    {serrated && [0, 1, 2, 3, 4].map(i => <circle key={i} cx={x + 4.3} cy={122 + i * 6} r={1} fill="#f7f1e6" />)}
  </g>
);
const fishKnife = (x: number) => (
  <g>
    <rect x={x - 2.4} y={156} width={4.8} height={58} rx={2.4} />
    <path d={`M${x - 5} 158 L${x - 6} 118 Q${x} 106 ${x + 6} 118 L${x + 5} 158 Z`} />
  </g>
);
const spoon = (x: number) => (
  <g>
    <rect x={x - 2.2} y={146} width={4.4} height={68} rx={2} />
    <ellipse cx={x} cy={128} rx={7.5} ry={14} />
  </g>
);

const HIT: Record<TableItemId, { x: number; y: number; w: number; h: number }> = {
  fork_appetizer: { x: 38, y: 104, w: 24, h: 114 },
  fork_fish: { x: 62, y: 104, w: 24, h: 114 },
  fork_meat: { x: 86, y: 104, w: 24, h: 114 },
  knife_meat: { x: 250, y: 104, w: 24, h: 114 },
  knife_fish: { x: 274, y: 104, w: 24, h: 114 },
  spoon_soup: { x: 298, y: 104, w: 24, h: 114 },
  knife_appetizer: { x: 322, y: 104, w: 26, h: 114 },
  dessert: { x: 138, y: 70, w: 84, h: 30 },
  bread: { x: 26, y: 24, w: 52, h: 48 },
  butter_knife: { x: 24, y: 40, w: 58, h: 14 },
  glasses: { x: 262, y: 14, w: 90, h: 70 },
};

/** テーブルセッティングのイラスト。パーツはタップできる */
export default function TableArt({ items, selected = [], tappable = [], onTap }: Props) {
  const has = (id: TableItemId) => items.includes(id);
  const cls = (id: TableItemId) => `ti ${selected.includes(id) ? 'ti-selected' : ''}`;
  return (
    <svg className="table-art" viewBox="0 0 360 240" role="img" aria-label="テーブルセッティング">
      <defs>
        <radialGradient id="cloth" cx="50%" cy="45%" r="70%">
          <stop offset="0%" stopColor="#fffdf8" />
          <stop offset="100%" stopColor="#efe6d6" />
        </radialGradient>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect x="4" y="4" width="352" height="232" rx="14" fill="url(#cloth)" stroke="#d9cbb3" />
      {/* サービスプレート */}
      <circle cx="180" cy="160" r="58" fill="#fff" stroke="#d8c9ad" strokeWidth="2" />
      <circle cx="180" cy="160" r="44" fill="none" stroke="#c9a45c" strokeWidth="1.2" />
      <g fill="#a9a29a">
        {has('fork_appetizer') && <g className={cls('fork_appetizer')}>{fork(50)}</g>}
        {has('fork_fish') && <g className={cls('fork_fish')}>{fork(74)}</g>}
        {has('fork_meat') && <g className={cls('fork_meat')}>{fork(98)}</g>}
        {has('knife_meat') && <g className={cls('knife_meat')}>{knife(262, true)}</g>}
        {has('knife_fish') && <g className={cls('knife_fish')}>{fishKnife(286)}</g>}
        {has('spoon_soup') && <g className={cls('spoon_soup')}>{spoon(310)}</g>}
        {has('knife_appetizer') && <g className={cls('knife_appetizer')}>{knife(335)}</g>}
        {has('dessert') && (
          <g className={cls('dessert')}>
            <rect x="146" y="76" width="66" height="3.6" rx="1.8" />
            <ellipse cx="146" cy="77.8" rx="9" ry="5" />
            <rect x="150" y="90" width="66" height="3.6" rx="1.8" />
            <rect x="204" y="86" width="16" height="11" rx="4" />
          </g>
        )}
        {has('bread') && (
          <g className={cls('bread')}>
            <circle cx="52" cy="48" r="22" fill="#fff" stroke="#d8c9ad" strokeWidth="1.5" />
            <ellipse cx="54" cy="52" rx="10" ry="7" fill="#d9a066" />
          </g>
        )}
        {has('butter_knife') && (
          <g className={cls('butter_knife')}>
            <rect x="30" y="44" width="46" height="3.4" rx="1.7" />
          </g>
        )}
        {has('glasses') && (
          <g className={cls('glasses')} fill="rgba(200,220,235,0.55)" stroke="#b7c6d1" strokeWidth="1.2">
            <circle cx="286" cy="50" r="13" />
            <circle cx="316" cy="36" r="11" />
            <ellipse cx="330" cy="66" rx="7" ry="10" />
          </g>
        )}
      </g>
      {/* タップ領域 */}
      {onTap && tappable.filter(has).map(id => {
        const h = HIT[id];
        return (
          <rect key={id} x={h.x} y={h.y} width={h.w} height={h.h} rx="6" className="ti-hit"
            role="button" aria-label={positionName(id, items)} data-item={id} tabIndex={0}
            onClick={() => onTap(id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onTap(id); }} />
        );
      })}
    </svg>
  );
}
