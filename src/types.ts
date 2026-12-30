export type FaceType = 'normal' | 'smile' | 'troubled';
export type QuestionType = 'choice' | 'table_tap' | 'happening' | 'conversation';
export type ParamKey = 'elegance' | 'consideration' | 'composure';
export type PhaseType = 'intro' | 'appetizer' | 'main' | 'after';
export type Grade = 'best' | 'ok' | 'bad'; // ◎ / △ / ×
export type Rank = 'S' | 'A' | 'B' | 'C';
export type CharacterId = 'mio' | 'hina' | 'rei' | 'minato' | 'kaito' | 'shun';
export type Protagonist = 'male' | 'female';
export type Cuisine = 'french' | 'washoku';
export type ScenarioId = 'mio_french' | 'mio_washoku' | 'minato_french' | 'minato_washoku';
export type TableId = 'french' | 'zen' | 'sashimi';

/** テーブルのイラスト上のパーツ */
export type TableItemId =
  | 'fork_appetizer' | 'fork_fish' | 'fork_meat'
  | 'knife_appetizer' | 'spoon_soup' | 'knife_fish' | 'knife_meat'
  | 'dessert' | 'bread' | 'butter_knife' | 'glasses'
  // 和食：お膳と蓋の置き場所
  | 'lid_right_out' | 'lid_left_out' | 'lid_on_dish'
  // 和食：お造りの盛り合わせ
  | 'sashimi_white' | 'sashimi_red' | 'sashimi_shrimp';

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
  tableId?: TableId; // table_tap時の絵（省略時はフレンチのテーブル）
  tableItems?: TableItemId[]; // table_tap時に表示するパーツ
  /** フォークとナイフ（スプーン）を1本ずつ選ぶ問題。両方正解で◎、片方で△、両方違えば× */
  pairTap?: { left: TableItemId[]; right: TableItemId[]; answer: [TableItemId, TableItemId] };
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
  /** このキャラが相手役になる主人公 */
  forProtagonist: Protagonist;
  art: 'mio' | 'minato';
}

/** 1回のディナー（キャラ × お店）のシナリオ */
export interface ScenarioData {
  id: ScenarioId;
  characterId: CharacterId;
  cuisine: Cuisine;
  label: string; // 例：フレンチ編
  venue: string; // 例：フレンチレストラン「ル・プティ・リュバン」
  summary: string;
  intro: string[];
  scenes: SceneData[];
  endingLines: Record<Exclude<Rank, 'C'>, Record<ParamKey, string>> & { C: string };
  endingScenes: Record<Rank, string>;
  stillCaption: string;
  dressColor: string;
}

export interface EndingRule {
  checkpoint: { afterSceneIndex: number; cThreshold: number };
  sThreshold: number;
  aThreshold: number;
  tieBreakOrder: ParamKey[];
}

export interface GlossaryEntry { term: string; reading: string; description: string; }
export interface EncyclopediaEntry { id: string; title: string; cuisine: Cuisine; }

export interface SaveData {
  version: 2;
  clearedEndings: { scenarioId: ScenarioId; characterId: CharacterId; rank: Rank; clearedAt: string }[];
  unlockedStills: ScenarioId[];
  innerVoiceUnlocked: ScenarioId[];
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
