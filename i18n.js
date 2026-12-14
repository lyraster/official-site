const SUPPORTED_LANGS = ['zh', 'en', 'ja'];
const HTML_LANG_MAP = { zh: 'zh-CN', en: 'en', ja: 'ja' };
const LANG_CODE_MAP = { zh: 'ZH', en: 'EN', ja: 'JA' };
const COOKIE_NAME = 'lyraster-lang';
const STORAGE_KEY = 'lyraster-lang';

export const ORBIT_STEPS_I18N = {
  zh: [
    {
      sub: '抒情诗',
      meridian: 'Lyric',
      step: '01 / 08 · ORIGIN',
      title: 'Lyric · 抒情诗',
      desc: '一切始于声音、诗句与轻微的情绪韵律，整圈星轨走完之后，也回到这里。',
      prev: 'しおん（詩音）',
      next: 'Lyra（里拉琴）',
    },
    {
      sub: '里拉琴',
      meridian: 'Lyra 琴',
      step: '02 / 08 · INSTRUMENT',
      title: 'Lyra · 里拉琴',
      desc: '古希腊吟唱抒情诗的拨弦乐器，为看不见的文字赋予了可被听见的形状。',
      prev: 'Lyric（抒情诗）',
      next: 'Lyra（天琴座）',
    },
    {
      sub: '天琴座',
      meridian: 'Lyra 座',
      step: '03 / 08 · CONSTELLATION',
      title: 'Lyra · 天琴座',
      desc: '神话里的琴声升入夏夜北天，化作一片小巧、清晰而坚定的星座。',
      prev: 'Lyra（里拉琴）',
      next: 'Vega（织女星）',
    },
    {
      sub: '织女星',
      meridian: 'Vega ✦',
      step: '04 / 08 · α LYRAE',
      title: 'Vega · 织女星',
      desc: '天琴座最亮的恒星，夏夜北天最醒目的星之一。',
      prev: 'Lyra（天琴座）',
      next: 'Aster（星辰）',
    },
    {
      sub: '星辰',
      meridian: 'Aster 星',
      step: '05 / 08 · GREEK ROOT',
      title: 'Aster · 星辰',
      desc: '回到希腊语词根 ἀστήρ —— 星辰本身，构成了 Lyraster 的后半个名字。',
      prev: 'Vega（织女星）',
      next: 'Aster（紫菀）',
    },
    {
      sub: '紫菀',
      meridian: 'Aster 花',
      step: '06 / 08 · BOTANICAL',
      title: 'Aster · 紫菀',
      desc: '因花瓣如星芒放射而得名的植物，也为 Lyraster 定下了标志性的淡紫底色。',
      prev: 'Aster（星辰）',
      next: 'しおん（紫苑）',
    },
    {
      sub: '紫苑',
      meridian: '紫苑',
      step: '07 / 08 · JAPANESE',
      title: 'しおん · 紫苑',
      desc: '紫菀在日语里的和名（しおん），也是一种安静、柔和、带着暮色气息的紫菀色。',
      prev: 'Aster（紫菀）',
      next: 'しおん（詩音）',
    },
    {
      sub: '詩音',
      meridian: '詩音',
      step: '08 / 08 · RETURN',
      title: 'しおん · 詩音',
      desc: '同音转译为「诗与音」，兜过一整个夜空与花期，最终轻轻回到 Lyric。',
      prev: 'しおん（紫苑）',
      next: 'Lyric（抒情诗）',
    },
  ],
  en: [
    {
      sub: 'Verse',
      meridian: 'Lyric',
      step: '01 / 08 · ORIGIN',
      title: 'Lyric · Verse & Voice',
      desc: 'Everything begins with voice, verse, and a quiet cadence of feeling—the very place this closed orbit returns to.',
      prev: 'Shion (詩音)',
      next: 'Lyra (Lyre)',
    },
    {
      sub: 'Lyre',
      meridian: 'Lyra · Inst.',
      step: '02 / 08 · INSTRUMENT',
      title: 'Lyra · The Lyre',
      desc: 'The ancient Greek plucked lyre that accompanied lyric poetry, giving unseen words an audible shape.',
      prev: 'Lyric (Verse)',
      next: 'Lyra (Constellation)',
    },
    {
      sub: 'Constellation',
      meridian: 'Lyra · Star',
      step: '03 / 08 · CONSTELLATION',
      title: 'Lyra · Constellation',
      desc: 'In myth, the lyre’s music rose into the northern summer sky, taking form as a small, crisp, steadfast constellation.',
      prev: 'Lyra (Lyre)',
      next: 'Vega (α Lyrae)',
    },
    {
      sub: 'α Lyrae',
      meridian: 'Vega ✦',
      step: '04 / 08 · α LYRAE',
      title: 'Vega · α Lyrae',
      desc: 'The brightest star in Lyra, and one of the most striking in the northern summer sky.',
      prev: 'Lyra (Constellation)',
      next: 'Aster (Star)',
    },
    {
      sub: 'Star',
      meridian: 'Aster · Star',
      step: '05 / 08 · GREEK ROOT',
      title: 'Aster · Celestial Root',
      desc: 'From the Greek root ἀστήρ—meaning star itself—forming the second half of the name Lyraster.',
      prev: 'Vega (α Lyrae)',
      next: 'Aster (Flower)',
    },
    {
      sub: 'Flower',
      meridian: 'Aster · Flora',
      step: '06 / 08 · BOTANICAL',
      title: 'Aster · Flower',
      desc: 'Named for petals radiating like starlight, lending Lyraster its signature soft lilac palette.',
      prev: 'Aster (Star)',
      next: 'Shion (紫苑)',
    },
    {
      sub: 'Aster',
      meridian: 'Shion · 紫苑',
      step: '07 / 08 · JAPANESE',
      title: 'Shion · 紫苑',
      desc: 'The Japanese name for the aster flower, and a hushed, dusk-tinted shade of pale violet.',
      prev: 'Aster (Flower)',
      next: 'Shion (詩音)',
    },
    {
      sub: 'Verse-Sound',
      meridian: 'Shion · 詩音',
      step: '08 / 08 · RETURN',
      title: 'Shion · 詩音',
      desc: 'A homophone meaning “poetry and sound”—circling through a night sky and a season of bloom, gently returning to Lyric.',
      prev: 'Shion (紫苑)',
      next: 'Lyric (Verse)',
    },
  ],
  ja: [
    {
      sub: '抒情詩',
      meridian: 'Lyric',
      step: '01 / 08 · ORIGIN',
      title: 'Lyric · 抒情詩',
      desc: 'すべては声と詩句、かすかな感情の韻律から始まり、星環を一周した果てに再びここへと帰ってくる。',
      prev: 'しおん（詩音）',
      next: 'Lyra（リラ）',
    },
    {
      sub: 'リラ',
      meridian: 'Lyra 竪琴',
      step: '02 / 08 · INSTRUMENT',
      title: 'Lyra · リラ（竪琴）',
      desc: '古代ギリシアで抒情詩を歌い上げた撥弦楽器。目に見えない言葉に、響きというかたちを与えた。',
      prev: 'Lyric（抒情詩）',
      next: 'Lyra（こと座）',
    },
    {
      sub: 'こと座',
      meridian: 'Lyra 星座',
      step: '03 / 08 · CONSTELLATION',
      title: 'Lyra · こと座',
      desc: '神話の竪琴の調べは夏の北天へと昇り、小さく澄んだ、確かな輪郭の星座となった。',
      prev: 'Lyra（リラ）',
      next: 'Vega（ベガ）',
    },
    {
      sub: 'ベガ',
      meridian: 'Vega ✦',
      step: '04 / 08 · α LYRAE',
      title: 'Vega · ベガ（織姫星）',
      desc: 'こと座で最も明るい恒星で、夏の北天でもひときわ目を引く星の一つ。',
      prev: 'Lyra（こと座）',
      next: 'Aster（星）',
    },
    {
      sub: '星',
      meridian: 'Aster 星',
      step: '05 / 08 · GREEK ROOT',
      title: 'Aster · 星（ἀστήρ）',
      desc: 'ギリシア語で「星」を意味する語根 ἀστήρ。Lyraster という名の後半をかたちづくる言葉。',
      prev: 'Vega（ベガ）',
      next: 'Aster（アスター）',
    },
    {
      sub: 'アスター',
      meridian: 'Aster 花',
      step: '06 / 08 · BOTANICAL',
      title: 'Aster · アスター（紫菀）',
      desc: '星芒のように放射状に咲く花弁から名づけられた草花。Lyraster の柔らかな薄紫の基調色をもたらした。',
      prev: 'Aster（星）',
      next: 'しおん（紫苑）',
    },
    {
      sub: '紫苑',
      meridian: '紫苑',
      step: '07 / 08 · JAPANESE',
      title: 'しおん · 紫苑',
      desc: 'アスターの和名であり、黄昏の気配を帯びた静かでやわらかな薄紫「紫苑色」の名。',
      prev: 'Aster（アスター）',
      next: 'しおん（詩音）',
    },
    {
      sub: '詩音',
      meridian: '詩音',
      step: '08 / 08 · RETURN',
      title: 'しおん · 詩音',
      desc: '同音の「詩音」へと響きを結び、夜空と花期をひと巡りして、そっと Lyric のもとへ還っていく。',
      prev: 'しおん（紫苑）',
      next: 'Lyric（抒情詩）',
    },
  ],
};

