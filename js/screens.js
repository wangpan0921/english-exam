// 页面与玩法：首页、单元地图、6 类题型引擎、周末作战、期末模拟、战报与错词本
var Engine = require('./engine.js');
var Data = require('./data.js');
var Store = require('./storage.js');
var Audio = require('./audio.js');
var Progress = require('./progress.js');
var Input = require('./input.js');
var C = Engine.C;
var W = Engine.W;
var H = Engine.H;

var S = {
  save: Store.load(),
  quiz: null,
  currentUnit: null,
  lastReport: null
};

// 页面导航栈：记录进入当前页之前的页面，供“返回”逐层回退
var navStack = [];
var currentScreen = null;

function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function shuffleChoices(item) {
  var pairs = item.o.map(function (o, i) { return { text: o, correct: i === item.a }; });
  pairs = shuffle(pairs);
  return {
    kind: 'choice',
    q: item.q,
    o: pairs.map(function (p) { return p.text; }),
    a: pairs.findIndex(function (p) { return p.correct; }),
    e: item.e || '',
    tag: item.tag || '',
    unit: item.unit || 0,
    key: item.q,
    cat: item.cat || 'g',
    passage: item.passage || '',
    title: item.title || '',
    speak: item.speak || '',
    speakMode: item.speakMode || ''
  };
}

function getUnit(id) {
  return Data.UNITS.find(function (u) { return u.id === id; }) || Data.UNITS[0];
}

function allWords() {
  var out = [];
  Data.UNITS.forEach(function (u) {
    u.words.forEach(function (w) {
      out.push({ en: w[0], cn: w[1], unit: u.id });
    });
  });
  return out;
}

function pickWords(pool, n, mode, exclude) {
  var seen = {};
  var words = pool.filter(function (w) {
    if (!w || !w.en || w.en.length < 2 || seen[w.en]) return false;
    if (exclude && exclude.indexOf(w.en) >= 0) return false;
    seen[w.en] = true;
    return true;
  });
  var chosen = shuffle(words).slice(0, n);
  return chosen.map(function (w) {
    var field = mode === 'en2cn' ? 'cn' : 'en';
    var used = {};
    used[w[field]] = true;
    var distractors = [];
    shuffle(words).forEach(function (x) {
      if (distractors.length >= 3) return;
      if (x.en === w.en || x.cn === w.cn || used[x[field]]) return;
      used[x[field]] = true;
      distractors.push(x);
    });
    if (mode === 'en2cn') {
      // 英译汉：题干是英文单词，进入即朗读题干，可点喇叭重听
      return shuffleChoices({
        q: w.en, o: [w.cn].concat(distractors.map(function (d) { return d.cn; })), a: 0,
        e: w.en + ' = ' + w.cn, tag: 'Unit ' + w.unit + ' 词汇', unit: w.unit, cat: 'w', key: w.en + '|w',
        speak: w.en, speakMode: 'question'
      });
    }
    // 汉译英：选项为英文单词，点选时朗读该选项
    return shuffleChoices({
      q: '「' + w.cn + '」对应的英文是？', o: [w.en].concat(distractors.map(function (d) { return d.en; })), a: 0,
      e: w.en + ' = ' + w.cn, tag: 'Unit ' + w.unit + ' 词汇', unit: w.unit, cat: 'w', key: w.en + '|w',
      speak: w.en, speakMode: 'options'
    });
  });
}

function makeSpell(word) {
  if (word.en.indexOf(' ') >= 0) {
    return {
      kind: 'assemble', target: word.en,
      chunks: shuffle(word.en.split(/\s+/)),
      hint: word.cn, e: word.en + ' = ' + word.cn,
      tag: 'Unit ' + word.unit + ' 短语拼写', unit: word.unit,
      key: word.en + '|s', cat: 'w', prompt: '按正确顺序拼出短语'
    };
  }
  // 把单词拆成 2-3 段，打乱后重新拼装，避免生成易错干扰项
  var len = word.en.length;
  var parts = [];
  if (len <= 6) {
    var cut = Math.ceil(len / 2);
    parts = [word.en.slice(0, cut), word.en.slice(cut)];
  } else {
    var p1 = Math.max(2, Math.floor(len / 3));
    var p2 = Math.max(p1 + 1, Math.floor(len * 2 / 3));
    parts = [word.en.slice(0, p1), word.en.slice(p1, p2), word.en.slice(p2)];
  }
  return {
    kind: 'assemble',
    target: word.en,
    chunks: shuffle(parts),
    hint: word.cn,
    e: word.en + ' = ' + word.cn,
    tag: 'Unit ' + word.unit + ' 拼写',
    unit: word.unit,
    key: word.en + '|s',
    cat: 'w',
    prompt: '按正确顺序拼出单词'
  };
}

function makeSentence(en, cn, unit, title) {
  var chunks = en.replace(/[.!?]$/, '').split(/\s+/).filter(Boolean);
  var last = chunks.length - 1;
  if (last >= 0) chunks[last] = chunks[last] + en.slice(-1);
  return {
    kind: 'assemble',
    target: en,
    chunks: shuffle(chunks),
    hint: cn,
    e: en + ' — ' + cn,
    tag: title || ('Unit ' + unit + ' 重点句型'),
    unit: unit,
    key: en + '|t',
    cat: 's',
    prompt: '点击词块，按顺序拼出句子'
  };
}

function makeGrammar(items) {
  return shuffle(items).map(function (g) {
    var q = shuffleChoices(g);
    q.cat = 'g';
    q.key = g.q + '|g';
    return q;
  });
}

function makePhonics(items) {
  return shuffle(items).map(function (p) {
    var q = shuffleChoices(p);
    q.cat = 'p';
    q.key = p.q + '|p';
    q.underline = p.underline || null;
    return q;
  });
}

function makeReading(units) {
  var out = [];
  shuffle(units).forEach(function (u) {
    var r = u.reading;
    r.qs.forEach(function (item) {
      var q = shuffleChoices(item);
      q.passage = r.text;
      q.title = r.title;
      q.e = '正确答案：' + q.o[q.a] + '（依据短文《' + r.title + '》作答）';
      q.cat = 'r';
      q.tag = 'Unit ' + u.id + ' 阅读';
      q.unit = u.id;
      q.key = r.title + '|' + item.q + '|r';
      out.push(q);
    });
  });
  return out;
}

function makeWritingItem(frame, title, unit) {
  var pair = frame[2] || [frame[0], frame[1]];
  var item = makeSentence(pair[0], pair[1], unit, title);
  item.cat = 'f';
  item.key = frame[0] + '|f';
  item.hint = frame[1] + '\n参考骨架：' + frame[0];
  item.e = '写作命题「' + title + '」：' + frame[0] + ' / ' + pair[0] + ' — ' + pair[1];
  item.prompt = '写作句型 · 按正确语序组句';
  return item;
}

function header(ui, title, onBack, rightText, titleX) {
  if (onBack) {
    ui.button(16, 24, 56, 28, '‹ 返回', onBack, { fill: '#E2E8F0', color: C.dark, size: 12, r: 14 });
  }
  var tx = titleX || (onBack ? 82 : 18);
  var maxTitleW = Math.max(60, W - 20 - tx - (rightText ? 46 : 0));
  ui.text(ui.fit(title, 18, maxTitleW), tx, 38, 18, C.dark, 'left', true);
  if (rightText) ui.text(rightText, W - 18, 40, 11, C.muted, 'right');
  ui.rect(18, 74, W - 36, 1, C.line);
}

function statusBar(ui, save, onTogglePure) {
  ui.card(18, 94, W - 36, 44);
  var e = save.energy || 0;
  ui.text('⚡ 能量 ' + e, 28, 116, 11, C.dark, 'left', true);
  ui.text('★ 星星币 ' + (save.coins || 0), 106, 116, 11, C.dark, 'left', true);
  ui.text('错题 ' + Store.wrongCount(save), 216, 116, 11, C.dark, 'left', true);
  ui.button(W - 92, 104, 64, 24, save.pureMode ? '纯复习✓' : '纯复习', onTogglePure, {
    fill: save.pureMode ? C.softGreen : '#F1F5F9',
    color: save.pureMode ? C.success : C.muted,
    size: 10, r: 12
  });
}

function totalStars(save) {
  return Object.keys(save.unitStars || {}).reduce(function (s, k) { return s + (save.unitStars[k] || 0); }, 0);
}

