import type { CharacterData, CharacterId, EncyclopediaEntry, EndingRule, GlossaryEntry, SceneData } from '../types';
import mioScenes from './scenes/mio.json';

export const SCENARIOS: Partial<Record<CharacterId, SceneData[]>> = {
  mio: mioScenes as SceneData[],
};

export const ENDING_RULE: EndingRule = {
  initialAffection: 30,
  checkpoint: { afterSceneIndex: 12, cThreshold: 44 },
  sThreshold: 90,
  aThreshold: 70,
  tieBreakOrder: ['consideration', 'composure', 'elegance'],
};

export const PARAM_LABEL = { elegance: '所作', consideration: '気配り', composure: '余裕' } as const;
export const PARAM_TYPE = { elegance: '所作タイプ', consideration: '気配りタイプ', composure: '余裕タイプ' } as const;
export const PHASE_LABEL = { intro: '導入', appetizer: '前菜', main: 'メイン', after: '食後' } as const;

export const CHARACTERS: CharacterData[] = [
  {
    id: 'mio', name: '白石 澪', reading: 'しらいし みお',
    profile: '料理とワインに詳しい、落ち着いた人。高級店にも慣れていて、所作の美しさをよく見ている。',
    focusParam: 'elegance', available: true,
    intro: [
      '金曜日の夜。今日は白石 澪さんとの、初めてのデート。',
      '予約したのは、少し背伸びをしたフレンチレストラン「ル・プティ・リュバン」。',
      '料理にもワインにも詳しい澪さんに、スマートなところを見せたい。',
      '深呼吸をひとつ。重たい扉を開けると、やわらかな明かりが二人を迎えた。',
    ],
    endingLines: {
      S: { elegance: '所作がきれいで、見とれちゃった。また一緒に来たいな。', consideration: 'ずっと私に合わせてくれてたよね。また来たいな。', composure: '慣れてるんだね。一緒にいて楽だった。また来ようね。' },
      A: { elegance: '所作がきれいだった。今日はすごく楽しかった。', consideration: '気を遣ってくれてありがとう。楽しかった。', composure: '落ち着いてて、頼もしかったな。' },
      B: { elegance: '所作はきれいだけど、ちょっと緊張しすぎかな。', consideration: '優しいのは伝わったよ。今日はありがとう。', composure: '堂々としてたね。…細かいところは、また今度ね。' },
      C: '…ごめん、ちょっと急用が。',
    },
    endingScenes: {
      S: '店を出ると、澪さんが少し照れたように言った。「来月、行ってみたいお店があるんだけど…一緒にどう？」次のデートの約束ができた。',
      A: '駅までの帰り道、二人で今日の料理の話をしながら、ゆっくり歩いた。',
      B: '駅の改札で、澪さんは丁寧に頭を下げて帰っていった。',
      C: 'デザートが来る前に、澪さんは席を立ってしまった。テーブルには、手つかずのナプキンが残された。',
    },
  },
  {
    id: 'hina', name: '相沢 陽菜', reading: 'あいざわ ひな',
    profile: '明るいカジュアル派。高級店は少し緊張する。堅すぎず、自然にリードしてくれる人が好き。',
    focusParam: 'composure', available: false, intro: [],
    endingLines: { S: { elegance: '', consideration: '', composure: '' }, A: { elegance: '', consideration: '', composure: '' }, B: { elegance: '', consideration: '', composure: '' }, C: '' },
    endingScenes: { S: '', A: '', B: '', C: '' },
  },
  {
    id: 'rei', name: '一条 玲', reading: 'いちじょう れい',
    profile: '人をよく見ている聞き上手。店員への態度や、さりげない気配りを大切にする。',
    focusParam: 'consideration', available: false, intro: [],
    endingLines: { S: { elegance: '', consideration: '', composure: '' }, A: { elegance: '', consideration: '', composure: '' }, B: { elegance: '', consideration: '', composure: '' }, C: '' },
    endingScenes: { S: '', A: '', B: '', C: '' },
  },
];

