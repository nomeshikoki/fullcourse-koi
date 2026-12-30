import type { CharacterData, EncyclopediaEntry, EndingRule, GlossaryEntry, ScenarioData, ScenarioId, SceneData } from '../types';
import mioFrench from './scenes/mio.json';
import mioWashoku from './scenes/mio_washoku.json';
import minatoFrench from './scenes/minato.json';
import minatoWashoku from './scenes/minato_washoku.json';

export const ENDING_RULE: EndingRule = {
  checkpoint: { afterSceneIndex: 12, cThreshold: 44 },
  sThreshold: 90,
  aThreshold: 70,
  tieBreakOrder: ['consideration', 'composure', 'elegance'],
};

export const PARAM_LABEL = { elegance: '所作', consideration: '気配り', composure: '余裕' } as const;
export const PARAM_TYPE = { elegance: '所作タイプ', consideration: '気配りタイプ', composure: '余裕タイプ' } as const;
export const PHASE_LABEL = { intro: '導入', appetizer: '前菜', main: 'メイン', after: '食後' } as const;
export const CUISINE_LABEL = { french: 'フレンチ', washoku: '和食' } as const;

export const CHARACTERS: CharacterData[] = [
  { id: 'mio', name: '白石 澪', reading: 'しらいし みお', profile: '料理とワインに詳しい、落ち着いた人。高級店にも慣れていて、所作の美しさをよく見ている。', focusParam: 'elegance', available: true, forProtagonist: 'male', art: 'mio' },
  { id: 'hina', name: '相沢 陽菜', reading: 'あいざわ ひな', profile: '明るいカジュアル派。高級店は少し緊張する。堅すぎず、自然にリードしてくれる人が好き。', focusParam: 'composure', available: false, forProtagonist: 'male', art: 'mio' },
  { id: 'rei', name: '一条 玲', reading: 'いちじょう れい', profile: '人をよく見ている聞き上手。店員への態度や、さりげない気配りを大切にする。', focusParam: 'consideration', available: false, forProtagonist: 'male', art: 'mio' },
  { id: 'minato', name: '朝倉 湊', reading: 'あさくら みなと', profile: '料理好きで穏やかな人。食事の時間を大切にし、相手が心地よく過ごせているかをよく見ている。', focusParam: 'consideration', available: true, forProtagonist: 'female', art: 'minato' },
  { id: 'kaito', name: '篠宮 海斗', reading: 'しのみや かいと', profile: 'ワインと旅行が好きな、明るい社交家。会話を楽しむ余裕のある人に惹かれる。', focusParam: 'composure', available: false, forProtagonist: 'female', art: 'minato' },
  { id: 'shun', name: '柊 駿', reading: 'ひいらぎ しゅん', profile: '老舗料亭の跡取り。礼儀作法にくわしく、所作の美しさを重視する。', focusParam: 'elegance', available: false, forProtagonist: 'female', art: 'minato' },
];