// ============ 首页 ============
function homeScreen() {
  return {
    enter: function () {},
    render: function (ui) {
      ui.clear(C.bg);
      ui.rect(-120, -120, W + 240, 280, '#3B82F6');
      ui.text('英语期末夺星', 20, 44, 24, '#FFFFFF', 'left', true);
      ui.text('北京版 · 六年级上册 · 2026 新版', 20, 74, 12, '#DBEAFE');
      ui.pill(20, 94, 116, 24, '8 单元全考点', '#FFFFFF', C.primaryDark, 11);
      ui.pill(144, 94, 132, 24, '周末 20 分钟一轮', '#FFFFFF', C.primaryDark, 11);

      // 主作战卡
      ui.card(18, 134, W - 36, 150);
      ui.pill(32, 148, 88, 22, '周末复习作战', C.softAmber, C.amber, 11);
      ui.text('一轮扫完本学期考点', 32, 192, 18, C.dark, 'left', true);
      ui.wrap('单元扫荡 → 考点突袭 → 期末模拟 → 战报回流，错词自动安排复习。',
        32, 220, 12, C.muted, 18, W - 84);
      ui.button(32, 248, W - 100, 28, '▶ 开始本轮复习（约 15 分钟）', function () {
        startWeekendRun();
      }, { fill: C.primary, size: 13, bold: true });

      // 快捷入口
      var items = [
        { t: '单元地图', d: '8 单元任选复习', c: '#3B82F6', bg: C.softBlue, fn: function () { go('map'); } },
        { t: '期末模拟卷', d: '全册综合限时', c: '#EF4444', bg: C.softRed, fn: function () { startFinalExam(); } },
        { t: '语法快判', d: '时态 · 句型 76 题', c: '#8B5CF6', bg: '#F5F3FF', fn: function () { startGrammarDrill(); } },
        { t: '发音雷达', d: '语音 22 题', c: '#06B6D4', bg: '#ECFEFF', fn: function () { startPhonicsDrill(); } },
        { t: '故事寻宝', d: '阅读 8 篇', c: '#F59E0B', bg: C.softAmber, fn: function () { startReadingDrill(); } },
        { t: '错词补给站', d: '到期 ' + Store.dueWrongs(S.save).length + ' 条', c: '#10B981', bg: C.softGreen, fn: function () { go('wrong'); } }
      ];
      items.forEach(function (it, idx) {
        var col = idx % 2, row = Math.floor(idx / 2);
        var x = 18 + col * 174, y = 304 + row * 92;
        ui.card(x, y, 165, 80);
        ui.rect(x + 12, y + 12, 30, 30, it.bg, null, 8);
        ui.text(it.t[0], x + 27, y + 27, 14, it.c, 'center', true);
        ui.text(it.t, x + 50, y + 26, 14, C.dark, 'left', true);
        ui.text(it.d, x + 14, y + 58, 11, C.muted);
        ui.hit(x, y, 165, 80, it.fn, it.t);
      });

      // 趣味入口：成就墙 / 打卡日历 / 家长约定卡
      ui.button(18, 574, 110, 34, '🏅 成就墙', function () { go('badges'); },
        { fill: C.softAmber, color: C.amber, size: 12, bold: true });
      ui.button(133, 574, 110, 34, '📅 打卡 ' + (S.save.streak || 0) + ' 天', function () { go('checkin'); },
        { fill: C.softBlue, color: C.primaryDark, size: 12, bold: true });
      ui.button(248, 574, 109, 34, '🎁 家长约定', function () { go('promise'); },
        { fill: C.softGreen, color: C.success, size: 12, bold: true });

      statusBar(ui, S.save, function () {
        S.save.pureMode = !S.save.pureMode;
        Store.save(S.save);
      });

      ui.button(18, 626, W - 36, 30, '无广告 · 离线可玩 · 20 分钟温和提醒 ›', function () {
        go('restRules');
      }, { fill: C.bg, color: C.muted, size: 10, r: 8, hitLabel: '20 分钟温和提醒' });
    }
  };
}

// ============ 单元地图 ============
function mapScreen() {
  return {
    render: function (ui) {
      ui.clear(C.bg);
      header(ui, '单元地图', back, '2026 新版 · 8 单元');
      Data.UNITS.forEach(function (u, idx) {
        var col = idx % 2, row = Math.floor(idx / 2);
        var x = 18 + col * 174, y = 98 + row * 132;
        var stars = S.save.unitStars[u.id] || 0;
        ui.card(x, y, 165, 118, C.card);
        ui.rect(x, y, 165, 6, u.color, null, 3);
        ui.text('Unit ' + u.id, x + 12, y + 24, 12, u.color, 'left', true);
        ui.text(u.cn, x + 12, y + 46, 15, C.dark, 'left', true);
        ui.text(ui.fit(u.theme, 10, 141), x + 12, y + 68, 10, C.muted);
        ui.text(ui.fit(u.title, 9, 141), x + 12, y + 84, 9, C.muted);
        ui.stars(x + 82, y + 24, stars, 13);
        ui.hit(x, y, 165, 118, function () { go('mode', u.id); }, 'Unit ' + u.id);
      });
      ui.button(18, 632, W - 36, 26, '全书混合 · 期末模拟卷 →', function () { startFinalExam(); },
        { fill: C.softRed, color: C.danger, size: 12, r: 10 });
    }
  };
}

// ============ 单元玩法选择 ============
function modeScreen(unitId) {
  var u = getUnit(unitId);
  var acts = [
    { t: '背单词', d: '英译汉 / 汉译英 · 本单元全部词汇', c: C.primary, bg: C.softBlue, fn: function () { go('wordMode', u.id); } },
    { t: '单元扫荡', d: '词汇打靶 + 拼写 + 句型拼装', c: '#3B82F6', bg: C.softBlue, q: function () { return buildUnitSweep(u); } },
    { t: '语法闯关', d: '本单元重点时态与句型', c: '#8B5CF6', bg: '#F5F3FF', q: function () { return makeGrammar(u.grammar).concat(makePhonics(u.phonics)); } },
    { t: '发音雷达', d: 'Letters and Sounds 专项', c: '#06B6D4', bg: '#ECFEFF', q: function () { return u.phonics.length ? makePhonics(u.phonics) : makePhonics(Data.PHONICS_ALL.slice(0, 6)); } },
    { t: '故事寻宝', d: '课文主题短文 + 细节题', c: '#F59E0B', bg: C.softAmber, q: function () { return makeReading([u]); } },
    { t: '句子工坊', d: '写作骨架 + 仿写组句', c: '#10B981', bg: C.softGreen, q: function () { return buildWriting(u); } },
    { t: '单元综合测', d: '全题型混合 · 评星挑战', c: '#EF4444', bg: C.softRed, q: function () { return buildUnitTest(u); } }
  ];
  return {
    render: function (ui) {
      ui.clear(C.bg);
      header(ui, 'Unit ' + u.id + ' · ' + u.cn, back, u.lessons + ' 课');
      ui.card(18, 98, W - 36, 74, u.color);
      ui.text(u.title, 32, 124, 15, '#FFFFFF', 'left', true);
      ui.text(u.theme + ' · ' + u.words.length + ' 词 / ' + u.sentences.length + ' 句', 32, 150, 11, '#FFFFFF');
      ui.stars(W - 62, 135, S.save.unitStars[u.id] || 0, 15);

      acts.forEach(function (a, i) {
        var y = 180 + i * 64;
        ui.card(18, y, W - 36, 56);
        ui.rect(30, y + 11, 34, 34, a.bg, null, 10);
        ui.text(a.t[0], 47, y + 28, 14, a.c, 'center', true);
        ui.text(a.t, 76, y + 20, 14, C.dark, 'left', true);
        ui.text(a.d, 76, y + 39, 10, C.muted);
        ui.text('›', W - 36, y + 28, 20, C.muted, 'center');
        ui.hit(18, y, W - 36, 56, function () {
          if (a.fn) { a.fn(); return; }
          startQuiz(a.t + ' · Unit ' + u.id, a.q(), u.id, a.t === '单元综合测');
        }, a.t);
      });
    }
  };
}

// ============ 组卷 ============
function buildUnitSweep(u) {
  var words = u.words.map(function (w) { return { en: w[0], cn: w[1], unit: u.id }; });
  var q = [];
  q = q.concat(pickWords(words, 5, 'cn2en'));
  q = q.concat(shuffle(words.filter(function (w) { return w.en.length >= 5; })).slice(0, 3).map(makeSpell));
  q = q.concat(shuffle(u.sentences).slice(0, 4).map(function (s) {
    return makeSentence(s[0], s[1], u.id, 'Unit ' + u.id + ' 重点句型');
  }));
  return shuffle(q);
}

