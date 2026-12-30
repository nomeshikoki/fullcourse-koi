import type { FaceType } from '../types';

interface Props {
  face?: FaceType;
  silhouette?: boolean;
  dressColor?: string;
  className?: string;
  /** mio：白石 澪、minato：朝倉 湊 */
  variant?: 'mio' | 'minato';
}

/** 立ち絵（SVGで描いたオリジナルのイラスト）。澪と湊は顔の描き方を共通にし、髪と服を描き分ける */
export default function CharacterArt({ face = 'normal', silhouette = false, dressColor = '#1f2a44', className, variant = 'mio' }: Props) {
  const m = variant === 'minato';
  const name = m ? '朝倉 湊' : '白石 澪';
  const c = silhouette
    ? { hair: '#2a2230', hairHi: '#2a2230', skin: '#2a2230', dress: '#2a2230', line: '#2a2230', eye: '#2a2230', cheek: 'transparent', pearl: '#2a2230', gold: '#2a2230' }
    : { hair: '#2f2226', hairHi: '#4a3338', skin: '#f6dfd0', dress: dressColor, line: '#7a4b45', eye: '#2b1e22', cheek: '#f2a7a0', pearl: '#fbf6ee', gold: '#c9a45c' };
  return (
    <svg className={className} viewBox="0 0 200 250" role="img" aria-label={silhouette ? '未公開のキャラクター' : `${name}（${face === 'smile' ? '笑顔' : face === 'troubled' ? '困り顔' : '普通'}）`}>
      {/* 後ろ髪 */}
      {m
        ? <path d="M58 98 C54 52 146 52 142 98 L144 114 C138 120 62 120 56 114 Z" fill={c.hair} />
        : <path d="M52 92 C50 40 150 40 148 92 L152 160 C140 172 60 172 48 160 Z" fill={c.hair} />}
      {/* 首と体 */}
      <rect x={m ? 86 : 88} y="132" width={m ? 28 : 24} height="30" rx="8" fill={c.skin} />
      <path d={m ? 'M24 250 C26 188 56 166 100 164 C144 166 174 188 176 250 Z' : 'M30 250 C32 190 60 168 100 166 C140 168 168 190 170 250 Z'} fill={c.dress} />
      {m ? (
        <g>
          {/* シャツとジャケットの襟 */}
          <path d="M80 166 L100 206 L120 166 C112 162 88 162 80 166 Z" fill={silhouette ? c.dress : '#f4f3ef'} />
          {!silhouette && <path d="M88 164 L100 178 L112 164" fill="none" stroke="#d9d6cc" strokeWidth="2" />}
          {!silhouette && <path d="M80 166 L100 206 L90 214 L66 178 Z" fill="rgba(0,0,0,0.22)" />}
          {!silhouette && <path d="M120 166 L100 206 L110 214 L134 178 Z" fill="rgba(0,0,0,0.22)" />}
        </g>
      ) : (
        <path d="M78 168 L100 196 L122 168 C114 164 86 164 78 168 Z" fill={c.skin} />
      )}
      {/* パールのネックレス */}
      {!silhouette && !m && [0, 1, 2, 3, 4, 5, 6].map(i => {
        const a = Math.PI * (0.15 + (i * 0.7) / 6);
        return <circle key={i} cx={100 - Math.cos(a) * 20} cy={166 + Math.sin(a) * 14} r="2.6" fill={c.pearl} stroke="#e3d8c8" strokeWidth="0.6" />;
      })}
      {/* 顔 */}
      {m && <ellipse cx="63" cy="104" rx="6" ry="9" fill={c.skin} />}
      {m && <ellipse cx="137" cy="104" rx="6" ry="9" fill={c.skin} />}
      <ellipse cx="100" cy="98" rx={m ? 36 : 38} ry={m ? 43 : 44} fill={c.skin} />
      {/* イヤリング */}
      {!m && <circle cx="62" cy="112" r="3" fill={c.gold} />}
      {!m && <circle cx="138" cy="112" r="3" fill={c.gold} />}
      {/* 前髪 */}
      {m
        ? <path d="M62 96 C56 56 84 42 104 44 C130 46 146 62 140 96 C136 80 128 70 116 64 C108 72 94 74 82 70 C74 76 68 84 62 96 Z" fill={c.hair} />
        : <path d="M60 92 C58 56 82 46 104 48 C128 50 144 64 142 92 C134 76 122 66 108 64 C112 72 110 78 106 82 C100 70 88 64 74 70 C68 76 64 84 60 92 Z" fill={c.hair} />}
      {!silhouette && <path d={m ? 'M84 54 C96 48 114 48 126 56' : 'M86 56 C96 52 112 52 122 58'} stroke={c.hairHi} strokeWidth="3" fill="none" strokeLinecap="round" />}

      {!silhouette && (
        <g>
          {/* 眉 */}
          {face === 'troubled' ? (
            <>
              <path d="M74 84 L90 80" stroke={c.line} strokeWidth="2" strokeLinecap="round" />
              <path d="M110 80 L126 84" stroke={c.line} strokeWidth="2" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M74 82 Q82 78 90 81" stroke={c.line} strokeWidth={m ? 3 : 2} fill="none" strokeLinecap="round" />
              <path d="M110 81 Q118 78 126 82" stroke={c.line} strokeWidth={m ? 3 : 2} fill="none" strokeLinecap="round" />
            </>
          )}
          {/* 目 */}
          {face === 'smile' ? (
            <>
              <path d="M74 98 Q82 90 90 98" stroke={c.eye} strokeWidth="3" fill="none" strokeLinecap="round" />
              <path d="M110 98 Q118 90 126 98" stroke={c.eye} strokeWidth="3" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx="82" cy={face === 'troubled' ? 98 : 97} rx="6" ry={face === 'troubled' ? 6 : 7.5} fill={c.eye} />
              <ellipse cx="118" cy={face === 'troubled' ? 98 : 97} rx="6" ry={face === 'troubled' ? 6 : 7.5} fill={c.eye} />
              <circle cx="84" cy="94" r="2" fill="#fff" />
              <circle cx="120" cy="94" r="2" fill="#fff" />
              <path d="M74 90 Q82 86 90 90" stroke={c.eye} strokeWidth="1.6" fill="none" />
              <path d="M110 90 Q118 86 126 90" stroke={c.eye} strokeWidth="1.6" fill="none" />
            </>
          )}
          {/* 頬 */}
          <ellipse cx="74" cy="112" rx="7" ry="4" fill={c.cheek} opacity={(face === 'smile' ? 0.6 : 0.3) * (m ? 0.4 : 1)} />
          <ellipse cx="126" cy="112" rx="7" ry="4" fill={c.cheek} opacity={(face === 'smile' ? 0.6 : 0.3) * (m ? 0.4 : 1)} />
          {/* 口 */}
          {face === 'smile' && <path d="M90 118 Q100 128 110 118" stroke="#b5565a" strokeWidth="2.4" fill="#e98c8c" strokeLinecap="round" />}
          {face === 'normal' && <path d="M93 121 Q100 125 107 121" stroke="#b5565a" strokeWidth="2.2" fill="none" strokeLinecap="round" />}
          {face === 'troubled' && <path d="M92 123 Q96 119 100 122 Q104 125 108 121" stroke="#b5565a" strokeWidth="2.2" fill="none" strokeLinecap="round" />}
          {face === 'troubled' && <path d="M136 74 q4 6 0 10 q-4 -4 0 -10" fill="#9fd0f0" opacity="0.8" />}
        </g>
      )}
    </svg>
  );
}