export const SCENARIOS: ScenarioData[] = [
  {
    id: 'mio_french', characterId: 'mio', cuisine: 'french', label: 'フレンチ編',
    venue: 'フレンチレストラン「ル・プティ・リュバン」',
    summary: '初めてのデート。少し背伸びをした高級フレンチのフルコース。',
    intro: [
      '金曜日の夜。今日は白石 澪さんとの、初めてのデート。',
      '予約したのは、少し背伸びをしたフレンチレストラン「ル・プティ・リュバン」。',
      '料理にもワインにも詳しい澪さんに、スマートなところを見せたい。',
      '深呼吸をひとつ。重たい扉を開けると、やわらかな明かりが二人を迎えた。',
    ],
    scenes: mioFrench as SceneData[],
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
    stillCaption: '「来月、行ってみたいお店があるんだけど…一緒にどう？」',
    dressColor: '#1f2a44',
  },
  {
    id: 'mio_washoku', characterId: 'mio', cuisine: 'washoku', label: '和食編',
    venue: '料亭「月白（つきしろ）」',
    summary: '2回目のデート。川沿いの料亭で、会席料理をいただく。',
    intro: [
      'ひと月後。今日は澪さんとの、2回目のデート。',
      '選んだのは、川沿いにある料亭「月白（つきしろ）」。',
      '和食は毎日食べているのに、改まった席となると、急に自信がなくなる。',
      '打ち水のされた石畳を抜けると、仲居さんが静かに出迎えてくれた。',
    ],
    scenes: mioWashoku as SceneData[],
    endingLines: {
      S: { elegance: '所作がきれいで、和室がよく似合ってた。また来ようね。', consideration: '女将さんへの気配りまで素敵だった。また来ようね。', composure: '落ち着いてて、一緒にいて安心した。また来ようね。' },
      A: { elegance: '箸づかいがきれいだったね。楽しかった。', consideration: 'いろいろ気遣ってくれてありがとう。楽しかった。', composure: '和食の席にも慣れてるんだね。楽しかった。' },
      B: { elegance: '所作はきれいだけど、少し緊張してたね。', consideration: '優しいのは伝わったよ。今日はありがとう。', composure: '堂々としてたね。…細かいところは、また今度ね。' },
      C: '…ごめん、今日はこれで失礼するね。',
    },
    endingScenes: {
      S: '店を出て川沿いを歩いていると、澪さんが笑って言った。「次は、私のお気に入りのお店を案内するね」',
      A: '夜の川沿いを、二人で今日の器の話をしながら、ゆっくり歩いて帰った。',
      B: '店の前で、澪さんは丁寧にお辞儀をして帰っていった。',
      C: '水菓子が出る前に、澪さんは席を立ってしまった。お膳には、手つかずの黒文字が残された。',
    },
    stillCaption: '「次は、私のお気に入りのお店を案内するね」',
    dressColor: '#5a2d45',
  },
  {
    id: 'minato_french', characterId: 'minato', cuisine: 'french', label: 'フレンチ編',
    venue: 'フレンチレストラン「ル・プティ・リュバン」',
    summary: '初めてのデート。湊さんが予約してくれた、高級フレンチのフルコース。',
    intro: [
      '金曜日の夜。今日は朝倉 湊さんとの、初めてのデート。',
      '湊さんが予約してくれたのは、少し背伸びをしたフレンチレストラン「ル・プティ・リュバン」。',
      '料理好きの湊さんの前で、自然にスマートに振る舞いたい。',
      '重たい扉を開けた湊さんが、「どうぞ」と先に通してくれた。',
    ],
    scenes: minatoFrench as SceneData[],
    endingLines: {
      S: { elegance: '所作がきれいで、つい見とれてた。また一緒に来たいな。', consideration: 'ずっと僕に合わせてくれてたよね。また来よう。', composure: '一緒にいて、すごく楽だった。また来よう。' },
      A: { elegance: '所作がきれいだった。今日はすごく楽しかった。', consideration: '気を遣ってくれてありがとう。楽しかった。', composure: '落ち着いてて、頼もしかったな。' },
      B: { elegance: '所作はきれいだけど、ちょっと緊張してたかな。', consideration: '優しいのは伝わったよ。今日はありがとう。', composure: '堂々としてたね。…細かいところは、また今度。' },
      C: '…ごめん、ちょっと急用ができて。',
    },
    endingScenes: {
      S: '店を出ると、湊さんが少し照れたように言った。「来月、行ってみたい店があるんだけど…一緒にどう？」次のデートの約束ができた。',
      A: '駅までの帰り道、二人で今日の料理の話をしながら、ゆっくり歩いた。',
      B: '駅の改札で、湊さんは丁寧に頭を下げて帰っていった。',
      C: 'デザートが来る前に、湊さんは席を立ってしまった。テーブルには、手つかずのナプキンが残された。',
    },
    stillCaption: '「来月、行ってみたい店があるんだけど…一緒にどう？」',
    dressColor: '#2b3348',
  },
  {
    id: 'minato_washoku', characterId: 'minato', cuisine: 'washoku', label: '和食編',
    venue: '料亭「月白（つきしろ）」',
    summary: '2回目のデート。川沿いの料亭で、会席料理をいただく。',
    intro: [
      'ひと月後。今日は湊さんとの、2回目のデート。',
      '選んだのは、川沿いにある料亭「月白（つきしろ）」。',
      '改まった和食の席は久しぶりで、少し緊張する。',
      '打ち水のされた石畳を抜けると、仲居さんが静かに出迎えてくれた。',
    ],
    scenes: minatoWashoku as SceneData[],
    endingLines: {
      S: { elegance: '所作がきれいで、和室がよく似合ってた。また来よう。', consideration: '女将さんへの気配りまで素敵だった。また来よう。', composure: '落ち着いてて、一緒にいて安心した。また来よう。' },
      A: { elegance: '箸づかいがきれいだったね。楽しかった。', consideration: 'いろいろ気遣ってくれてありがとう。楽しかった。', composure: '和食の席にも慣れてるんだね。楽しかった。' },
      B: { elegance: '所作はきれいだけど、少し緊張してたね。', consideration: '優しいのは伝わったよ。今日はありがとう。', composure: '堂々としてたね。…細かいところは、また今度。' },
      C: '…ごめん、今日はこれで失礼するね。',
    },
    endingScenes: {
      S: '店を出て川沿いを歩いていると、湊さんが笑って言った。「次は、僕のお気に入りの店を案内するよ」',
      A: '夜の川沿いを、二人で今日の器の話をしながら、ゆっくり歩いて帰った。',
      B: '店の前で、湊さんは丁寧にお辞儀をして帰っていった。',
      C: '水菓子が出る前に、湊さんは席を立ってしまった。お膳には、手つかずの黒文字が残された。',
    },
    stillCaption: '「次は、僕のお気に入りの店を案内するよ」',
    dressColor: '#3a3a3a',
  },
];

