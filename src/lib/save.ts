import type { SaveData, ScenarioId } from '../types';

const KEY = 'fullcourse-koi:save';

export const initialSave = (): SaveData => ({
  version: 2,
  clearedEndings: [],
  unlockedStills: [],
  innerVoiceUnlocked: [],
  weakSceneIds: [],
  encyclopediaUnlocked: [],
  settings: { fontScale: 'normal', timerEnabled: true, soundEnabled: true },
});

/** 古いバージョンのデータを最新に移行する */
function migrate(data: unknown): SaveData {
  const base = initialSave();
  if (!data || typeof data !== 'object') return base;
  const d = data as Record<string, unknown>;
  if (d.version === 1) {
    // version 1 はフレンチ編だけだったので、キャラIDをフレンチ編のシナリオIDに置き換える
    const toScenario = (id: unknown): ScenarioId => (id === 'mio' ? 'mio_french' : id) as ScenarioId;
    const v1 = d as unknown as { clearedEndings?: { characterId: string; rank: string; clearedAt: string }[]; unlockedStills?: string[]; innerVoiceUnlocked?: string[] };
    d.clearedEndings = (v1.clearedEndings ?? []).map(e => ({ ...e, scenarioId: toScenario(e.characterId) }));
    d.unlockedStills = (v1.unlockedStills ?? []).map(toScenario);
    d.innerVoiceUnlocked = (v1.innerVoiceUnlocked ?? []).map(toScenario);
    d.version = 2;
  }
  if (d.version !== 2) return base;
  const v = d as unknown as SaveData;
  return { ...base, ...v, settings: { ...base.settings, ...(v.settings ?? {}) } };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? migrate(JSON.parse(raw)) : initialSave();
  } catch {
    return initialSave();
  }
}

export function writeSave(s: SaveData) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 保存できない環境では何もしない */ }
}

export function clearSave() {
  try { localStorage.removeItem(KEY); } catch { /* noop */ }
}