export const I18N_DICT = {
  zh: {
    'meta.title': 'Lyraster · Small studio, curious things',
    'meta.desc': 'Lyraster 是由 Nanagokyuu 发起的同人厂牌，以兴趣为起点，以自由为准则。名字取自从 Lyric 到 しおん（詩音）的一圈星轨。',
    'a11y.home': 'Lyraster 首页',
    'a11y.nav': '主导航',
    'a11y.menu': '展开或收起导航菜单',
    'a11y.lang': '切换语言',
    'a11y.theme_dark': '切换深色模式',
    'a11y.theme_light': '切换浅色模式',
    'a11y.connect': '联系厂牌',
    'a11y.coords': '诗音弦',
    'a11y.astrolabe': 'Lyraster 光学星盘与五弦诗音琴',
    'a11y.webgl': 'Lyraster 3D 实时光学天象仪',
    'a11y.controls': '3D 视角控制',
    'a11y.zoom_in': '拉近视角',
    'a11y.zoom_out': '拉远视角',
    'a11y.reset_orbit': '返回全景视角',
    'a11y.prev_node': '上一节点',
    'a11y.next_node': '下一节点',
    'a11y.meridian': '星环节点标尺',
    'a11y.top': '回到页首',
    'hero.gloss': '为好奇的事物，留出位置。',
    'hero.lede': 'Lyraster 是 Nanagokyuu 发起的同人厂牌。\n兴趣是起点，自由是准则，想做的东西，就认真去做。',
    'gloss.orbit': '从抒情诗到星光，再回到声音。',
    'orbit.dek': '八个节点首尾相接，围成一圈闭合的星轨。从 Lyric 出发，途经 Lyra、Vega 与 Aster，到しおん（詩音）为止，再回到起点。Lyraster 这个名字，就是沿着它走出来的。',
    'gloss.work': '未完成的轨道，仍在运转。',
    'gloss.maker': '一个人，一条宽阔的轨道。',
    'gloss.contact': '保持好奇，继续创作。',
    'work.elle.title': 'Mlle Noir · 艾莉诺尔',
    'work.elle.desc': '住在巴黎的数字少女 Marie-Éléonore，在自己的房间里过着自己的日子。',
    'work.elle.link_site': '进入她的房间',
    'work.elle.link_notes': '幕后手记',
    'work.astrbot.title': 'AstrBot 拟人对话插件套件',
    'work.astrbot.desc': '三个 AstrBot 插件，从 Mlle Noir 的对话里提炼而来，让聊天多一点人味。',
    'work.mine.title': 'Minesweeper · 扫雷',
    'work.mine.desc': 'iOS 与 macOS 上的扫雷，每一局都有解。',
    'work.regedit.desc': 'heyManNice/regedit 的 macOS 移植。用注册表的样子翻看、修改 <code>/etc</code> 与 <code>plist</code>，权当一次好玩的实验。',
    'work.more.note': '下一个想法正在成形。',
    'maker.bio': '不追求把每个念头都做成庞大的商业产品，更在意一个想法能不能被亲手做出来、被分享、被继续玩下去。',
    'contact.desc': '有想法想交流，或只是想打个招呼，欢迎写信来。',
  },
  en: {
    'meta.title': 'Lyraster · Small studio, curious things',
    'meta.desc': 'Lyraster is a doujin circle founded by Nanagokyuu, guided by interest and freedom. Its name traces an orbit from Lyric to Shion (詩音).',
    'a11y.home': 'Lyraster Home',
    'a11y.nav': 'Primary navigation',
    'a11y.menu': 'Toggle navigation menu',
    'a11y.lang': 'Language',
    'a11y.theme_dark': 'Switch to dark mode',
    'a11y.theme_light': 'Switch to light mode',
    'a11y.connect': 'Connect',
    'a11y.coords': 'Lyre strings',
    'a11y.astrolabe': 'Lyraster optical astrolabe and five-string lyre',
    'a11y.webgl': 'Lyraster 3D optical observatory',
    'a11y.controls': '3D camera controls',
    'a11y.zoom_in': 'Zoom in',
    'a11y.zoom_out': 'Zoom out',
    'a11y.reset_orbit': 'Overview',
    'a11y.prev_node': 'Previous node',
    'a11y.next_node': 'Next node',
    'a11y.meridian': 'Orbit meridian ruler',
    'a11y.top': 'Back to top',
    'hero.gloss': '',
    'hero.lede': 'Lyraster is a doujin circle founded by Nanagokyuu.\nInterest is where it begins, freedom is how it works—and whatever we want to make, we make with care.',
    'gloss.orbit': '',
    'orbit.dek': 'Eight nodes, joined end to end into a closed orbit. From Lyric through Lyra, Vega and Aster to Shion (詩音), and back to where it began—the name Lyraster is the path it traces.',
    'gloss.work': '',
    'gloss.maker': '',
    'gloss.contact': '',
    'work.elle.title': 'Mlle Noir · Marie-Éléonore',
    'work.elle.desc': 'Marie-Éléonore, a digital girl in Paris, living her own days in a room of her own.',
    'work.elle.link_site': 'Visit her room',
    'work.elle.link_notes': 'Behind the scenes',
    'work.astrbot.title': 'AstrBot Conversational Plugin Suite',
    'work.astrbot.desc': 'Three AstrBot plugins distilled from Mlle Noir, for conversation with a little more human warmth.',
    'work.mine.title': 'Minesweeper',
    'work.mine.desc': 'Minesweeper for iOS and macOS, where every board has a solution.',
    'work.regedit.desc': 'A macOS port of heyManNice/regedit—browse and edit <code>/etc</code> and <code>plist</code> in the shape of a Registry, as a playful experiment.',
    'work.more.note': 'Next idea taking shape.',
    'maker.bio': 'Not every spark needs to grow into a sprawling commercial product. What matters more is making an idea by hand, sharing it freely, and keeping it playful.',
    'contact.desc': 'If you have an idea to share, or simply want to say hello, feel free to write.',
  },
  ja: {
    'meta.title': 'Lyraster · Small studio, curious things',
    'meta.desc': 'Lyraster は Nanagokyuu が立ち上げた同人サークル。興味を出発点に、自由を指針に。名前は Lyric から「しおん（詩音）」へ巡る星環に由来します。',
    'a11y.home': 'Lyraster ホーム',
    'a11y.nav': 'メインナビゲーション',
    'a11y.menu': 'ナビゲーションメニューを開閉',
    'a11y.lang': '言語を切り替え',
    'a11y.theme_dark': 'ダークモードに切り替え',
    'a11y.theme_light': 'ライトモードに切り替え',
    'a11y.connect': '連絡',
    'a11y.coords': '詩音弦',
    'a11y.astrolabe': 'Lyraster 光学星盤と五弦の詩音琴',
    'a11y.webgl': 'Lyraster 3D リアルタイム光学プラネタリウム',
    'a11y.controls': '3D 視点コントロール',
    'a11y.zoom_in': '拡大',
    'a11y.zoom_out': '縮小',
    'a11y.reset_orbit': '全体表示',
    'a11y.prev_node': '前の星へ',
    'a11y.next_node': '次の星へ',
    'a11y.meridian': '星環ノード目盛り',
    'a11y.top': 'ページ上部へ',
    'hero.gloss': '好奇心のために、場所を空けておく。',
    'hero.lede': 'Lyraster は Nanagokyuu が立ち上げた同人サークルです。\n興味を出発点に、自由を指針に。作りたいものには、きちんと向き合って作ります。',
    'gloss.orbit': '抒情詩から星の光へ、そして音へ。',
    'orbit.dek': '八つの星が首尾をつなぎ、ひとつの閉じた星環になる。Lyric から Lyra、Vega、Aster を経て「しおん（詩音）」へ、そして再び始まりへ。Lyraster という名は、この軌道をたどって生まれた。',
    'gloss.work': '未完成の軌道は、いまも動いている。',
    'gloss.maker': 'ひとりの作り手、ひろい軌道。',
    'gloss.contact': '好奇心を保って、作り続ける。',
    'work.elle.title': 'Mlle Noir · マリー＝エレオノール',
    'work.elle.desc': 'パリで暮らすデジタルの少女、Marie-Éléonore。自分の部屋で、自分の日々を過ごしている。',
    'work.elle.link_site': '彼女の部屋へ',
    'work.elle.link_notes': '制作手記',
    'work.astrbot.title': 'AstrBot 擬人対話プラグイン群',
    'work.astrbot.desc': 'Mlle Noir から抽出した、AstrBot 向けプラグイン 3 種。会話に、少しだけ人らしさを。',
    'work.mine.title': 'Minesweeper · マインスイーパー',
    'work.mine.desc': 'iOS と macOS のマインスイーパー。どの盤面にも、かならず解がある。',
    'work.regedit.desc': 'heyManNice/regedit の macOS 移植版。<code>/etc</code> と <code>plist</code> をレジストリの姿で眺めて、書き換えて遊ぶ、ちょっとした実験。',
    'work.more.note': '次のアイデアを準備中。',
    'maker.bio': 'すべての思いつきを巨大な商業プロダクトに仕立てるのではなく、自分の手で形にして、分かち合い、遊び続けられることを大切にしています。',
    'contact.desc': '話してみたいアイデアや、ちょっとしたご挨拶でも、ぜひお気軽にメールをお寄せください。',
  },
};

