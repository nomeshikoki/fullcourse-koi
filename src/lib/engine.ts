import type { AnswerRecord, ParamKey, Rank, SceneData } from '../types';
import { ENDING_RULE } from '../data';

export const PARAM_KEYS: ParamKey[] = ['elegance', 'consideration', 'composure'];

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 好感度の初期値。全問◎でちょうど100になるよう、シナリオごとに自動で決める */
export function initialAffection(scenes: SceneData[]): number {
  return 100 - scenes.reduce((t, s) => t + Math.max(...s.choices.filter(c => c.grade === 'best').map(c => c.affection)), 0);
}

/** 途中では上限・下限で切らない生の好感度 */
export function rawAffection(answers: AnswerRecord[], initial: number): number {
  return answers.reduce((t, r) => t + r.option.affection, initial);
}
export const clamp = (v: number) => Math.max(0, Math.min(100, v));

export function paramTotals(answers: AnswerRecord[]): Record<ParamKey, number> {
  const t: Record<ParamKey, number> = { elegance: 0, consideration: 0, composure: 0 };
  for (const r of answers) for (const k of PARAM_KEYS) t[k] += r.option.params?.[k] ?? 0;
  return t;
}

/** そのルートで獲得できる各パラメータの最大値（シナリオから自動計算） */
export function paramMax(scenes: SceneData[]): Record<ParamKey, number> {
  const m: Record<ParamKey, number> = { elegance: 0, consideration: 0, composure: 0 };
  for (const s of scenes) for (const k of PARAM_KEYS) {
    m[k] += Math.max(0, ...s.choices.map(c => c.params?.[k] ?? 0));
  }
  return m;
}

/** 割合（0〜1、マイナスは0） */
export function paramRatios(answers: AnswerRecord[], scenes: SceneData[]): Record<ParamKey, number> {
  const tot = paramTotals(answers), max = paramMax(scenes);
  const r = {} as Record<ParamKey, number>;
  for (const k of PARAM_KEYS) r[k] = max[k] > 0 ? Math.max(0, Math.min(1, tot[k] / max[k])) : 0;
  return r;
}

export function dominantParam(ratios: Record<ParamKey, number>): ParamKey {
  let best: ParamKey = ENDING_RULE.tieBreakOrder[0];
  for (const k of ENDING_RULE.tieBreakOrder) if (ratios[k] > ratios[best]) best = k;
  return best;
}

/** 中間判定：場面12の最後の問題を終えた時点で、Cなら true */
export function failsCheckpoint(answers: AnswerRecord[], initial: number, sceneIndex: number, nextSceneIndex: number | undefined): boolean {
  return sceneIndex === ENDING_RULE.checkpoint.afterSceneIndex && nextSceneIndex !== sceneIndex
    && rawAffection(answers, initial) <= ENDING_RULE.checkpoint.cThreshold;
}

export function finalRank(answers: AnswerRecord[], initial: number): Exclude<Rank, 'C'> {
  const v = clamp(rawAffection(answers, initial));
  if (v >= ENDING_RULE.sThreshold) return 'S';
  if (v >= ENDING_RULE.aThreshold) return 'A';
  return 'B';
}

/** ハートの数（0〜5、半分刻み） */
export function hearts(raw: number): number {
  return Math.round((clamp(raw) / 20) * 2) / 2;
}

export const GRADE_MARK = { best: '◎', ok: '△', bad: '×' } as const;