export const findScenario = (id: ScenarioId) => SCENARIOS.find(s => s.id === id)!;
export const scenarioOfScene = (sceneId: string) => SCENARIOS.find(s => s.scenes.some(x => x.id === sceneId));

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
  { term: '仲居さん', reading: 'なかいさん', description: '料亭や旅館で、客の案内や料理の配膳をする係の人。' },
  { term: '床の間', reading: 'とこのま', description: '和室の一角を一段高くし、掛け軸や花を飾る場所。床の間の前が上座になる。' },
  { term: '先付', reading: 'さきづけ', description: '会席料理の最初に出る、小さな酒の肴。フレンチのアミューズにあたる。' },
  { term: '椀物', reading: 'わんもの', description: '蓋つきのお椀で出る吸い物。会席料理の中心となる一品。' },
  { term: '向付', reading: 'むこうづけ', description: 'お膳の向こう側（奥）に置かれる料理。多くはお造り（刺身）。' },
  { term: '焼物', reading: 'やきもの', description: '焼き魚などの焼いた料理。' },
  { term: '揚物', reading: 'あげもの', description: '天ぷらなどの揚げた料理。' },
  { term: '懐紙', reading: 'かいし', description: '懐に入れて持ち歩く和紙。口元や器を拭いたり、食べ残しを包んだりするのに使う。' },
  { term: '止椀', reading: 'とめわん', description: 'ご飯と一緒に出る、最後の汁物（味噌汁など）。' },
  { term: '香の物', reading: 'こうのもの', description: '漬物のこと。' },
  { term: '女将', reading: 'おかみ', description: '料亭や旅館を取り仕切る女性。' },
  { term: '水菓子', reading: 'みずがし', description: '果物のこと。会席料理では最後のデザートとして出る。' },
  { term: '黒文字', reading: 'くろもじ', description: '和菓子に添えられる楊枝。クスノキ科の木・クロモジで作られることから、こう呼ぶ。' },
  { term: '薄茶', reading: 'うすちゃ', description: '抹茶を少なめにして点てた、さらりとしたお茶。' },
];

