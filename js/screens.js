// 页面与玩法：首页、单元地图、6 类题型引擎、周末作战、期末模拟、战报与错词本
var Engine = require('./engine.js');
var Data = require('./data.js');
var Store = require('./storage.js');
var C = Engine.C;
var W = Engine.W;
var H = Engine.H;

var S = {
  save: Store.load(),
  quiz: null,
  currentUnit: null,
  lastReport: null
};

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
    title: item.title || ''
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
      return shuffleChoices({
        q: w.en, o: [w.cn].concat(distractors.map(function (d) { return d.cn; })), a: 0,
        e: w.en + ' = ' + w.cn, tag: 'Unit ' + w.unit + ' 词汇', unit: w.unit, cat: 'w', key: w.en + '|w'
      });
    }
    return shuffleChoices({
      q: '「' + w.cn + '」对应的英文是？', o: [w.en].concat(distractors.map(function (d) { return d.en; })), a: 0,
      e: w.en + ' = ' + w.cn, tag: 'Unit ' + w.unit + ' 词汇', unit: w.unit, cat: 'w', key: w.en + '|w'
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

function makeWritingItem(frame, title, unit, sentencePair) {
  var item = makeSentence(sentencePair[0], sentencePair[1], unit, title);
  item.cat = 'f';
  item.key = frame[0] + '|f';
  item.hint = frame[1] + '\n参考骨架：' + frame[0];
  item.e = '写作命题「' + title + '」：' + frame[0] + ' / ' + sentencePair[0] + ' — ' + sentencePair[1];
  item.prompt = '写作句型 · 按正确语序组句';
  return item;
}

function header(ui, title, onBack, rightText) {
  if (onBack) {
    ui.button(16, 24, 56, 28, '‹ 返回', onBack, { fill: '#E2E8F0', color: C.dark, size: 12, r: 14 });
  }
  ui.text(title, onBack ? 82 : 18, 38, 18, C.dark, 'left', true);
  if (rightText) ui.text(rightText, W - 18, 40, 11, C.muted, 'right');
  ui.rect(18, 74, W - 36, 1, C.line);
}

function statusBar(ui, save, onTogglePure) {
  ui.card(18, 94, W - 36, 44);
  var e = save.energy || 0;
  ui.text('⚡ 能量 ' + e, 30, 116, 12, C.dark, 'left', true);
  ui.text('★ 星星 ' + totalStars(save), 132, 116, 12, C.dark, 'left', true);
  ui.text('错题 ' + Store.wrongCount(save), 235, 116, 12, C.dark, 'left', true);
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
        { t: '单元地图', d: '28 课逐关攻克', c: '#3B82F6', bg: C.softBlue, fn: function () { go('map'); } },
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

      statusBar(ui, S.save, function () {
        S.save.pureMode = !S.save.pureMode;
        Store.save(S.save);
      });

      ui.text('无广告 · 离线可玩 · 20 分钟温和提醒', W / 2, 630, 11, C.muted, 'center');
    }
  };
}