// 单元背单词：按本单元全部词汇生成英译汉或汉译英选择题
function buildWordMem(u, mode) {
  var words = u.words.map(function (w) { return { en: w[0], cn: w[1], unit: u.id }; });
  return pickWords(words, words.length, mode);
}

function startWordMem(u, mode) {
  var label = mode === 'en2cn' ? '英译汉' : '汉译英';
  startQuiz('背单词 · Unit ' + u.id + ' · ' + label, buildWordMem(u, mode), u.id, false, 'word-' + mode);
}

// ============ 单元背单词入口 ============
function wordModeScreen(unitId) {
  var u = getUnit(unitId);
  return {
    render: function (ui) {
      ui.clear(C.bg);
      header(ui, 'Unit ' + u.id + ' · 背单词', back, u.words.length + ' 词');
      ui.card(18, 98, W - 36, 92, u.color);
      ui.text(u.title, 32, 124, 15, '#FFFFFF', 'left', true);
      ui.text(u.theme + ' · 本单元 ' + u.words.length + ' 个词 / 短语', 32, 152, 11, '#FFFFFF');
      ui.text('选一种练法，全部单词随机出现', 32, 174, 10, '#FFFFFF');

      ui.card(18, 206, W - 36, 128);
      ui.text('① 看英文，选中文', 34, 232, 15, C.dark, 'left', true);
      ui.text('建立“英文词形 → 中文意思”的快速反应', 34, 258, 11, C.muted);
      ui.button(34, 282, W - 68, 36, '开始英译汉（题目自动朗读）', function () {
        startWordMem(u, 'en2cn');
      }, { fill: C.primary, size: 13, bold: true });

      ui.card(18, 348, W - 36, 128);
      ui.text('② 看中文，选单词', 34, 374, 15, C.dark, 'left', true);
      ui.text('点英文选项会朗读，建立“意思 → 词形 → 发音”', 34, 400, 11, C.muted);
      ui.button(34, 424, W - 68, 36, '开始汉译英（点选项发音）', function () {
        startWordMem(u, 'cn2en');
      }, { fill: C.success, size: 13, bold: true });

      ui.card(18, 490, W - 36, 92, C.softAmber);
      ui.text('小提示', 32, 512, 12, C.amber, 'left', true);
      ui.wrap('答错自动进错词本；答对得星星币。可反复练，直到每个词都读得准、认得快。',
        32, 536, 10.5, '#92400E', 15, W - 68);

      ui.button(18, 600, W - 36, 38, '返回 Unit ' + u.id + ' 玩法', back,
        { fill: '#E2E8F0', color: C.dark, size: 13 });
    }
  };
}

function buildWriting(u) {
  var f = u.writing.frames.slice(0, 4);
  var sents = shuffle(u.sentences);
  var q = f.map(function (item) {
    return makeWritingItem(item, u.writing.title, u.id);
  });
  q = q.concat(sents.slice(0, 3).map(function (s) {
    return makeSentence(s[0], s[1], u.id, '仿写素材');
  }));
  return q;
}

function buildUnitTest(u) {
  var words = u.words.map(function (w) { return { en: w[0], cn: w[1], unit: u.id }; });
  var q = [];
  q = q.concat(pickWords(words, 4, 'cn2en'));
  q = q.concat(shuffle(words.filter(function (w) { return w.en.length >= 5; })).slice(0, 2).map(makeSpell));
  q = q.concat(shuffle(u.sentences).slice(0, 3).map(function (s) { return makeSentence(s[0], s[1], u.id); }));
  q = q.concat(makeGrammar(u.grammar).slice(0, 5));
  q = q.concat(makePhonics(u.phonics).slice(0, 2));
  q = q.concat(makeReading([u]).slice(0, 2));
  return shuffle(q);
}

function buildWeekendRun() {
  // 优先攻克星级最低的单元，再叠加全册语法/语音/阅读/写作
  var ranked = Data.UNITS.slice().sort(function (a, b) {
    return (S.save.unitStars[a.id] || 0) - (S.save.unitStars[b.id] || 0);
  });
  var focus = ranked.slice(0, 3);
  var q = [];
  focus.forEach(function (u) {
    var words = u.words.map(function (w) { return { en: w[0], cn: w[1], unit: u.id }; });
    q = q.concat(pickWords(words, 3, Math.random() > 0.5 ? 'cn2en' : 'en2cn'));
    q = q.concat(shuffle(u.sentences).slice(0, 1).map(function (s) {
      return makeSentence(s[0], s[1], u.id);
    }));
  });
  q.forEach(function (item, i) { item.stage = '阶段 1 · 单元扫荡'; });
  var g = makeGrammar(Data.GRAMMAR_ALL).slice(0, 6).map(function (x) { x.stage = '阶段 2 · 考点突袭'; return x; });
  var p = makePhonics(Data.PHONICS_ALL).slice(0, 3).map(function (x) { x.stage = '阶段 2 · 考点突袭'; return x; });
  var r = makeReading(Data.UNITS).slice(0, 3).map(function (x) { x.stage = '阶段 3 · 期末模拟'; return x; });
  var wu = getUnit(8);
  var f = wu.writing.frames.slice(0, 2).map(function (item, i) {
    var x = makeWritingItem(item, wu.writing.title, 8);
    x.stage = '阶段 3 · 期末模拟';
    return x;
  });
  return q.concat(g, p, r, f);
}

function buildFinalExam() {
  var all = allWords();
  var q = [];
  q = q.concat(pickWords(all, 8, 'cn2en'));
  q = q.concat(pickWords(all, 3, 'en2cn'));
  q = q.concat(shuffle(all.filter(function (w) { return w.en.length >= 5; })).slice(0, 3).map(makeSpell));
  q = q.concat(shuffle(Data.UNITS).slice(0, 6).reduce(function (acc, u) {
    return acc.concat(shuffle(u.sentences).slice(0, 1).map(function (s) {
      return makeSentence(s[0], s[1], u.id);
    }));
  }, []));
  q = q.concat(makeGrammar(Data.GRAMMAR_ALL).slice(0, 8));
  q = q.concat(makePhonics(Data.PHONICS_ALL).slice(0, 4));
  q = q.concat(makeReading(Data.UNITS).slice(0, 4));
  var wu = getUnit(8);
  q = q.concat(makeWritingItem(wu.writing.frames[0], '期末写作命题', 8));
  return shuffle(q);
}

function buildWrongReview() {
  var due = Store.dueWrongs(S.save);
  var q = [];
  due.forEach(function (w) {
    if (w.kind === 'w') {
      var words = allWords();
      var target = words.find(function (x) { return x.en === w.en; });
      if (target) {
        q = q.concat(pickWords([target], 1, 'cn2en'));
        q = q.concat(pickWords([target], 1, 'en2cn'));
      }
    } else if (w.kind === 's' || w.kind === 'f') {
      // 句型 / 写作骨架错题：用原句重组练习
      var hasPunc = /[.!?]$/.test(w.en);
      var chunks = w.en.replace(/[.!?]$/, '').split(/\s+/);
      if (hasPunc) chunks[chunks.length - 1] += w.en.slice(-1);
      q.push({
        kind: 'assemble', target: w.en,
        chunks: shuffle(chunks),
        hint: w.cn, e: w.cn, tag: '错题回炉', unit: w.unit,
        key: w.en + '|' + w.kind, cat: w.kind, prompt: '再拼一次这句话'
      });
    } else if (w.kind === 'g' || w.kind === 'p' || w.kind === 'r') {
      var found = null;
      if (w.kind === 'r') {
        var parts = String(w.en).split('|');
        var qText = parts.pop();
        var title = parts.join('|');
        Data.UNITS.forEach(function (u) {
          if (u.reading.title === title) {
            var match = u.reading.qs.find(function (x) { return x.q === qText; });
            if (match) found = Object.assign({}, match, {
              passage: u.reading.text, title: title,
              e: '正确答案：' + match.o[match.a] + '（依据短文《' + title + '》作答）'
            });
          }
        });
      } else {
        var pool = w.kind === 'p' ? Data.PHONICS_ALL : Data.GRAMMAR_ALL;
        found = pool.find(function (x) { return x.q === w.en; });
      }
      if (found) {
        var item = shuffleChoices(found);
        item.cat = w.kind;
        item.key = w.en + '|' + w.kind;
        item.underline = found.underline || null;
        q.push(item);
      }
    }
  });
  return q;
}