function normalizeLang(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const low = raw.trim().toLowerCase();
  if (low.startsWith('ja')) return 'ja';
  if (low.startsWith('zh')) return 'zh';
  if (low.startsWith('en')) return 'en';
  return null;
}

function readCookie(name) {
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
}

function writeCookie(name, value) {
  try {
    const host = location.hostname;
    const isLyraster = host === 'lyraster.com' || host.endsWith('.lyraster.com');
    const domain = isLyraster ? '; Domain=.lyraster.com' : '';
    document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; SameSite=Lax${domain}`;
  } catch {}
}

function ensureJapaneseFonts() {
  if (document.getElementById('lyraster-jp-fonts')) return;
  const link = document.createElement('link');
  link.id = 'lyraster-jp-fonts';
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500&family=Noto+Serif+JP:wght@600&display=swap';
  document.head.appendChild(link);
}

export function detectInitialLang() {
  try {
    const urlLang = normalizeLang(new URLSearchParams(location.search).get('lang'));
    if (urlLang) return urlLang;
  } catch {}

  const attrLang = normalizeLang(document.documentElement.getAttribute('data-lang'));
  if (attrLang) return attrLang;

  const cookieLang = normalizeLang(readCookie(COOKIE_NAME));
  if (cookieLang) return cookieLang;

  try {
    const lsLang = normalizeLang(localStorage.getItem(STORAGE_KEY));
    if (lsLang) return lsLang;
  } catch {}

  const langs = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || 'en'];
  for (const item of langs) {
    const match = normalizeLang(item);
    if (match) return match;
  }
  return 'en';
}

export function createI18n({ onChange } = {}) {
  let currentLang = detectInitialLang();
  const root = document.documentElement;
  const menuWrap = document.getElementById('lang-menu');
  const trigger = document.getElementById('lang-trigger');
  const codeEl = document.getElementById('lang-code');
  const dropdown = document.getElementById('lang-dropdown');
  const options = dropdown ? Array.from(dropdown.querySelectorAll('[data-lang-opt]')) : [];
  const metaDesc = document.querySelector('meta[name="description"]');
  const ogDesc = document.querySelector('meta[property="og:description"]');

  const hasKey = (key, lang = currentLang) => {
    const table = I18N_DICT[lang] || I18N_DICT.en;
    return (
      Object.prototype.hasOwnProperty.call(table, key) ||
      Object.prototype.hasOwnProperty.call(I18N_DICT.zh, key)
    );
  };

  const t = (key, lang = currentLang) => {
    const table = I18N_DICT[lang] || I18N_DICT.en;
    return table[key] ?? I18N_DICT.zh[key] ?? '';
  };

  const setOpen = (open) => {
    if (!menuWrap || !trigger) return;
    menuWrap.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  const apply = (lang, { persist = false, syncUrl = false } = {}) => {
    const safeLang = SUPPORTED_LANGS.includes(lang) ? lang : 'en';
    currentLang = safeLang;

    root.setAttribute('lang', HTML_LANG_MAP[safeLang]);
    root.setAttribute('data-lang', safeLang);

    if (safeLang === 'ja') ensureJapaneseFonts();

    document.title = t('meta.title', safeLang);
    if (metaDesc) metaDesc.setAttribute('content', t('meta.desc', safeLang));
    if (ogDesc) ogDesc.setAttribute('content', t('meta.desc', safeLang));

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (hasKey(key, safeLang)) el.textContent = t(key, safeLang);
    });

    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.dataset.i18nHtml;
      if (hasKey(key, safeLang)) el.innerHTML = t(key, safeLang);
    });

    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      const pairs = el.dataset.i18nAttr.split(',');
      pairs.forEach((pair) => {
        const [attr, key] = pair.split(':').map((s) => s.trim());
        if (!attr || !key) return;
        const val = t(key, safeLang);
        if (val) el.setAttribute(attr, val);
      });
    });

    // Update meridian ruler node labels
    const steps = ORBIT_STEPS_I18N[safeLang] || ORBIT_STEPS_I18N.en;
    document.querySelectorAll('.meridian-node').forEach((node) => {
      const idx = Number(node.dataset.index || 0);
      const nameEl = node.querySelector('.m-name');
      if (nameEl && steps[idx]) nameEl.textContent = steps[idx].meridian;
    });

    if (codeEl) codeEl.textContent = LANG_CODE_MAP[safeLang];
    options.forEach((opt) => {
      const active = opt.dataset.langOpt === safeLang;
      opt.classList.toggle('is-active', active);
      opt.setAttribute('aria-checked', active ? 'true' : 'false');
    });

    if (persist) {
      writeCookie(COOKIE_NAME, safeLang);
      try {
        localStorage.setItem(STORAGE_KEY, safeLang);
      } catch {}
    }

    if (syncUrl) {
      try {
        const url = new URL(location.href);
        if (url.searchParams.has('lang')) {
          url.searchParams.set('lang', safeLang);
          history.replaceState(null, '', url.toString());
        }
      } catch {}
    }

    root.removeAttribute('data-i18n-pending');

    if (typeof onChange === 'function') onChange(safeLang, t);
  };

  if (trigger && menuWrap) {
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!menuWrap.classList.contains('is-open'));
    });

    options.forEach((opt) => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        const chosen = opt.dataset.langOpt;
        setOpen(false);
        if (chosen && chosen !== currentLang) {
          apply(chosen, { persist: true, syncUrl: true });
        }
        if (e.detail === 0) trigger.focus();
      });
    });

    document.addEventListener('click', (e) => {
      if (!menuWrap.contains(e.target)) setOpen(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuWrap.classList.contains('is-open')) {
        setOpen(false);
        trigger.focus();
      }
    });
  }

  // Persist URL-provided ?lang= so cross-subdomain navigation remembers it
  const hasUrlLang = (() => {
    try {
      return Boolean(normalizeLang(new URLSearchParams(location.search).get('lang')));
    } catch {
      return false;
    }
  })();

  apply(currentLang, { persist: hasUrlLang, syncUrl: false });

  return {
    getLang: () => currentLang,
    t,
    setLang: (lang) => apply(lang, { persist: true, syncUrl: true }),
  };
}
