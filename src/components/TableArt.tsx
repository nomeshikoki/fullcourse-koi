import type { TableId, TableItemId } from '../types';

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
  lid_right_out: 'お膳の右の外側',
  lid_left_out: 'お膳の左の外側',
  lid_on_dish: '奥の器の上',
  sashimi_white: '左手前の白身（鯛）',
  sashimi_red: '奥の赤身（まぐろ）',
  sashimi_shrimp: '右手前のえび',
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
  if (id === 'lid_right_out') return 'お膳の右の外側';
  if (id === 'lid_left_out') return 'お膳の左の外側';
  if (id === 'lid_on_dish') return '奥の器の上';
  if (id === 'sashimi_white') return '左手前の白い刺身';
  if (id === 'sashimi_red') return '奥の赤い刺身';
  if (id === 'sashimi_shrimp') return '右手前のえび';
  return 'グラス';
}

interface Props {
  table?: TableId;
  wide?: boolean;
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

/** カトラリーのx座標。wide はカトラリーを選ぶ問題用で、間隔を広げて当たり判定を大きくする */
const CUTLERY_X = {
  normal: { fork_appetizer: 50, fork_fish: 74, fork_meat: 98, knife_meat: 262, knife_fish: 286, spoon_soup: 310, knife_appetizer: 335 },
  wide: { fork_appetizer: 24, fork_fish: 62, fork_meat: 100, knife_meat: 232, knife_fish: 266, spoon_soup: 300, knife_appetizer: 334 },
} as const;
type CutleryId = keyof typeof CUTLERY_X.normal;
const isCutlery = (id: TableItemId): id is CutleryId => id in CUTLERY_X.normal;
function hitOf(id: TableItemId, wide: boolean) {
  if (wide && isCutlery(id)) {
    const w = id.startsWith('fork') ? 38 : 34;
    return { x: CUTLERY_X.wide[id] - w / 2, y: 100, w, h: 122 };
  }
  return HIT[id];
}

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
  lid_right_out: { x: 290, y: 108, w: 64, h: 112 },
  lid_left_out: { x: 6, y: 108, w: 64, h: 112 },
  lid_on_dish: { x: 144, y: 46, w: 72, h: 70 },
  sashimi_white: { x: 74, y: 112, w: 92, h: 66 },
  sashimi_red: { x: 150, y: 52, w: 100, h: 62 },
  sashimi_shrimp: { x: 206, y: 116, w: 92, h: 66 },
};

