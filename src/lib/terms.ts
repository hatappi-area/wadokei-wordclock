/**
 * 言葉の辞典。
 *
 * - ZODIAC_TERMS / UNIT_TERMS … 時刻に対応する固定マス（1文字・個別タップ）。
 * - WORD_TERMS … 盤面に仕込む 2〜4 文字の熟語。文字は盤面にバラバラに散らされ、
 *   どれか1文字をタップすると、同じ熟語の文字が一斉に灯る（→ layout.ts）。
 *
 * いずれもタップすると、読み・意味（日本語）・英訳のカードが出る。
 */

import type { Season } from './season'

export type TermKind = 'zodiac' | 'unit' | 'word'

export interface Term {
  id: string
  kind: TermKind
  /** 言葉（固定は1文字、熟語は2〜4文字） */
  word: string
  /** 読み（かな） */
  reading: string
  /** 意味（日本語） */
  meaning: string
  /** 意味（英語） */
  en: string
  /** 時計の点灯トークン（固定マスのみ） */
  token?: string
  /** 旬の季節（熟語のみ。無指定は通年） */
  season?: Season
}

// ── 十二支の刻（固定・1文字） ──
export const ZODIAC_TERMS: Term[] = [
  { id: 'z-ne', kind: 'zodiac', word: '子', reading: 'ね', token: 'z:子', meaning: '子の刻＝23〜1時。十二支の「鼠(ねずみ)」。', en: 'Rat — the Hour of the Rat, 23:00–01:00.' },
  { id: 'z-ushi', kind: 'zodiac', word: '丑', reading: 'うし', token: 'z:丑', meaning: '丑の刻＝1〜3時。「牛」。俗にいう「丑三つ時」は約2〜2時半。', en: 'Ox — 01:00–03:00. The eerie "ushi-mitsu" hour is about 2:00–2:30 a.m.' },
  { id: 'z-tora', kind: 'zodiac', word: '寅', reading: 'とら', token: 'z:寅', meaning: '寅の刻＝3〜5時。「虎」。', en: 'Tiger — 03:00–05:00.' },
  { id: 'z-u', kind: 'zodiac', word: '卯', reading: 'う', token: 'z:卯', meaning: '卯の刻＝5〜7時。「兎(うさぎ)」。', en: 'Rabbit — 05:00–07:00.' },
  { id: 'z-tatsu', kind: 'zodiac', word: '辰', reading: 'たつ', token: 'z:辰', meaning: '辰の刻＝7〜9時。「龍」。', en: 'Dragon — 07:00–09:00.' },
  { id: 'z-mi', kind: 'zodiac', word: '巳', reading: 'み', token: 'z:巳', meaning: '巳の刻＝9〜11時。「蛇」。', en: 'Snake — 09:00–11:00.' },
  { id: 'z-uma', kind: 'zodiac', word: '午', reading: 'うま', token: 'z:午', meaning: '午の刻＝11〜13時。「馬」。「正午」「午前・午後」の語源。', en: 'Horse — 11:00–13:00. The root of "shōgo" (noon) and a.m./p.m.' },
  { id: 'z-hitsuji', kind: 'zodiac', word: '未', reading: 'ひつじ', token: 'z:未', meaning: '未の刻＝13〜15時。「羊」。', en: 'Sheep — 13:00–15:00.' },
  { id: 'z-saru', kind: 'zodiac', word: '申', reading: 'さる', token: 'z:申', meaning: '申の刻＝15〜17時。「猿」。', en: 'Monkey — 15:00–17:00.' },
  { id: 'z-tori', kind: 'zodiac', word: '酉', reading: 'とり', token: 'z:酉', meaning: '酉の刻＝17〜19時。「鶏(にわとり)」。', en: 'Rooster — 17:00–19:00.' },
  { id: 'z-inu', kind: 'zodiac', word: '戌', reading: 'いぬ', token: 'z:戌', meaning: '戌の刻＝19〜21時。「犬」。', en: 'Dog — 19:00–21:00.' },
  { id: 'z-i', kind: 'zodiac', word: '亥', reading: 'い', token: 'z:亥', meaning: '亥の刻＝21〜23時。「猪(いのしし)」。', en: 'Boar — 21:00–23:00.' },
]