// ============ 单元地图 ============
function mapScreen() {
  return {
    render: function (ui) {
      ui.clear(C.bg);
      header(ui, '单元地图', function () { go('home'); }, '2026 新版 · 8 单元');
      Data.UNITS.forEach(function (u, idx) {
        var col = idx % 2, row = Math.floor(idx / 2);
        var x = 18 + col * 174, y = 98 + row * 132;
        var unlocked = Store.unitUnlocked(S.save, u.id);
        var stars = S.save.unitStars[u.id] || 0;
        ui.card(x, y, 165, 118, unlocked ? C.card : '#F8FAFC');
        ui.rect(x, y, 165, 6, u.color, null, 3);
        ui.text('Unit ' + u.id, x + 12, y + 24, 12, u.color, 'left', true);
        ui.text(unlocked ? u.cn : '未解锁', x + 12, y + 46, 15, unlocked ? C.dark : C.muted, 'left', true);
        ui.text(ui.fit(u.theme, 10, 141), x + 12, y + 68, 10, C.muted);
        ui.text(ui.fit(u.title, 9, 141), x + 12, y + 84, 9, C.muted);
        ui.stars(x + 82, y + 24, unlocked ? stars : 0, 13);
        if (unlocked) {
          ui.hit(x, y, 165, 118, function () { go('mode', u.id); }, 'Unit ' + u.id);
        } else {
          ui.text('先通关前一单元', x + 82, y + 102, 10, C.muted, 'center');
        }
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
    { t: '单元扫荡', d: '词汇打靶 + 拼写 + 句型拼装', c: C.primary, bg: C.softBlue, q: function () { return buildUnitSweep(u); } },
    { t: '语法闯关', d: '本单元重点时态与句型', c: '#8B5CF6', bg: '#F5F3FF', q: function () { return makeGrammar(u.grammar).concat(makePhonics(u.phonics)); } },
    { t: '发音雷达', d: 'Letters and Sounds 专项', c: '#06B6D4', bg: '#ECFEFF', q: function () { return u.phonics.length ? makePhonics(u.phonics) : makePhonics(Data.PHONICS_ALL.slice(0, 6)); } },
    { t: '故事寻宝', d: '课文主题短文 + 细节题', c: '#F59E0B', bg: C.softAmber, q: function () { return makeReading([u]); } },
    { t: '句子工坊', d: '写作骨架 + 仿写组句', c: '#10B981', bg: C.softGreen, q: function () { return buildWriting(u); } },
    { t: '单元综合测', d: '全题型混合 · 评星解锁', c: '#EF4444', bg: C.softRed, q: function () { return buildUnitTest(u); } }
  ];
  return {
    render: function (ui) {
      ui.clear(C.bg);
      header(ui, 'Unit ' + u.id + ' · ' + u.cn, function () { go('map'); }, u.lessons + ' 课');
      ui.card(18, 98, W - 36, 74, u.color);
      ui.text(u.title, 32, 124, 15, '#FFFFFF', 'left', true);
      ui.text(u.theme + ' · ' + u.words.length + ' 词 / ' + u.sentences.length + ' 句', 32, 150, 11, '#FFFFFF');
      ui.stars(W - 62, 135, S.save.unitStars[u.id] || 0, 15);

      acts.forEach(function (a, i) {
        var y = 188 + i * 72;
        ui.card(18, y, W - 36, 62);
        ui.rect(30, y + 13, 36, 36, a.bg, null, 10);
        ui.text(a.t[0], 48, y + 31, 15, a.c, 'center', true);
        ui.text(a.t, 78, y + 22, 15, C.dark, 'left', true);
        ui.text(a.d, 78, y + 44, 11, C.muted);
        ui.text('›', W - 36, y + 31, 20, C.muted, 'center');
        ui.hit(18, y, W - 36, 62, function () {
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

function buildWriting(u) {
  var f = u.writing.frames.slice(0, 4);
  var sents = shuffle(u.sentences);
  var q = f.map(function (item, i) {
    return makeWritingItem(item, u.writing.title, u.id, sents[i % sents.length]);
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
    var x = makeWritingItem(item, wu.writing.title, 8, wu.sentences[i]);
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
  q = q.concat(makeWritingItem(wu.writing.frames[0], '期末写作命题', 8, wu.sentences[0]));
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
  Store.useEnergy(S.save, 4);
  Store.touchDay(S.save);
  Store.save(S.save);
  S.quiz = {
    title: title,
    questions: questions,
    idx: 0,
    correct: 0,
    combo: 0,
    maxCombo: 0,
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
    done: false
  };
  go('quiz');
}

function quizScreen() {
  var qz = S.quiz;
  return {
    update: function (dt) {
      if (qz.limitSec > 0 && !qz.feedback && !qz.done) {
        qz.remain -= dt;
        if (qz.remain <= 0) { qz.remain = 0; finishQuiz(); }
      }
    },
    render: function (ui) {
      if (qz.done) return;
      var q = qz.questions[qz.idx];
      ui.clear(C.bg);
      header(ui, qz.title, function () { go('home'); }, (qz.idx + 1) + '/' + qz.questions.length);
      ui.progress(18, 88, W - 36, 6, qz.idx / qz.questions.length, C.primary);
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
      if (q.kind === 'choice') {
        ui.wrap(q.q, 34, y + 16, 16, C.dark, 22, W - 68);
      } else {
        ui.text(q.prompt, 34, y + 15, 11, C.primary, 'left', true);
        ui.wrap(q.hint, 34, y + 36, 15, C.dark, 21, W - 68);
      }
      y += promptH + 12;

      var compact = !!qz.feedback;
      if (q.kind === 'choice') {
        q.o.forEach(function (opt, i) {
          var by = y + i * (compact ? 38 : 54);
          if (by > 570) return;
          var fill = C.card;
          var col = C.dark;
          if (qz.feedback) {
            if (i === q.a) { fill = C.softGreen; col = C.success; }
            else if (i === qz.feedback.picked && qz.feedback.wrong) { fill = C.softRed; col = C.danger; }
            else fill = '#F8FAFC';
          }
          ui.button(18, by, W - 36, compact ? 34 : 48, opt, function () {
            if (qz.feedback) return;
            answerChoice(i);
          }, { fill: fill, color: col, size: compact ? 13 : 14, r: 12, stroke: C.line, align: 'left', padLeft: 40 });
          ui.text(String.fromCharCode(65 + i), 36, by + (compact ? 17 : 24), 12, C.muted, 'center', true);
        });
      } else if (!compact) {
        ui.text('已选（点词块可撤回）：', 22, y, 10, C.muted);
        var px = 20, py = y + 16, pickedRows = 1;
        qz.picked.forEach(function (ci, slot) {
          var chunk = q.chunks[ci];
          var cw = Math.min(112, Math.max(48, chunk.length * 8 + 20));
          if (px + cw > W - 18) { px = 20; py += 36; pickedRows++; }
          ui.button(px, py, cw, 30, chunk, function () {
            if (qz.feedback) return;
            qz.picked.splice(slot, 1);
          }, { fill: C.softBlue, color: C.primaryDark, size: 11, r: 8 });
          px += cw + 6;
        });
        var ay = y + 18 + pickedRows * 36 + 12;
        var vis = 0;
        q.chunks.forEach(function (chunk, ci) {
          if (qz.picked.indexOf(ci) >= 0) return;
          var col = vis % 3, row = Math.floor(vis / 3);
          var bx = 18 + col * 118, by = ay + row * 42;
          vis++;
          if (by > 570) return;
          ui.button(bx, by, 110, 34, chunk, function () {
            if (qz.feedback) return;
            qz.picked.push(ci);
            if (qz.picked.length === q.chunks.length) checkAssemble();
          }, { fill: C.card, color: C.dark, size: 12, r: 10, stroke: C.line });
        });
        ui.button(18, 590, W - 36, 38, '提交答案', function () { checkAssemble(); },
          { fill: C.primary, size: 14, bold: true });
      }

      if (qz.feedback) {
        var fy = Math.max(476, y + (q.kind === 'choice' ? q.o.length * 38 : 24) + 8);
        var fh = Math.min(146, 622 - fy);
        ui.card(18, fy, W - 36, fh, qz.feedback.correct ? C.softGreen : C.softRed);
        ui.text(qz.feedback.correct ? '✓ 答对了！+' + qz.feedback.gain : '✗ 再记一下～',
          34, fy + 20, 15, qz.feedback.correct ? C.success : C.danger, 'left', true);
        var explain = q.e || (q.kind === 'choice'
          ? ('正确答案：' + String.fromCharCode(65 + q.a) + '. ' + q.o[q.a])
          : ('正确拼法：' + q.target));
        ui.wrap(explain, 34, fy + 44, 11, C.dark, 16, W - 68);
        ui.button(18, 632, W - 36, 30, qz.idx + 1 >= qz.questions.length ? '查看战报 ›' : '下一题 ›',
          function () {
            qz.feedback = null;
            qz.picked = [];
            if (qz.idx + 1 >= qz.questions.length) finishQuiz();
            else qz.idx++;
          }, { fill: qz.feedback.correct ? C.success : C.primary, size: 14, bold: true });
      }
    }
  };
}

function answerChoice(i) {
  var qz = S.quiz;
  var q = qz.questions[qz.idx];
  var ok = i === q.a;
  applyResult(q, ok, i);
  qz.feedback = { correct: ok, wrong: !ok, picked: i, gain: ok ? (10 + qz.combo * 2) : 0 };
}

function checkAssemble() {
  var qz = S.quiz;
  var q = qz.questions[qz.idx];
  if (qz.picked.length !== q.chunks.length) return;
  var sep = q.target.indexOf(' ') >= 0 ? ' ' : '';
  var built = qz.picked.map(function (i) { return q.chunks[i]; }).join(sep);
  var ok = built.replace(/\s+/g, ' ').trim().toLowerCase() === q.target.replace(/\s+/g, ' ').trim().toLowerCase();
  applyResult(q, ok, -1);
  qz.feedback = { correct: ok, wrong: !ok, picked: -1, gain: ok ? (15 + qz.combo * 2) : 0 };
}

function applyResult(q, ok, picked) {
  var qz = S.quiz;
  var cat = q.cat || 'g';
  var base = String(q.key).replace(/\|[a-z]$/, '');
  qz.catTotal[cat] = (qz.catTotal[cat] || 0) + 1;
  if (ok) {
    qz.correct++;
    qz.combo++;
    qz.maxCombo = Math.max(qz.maxCombo, qz.combo);
    qz.score += 10 + qz.combo * 2;
    qz.catRight[cat] = (qz.catRight[cat] || 0) + 1;
    Store.recordRight(S.save, { en: base, kind: cat });
    Store.addEnergy(S.save, 1);
  } else {
    qz.combo = 0;
    qz.mistakes.push(q.e);
    Store.recordWrong(S.save, { en: base, cn: q.e, unit: q.unit, kind: cat });
  }
  Store.save(S.save);
}

function finishQuiz() {
  var qz = S.quiz;
  var rate = qz.correct / qz.questions.length;
  var stars = rate >= 0.9 ? 3 : (rate >= 0.7 ? 2 : 1);
  S.lastReport = {
    title: qz.title,
    total: qz.questions.length,
    correct: qz.correct,
    rate: Math.round(rate * 100),
    stars: stars,
    score: qz.score,
    maxCombo: qz.maxCombo,
    catTotal: qz.catTotal,
    catRight: qz.catRight,
    mistakes: qz.mistakes.slice(0, 6),
    unitId: qz.unitId,
    type: qz.type
  };
  if (qz.isUnitTest) Store.updateUnitStars(S.save, qz.unitId, stars);
  S.save.totalScore += qz.score;
  if (qz.score > S.save.bestScore) S.save.bestScore = qz.score;
  S.save.sessions += 1;
  S.save.lastReport = S.lastReport;
  Store.save(S.save);
  qz.done = true;
  go('report');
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
      header(ui, '本轮战报', function () { go('home'); }, r.title);
      ui.card(18, 98, W - 36, 156);
      ui.stars(W / 2, 134, r.stars, 26);
      ui.text(r.rate + '%  正确率', W / 2, 176, 22, C.dark, 'center', true);
      ui.text('答对 ' + r.correct + '/' + r.total + ' 题 · 得分 ' + r.score + ' · 最高连击 ×' + r.maxCombo,
        W / 2, 206, 11, C.muted, 'center');
      ui.text('获得能量 +' + Math.min(12, r.correct), W / 2, 230, 11, C.success, 'center');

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

      ui.button(18, 580, W - 36, 38, '晒战绩 · 分享给同学 / 家长', function () {
        shareScore(r);
      }, { fill: C.softBlue, color: C.primaryDark, size: 14, bold: true });
      ui.button(18, 626, 160, 32, '再来一轮', function () {
        var regen = r.type === 'weekend' ? buildWeekendRun() :
          (r.type === 'final' ? buildFinalExam() : S.quiz.questions);
        startQuiz(r.title, regen, r.unitId, false, r.type, r.type === 'final' ? 15 * 60 : 0);
      }, { fill: C.primary, size: 13 });
      ui.button(188, 626, 169, 32, '返回首页', function () { go('home'); },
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
      header(ui, '错词补给站', function () { go('home'); }, '1/2/4/7 天复习');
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

function go(name, param) {
  if (name === 'home') Engine.setScreen(homeScreen());
  else if (name === 'map') Engine.setScreen(mapScreen());
  else if (name === 'mode') Engine.setScreen(modeScreen(param));
  else if (name === 'quiz') Engine.setScreen(quizScreen());
  else if (name === 'report') Engine.setScreen(reportScreen());
  else if (name === 'wrong') Engine.setScreen(wrongScreen());
}

function start() {
  go('home');
}

module.exports = { start: start, S: S };