/** 和食：お膳（椀の蓋の置き場所を選ぶ） */
function ZenArt({ placed }: { placed?: TableItemId }) {
  const lidAt: Partial<Record<TableItemId, [number, number]>> = { lid_right_out: [322, 165], lid_left_out: [38, 165], lid_on_dish: [180, 78] };
  const lid = placed ? lidAt[placed] : undefined;
  return (
    <g>
      <defs>
        <linearGradient id="tatami" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d9d4a2" /><stop offset="1" stopColor="#c3bc85" /></linearGradient>
        <linearGradient id="urushi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a2219" /><stop offset="1" stopColor="#4a160f" /></linearGradient>
      </defs>
      <rect x="4" y="4" width="352" height="232" rx="12" fill="url(#tatami)" stroke="#a79f68" />
      {Array.from({ length: 22 }).map((_, i) => <line key={i} x1={14 + i * 16} y1="8" x2={14 + i * 16} y2="232" stroke="#b9b27b" strokeWidth="0.6" opacity="0.5" />)}
      <rect x="4" y="4" width="352" height="9" fill="#3d4a2c" opacity="0.85" />
      {/* 置き場所の候補（点線） */}
      <rect x="292" y="112" width="60" height="104" rx="10" fill="none" stroke="#7a6a44" strokeDasharray="4 4" opacity="0.6" />
      <rect x="8" y="112" width="60" height="104" rx="10" fill="none" stroke="#7a6a44" strokeDasharray="4 4" opacity="0.6" />
      {/* お膳 */}
      <rect x="76" y="28" width="208" height="196" rx="10" fill="url(#urushi)" />
      <rect x="84" y="36" width="192" height="180" rx="7" fill="none" stroke="#9a4a33" strokeWidth="1.2" />
      {/* 向付の器（奥） */}
      <ellipse cx="180" cy="82" rx="34" ry="28" fill="#f3efe6" stroke="#b9a98a" strokeWidth="1.5" />
      <ellipse cx="180" cy="80" rx="24" ry="18" fill="none" stroke="#3b5a8a" strokeWidth="1.2" opacity="0.6" />
      <path d="M168 84 q6 -10 14 -2 q6 -8 12 2" fill="#e9a6a0" />
      {/* ご飯茶碗（左手前） */}
      <ellipse cx="128" cy="163" rx="30" ry="22" fill="#f6f1e6" stroke="#cdbf9f" strokeWidth="1.5" />
      <ellipse cx="128" cy="158" rx="22" ry="12" fill="#fffdf8" />
      <path d="M100 168 q28 14 56 0" fill="none" stroke="#3b5a8a" strokeWidth="1.4" opacity="0.6" />
      {/* 汁椀（右手前・蓋を外したところ） */}
      <ellipse cx="232" cy="163" rx="30" ry="22" fill="#2a1512" />
      <ellipse cx="232" cy="159" rx="23" ry="14" fill="#7a2a22" />
      <ellipse cx="232" cy="160" rx="19" ry="10" fill="#c8a46a" />
      <circle cx="228" cy="158" r="3" fill="#6a8a4a" />
      {/* 箸と箸置き */}
      <rect x="112" y="201" width="20" height="8" rx="3" fill="#c9a45c" />
      <rect x="118" y="199" width="140" height="3" rx="1.5" fill="#3a2418" />
      <rect x="118" y="204" width="140" height="3" rx="1.5" fill="#3a2418" />
      {/* 置いた蓋 */}
      {lid && (
        <g>
          <ellipse cx={lid[0]} cy={lid[1]} rx="26" ry="18" fill="#2a1512" stroke="#c9a45c" strokeWidth="2.5" />
          <ellipse cx={lid[0]} cy={lid[1]} rx="19" ry="12" fill="#7a2a22" />
        </g>
      )}
    </g>
  );
}

/** 和食：お造りの盛り合わせ */
function SashimiArt({ placed }: { placed?: TableItemId }) {
  const ring = placed ? HIT[placed] : undefined;
  return (
    <g>
      <rect x="4" y="4" width="352" height="232" rx="12" fill="#e9dcc3" stroke="#cdbb98" />
      {Array.from({ length: 9 }).map((_, i) => <line key={i} x1="4" y1={20 + i * 26} x2="356" y2={14 + i * 26} stroke="#d8c7a6" strokeWidth="1" />)}
      {/* 器 */}
      <ellipse cx="180" cy="128" rx="152" ry="98" fill="#f4f0e6" stroke="#2f4f7f" strokeWidth="3" />
      <ellipse cx="180" cy="128" rx="138" ry="86" fill="none" stroke="#2f4f7f" strokeWidth="1" strokeDasharray="2 5" opacity="0.6" />
      {/* けん（大根）と大葉 */}
      {Array.from({ length: 18 }).map((_, i) => <path key={i} d={`M${150 + i * 3.4} 104 q${(i % 3) - 1} -26 ${(i % 5) - 2} -44`} stroke="#ffffff" strokeWidth="2" fill="none" />)}
      <path d="M150 100 q-20 -30 10 -52 q30 10 20 52 z" fill="#4f8a3a" />
      <path d="M152 98 q4 -24 10 -46" stroke="#3a6a2a" strokeWidth="1" fill="none" />
      {/* 赤身（まぐろ） */}
      {[0, 1, 2].map(i => <rect key={i} x={184 + i * 16} y={62 + i * 3} width="22" height="40" rx="5" fill="#b3202e" stroke="#7a1420" strokeWidth="1" transform={`rotate(${8 + i * 4} ${195 + i * 16} 82)`} />)}
      {/* 白身（鯛） */}
      {[0, 1, 2].map(i => <path key={i} d={`M${90 + i * 20} 168 q8 -34 26 -40 q6 30 -10 42 z`} fill="#f7e9e3" stroke="#e9a6a0" strokeWidth="2" />)}
      {/* えび */}
      {[0, 1].map(i => (
        <g key={i} transform={`translate(${226 + i * 30} ${130 + i * 6}) rotate(${-10 + i * 14})`}>
          <path d="M4 34 C-6 18 6 0 26 2 C36 4 38 16 30 22 C22 28 14 30 4 34 Z" fill="#f7a072" stroke="#d9603a" strokeWidth="1.5" />
          {[0, 1, 2, 3].map(k => <path key={k} d={`M${8 + k * 6} ${28 - k * 5} q6 -6 10 0`} stroke="#fff3ea" strokeWidth="2.2" fill="none" />)}
          <path d="M28 4 l10 -8 l2 10 z" fill="#e2643c" />
        </g>
      ))}
      {/* わさび */}
      <path d="M168 186 q8 -14 16 0 z" fill="#8bbf5a" stroke="#6a9a3e" />
      {ring && <rect x={ring.x} y={ring.y} width={ring.w} height={ring.h} rx="12" fill="none" stroke="#c9a45c" strokeWidth="3" filter="url(#glow)" />}
    </g>
  );
}