export const ENCYCLOPEDIA: EncyclopediaEntry[] = [
  { id: 'seat', title: '上座と椅子の座り方', cuisine: 'french' },
  { id: 'napkin', title: 'ナプキンの広げ方', cuisine: 'french' },
  { id: 'toast', title: 'グラスの持ち方と乾杯', cuisine: 'french' },
  { id: 'talk', title: '食事中の会話', cuisine: 'french' },
  { id: 'cutlery_order', title: 'カトラリーの順番', cuisine: 'french' },
  { id: 'bread', title: 'パンの食べ方', cuisine: 'french' },
  { id: 'soup', title: 'スープの飲み方', cuisine: 'french' },
  { id: 'dropped', title: '物を落としたとき', cuisine: 'french' },
  { id: 'fish', title: '魚料理のカトラリー', cuisine: 'french' },
  { id: 'sorbet', title: 'ソルベ（口直し）', cuisine: 'french' },
  { id: 'meat', title: '肉の切り方と食事中のサイン', cuisine: 'french' },
  { id: 'dessert', title: 'デザートのカトラリー', cuisine: 'french' },
  { id: 'tasting', title: 'ワインのテイスティング', cuisine: 'french' },
  { id: 'leaving', title: '会計と退店', cuisine: 'french' },
  { id: 'f_bag', title: 'バッグの置き場所', cuisine: 'french' },
  { id: 'f_lipstick', title: 'グラスについた口紅', cuisine: 'french' },
  { id: 'f_restroom', title: '食事中に席を立つとき', cuisine: 'french' },
  { id: 'f_wine_pour', title: 'ワインの注いでもらい方', cuisine: 'french' },
  { id: 'w_seat', title: '和室の上座', cuisine: 'washoku' },
  { id: 'w_zabuton', title: '座布団の座り方・立ち方', cuisine: 'washoku' },
  { id: 'w_oshibori', title: 'おしぼりの使い方', cuisine: 'washoku' },
  { id: 'w_oshaku', title: 'お酌の受け方・注ぎ方', cuisine: 'washoku' },
  { id: 'w_hashi', title: '箸の取り方と置き方', cuisine: 'washoku' },
  { id: 'w_talk', title: '和の席での会話', cuisine: 'washoku' },
  { id: 'w_wan', title: '椀の蓋の開け方と置き場所', cuisine: 'washoku' },
  { id: 'w_sashimi', title: '刺身の食べ方', cuisine: 'washoku' },
  { id: 'w_yakimono', title: '焼き魚の食べ方', cuisine: 'washoku' },
  { id: 'w_kaishi', title: '小骨を出すとき（懐紙）', cuisine: 'washoku' },
  { id: 'w_agemono', title: '天ぷら・盛り合わせの食べ方', cuisine: 'washoku' },
  { id: 'w_meal', title: 'ご飯・汁物・器の持ち方', cuisine: 'washoku' },
  { id: 'w_wagashi', title: '和菓子と黒文字', cuisine: 'washoku' },
  { id: 'w_matcha', title: '薄茶のいただき方', cuisine: 'washoku' },
  { id: 'w_leave', title: '食べ終えた器', cuisine: 'washoku' },
  { id: 'w_kousui', title: '香水と和食', cuisine: 'washoku' },
  { id: 'w_suashi', title: '和室の足元（素足）', cuisine: 'washoku' },
  { id: 'w_lipstick', title: '器についた口紅', cuisine: 'washoku' },
  { id: 'w_hair', title: '長い髪', cuisine: 'washoku' },
];

export function allScenes(): SceneData[] {
  return SCENARIOS.flatMap(s => s.scenes);
}
/** 男性主人公と女性主人公で共通の問題は1つにまとめる（練習・図鑑用） */
export function uniqueScenes(list: SceneData[]): SceneData[] {
  const seen = new Set<string>();
  return list.filter(s => { const k = s.explain; if (seen.has(k)) return false; seen.add(k); return true; });
}
export function findScene(id: string): SceneData | undefined {
  return allScenes().find(s => s.id === id);
}