export const GLOSSARY: GlossaryEntry[] = [
  { term: 'ギャルソン', reading: 'garçon', description: 'レストランで給仕をする男性スタッフ。女性はセルヴーズとも呼ぶ。' },
  { term: '上座', reading: 'かみざ', description: 'その場で最も良いとされる席。レストランでは入口から遠い奥の席や、ソファ席が上座になることが多い。' },
  { term: 'アミューズ・ブーシュ', reading: 'amuse-bouche', description: 'コースの最初に出る、ひと口サイズの小さな料理。「口を楽しませるもの」という意味。' },
  { term: 'オードブル', reading: 'hors-d’œuvre', description: '前菜のこと。' },
  { term: 'カトラリー', reading: 'cutlery', description: 'ナイフ、フォーク、スプーンなど、食事に使う道具の総称。' },
  { term: 'ポタージュ', reading: 'potage', description: 'スープのこと。日本ではとろみのあるスープを指すことが多い。' },
  { term: 'ポワソン', reading: 'poisson', description: '魚料理のこと。' },
  { term: 'フィッシュスプーン', reading: 'fish spoon', description: '魚料理用の平たいスプーン。ナイフのように身を切り分けたり、ソースをすくったりできる。ソーススプーンとも呼ぶ。' },
  { term: 'ソルベ', reading: 'sorbet', description: 'シャーベットのこと。コースでは肉料理の前に、口の中をさっぱりさせる口直しとして出る。' },
  { term: 'ヴィアンド', reading: 'viande', description: '肉料理のこと。コースのメインになる。' },
  { term: 'デセール', reading: 'dessert', description: 'デザートのこと。' },
  { term: 'ソムリエ', reading: 'sommelier', description: 'ワインの専門知識を持ち、ワイン選びや提供を担当するスタッフ。' },
  { term: 'テイスティング', reading: 'tasting', description: 'ボトルを開けたとき、ワインが傷んでいないかを注文した人が確かめること。好みで替えてもらうためのものではない。' },
];

export const ENCYCLOPEDIA: EncyclopediaEntry[] = [
  { id: 'seat', title: '上座と椅子の座り方', sceneId: 'mio_01a_seat' },
  { id: 'napkin', title: 'ナプキンの広げ方', sceneId: 'mio_02a_napkin_when' },
  { id: 'toast', title: 'グラスの持ち方と乾杯', sceneId: 'mio_03a_glass' },
  { id: 'talk', title: '食事中の会話', sceneId: 'mio_04_talk1' },
  { id: 'cutlery_order', title: 'カトラリーの順番', sceneId: 'mio_05_amuse' },
  { id: 'bread', title: 'パンの食べ方', sceneId: 'mio_06a_bread_when' },
  { id: 'soup', title: 'スープの飲み方', sceneId: 'mio_07a_soup_hot' },
  { id: 'dropped', title: '物を落としたとき', sceneId: 'mio_08_happening_napkin' },
  { id: 'fish', title: '魚料理のカトラリー', sceneId: 'mio_09_fish' },
  { id: 'sorbet', title: 'ソルベ（口直し）', sceneId: 'mio_10_sorbet' },
  { id: 'meat', title: '肉の切り方と食事中のサイン', sceneId: 'mio_11a_meat_cut' },
  { id: 'dessert', title: 'デザートのカトラリー', sceneId: 'mio_13_dessert' },
  { id: 'tasting', title: 'ワインのテイスティング', sceneId: 'mio_14_happening_wine' },
  { id: 'leaving', title: '会計と退店', sceneId: 'mio_15a_check' },
];

export function allScenes(): SceneData[] {
  return Object.values(SCENARIOS).flat() as SceneData[];
}
export function findScene(id: string): SceneData | undefined {
  return allScenes().find(s => s.id === id);
}