/** テーブルセッティングのイラスト。パーツはタップできる */
export default function TableArt({ table = 'french', wide = false, items, selected = [], tappable = [], onTap }: Props) {
  const has = (id: TableItemId) => items.includes(id);
  const X = wide ? CUTLERY_X.wide : CUTLERY_X.normal;
  const plateR = wide ? 44 : 58;
  const cls = (id: TableItemId) => `ti ${selected.includes(id) ? 'ti-selected' : ''}`;
  return (
    <svg className="table-art" viewBox="0 0 360 240" role="img" aria-label={table === 'french' ? 'テーブルセッティング' : table === 'zen' ? 'お膳' : 'お造りの盛り合わせ'}>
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
      {table === 'zen' && <ZenArt placed={selected[0]} />}
      {table === 'sashimi' && <SashimiArt placed={selected[0]} />}
      {table === 'french' && (<>
      <rect x="4" y="4" width="352" height="232" rx="14" fill="url(#cloth)" stroke="#d9cbb3" />
      {/* サービスプレート */}
      <circle cx="180" cy="160" r={plateR} fill="#fff" stroke="#d8c9ad" strokeWidth="2" />
      <circle cx="180" cy="160" r={plateR - 14} fill="none" stroke="#c9a45c" strokeWidth="1.2" />
      <g fill="#a9a29a">
        {has('fork_appetizer') && <g className={cls('fork_appetizer')}>{fork(X.fork_appetizer)}</g>}
        {has('fork_fish') && <g className={cls('fork_fish')}>{fork(X.fork_fish)}</g>}
        {has('fork_meat') && <g className={cls('fork_meat')}>{fork(X.fork_meat)}</g>}
        {has('knife_meat') && <g className={cls('knife_meat')}>{knife(X.knife_meat, true)}</g>}
        {has('knife_fish') && <g className={cls('knife_fish')}>{fishKnife(X.knife_fish)}</g>}
        {has('spoon_soup') && <g className={cls('spoon_soup')}>{spoon(X.spoon_soup)}</g>}
        {has('knife_appetizer') && <g className={cls('knife_appetizer')}>{knife(X.knife_appetizer)}</g>}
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
      </>)}
      {/* タップ領域 */}
      {onTap && tappable.filter(has).map(id => {
        const h = hitOf(id, wide);
        return (
          <rect key={id} x={h.x} y={h.y} width={h.w} height={h.h} rx="6" className="ti-hit"
            role="button" aria-label={positionName(id, items)} data-item={id} tabIndex={0}
            onClick={() => onTap(id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onTap(id); }} />
        );
      })}
    </svg>
  );
}
