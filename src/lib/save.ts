import type { SaveData } from '../types';

const KEY = 'fullcourse-koi:save';

export const initialSave = (): SaveData => ({
  version: 1,
  clearedEndings: [],
  unlockedStills: [],
  innerVoiceUnlocked: [],
  weakSceneIds: [],
  encyclopediaUnlocked: [],
  settings: { fontScale: 'normal', timerEnabled: true, soundEnabled: true },
});

/** 古いバージョンのデータを最新に移行する（今はversion 1のみ） */
function migrate(data: unknown): SaveData {
  const base = initialSave();
  if (!data || typeof data !== 'object') return base;
  const d = data as Partial<SaveData>;
  if (d.version !== 1) return base;
  return { ...base, ...d, settings: { ...base.settings, ...(d.settings ?? {}) } };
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