function buildGrammarDrill() { return makeGrammar(Data.GRAMMAR_ALL).slice(0, 12); }
function startGrammarDrill() { startQuiz('语法快判 · 全册', buildGrammarDrill(), 0, false); }
function startPhonicsDrill() { startQuiz('发音雷达 · 全册', makePhonics(Data.PHONICS_ALL).slice(0, 10), 0, false); }
function startReadingDrill() { startQuiz('故事寻宝 · 全册', makeReading(Data.UNITS).slice(0, 8), 0, false); }
function startWeekendRun() {
  startQuiz('周末复习作战', buildWeekendRun(), 0, false, 'weekend');
}
function startFinalExam() {
  startQuiz('期末模拟卷', buildFinalExam(), 0, false, 'final', 15 * 60);
}

// ============ 答题引擎 ============
function startQuiz(title, questions, unitId, isUnitTest, type, limitSec) {
  if (!questions || !questions.length) {
    if (typeof wx !== 'undefined' && wx.showToast) {
      wx.showToast({ title: '暂无到期错题，先去闯关吧', icon: 'none' });
    }
    return;
  }
  var pure = !!S.save.pureMode;
  if (!pure) {
    Store.useEnergy(S.save, 4);
    Store.touchDay(S.save);
    Store.save(S.save);
  }
  S.quiz = {
    pure: pure,
    title: title,
    questions: questions,
    idx: 0,
    correct: 0,
    combo: 0,
    maxCombo: 0,
    coinGain: 0,
    score: 0,
    catTotal: {},
    catRight: {},
    mistakes: [],
    unitId: unitId,
    isUnitTest: !!isUnitTest,
    type: type || 'practice',
    limitSec: limitSec || 0,
    remain: limitSec || 0,
    feedback: null,
    picked: [],
    answers: [],
    picks: [],
    reviewIdx: -1,
    remindSec: 0,
    remindShown: false,
    resting: false,
    autoSpoke: false,
    done: false
  };
  Audio.resetRewards();
  go('quiz', null, { replace: currentScreen && currentScreen.name === 'report' });
}

// 回看已作答题目：不改动当前题的进度与得分，只切换查看索引
function showPrevQuestion() {
  var qz = S.quiz;
  if (!qz) return;
  var from = qz.reviewIdx >= 0 ? qz.reviewIdx : qz.idx;
  if (from <= 0) return;
  qz.reviewIdx = from - 1;
  qz.autoSpoke = true;
}

function closeReview() {
  var qz = S.quiz;
  if (!qz) return;
  qz.reviewIdx = -1;
  qz.autoSpoke = true;
}

// 20 分钟温和提醒的两个选择：继续 5 分钟，或休息后重新计时
function continueFiveMinutes() {
  var qz = S.quiz;
  if (!qz) return;
  qz.remindShown = false;
  qz.remindSec = 15 * 60;
}

function startRestBreak() {
  var qz = S.quiz;
  if (!qz) return;
  qz.remindShown = false;
  qz.resting = true;
  qz.remindSec = 0;
}

function resumeFromRest() {
  var qz = S.quiz;
  if (!qz) return;
  qz.resting = false;
  qz.remindSec = 0;
}