// ── 時刻の単位（固定・1文字） ──
export const UNIT_TERMS: Term[] = [
  { id: 'u-koku', kind: 'unit', word: '刻', reading: 'こく', token: 'koku', meaning: '一日を十二支で十二等分した時間の単位。一刻は約2時間。', en: 'Koku — a traditional "hour", one twelfth of the day (~2 modern hours).' },
  { id: 'u-ichi', kind: 'unit', word: '一', reading: 'ひとつ', token: 'seg:一', meaning: '刻を四等分した第一（約0〜30分）。「一つ」。', en: 'First quarter of a koku (~0–30 min).' },
  { id: 'u-ni', kind: 'unit', word: '二', reading: 'ふたつ', token: 'seg:二', meaning: '刻の第二（約30〜60分）。「二つ」。', en: 'Second quarter of a koku (~30–60 min).' },
  { id: 'u-san', kind: 'unit', word: '三', reading: 'みっつ', token: 'seg:三', meaning: '刻の第三（約60〜90分）。「三つ」。俗にいう丑三つ時の「三つ」。', en: 'Third quarter (~60–90 min); the "mitsu" of the witching hour.' },
  { id: 'u-shi', kind: 'unit', word: '四', reading: 'よっつ', token: 'seg:四', meaning: '刻の第四（約90〜120分）。「四つ」。', en: 'Fourth quarter of a koku (~90–120 min).' },
  { id: 'u-tsu', kind: 'unit', word: 'つ', reading: 'つ', token: 'tsu', meaning: '刻を「一つ・二つ…」と四つに数えるときの「つ」。', en: 'The counter "tsu" used to count a koku\'s four quarters.' },
  { id: 'u-sei', kind: 'unit', word: '正', reading: 'せい', token: 'sei', meaning: '刻のちょうど中心。正子(0時)・正午(12時)。', en: '"Sei" — the exact midpoint of a koku: midnight (shōshi) & noon (shōgo).' },
  { id: 'u-han', kind: 'unit', word: '半', reading: 'はん', meaning: '一刻の半分。約1時間。', en: '"Han" — half a koku, about one modern hour.' },
]

// ── 数字盤の大字（下部。現在の「時」を示す。タップで意味） ──
const hourDigit = (
  id: string,
  w: string,
  reading: string,
  meaning: string,
  en: string,
): Term => ({ id: `hr-${id}`, kind: 'unit', word: w, reading, meaning, en, token: `hr:${w}` })

export const HOUR_TERMS: Term[] = [
  hourDigit('ichi', '壱', 'いち', '大字の「一」。数字盤では一時を示す。', 'Formal "1". Shows 1 o’clock on the number board.'),
  hourDigit('ni', '弐', 'に', '大字の「二」。二時。', 'Formal "2". Two o’clock.'),
  hourDigit('san', '参', 'さん', '大字の「三」。三時。', 'Formal "3". Three o’clock.'),
  hourDigit('shi', '肆', 'し', '大字の「四」。四時。', 'Formal "4". Four o’clock.'),
  hourDigit('go', '伍', 'ご', '大字の「五」。五時。', 'Formal "5". Five o’clock.'),
  hourDigit('roku', '陸', 'ろく', '大字の「六」。六時。', 'Formal "6". Six o’clock.'),
  hourDigit('shichi', '漆', 'しち', '大字の「七」。七時。', 'Formal "7". Seven o’clock.'),
  hourDigit('hachi', '捌', 'はち', '大字の「八」。八時。', 'Formal "8". Eight o’clock.'),
  hourDigit('ku', '玖', 'く', '大字の「九」。九時。', 'Formal "9". Nine o’clock.'),
  hourDigit('ju', '拾', 'じゅう', '大字の「十」。十時。十一時＝拾壱、十二時＝拾弐。', 'Formal "10". Ten o’clock; eleven = 拾壱, twelve = 拾弐.'),
  { id: 'hr-ji', kind: 'unit', word: '時', reading: 'じ', token: 'ji', meaning: '時刻の単位「〜時」。数字盤で現在の時を示す。', en: 'The unit "hour". Marks the current hour on the number board.' },
]

// ── 熟語（盤面に散らす・2〜4文字） ──
const word = (
  id: string,
  w: string,
  reading: string,
  meaning: string,
  en: string,
  season?: Season,
): Term => ({ id: `w-${id}`, kind: 'word', word: w, reading, meaning, en, season })

