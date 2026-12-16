export type FaceType = 'normal' | 'smile' | 'troubled';
export type QuestionType = 'choice' | 'table_tap' | 'happening' | 'conversation';
export type ParamKey = 'elegance' | 'consideration' | 'composure';
export type PhaseType = 'intro' | 'appetizer' | 'main' | 'after';
export type Grade = 'best' | 'ok' | 'bad'; // ◎ / △ / ×
export type Rank = 'S' | 'A' | 'B' | 'C';
export type CharacterId = 'mio' | 'hina' | 'rei';

/** テーブルのイラスト上のパーツ */
export type TableItemId =
  | 'fork_appetizer' | 'fork_fish' | 'fork_meat'
  | 'knife_appetizer' | 'spoon_soup' | 'knife_fish' | 'knife_meat'
  | 'dessert' | 'bread' | 'butter_knife' | 'glasses';

export interface ChoiceOption {
  id: string;
  label: string; // ボタンの文言（table_tap時はパーツ名）
  /** table_tap用：タップすると、この選択肢になるパーツ */
  targetItems?: TableItemId[];
  affection: number;
  params?: Partial<Record<ParamKey, number>>;
  grade: Grade;
  reaction: string; // 相手の表のセリフ
  innerVoice?: string; // 2周目に表示する本音
  face: FaceType;
}

export interface SceneData {
  id: string;
  index: number; // 1〜15
  phase: PhaseType;
  courseName: string;
  type: QuestionType;
  promptText: string; // [[用語]] で用語解説つき
  backgroundId: string;
  tableItems?: TableItemId[]; // table_tap時に表示するパーツ
  timeLimitSec?: number;
  timeoutOption?: ChoiceOption;
  choices: ChoiceOption[];
  explain: string;
  reason: string;
  encyclopediaId: string;
  sourceIds?: string[];
}

export interface CharacterData {
  id: CharacterId;
  name: string;
  reading: string;
  profile: string;
  focusParam: ParamKey;
  available: boolean;
  intro: string[];
  endingLines: Record<Exclude<Rank, 'C'>, Record<ParamKey, string>> & { C: string };
  endingScenes: Record<Rank, string>;
}

export interface EndingRule {
  initialAffection: number;
  checkpoint: { afterSceneIndex: number; cThreshold: number };
  sThreshold: number;
  aThreshold: number;
  tieBreakOrder: ParamKey[];
}

export interface GlossaryEntry { term: string; reading: string; description: string; }
export interface EncyclopediaEntry { id: string; title: string; sceneId: string; }

export interface SaveData {
  version: 1;
  clearedEndings: { characterId: CharacterId; rank: Rank; clearedAt: string }[];
  unlockedStills: CharacterId[];
  innerVoiceUnlocked: CharacterId[];
  weakSceneIds: string[];
  encyclopediaUnlocked: string[];
  settings: { fontScale: 'normal' | 'large'; timerEnabled: boolean; soundEnabled: boolean };
}

/** 1回のプレイで選んだ結果 */
export interface AnswerRecord {
  sceneId: string;
  option: ChoiceOption;
  timedOut: boolean;
}