function quizScreen() {
  var qz = S.quiz;
  return {
    update: function (dt) {
      if (qz.done) return;
      // 连续答题满 20 分钟弹出一次温和提醒；提醒/休息期间不计时
      if (!qz.remindShown && !qz.resting) {
        qz.remindSec += dt;
        if (qz.remindSec >= 20 * 60) {
          qz.remindSec = 20 * 60;
          qz.remindShown = true;
        }
      }
      if (qz.limitSec > 0 && !qz.feedback && !qz.remindShown && !qz.resting) {
        qz.remain -= dt;
        if (qz.remain <= 0) { qz.remain = 0; finishQuiz(); }
      }
    },
    render: function (ui) {
      if (qz.done) return;
      var isReview = qz.reviewIdx >= 0;
      var viewIdx = isReview ? qz.reviewIdx : qz.idx;
      var q = qz.questions[viewIdx];
      var viewFeedback = isReview ? qz.answers[viewIdx] : qz.feedback;
      var viewPicked = isReview ? (qz.picks[viewIdx] || []) : qz.picked;
      // 英译汉：进入题目自动朗读题干英文一次；切题后由“下一题”重置 autoSpoke
      if (!isReview && !qz.autoSpoke && q.speakMode === 'question' && q.speak) {
        qz.autoSpoke = true;
        Audio.speak(q.speak);
      }
      ui.clear(C.bg);
      var rightLabel = isReview ? ('回看 ' + (viewIdx + 1) + '/' + qz.questions.length)
        : ((qz.idx + 1) + '/' + qz.questions.length);
      if (qz.pure) rightLabel += ' · 纯复习';
      header(ui, qz.title, function () { back(); }, rightLabel,
        viewIdx > 0 ? 150 : 82);
      if (viewIdx > 0) {
        ui.button(80, 24, 62, 28, '‹ 上一题', function () { showPrevQuestion(); },
          { fill: C.softBlue, color: C.primaryDark, size: 11, r: 14 });
      }
      ui.progress(18, 88, W - 36, 6, viewIdx / qz.questions.length, C.primary);
      ui.text('连击 ×' + qz.combo + '   得分 ' + qz.score, W - 18, 112, 11, C.muted, 'right');
      if (qz.limitSec > 0) {
        var mm = Math.floor(qz.remain / 60);
        var ss = Math.floor(qz.remain % 60);
        ui.text('剩余 ' + mm + ':' + (ss < 10 ? '0' : '') + ss, 18, 112, 12, qz.remain < 60 ? C.danger : C.dark, 'left', true);
      } else if (q.stage) {
        ui.pill(18, 102, 148, 20, q.stage, C.softAmber, C.amber, 10);
      } else {
        ui.pill(18, 102, 116, 20, q.tag || '练习', C.softBlue, C.primary, 10);
      }

      var y = 132;
      if (q.passage) {
        var ph = ui.wrapHeight(q.passage, 12, 18, W - 64) + 36;
        ui.card(18, y, W - 36, ph, '#FFFBEB');
        ui.text('阅读短文 · ' + q.title, 32, y + 18, 11, C.amber, 'left', true);
        ui.wrap(q.passage, 32, y + 38, 12, C.dark, 18, W - 64);
        y += ph + 8;
      }

      var promptText = q.kind === 'choice' ? q.q : (q.prompt + '\n' + q.hint);
      var promptH = ui.wrapHeight(promptText, q.kind === 'choice' ? 16 : 15, 22, W - 68) + 30;
      ui.card(18, y, W - 36, promptH);
      var hasAudio = !!q.speak && Audio.has(q.speak);
      if (q.kind === 'choice') {
        if (q.underline) {
          ui.wrapUnderlined(q.q, q.underline, 34, y + 16, 16, C.dark, 22, W - (hasAudio ? 108 : 68));
        } else {
          ui.wrap(q.q, 34, y + 16, 16, C.dark, 22, W - (hasAudio ? 108 : 68));
        }
        if (hasAudio) {
          ui.button(W - 74, y + 12, 44, 30, '🔊', function () {
            Audio.speak(q.speak);
          }, { fill: C.softBlue, color: C.primaryDark, size: 15, r: 10, hitLabel: '朗读' });
        }
      } else {
        ui.text(q.prompt, 34, y + 15, 11, C.primary, 'left', true);
        ui.wrap(q.hint, 34, y + 36, 15, C.dark, 21, W - 68);
      }
      y += promptH + 12;

      var compact = !!viewFeedback;
      if (q.kind === 'choice') {
        q.o.forEach(function (opt, i) {
          var by = y + i * (compact ? 38 : 54);
          if (by > 570) return;
          var fill = C.card;
          var col = C.dark;
          if (viewFeedback) {
            if (i === q.a) { fill = C.softGreen; col = C.success; }
            else if (i === viewFeedback.picked && viewFeedback.wrong) { fill = C.softRed; col = C.danger; }
            else fill = '#F8FAFC';
          }
          ui.button(18, by, W - 36, compact ? 34 : 48, opt, function () {
            if (viewFeedback || isReview) return;
            answerChoice(i);
          }, { fill: fill, color: col, size: compact ? 13 : 14, r: 12, stroke: C.line, align: 'left', padLeft: 40 });
          ui.text(String.fromCharCode(65 + i), 36, by + (compact ? 17 : 24), 12, C.muted, 'center', true);
        });
      } else if (!compact) {
        ui.text(isReview ? '当时的作答：' : '已选（点词块可撤回）：', 22, y, 10, C.muted);
        var px = 20, py = y + 16, pickedRows = 1;
        viewPicked.forEach(function (ci, slot) {
          var chunk = q.chunks[ci];
          var cw = Math.min(112, Math.max(48, chunk.length * 8 + 20));
          if (px + cw > W - 18) { px = 20; py += 36; pickedRows++; }
          ui.button(px, py, cw, 30, chunk, function () {
            if (viewFeedback || isReview) return;
            qz.picked.splice(slot, 1);
          }, { fill: C.softBlue, color: C.primaryDark, size: 11, r: 8 });
          px += cw + 6;
        });
        var ay = y + 18 + pickedRows * 36 + 12;
        var vis = 0;
        q.chunks.forEach(function (chunk, ci) {
          if (viewPicked.indexOf(ci) >= 0) return;
          var col = vis % 3, row = Math.floor(vis / 3);
          var bx = 18 + col * 118, by = ay + row * 42;
          vis++;
          if (by > 570) return;
          ui.button(bx, by, 110, 34, chunk, function () {
            if (viewFeedback || isReview) return;
            // 拼句子/短语拼写：点词块即朗读该词块（字母片段查不到映射会静默）
            Audio.speak(chunk);
            qz.picked.push(ci);
            if (qz.picked.length === q.chunks.length) checkAssemble();
          }, { fill: C.card, color: C.dark, size: 12, r: 10, stroke: C.line });
        });
        ui.button(18, 590, W - 36, 38, '提交答案', function () { checkAssemble(); },
          { fill: C.primary, size: 14, bold: true });
      }

      if (viewFeedback) {
        var fy = Math.max(476, y + (q.kind === 'choice' ? q.o.length * 38 : 24) + 8);
        var fh = Math.min(146, 622 - fy);
        ui.card(18, fy, W - 36, fh, viewFeedback.correct ? C.softGreen : C.softRed);
        ui.text(isReview ? (viewFeedback.correct ? '✓ 当时答对了！' : '✗ 当时答错了')
          : (viewFeedback.correct ? ('✓ 答对了！' + (qz.pure ? '' : '+' + viewFeedback.gain)) : '✗ 再记一下～'),
          34, fy + 20, 15, viewFeedback.correct ? C.success : C.danger, 'left', true);
        var explain = q.e || (q.kind === 'choice'
          ? ('正确答案：' + String.fromCharCode(65 + q.a) + '. ' + q.o[q.a])
          : ('正确拼法：' + q.target));
        ui.wrap(explain, 34, fy + 44, 11, C.dark, 16, W - 68);
        if (isReview) {
          ui.button(viewIdx > 0 ? 18 : 60, 632, viewIdx > 0 ? 100 : W - 120, 30,
            viewIdx > 0 ? '‹ 更早' : '返回本题',
            function () { if (viewIdx > 0) showPrevQuestion(); else closeReview(); },
            { fill: '#E2E8F0', color: C.dark, size: 12, bold: true });
          if (viewIdx > 0) {
            ui.button(128, 632, W - 146, 30, '返回本题', function () { closeReview(); },
              { fill: C.primary, size: 13, bold: true });
          }
        } else {
          ui.button(18, 632, W - 36, 30, qz.idx + 1 >= qz.questions.length ? '查看战报 ›' : '下一题 ›',
            function () {
              qz.feedback = null;
              qz.picked = [];
              qz.reviewIdx = -1;
              qz.autoSpoke = false;
              if (qz.idx + 1 >= qz.questions.length) finishQuiz();
              else qz.idx++;
            }, { fill: viewFeedback.correct ? C.success : C.primary, size: 14, bold: true });
        }
      }

      // 20 分钟温和提醒：覆盖层不强制退出，挡住底层操作但保留当前题进度
      if (qz.remindShown || qz.resting) {
        ui.rect(0, 0, W, H, 'rgba(15,23,42,0.45)');
        ui.hit(0, 0, W, H, function () {}, '温和提醒遮罩');
        if (qz.remindShown) {
          ui.card(26, 206, W - 52, 226, '#FFFFFF');
          ui.text('休息一下眼睛吧', W / 2, 238, 18, C.dark, 'center', true);
          ui.wrap('已经连续复习 20 分钟啦。起来活动一下、喝口水，或者再坚持 5 分钟都可以。',
            48, 274, 12, C.muted, 18, W - 96, 'center');
          ui.button(48, 338, W - 96, 38, '休息一下', function () { startRestBreak(); },
            { fill: C.success, color: '#FFFFFF', size: 14, bold: true });
          ui.button(48, 388, W - 96, 32, '继续 5 分钟', function () { continueFiveMinutes(); },
            { fill: C.softBlue, color: C.primaryDark, size: 13, bold: true });
        } else {
          ui.card(26, 216, W - 52, 200, '#FFFFFF');
          ui.text('好好休息一下', W / 2, 250, 18, C.success, 'center', true);
          ui.wrap('站起来活动活动，看看远处，喝口水。回来后从当前题继续，计时重新开始。',
            48, 286, 12, C.muted, 18, W - 96, 'center');
          ui.button(48, 344, W - 96, 38, '我回来了，继续复习', function () { resumeFromRest(); },
            { fill: C.primary, size: 14, bold: true });
        }
      }
    }
  };
}

function answerChoice(i) {
  var qz = S.quiz;
  var q = qz.questions[qz.idx];
  // 汉译英：点选时朗读所选英文选项，建立音-形-义联系
  if (q.speakMode === 'options' && q.o && q.o[i]) {
    Audio.speak(q.o[i]);
  } else if (q.speakMode === 'question' && q.speak) {
    Audio.speak(q.speak);
  }
  var ok = i === q.a;
  applyResult(q, ok, i);
  qz.feedback = { correct: ok, wrong: !ok, picked: i, gain: ok && !qz.pure ? (10 + qz.combo * 2) : 0 };
  qz.answers[qz.idx] = qz.feedback;
  qz.picks[qz.idx] = [];
}

function checkAssemble() {
  var qz = S.quiz;
  var q = qz.questions[qz.idx];
  if (qz.picked.length !== q.chunks.length) return;
  var sep = q.target.indexOf(' ') >= 0 ? ' ' : '';
  var built = qz.picked.map(function (i) { return q.chunks[i]; }).join(sep);
  var ok = built.replace(/\s+/g, ' ').trim().toLowerCase() === q.target.replace(/\s+/g, ' ').trim().toLowerCase();
  applyResult(q, ok, -1);
  qz.feedback = { correct: ok, wrong: !ok, picked: -1, gain: ok && !qz.pure ? (15 + qz.combo * 2) : 0 };
  qz.answers[qz.idx] = qz.feedback;
  qz.picks[qz.idx] = qz.picked.slice();
}

function applyResult(q, ok, picked) {
  var qz = S.quiz;
  var cat = q.cat || 'g';
  var base = String(q.key).replace(/\|[a-z]$/, '');
  qz.catTotal[cat] = (qz.catTotal[cat] || 0) + 1;
  if (ok) {
    qz.correct++;
    qz.catRight[cat] = (qz.catRight[cat] || 0) + 1;
    Store.recordRight(S.save, { en: base, kind: cat });
    if (!qz.pure) {
      qz.combo++;
      qz.maxCombo = Math.max(qz.maxCombo, qz.combo);
      qz.score += 10 + qz.combo * 2;
      Store.addEnergy(S.save, 1);
      // 每答对 1 题 +1 星星币
      Store.addCoins(S.save, 1);
      qz.coinGain = (qz.coinGain || 0) + 1;
      // 连对 5/10/15... 题：+5 星星币 + 鼓励语音 + 烟花特效；与选项发音错开避免打断
      if (qz.combo > 0 && qz.combo % 5 === 0) {
        Store.addCoins(S.save, 5);
        qz.coinGain = (qz.coinGain || 0) + 5;
        // 先取出本轮鼓励词：烟花上叠加显示，380ms 后再播放对应语音，避免和选项发音打架
        var rewardWord = Audio.nextRewardWord();
        Engine.Fireworks.celebrate(qz.combo, rewardWord);
        setTimeout(function () { Audio.speak(rewardWord); }, 380);
      }
    }
  } else {
    if (!qz.pure) qz.combo = 0;
    qz.mistakes.push(q.e);
    Store.recordWrong(S.save, { en: base, cn: q.e, unit: q.unit, kind: cat });
  }
  Store.save(S.save);
}