export const WORD_TERMS: Term[] = [
  // 四字熟語
  word('kachofugetsu', '花鳥風月', 'かちょうふうげつ', '自然の美しい風物と、それを愛でる風流。', 'The beauties of nature and the elegant pursuits they inspire.'),
  word('furinkazan', '風林火山', 'ふうりんかざん', '疾きこと風の如く、静かなること林の如く…。武田信玄の旗印。', '"Swift as wind, silent as forest, fierce as fire, immovable as mountain." Takeda Shingen\'s banner.'),
  word('sanshisuimei', '山紫水明', 'さんしすいめい', '山は紫にかすみ、水は清らか。清浄な山水の美。', 'Mountains in purple haze, waters crystal-clear — scenery of pure beauty.'),
  word('kounryusui', '行雲流水', 'こううんりゅうすい', '雲や水のように、執着せず自然に身をまかせる。', 'Drifting clouds, flowing water — yielding to life\'s natural course.'),
  word('meikyoshisui', '明鏡止水', 'めいきょうしすい', '曇りのない鏡と静かな水。澄みきった心。', 'A clear mirror, still water — a serene, untroubled mind.'),
  word('fukomeibi', '風光明媚', 'ふうこうめいび', '自然の眺めが清らかで美しいこと。', 'Scenery of clear and captivating beauty.'),
  word('kyokasuigetsu', '鏡花水月', 'きょうかすいげつ', '鏡の花、水の月。手に取れない幻のような美。', 'Flower in a mirror, moon on water — intangible, dreamlike beauty.'),
  word('setsugetsufuka', '雪月風花', 'せつげつふうか', '四季折々の自然の美。', 'Snow, moon, wind, blossom — the beauty of the four seasons.'),
  word('ichigoichie', '一期一会', 'いちごいちえ', '一生に一度の出会い。茶の湯の心得。', 'A once-in-a-lifetime encounter — the spirit of the tea ceremony.'),
  word('shunkashuto', '春夏秋冬', 'しゅんかしゅうとう', '四季。めぐりゆく一年。', 'The four seasons; the turning year.'),
  word('ungaisoten', '雲外蒼天', 'うんがいそうてん', '雲の上には青空がある。困難の先の希望。', 'Above the clouds lies blue sky — hope beyond hardship.'),
  word('kakoryuryoku', '花紅柳緑', 'かこうりゅうりょく', '花は紅、柳は緑。あるがままの自然の美。', 'Flowers red, willows green — nature beautiful just as it is.', 'spring'),
  word('suitenippeki', '水天一碧', 'すいてんいっぺき', '海と空が一つの青に溶けあうさま。', 'Sea and sky merging into a single blue.', 'summer'),
  word('fukasetsugetsu', '風花雪月', 'ふうかせつげつ', '風・花・雪・月。四季の自然美。', 'Wind, blossom, snow, moon — the beauty of the seasons.'),

  // 三字熟語
  word('mikazuki', '三日月', 'みかづき', '細く弓なりの月。', 'A slender crescent moon.'),
  word('hanafubuki', '花吹雪', 'はなふぶき', '桜の花びらが吹雪のように舞い散ること。', 'Cherry petals swirling like a blizzard.', 'spring'),
  word('samidare', '五月雨', 'さみだれ', '旧暦五月に降りつづく長雨（梅雨）。', 'The long rains of early summer (the rainy season).', 'summer'),
  word('izayoi', '十六夜', 'いざよい', '満月の翌夜、ためらうように遅く昇る月。', 'The moon of the 16th night, rising late as if hesitating.', 'autumn'),
  word('yukigesho', '雪化粧', 'ゆきげしょう', '雪が薄く積もり、景色を白く装うこと。', 'A light snow that dresses the land in white.', 'winter'),
  word('fubutsushi', '風物詩', 'ふうぶつし', 'その季節らしさを感じさせる事物。', 'A thing that captures the feeling of a season.'),
  word('somato', '走馬灯', 'そうまとう', '影絵が回りつづける灯籠。移ろう記憶の比喩。', 'A revolving lantern — a metaphor for fleeting memories.', 'summer'),
  word('haruichiban', '春一番', 'はるいちばん', '立春後、初めて吹く強い南風。', 'The first strong south wind after the start of spring.', 'spring'),
  word('shinkiro', '蜃気楼', 'しんきろう', '光の屈折が生む、幻の風景。', 'A mirage — a phantom scene born of bending light.', 'spring'),
  word('nyudogumo', '入道雲', 'にゅうどうぐも', '夏空にそびえる雄大な積乱雲。', 'Towering thunderheads of the summer sky.', 'summer'),
  word('momijigari', '紅葉狩', 'もみじがり', '秋、紅葉を訪ね歩いて愛でること。', 'An outing to seek and admire autumn leaves.', 'autumn'),

  // 二字熟語
  word('oborozuki', '朧月', 'おぼろづき', '春の夜の、かすんだ月。', 'A hazy spring moon.', 'spring'),
  word('tasogare', '黄昏', 'たそがれ', '日が暮れ、薄暗くなるころ。', 'Dusk; twilight.'),
  word('shigure', '時雨', 'しぐれ', '晩秋から初冬の通り雨。', 'Late-autumn passing showers.', 'winter'),
  word('seijaku', '静寂', 'せいじゃく', '物音のない、深い静けさ。', 'Deep stillness.'),
  word('yugen', '幽玄', 'ゆうげん', 'かすかで奥深い、言い尽くせぬ趣。', 'Mysterious, profound beauty beyond words.'),
  word('furyu', '風流', 'ふうりゅう', '上品で趣のある美意識。', 'Refined, tasteful elegance.'),
  word('meigetsu', '名月', 'めいげつ', '中秋の、澄んだ満月。', 'The bright full moon of mid-autumn.', 'autumn'),
  word('shinryoku', '新緑', 'しんりょく', '初夏の、みずみずしい若葉の緑。', 'The fresh green of early-summer leaves.', 'summer'),
  word('wakaba', '若葉', 'わかば', '芽吹いたばかりの若い葉。', 'Young, newly opened leaves.', 'summer'),
  word('koyo', '紅葉', 'こうよう', '秋に葉が赤や黄に色づくこと。', 'Leaves turning crimson and gold in autumn.', 'autumn'),
  word('kunpu', '薫風', 'くんぷう', '初夏、若葉をわたるさわやかな風。', 'A fragrant early-summer breeze through young leaves.', 'summer'),
  word('ginga', '銀河', 'ぎんが', '夜空を流れる星々の帯。天の川。', 'The galaxy; the Milky Way across the night sky.', 'autumn'),
  word('ryusei', '流星', 'りゅうせい', '夜空を一瞬よぎる流れ星。', 'A shooting star streaking across the sky.', 'autumn'),
  word('soten', '蒼天', 'そうてん', '深く澄んだ青空。', 'The deep, clear blue sky.'),
  word('zansetsu', '残雪', 'ざんせつ', '春になっても消え残る雪。', 'Snow lingering into spring.', 'spring'),
  word('hatsuyuki', '初雪', 'はつゆき', 'その冬に初めて降る雪。', 'The first snow of the winter.', 'winter'),
  word('harusame', '春雨', 'はるさめ', '春に静かに降る、こまやかな雨。', 'Soft, fine rain of spring.', 'spring'),
  word('yunagi', '夕凪', 'ゆうなぎ', '夕方、風がやんで波が静まること。', 'The evening calm when wind and waves subside.', 'summer'),
  word('yoin', '余韻', 'よいん', '事の後に残る、静かな響きや味わい。', 'The lingering resonance after something ends.'),
  word('kodama', '木霊', 'こだま', '山や谷に響き返る声。木の精。', 'An echo in the hills; the spirit of a tree.'),

  // ── 追加の熟語（飽きがこないように） ──
  // 四字
  word('oukaranman', '桜花爛漫', 'おうからんまん', '桜が咲き乱れ、明るく輝くようす。', 'Cherry blossoms in radiant, riotous full bloom.', 'spring'),
  word('hyakkaryoran', '百花繚乱', 'ひゃっかりょうらん', '多くの花が咲き乱れること。優れたものが一時に現れる喩えにも。', 'A profusion of flowers in bloom; many splendid things at once.', 'spring'),
  word('rakkaryusui', '落花流水', 'らっかりゅうすい', '散る花と流れる水。過ぎゆく春、また互いを慕う心。', 'Falling blossoms, flowing water — spring passing; mutual longing.', 'spring'),
  word('seifumeigetsu', '清風明月', 'せいふうめいげつ', '清らかな風と明るい月。静かで趣のある夜。', 'A clear breeze and a bright moon — a serene, lovely night.'),
  word('shugetsushunpu', '秋月春風', 'しゅうげつしゅんぷう', '秋の月と春の風。移りゆく良い時節。', 'Autumn moon and spring breeze — the lovely seasons passing.'),
  word('gekkabijin', '月下美人', 'げっかびじん', '夜にだけ咲く花。また、月下の美しい人。', 'The night-blooming cereus; a beauty in moonlight.', 'summer'),
  word('sankosuishoku', '山光水色', 'さんこうすいしょく', '山の光と水の色。美しい自然の眺め。', "Mountain light and water's hue — beautiful scenery."),
  word('shunwakeimei', '春和景明', 'しゅんわけいめい', '春はうららかで、日ざしは明るい。', 'Spring is mild and the light is bright.', 'spring'),
  word('wafusaiu', '和風細雨', 'わふうさいう', 'おだやかな風と細かな雨。穏やかなさま。', 'A gentle breeze and fine rain — all mildness.'),
  word('getsumeiseiki', '月明星稀', 'げつめいせいき', '月が明るく、星はまばら。', 'The moon bright, the stars sparse.'),

  // 三字
  word('setsugekka', '雪月花', 'せつげっか', '雪と月と花。四季の自然美の代表。', 'Snow, moon, and blossom — the three beauties of the seasons.'),
  word('himawari', '向日葵', 'ひまわり', '夏、太陽を追って咲く大輪の花。', 'The sunflower, turning to follow the summer sun.', 'summer'),
  word('ajisai', '紫陽花', 'あじさい', '梅雨に咲き、色を変える花。', 'Hydrangea, blooming and shifting color in the rains.', 'summer'),
  word('sazanka', '山茶花', 'さざんか', '初冬に咲く、椿に似た花。', 'Sasanqua — a camellia-like flower of early winter.', 'winter'),
  word('ginsekai', '銀世界', 'ぎんせかい', '一面の雪で銀色に輝く景色。', 'A silver world blanketed in snow.', 'winter'),
  word('hoshizukiyo', '星月夜', 'ほしづきよ', '星が月のように明るい夜空。', 'A night so starry it shines like moonlight.', 'autumn'),
  word('shiranui', '不知火', 'しらぬい', '夜の海に揺らめいて見える、不思議な光。', 'Mysterious lights flickering over the night sea.', 'autumn'),
  word('fukujuso', '福寿草', 'ふくじゅそう', '新春に咲く、幸を寿ぐ黄の花。', "The pheasant's-eye — a golden flower of the New Year.", 'winter'),
  word('semishigure', '蝉時雨', 'せみしぐれ', '多くの蝉が時雨のように鳴きしきること。', 'The shower-like chorus of cicadas.', 'summer'),

  // 二字
  word('hanaikada', '花筏', 'はないかだ', '散った花びらが水面を連なって流れるさま。', 'Fallen petals drifting on the water like a raft.', 'spring'),
  word('harugasumi', '春霞', 'はるがすみ', '春、たなびくかすみ。', 'The trailing haze of spring.', 'spring'),
  word('kangetsu', '寒月', 'かんげつ', '冬の、冴え冴えとした月。', 'The cold, clear moon of winter.', 'winter'),
  word('sasameyuki', '細雪', 'ささめゆき', 'こまかに、静かに降る雪。', 'Fine snow falling softly.', 'winter'),
  word('suzukaze', '涼風', 'すずかぜ', '夏の、涼しい風。', 'A cool summer breeze.', 'summer'),
  word('furin', '風鈴', 'ふうりん', '軒に吊るし、風に鳴る鈴。', 'A wind chime ringing in the breeze.', 'summer'),
  word('natsugumo', '夏雲', 'なつぐも', '夏空にわき立つ雲。', 'Clouds billowing in the summer sky.', 'summer'),
  word('akizakura', '秋桜', 'あきざくら', 'コスモス。秋に咲く可憐な花。', 'The cosmos — a delicate flower of autumn.', 'autumn'),
  word('akisame', '秋雨', 'あきさめ', '秋に降る、しめやかな雨。', 'The quiet rains of autumn.', 'autumn'),
  word('hakuro', '白露', 'はくろ', '草に宿る白い露。秋の気配。', 'White dew on the grass — a sign of autumn.', 'autumn'),
  word('hanano', '花野', 'はなの', '秋草の花が咲きみだれる野。', 'A field abloom with autumn flowers.', 'autumn'),
  word('tamayura', '玉響', 'たまゆら', 'ほんの少しの間。つかのま。', 'A fleeting, momentary instant.'),
  word('reimei', '黎明', 'れいめい', '夜明け。物事の始まりにも。', 'Dawn; also the dawning of a new age.'),
  word('zansho', '残照', 'ざんしょう', '日が沈んだ後に残る光。', 'The afterglow lingering once the sun has set.'),
  word('gekko', '月光', 'げっこう', '月の光。', 'Moonlight.'),
  word('setsugen', '雪原', 'せつげん', '一面の雪の野。', 'A vast field of snow.', 'winter'),

  // ── さらに熟語 ──
  word('unkai', '雲海', 'うんかい', '眼下に海のように広がる雲。', 'A sea of clouds spread out below.'),
  word('juhyo', '樹氷', 'じゅひょう', '木々に凍りついた、白い氷の華。', 'Rime ice flowering white on the trees.', 'winter'),
  word('gunjo', '群青', 'ぐんじょう', '深く冴えた青。', 'A deep, vivid ultramarine blue.'),
  word('shunsho', '春宵', 'しゅんしょう', '趣ぶかい春の宵。', 'A spring evening, full of charm.', 'spring'),
  word('yahan', '夜半', 'やはん', '夜ふけ。真夜中ごろ。', 'The dead of night; around midnight.'),
  word('yukidoke', '雪解', 'ゆきどけ', '春、雪がとけてゆくこと。', 'The thaw, as spring melts the snow.', 'spring'),
  word('shungyo', '春暁', 'しゅんぎょう', '春の夜明け。', 'A spring dawn.', 'spring'),
  word('jiu', '慈雨', 'じう', '万物をうるおす、めぐみの雨。', 'A welcome rain that blesses all things.', 'summer'),

  // ── 単漢字（一字の言葉） ──
  word('miyabi', '雅', 'みやび', '宮廷風の、上品で洗練された美。', 'Miyabi — courtly elegance and refinement.'),
  word('iki', '粋', 'いき', 'あかぬけて、心意気のある美意識。', 'Iki — chic; refined, spirited taste.'),
  word('rin', '凛', 'りん', '引き締まって、凛々しいさま。', 'Crisp, dignified, bracing.'),
  word('shizuku', '雫', 'しずく', 'したたり落ちる水の、ひとしずく。', 'A single, falling droplet.'),
  word('tomoshibi', '灯', 'ともしび', '闇に灯る、小さなあかり。', 'A small lamp glowing in the dark.'),
  word('niji1', '虹', 'にじ', '雨上がりの空に架かる橋。', 'A rainbow arching after the rain.'),
  word('akatsuki', '暁', 'あかつき', '夜明け前の、まだ暗いころ。', 'The dark hour just before dawn.'),
  word('yuki1', '雪', 'ゆき', '冬の、代表的な景物。', 'Snow — the emblem of winter.', 'winter'),
  word('tsubaki', '椿', 'つばき', '冬から春に咲く、艶やかな花。', 'Camellia, blooming winter into spring.', 'winter'),
  word('shimo', '霜', 'しも', '冷えた朝に降りる、白い結晶。', 'Frost forming white on a cold morning.', 'winter'),
  word('hotaru', '蛍', 'ほたる', '初夏の夜に、ほのかに光る虫。', 'Fireflies glowing softly on summer nights.', 'summer'),
  word('nagi1', '凪', 'なぎ', '風がやみ、波が静まること。', 'A calm — wind and waves at rest.', 'summer'),
  word('cho', '蝶', 'ちょう', '花のあいだを舞う。', 'A butterfly dancing among the flowers.', 'spring'),
  word('tsuru', '鶴', 'つる', '千年の長寿を象徴する瑞鳥。', 'The crane — auspicious bird of long life.'),
  word('akane', '茜', 'あかね', '夕空を染める、深い赤。', 'The deep madder-red of the evening sky.'),
  word('ai', '藍', 'あい', '深く静かな、日本の青。', 'Indigo — a deep, quiet blue.'),
  word('midori', '翠', 'みどり', '青みを帯びた、美しい緑。', 'Jade green; kingfisher green.'),
  word('sazanami', '漣', 'さざなみ', '水面に立つ、細かな波。', 'Faint ripples upon the water.'),
  word('koke', '苔', 'こけ', '時を経た静けさの象徴。', 'Moss — emblem of quiet, aged stillness.'),
  word('moya', '靄', 'もや', '低く立ちこめる、薄いかすみ。', 'A low-hanging veil of haze.'),
]

/** すべての term（重複 id チェックなどに使用） */
export const ALL_TERMS: Term[] = [
  ...ZODIAC_TERMS,
  ...UNIT_TERMS,
  ...HOUR_TERMS,
  ...WORD_TERMS,
]
