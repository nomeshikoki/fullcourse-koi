import type { ParamKey, Rank } from '../types';
import { PARAM_LABEL } from '../data';

export interface ShareInfo {
  characterName: string;
  scenarioLabel: string;
  rank: Rank;
  typeName: string;
  ratios: Record<ParamKey, number>;
}

const RANK_TEXT: Record<Rank, string> = { S: '次のデートの約束！', A: '楽しいディナーだった', B: 'ちょっと惜しかった…', C: 'デザート前に解散…' };

/** 結果のシェア画像（1080×1350）を作る。スチルなどのネタバレは載せない */
export async function makeShareImage(info: ShareInfo): Promise<Blob> {
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d')!;
  await document.fonts?.ready;

  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#3b1219'); bg.addColorStop(1, '#14090c');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // ぼかした光
  for (const [x, y, r, a] of [[180, 220, 160, 0.18], [900, 300, 200, 0.12], [820, 1100, 220, 0.1], [200, 1150, 140, 0.14]]) {
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, `rgba(240,190,120,${a})`); rg.addColorStop(1, 'rgba(240,190,120,0)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
  }
  g.strokeStyle = '#c9a45c'; g.lineWidth = 3; g.strokeRect(48, 48, W - 96, H - 96);

  const serif = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif';
  g.textAlign = 'center';
  g.fillStyle = '#e9d8b4'; g.font = `500 40px ${serif}`;
  g.fillText('フルコースの恋、作法はひとくち分', W / 2, 150);
  g.fillStyle = '#f6eee2'; g.font = `500 46px ${serif}`;
  g.fillText(`${info.scenarioLabel}・${info.characterName}とのディナー`, W / 2, 250);

  g.fillStyle = '#c9a45c'; g.font = `700 300px ${serif}`;
  g.fillText(info.rank, W / 2, 560);
  g.fillStyle = '#f6eee2'; g.font = `500 48px ${serif}`;
  g.fillText(RANK_TEXT[info.rank], W / 2, 650);

  // レーダーチャート
  const keys: ParamKey[] = ['elegance', 'consideration', 'composure'];
  const cx = W / 2, cy = 975, R = 180;
  const pt = (i: number, r: number) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  g.strokeStyle = 'rgba(233,216,180,0.35)'; g.lineWidth = 2;
  for (const f of [0.33, 0.66, 1]) {
    g.beginPath(); keys.forEach((_, i) => { const [x, y] = pt(i, R * f); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.stroke();
  }
  g.beginPath(); keys.forEach((k, i) => { const [x, y] = pt(i, R * Math.max(0.04, info.ratios[k])); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath();
  g.fillStyle = 'rgba(224,86,106,0.45)'; g.fill(); g.strokeStyle = '#e0566a'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#f6eee2'; g.font = `500 38px ${serif}`;
  keys.forEach((k, i) => { const [x, y] = pt(i, R + 60); g.fillText(`${PARAM_LABEL[k]} ${Math.round(info.ratios[k] * 100)}%`, x, y + 12); });

  g.fillStyle = '#e9d8b4'; g.font = `500 44px ${serif}`;
  g.fillText(`あなたは「${info.typeName}」`, W / 2, 1230);

  return new Promise(res => cv.toBlob(b => res(b!), 'image/png'));
}

export async function shareImage(blob: Blob, text: string): Promise<boolean> {
  const file = new File([blob], 'fullcourse-koi-result.png', { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  try {
    if (nav.canShare?.({ files: [file] })) { await nav.share({ files: [file], text }); return true; }
  } catch { /* キャンセルや非対応 */ }
  return false;
}
export const canShareFiles = () => {
  try {
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    return !!nav.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] });
  } catch { return false; }
};

export function xIntentUrl(text: string) {
  const url = location.origin + location.pathname;
  return `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}