function finishQuiz() {
  var qz = S.quiz;
  var rate = qz.correct / qz.questions.length;
  var stars = rate >= 0.9 ? 3 : (rate >= 0.7 ? 2 : 1);
  var coinGain = qz.coinGain || 0;
  S.lastReport = {
    title: qz.title,
    total: qz.questions.length,
    correct: qz.correct,
    rate: Math.round(rate * 100),
    stars: stars,
    score: qz.score,
    maxCombo: qz.maxCombo,
    coinGain: coinGain,
    totalCoins: S.save.coins || 0,
    freshBadges: [],
    catTotal: qz.catTotal,
    catRight: qz.catRight,
    mistakes: qz.mistakes.slice(0, 6),
    unitId: qz.unitId,
    type: qz.type,
    pure: !!qz.pure
  };
  if (qz.pure) {
    // 纯复习：只呈现本次练习结果，不写战绩、星星币、能量、单元星级和成就
    S.lastReport.stars = 0;
    S.lastReport.score = 0;
    S.lastReport.maxCombo = 0;
    S.lastReport.coinGain = 0;
  } else {
    // 单元测首次拿到 3 星，额外奖励 10 星星币
    if (qz.isUnitTest && stars === 3 && (S.save.unitStars[qz.unitId] || 0) < 3) {
      Store.addCoins(S.save, 10);
      coinGain += 10;
      S.lastReport.coinGain = coinGain;
      S.lastReport.totalCoins = S.save.coins || 0;
    }
    if (qz.isUnitTest) Store.updateUnitStars(S.save, qz.unitId, stars);
    S.save.totalScore += qz.score;
    if (qz.score > S.save.bestScore) S.save.bestScore = qz.score;
    if (!S.save.bestCombo || qz.maxCombo > S.save.bestCombo) S.save.bestCombo = qz.maxCombo;
    S.save.sessions += 1;
    // 成就依赖上面的 sessions / unitStars / bestCombo / coins，最后统一检测
    var fresh = Progress.syncBadges(S.save, { maxCombo: qz.maxCombo });
    S.lastReport.freshBadges = fresh;
    S.save.lastReport = S.lastReport;
    Store.save(S.save);
  }
  qz.done = true;
  go('report', null, { replace: true });
}

// ============ 战报 ============
function reportScreen() {
  var r = S.lastReport;
  var cats = [
    ['w', '词汇拼写'], ['s', '重点句型'], ['g', '语法时态'],
    ['p', '语音'], ['r', '阅读'], ['f', '写作骨架']
  ];
  return {
    render: function (ui) {
      ui.clear(C.bg);
      header(ui, '本轮战报', back, r.title);
      ui.card(18, 98, W - 36, 156);
      if (r.pure) {
        ui.text('纯复习模式', W / 2, 124, 15, C.success, 'center', true);
        ui.text(r.rate + '%  正确率', W / 2, 160, 20, C.dark, 'center', true);
        ui.text('答对 ' + r.correct + '/' + r.total + ' 题 · 本轮不消耗能量',
          W / 2, 188, 10, C.muted, 'center');
        ui.text('不计入战绩、星星币、单元星级和成就', W / 2, 214, 10, C.success, 'center');
      } else {
        ui.stars(W / 2, 128, r.stars, 24);
        ui.text(r.rate + '%  正确率', W / 2, 166, 20, C.dark, 'center', true);
        ui.text('答对 ' + r.correct + '/' + r.total + ' 题 · 得分 ' + r.score + ' · 最高连击 ×' + r.maxCombo,
          W / 2, 192, 10, C.muted, 'center');
        ui.text('★ 本轮 +' + (r.coinGain || 0) + ' 星星币（累计 ' + (r.totalCoins || 0) + '） · 能量 +' + Math.min(12, r.correct),
          W / 2, 213, 10, C.success, 'center');
      }
      if (!r.pure && r.freshBadges && r.freshBadges.length) {
        var names = r.freshBadges.map(function (b) { return b.name; }).join('、');
        ui.text('★ 解锁成就：' + ui.fit(names, 11, W - 76), W / 2, 237, 11, C.amber, 'center', true);
      }

      ui.card(18, 268, W - 36, 176);
      ui.text('考点掌握热力', 32, 288, 14, C.dark, 'left', true);
      cats.forEach(function (c, i) {
        var tot = r.catTotal[c[0]] || 0;
        var right = r.catRight[c[0]] || 0;
        var y = 314 + i * 21;
        ui.text(c[1], 32, y, 11, C.muted);
        ui.progress(106, y - 4, 176, 8, tot ? right / tot : 0, right === tot && tot > 0 ? C.success : C.primary);
        ui.text(tot ? right + '/' + tot : '—', W - 30, y, 10, C.muted, 'right');
      });

      ui.card(18, 458, W - 36, 106);
      ui.text('错词 / 薄弱点（自动进入补给站）', 32, 478, 12, C.dark, 'left', true);
      if (r.mistakes.length) {
        r.mistakes.slice(0, 2).forEach(function (m, i) {
          ui.text((i + 1) + '. ' + ui.fit(m, 11, W - 84), 32, 502 + i * 22, 11, C.muted);
        });
        if (r.mistakes.length > 2) {
          ui.text('另有 ' + (r.mistakes.length - 2) + ' 条，可在错词补给站查看', 32, 548, 10, C.primary);
        }
      } else {
        ui.text('全对！这一轮掌握得很扎实。', 32, 508, 12, C.success);
      }

      if (r.pure) {
        ui.button(18, 580, W - 36, 38, '纯复习 · 本轮不计入战绩', null,
          { fill: '#F1F5F9', color: C.muted, size: 13, bold: true });
      } else {
        ui.button(18, 580, W - 36, 38, '晒战绩 · 分享给同学 / 家长', function () {
          shareScore(r);
        }, { fill: C.softBlue, color: C.primaryDark, size: 14, bold: true });
      }
      ui.button(18, 626, 160, 32, '再来一轮', function () {
        var regen = r.type === 'weekend' ? buildWeekendRun() :
          (r.type === 'final' ? buildFinalExam() :
            (r.type && r.type.indexOf('word-') === 0
              ? buildWordMem(getUnit(r.unitId), r.type.slice(5))
              : S.quiz.questions));
        startQuiz(r.title, regen, r.unitId, false, r.type, r.type === 'final' ? 15 * 60 : 0);
      }, { fill: C.primary, size: 13 });
      ui.button(188, 626, 169, 32, '返回首页', function () { go('home', null, { clear: true }); },
        { fill: '#E2E8F0', color: C.dark, size: 13 });
    }
  };
}

function shareScore(r) {
  var title = '我在《英语期末夺星》拿到 ' + r.stars + ' 星！' + r.title + ' 正确率 ' + r.rate + '%';
  if (typeof wx !== 'undefined' && wx.shareAppMessage) {
    wx.shareAppMessage({
      title: title,
      query: 'from=report&stars=' + r.stars + '&rate=' + r.rate
    });
  }
}

// ============ 错词补给站 ============
function wrongScreen() {
  return {
    render: function (ui) {
      ui.clear(C.bg);
      header(ui, '错词补给站', back, '1/2/4/7 天复习');
      var due = Store.dueWrongs(S.save);
      var all = Object.keys(S.save.wrongBook).map(function (k) { return S.save.wrongBook[k]; });
      ui.card(18, 98, W - 36, 66);
      ui.text('今日待复习 ' + due.length + ' 条', 32, 122, 16, C.dark, 'left', true);
      ui.text('错题本共 ' + all.length + ' 条 · 答对后按遗忘曲线延后复习', 32, 146, 11, C.muted);
      ui.button(18, 178, W - 36, 40, due.length ? '▶ 开始复习（' + due.length + ' 条）' : '今日复习已清空',
        function () {
          if (due.length) startQuiz('错词补给站', buildWrongReview(), 0, false);
        }, { fill: due.length ? C.success : '#E2E8F0', color: due.length ? '#FFFFFF' : C.muted, size: 14, bold: true });

      ui.text('最近收录', 22, 238, 12, C.muted);
      var list = all.slice(0, 10);
      if (!list.length) {
        ui.card(18, 258, W - 36, 90);
        ui.text('还没有错题，继续闯关吧！', W / 2, 303, 13, C.muted, 'center');
      }
      list.forEach(function (w, i) {
        var y = 258 + i * 36;
        ui.card(18, y, W - 36, 32, w.due <= Store.todayStr() ? C.softAmber : C.card);
        var label = String(w.en || '');
        if (w.kind === 'r') {
          var parts = label.split('|');
          if (parts.length >= 2) label = parts[parts.length - 2];
        } else if (w.kind === 'g' || w.kind === 'p') {
          label = label.split('|')[0];
        }
        ui.text(ui.fit(label, 11, 206), 30, y + 16, 11, C.dark, 'left', true);
        ui.text(w.kind === 'w' ? '词汇' : (w.kind === 'g' ? '语法' : (w.kind === 'p' ? '语音' : '阅读')),
          254, y + 16, 10, C.muted, 'center');
        ui.text('错 ' + w.count + ' 次', W - 28, y + 16, 10, C.danger, 'right');
      });
    }
  };
}

// ============ 成就墙 ============
function badgesScreen() {
  return {
    render: function (ui) {
      ui.clear(C.bg);
      header(ui, '成就墙', back,
        Progress.unlockedCount(S.save) + '/' + Progress.BADGES.length + ' 已解锁');
      ui.card(18, 98, W - 36, 72);
      ui.text('★ 星星币 ' + (S.save.coins || 0), 32, 122, 15, C.dark, 'left', true);
      ui.text('每答对 +1 · 连击达标 +5 · 单元满星 +10', 32, 148, 11, C.muted);

      Progress.BADGES.forEach(function (b, i) {
        var col = i % 2, row = Math.floor(i / 2);
        var x = 18 + col * 177, y = 182 + row * 100;
        var got = (S.save.badges || []).indexOf(b.id) >= 0;
        ui.card(x, y, 165, 90, got ? C.card : '#F8FAFC');
        ui.rect(x + 12, y + 13, 38, 38, got ? b.color : '#E2E8F0', null, 10);
        ui.text(b.icon, x + 31, y + 32, 17, got ? '#FFFFFF' : '#94A3B8', 'center', true);
        ui.text(got ? b.name : '未解锁', x + 60, y + 26, 13, got ? C.dark : C.muted, 'left', true);
        ui.text(ui.fit(b.desc, 10, 96), x + 60, y + 46, 10, got ? C.muted : '#CBD5E1');
        if (got) {
          ui.text('✓ 已获得', x + 60, y + 66, 10, C.success, 'left', true);
        } else {
          ui.text('继续加油', x + 60, y + 66, 10, '#CBD5E1');
        }
      });
      ui.text('全部成就均可离线获得，不涉及任何真实奖励或交易', W / 2, 600, 10, C.muted, 'center');
    }
  };
}

// ============ 每日打卡日历 ============
function checkinScreen() {
  return {
    render: function (ui) {
      ui.clear(C.bg);
      header(ui, '打卡日历', back, '坚持就是胜利');
      var days = Progress.recentCheckins(S.save, 14);
      var activeDays = days.filter(function (d) { return d.active; }).length;
      ui.card(18, 98, W - 36, 86);
      ui.text('连续打卡 ' + (S.save.streak || 0) + ' 天', 32, 126, 18, C.primaryDark, 'left', true);
      ui.text('近 14 天打卡 ' + activeDays + ' 天 · 累计 ' + (S.save.coins || 0) + ' 星星币',
        32, 156, 11, C.muted);
      ui.text('每天复习都能打卡，连续天数不中断', 32, 173, 10, C.muted);

      ui.card(18, 198, W - 36, 210);
      ui.text('最近 14 天', 32, 222, 13, C.dark, 'left', true);
      var cw = 42, ch = 52, gx = 6, gy = 8;
      var startX = 30, startY = 246;
      days.forEach(function (d, i) {
        var col = i % 7, row = Math.floor(i / 7);
        var x = startX + col * (cw + gx), y = startY + row * (ch + gy);
        ui.rect(x, y, cw, ch, d.active ? C.softGreen : '#F1F5F9', null, 8);
        ui.text(d.label, x + cw / 2, y + 13, 9, d.active ? C.success : C.muted, 'center');
        if (d.active) {
          ui.text('✓', x + cw / 2, y + 32, 18, C.success, 'center', true);
          ui.text('+' + d.coins, x + cw / 2, y + 45, 9, C.success, 'center');
        } else {
          ui.text('·', x + cw / 2, y + 34, 18, '#CBD5E1', 'center');
        }
      });

      ui.card(18, 422, W - 36, 120);
      ui.text('为什么要坚持？', 32, 446, 13, C.dark, 'left', true);
      ui.wrap('艾宾浩斯遗忘曲线告诉我们：分散在多天复习，比一天突击记得更牢。每天 20 分钟，周末轻松过关。',
        32, 470, 11, C.muted, 17, W - 68);
      ui.text('连续 3 天 / 7 天可解锁成就徽章', 32, 522, 10, C.amber, 'left', true);
    }
  };
}

// ============ 家长约定卡：默认愿望 + 孩子自写愿望 + 家长设置兑换门槛 ============
// 纯亲子激励，不涉及真实货币、实物交易或抽奖；兑换由家长确认后扣币。
function promiseScreen() {
  function refresh() { go('promise', null, { replace: true }); }
  var wish = Progress.activeWish(S.save);
  var prog = Progress.wishProgress(S.save, wish);
  var p = S.save.promise || {};

  function toast(msg, icon) {
    if (typeof wx !== 'undefined' && wx.showToast) {
      wx.showToast({ title: msg, icon: icon || 'none' });
    }
  }

  function onWriteWish() {
    Input.textInput({
      title: '写一个我的愿望',
      value: '',
      placeholder: '例如：和爸爸一起搭一次积木'
    }, function (text) {
      text = String(text || '').trim();
      if (!text) return;
      if (text.length > 30) text = text.slice(0, 30);
      Store.addCustomWish(S.save, text);
      toast('愿望已写进约定卡', 'success');
      refresh();
    });
  }

  function onSetPrice() {
    Input.textInput({
      title: '家长设置兑换门槛',
      value: String(wish.price),
      placeholder: '输入需要的星星币数量'
    }, function (text) {
      var n = parseInt(String(text).replace(/[^\d]/g, ''), 10);
      if (!n || n < 1) { toast('请输入 1 以上的数字'); return; }
      if (n > 9999) n = 9999;
      Store.setWishPrice(S.save, wish.id, n);
      toast('兑换门槛设为 ' + n + ' 星', 'success');
      refresh();
    });
  }

  function onRedeem() {
    if (!prog.ready) { toast('还差 ' + prog.remain + ' 枚星星币'); return; }
    var doIt = function () {
      if (Store.redeemWish(S.save, wish)) {
        toast('兑换成功，截图发给家长吧', 'success');
        refresh();
      }
    };
    if (typeof wx !== 'undefined' && wx.showModal) {
      wx.showModal({
        title: '申请兑换',
        content: '用 ' + prog.price + ' 星星币兑换「' + wish.text + '」？确认后请截图发给家长。',
        confirmText: '确认兑换',
        cancelText: '再想想',
        success: function (res) { if (res && res.confirm) doIt(); }
      });
    } else {
      doIt();
    }
  }

  return {
    render: function (ui) {
      ui.clear(C.bg);
      header(ui, '家长约定卡', back, '给家长看');

      ui.card(18, 86, W - 36, 50, C.softAmber);
      ui.wrap('攒星星币，兑换一个亲子小约定。截图发给家长，由家长确认兑现。',
        30, 106, 10.5, '#92400E', 16, W - 60);

      ui.card(18, 144, W - 36, 50);
      ui.text('★ ' + (S.save.coins || 0) + ' 星星币', 32, 169, 15, C.amber, 'left', true);
      ui.text('🏅 ' + Progress.unlockedCount(S.save) + ' 成就 · 连续 ' + (S.save.streak || 0) + ' 天',
        W - 32, 169, 10, C.muted, 'right');

      // 约定主卡
      ui.card(18, 202, W - 36, 196, '#FFFFFF');
      ui.rect(18, 202, W - 36, 7, C.amber, null, 3);
      ui.text('当前目标愿望', W / 2, 226, 11, C.muted, 'center');
      if (wish.source === 'custom') {
        ui.button(W - 76, 214, 54, 22, '✕ 删除', function () {
          Store.removeCustomWish(S.save, wish.id);
          refresh();
        }, { fill: C.softRed, color: C.danger, size: 10, r: 11 });
      }
      ui.wrap('「' + wish.text + '」', W / 2, 254, 14, C.primaryDark, 20, W - 60, 'center');
      ui.text('兑换门槛 ★ ' + prog.price, W / 2, 308, 13, C.amber, 'center', true);
      ui.progress(40, 326, W - 80, 9, prog.ratio, prog.ready ? C.success : C.primary);
      ui.text('已攒 ' + prog.coins + ' / ' + prog.price + ' 星', W / 2, 350, 10, C.muted, 'center');
      ui.text(prog.ready ? '✓ 已攒够，快找家长兑换！' : '还差 ' + prog.remain + ' 枚，继续加油～',
        W / 2, 376, 12, prog.ready ? C.success : C.dark, 'center', true);

      // 三个操作入口
      ui.button(18, 406, 110, 32, '换一个愿望', function () {
        var nxt = Progress.nextWish(S.save, wish.id);
        if (nxt) Store.setActiveWish(S.save, nxt.id);
        refresh();
      }, { fill: C.softBlue, color: C.primaryDark, size: 11, bold: true, r: 10 });
      ui.button(133, 406, 110, 32, '自己写愿望', onWriteWish,
        { fill: C.softGreen, color: C.success, size: 11, bold: true, r: 10 });
      ui.button(248, 406, 109, 32, '家长设门槛', onSetPrice,
        { fill: C.softAmber, color: C.amber, size: 11, bold: true, r: 10 });

      ui.button(18, 446, W - 36, 38,
        prog.ready ? '✓ 申请兑换（-' + prog.price + ' ★）' : '★ 还差 ' + prog.remain + ' 枚',
        onRedeem, {
          fill: prog.ready ? C.success : '#E2E8F0',
          color: prog.ready ? '#FFFFFF' : C.muted,
          size: 13, bold: true, r: 12
        });

      // 兑换记录
      ui.card(18, 494, W - 36, 64);
      ui.text('最近兑换', 30, 512, 11, C.dark, 'left', true);
      if (p.history && p.history.length) {
        var h = p.history[0];
        ui.text(ui.fit(h.text, 10, W - 130), 30, 536, 10, C.muted);
        ui.text('-' + h.cost + '★ · ' + h.date, W - 30, 536, 10, C.success, 'right');
      } else {
        ui.text('还没有兑换记录，攒够星星币就能兑换啦', 30, 536, 10, C.muted);
      }

      ui.button(18, 568, 170, 32, '📖 玩法规则', function () { go('promiseRules'); },
        { fill: C.softBlue, color: C.primaryDark, size: 11, bold: true, r: 10 });
      ui.button(193, 568, 164, 32, '返回首页', function () { go('home', null, { clear: true }); },
        { fill: '#E2E8F0', color: C.dark, size: 11, r: 10 });
      ui.text('亲子激励约定 · 不涉及真实货币或交易', W / 2, 618, 9, C.muted, 'center');
    }
  };
}

// ============ 星星币约定 · 玩法规则 ============
function promiseRulesScreen() {
  var rules = [
    ['① 怎么赚星星币', '每答对 1 题 +1 ★；连对 5 题额外 +5 ★；单元测首次拿到 3 星 +10 ★。'],
    ['② 谁来定愿望', '可以从 6 个推荐愿望里挑，也可以让孩子点「自己写愿望」输入自己的小心愿。'],
    ['③ 谁来定门槛', '家长给每个愿望设置兑换门槛（需要多少 ★），建议 20～100 ★，可按难度调整。'],
    ['④ 攒够就兑换', '星星币达到门槛后点「申请兑换」，把屏幕截图发给家长。'],
    ['⑤ 家长确认兑现', '家长确认后扣除相应星星币，愿望记为已兑换，孩子可继续攒币换下一个。']
  ];
  return {
    render: function (ui) {
      ui.clear(C.bg);
      header(ui, '星星币约定 · 玩法规则', back, '家长必读');
      ui.card(18, 96, W - 36, 74, C.softAmber);
      ui.wrap('把复习变成亲子小约定：孩子攒星星币，换家长兑现的一个小心愿。全程无真实货币、无交易、无抽奖。',
        32, 120, 11, '#92400E', 18, W - 68);

      var y = 184;
      rules.forEach(function (r) {
        var h = ui.wrapHeight(r[1], 10.5, 16, W - 84) + 34;
        ui.card(18, y, W - 36, h);
        ui.text(r[0], 32, y + 18, 12, C.primaryDark, 'left', true);
        ui.wrap(r[1], 32, y + 38, 10.5, C.dark, 16, W - 84);
        y += h + 8;
      });
      ui.text('温馨提示：请及时兑现约定，保护孩子的积极性。', W / 2, y + 12, 10, C.amber, 'center');
      ui.button(18, H - 46, W - 36, 32, '我知道了，返回约定卡', back,
        { fill: C.primary, size: 13, bold: true });
    }
  };
}

// ============ 20 分钟温和提醒 · 家长规则 ============
function restRulesScreen() {
  var rules = [
    ['① 什么时候提醒', '每次开始复习后累计连续答题时间，满 20 分钟弹出一次温和提醒。'],
    ['② 会打断答题吗', '不会强制退出，也不会丢掉当前题；提醒只覆盖屏幕，选择后再继续。'],
    ['③ 两个选择', '「休息一下」进入休息页，回来后重新计时；「继续 5 分钟」再过 5 分钟提醒一次。'],
    ['④ 休息怎么做', '建议站起来活动一下、看看远处、喝口水，保护眼睛和坐姿。']
  ];
  return {
    render: function (ui) {
      ui.clear(C.bg);
      header(ui, '20 分钟温和提醒', back, '家长可查看');
      ui.card(18, 96, W - 36, 74, C.softGreen);
      ui.wrap('学习是长跑。我们只在连续复习满 20 分钟时轻声提醒一次，不强制、不惩罚、不打断进度。',
        32, 120, 11, '#065F46', 18, W - 68);

      var y = 184;
      rules.forEach(function (r) {
        var h = ui.wrapHeight(r[1], 10.5, 16, W - 84) + 34;
        ui.card(18, y, W - 36, h);
        ui.text(r[0], 32, y + 18, 12, C.primaryDark, 'left', true);
        ui.wrap(r[1], 32, y + 38, 10.5, C.dark, 16, W - 84);
        y += h + 8;
      });
      ui.text('纯复习模式下同样会提醒，帮助孩子养成健康习惯。', W / 2, y + 10, 10, C.muted, 'center');
      ui.button(18, H - 46, W - 36, 32, '我知道了，返回首页', back,
        { fill: C.primary, size: 13, bold: true });
    }
  };
}

function renderScreen(name, param) {
  if (name === 'home') Engine.setScreen(homeScreen());
  else if (name === 'map') Engine.setScreen(mapScreen());
  else if (name === 'mode') Engine.setScreen(modeScreen(param));
  else if (name === 'wordMode') Engine.setScreen(wordModeScreen(param));
  else if (name === 'quiz') Engine.setScreen(quizScreen());
  else if (name === 'report') Engine.setScreen(reportScreen());
  else if (name === 'wrong') Engine.setScreen(wrongScreen());
  else if (name === 'badges') Engine.setScreen(badgesScreen());
  else if (name === 'checkin') Engine.setScreen(checkinScreen());
  else if (name === 'promise') Engine.setScreen(promiseScreen());
  else if (name === 'promiseRules') Engine.setScreen(promiseRulesScreen());
  else if (name === 'restRules') Engine.setScreen(restRulesScreen());
}

function go(name, param, opts) {
  opts = opts || {};
  var next = { name: name, param: param };
  if (opts.replace) {
    // 用新页面替换当前页（如答题结束进入战报），保留上一级页面
  } else if (opts.clear) {
    navStack = [];
  } else if (currentScreen) {
    navStack.push(currentScreen);
  }
  currentScreen = next;
  renderScreen(name, param);
}

function back() {
  if (!navStack.length) {
    go('home', null, { clear: true });
    return;
  }
  var prev = navStack.pop();
  currentScreen = prev;
  renderScreen(prev.name, prev.param);
}

function start() {
  go('home', null, { clear: true });
}

module.exports = { start: start, S: S };
