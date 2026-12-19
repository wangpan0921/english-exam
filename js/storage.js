// 本地存档：能量、星级、错词本（1/2/4/7 天遗忘曲线）、周末打卡、纯复习模式
var KEY = 'grade6_english_review_save_v1';

var memoryFallback = null;

function todayStr() {
  var d = new Date();
  var m = d.getMonth() + 1;
  var day = d.getDate();
  return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
}

function addDays(n) {
  var d = new Date();
  d.setDate(d.getDate() + n);
  var m = d.getMonth() + 1;
  var day = d.getDate();
  return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
}

function defaultData() {
  return {
    energy: 30,
    maxEnergy: 30,
    unitStars: {},
    totalScore: 0,
    bestScore: 0,
    sessions: 0,
    wrongBook: {},
    streak: 0,
    lastPlayDay: '',
    pureMode: false,
    lastReport: null
  };
}

function readRaw() {
  try {
    if (typeof wx !== 'undefined' && wx.getStorageSync) {
      return wx.getStorageSync(KEY);
    }
  } catch (e) {}
  return memoryFallback;
}

function writeRaw(obj) {
  memoryFallback = obj;
  try {
    if (typeof wx !== 'undefined' && wx.setStorageSync) {
      wx.setStorageSync(KEY, obj);
    }
  } catch (e) {}
}

function load() {
  var raw = readRaw();
  var base = defaultData();
  if (!raw || typeof raw !== 'object') return base;
  Object.keys(base).forEach(function (k) {
    if (raw[k] !== undefined && raw[k] !== null) base[k] = raw[k];
  });
  if (!base.wrongBook || typeof base.wrongBook !== 'object') base.wrongBook = {};
  if (!base.unitStars || typeof base.unitStars !== 'object') base.unitStars = {};
  return base;
}

function save(data) {
  writeRaw(data);
}

function touchDay(data) {
  var t = todayStr();
  if (data.lastPlayDay === t) return;
  var y = addDays(-1);
  data.streak = (data.lastPlayDay === y) ? (data.streak || 0) + 1 : 1;
  data.lastPlayDay = t;
}

function addEnergy(data, amount) {
  data.energy = Math.min(data.maxEnergy, (data.energy || 0) + amount);
}

function useEnergy(data, amount) {
  // 能量不足时允许继续纯复习，不阻断孩子的学习路径
  if ((data.energy || 0) >= amount) data.energy -= amount;
}

function recordWrong(data, item) {
  // item: { en, cn, unit, kind }
  var key = item.en + '|' + (item.kind || 'w');
  var old = data.wrongBook[key];
  var entry = old || {
    en: item.en, cn: item.cn, unit: item.unit, kind: item.kind || 'w',
    count: 0, step: 0, due: todayStr()
  };
  entry.count += 1;
  entry.step = 0;
  entry.due = todayStr();
  entry.last = todayStr();
  data.wrongBook[key] = entry;
}

function recordRight(data, item) {
  var key = item.en + '|' + (item.kind || 'w');
  var entry = data.wrongBook[key];
  if (!entry) return;
  var steps = [1, 2, 4, 7, 15];
  entry.step = (entry.step || 0) + 1;
  if (entry.step > steps.length) {
    delete data.wrongBook[key];
  } else {
    entry.due = addDays(steps[entry.step - 1]);
  }
}

function dueWrongs(data) {
  var t = todayStr();
  return Object.keys(data.wrongBook).map(function (k) {
    return data.wrongBook[k];
  }).filter(function (w) {
    return w.due <= t;
  });
}

function wrongCount(data) {
  return Object.keys(data.wrongBook).length;
}

function updateUnitStars(data, unitId, stars) {
  var old = data.unitStars[unitId] || 0;
  if (stars > old) {
    data.unitStars[unitId] = stars;
    return true;
  }
  return false;
}

function unitUnlocked(data, unitId) {
  if (unitId === 1 || unitId === 4 || unitId === 8) return true;
  // 单元 2/3 需前一单元至少 1 星；5/6/7 依次解锁；复习单元可随时进入
  var prev = unitId - 1;
  return (data.unitStars[prev] || 0) >= 1;
}

module.exports = {
  KEY: KEY,
  todayStr: todayStr,
  addDays: addDays,
  load: load,
  save: save,
  touchDay: touchDay,
  addEnergy: addEnergy,
  useEnergy: useEnergy,
  recordWrong: recordWrong,
  recordRight: recordRight,
  dueWrongs: dueWrongs,
  wrongCount: wrongCount,
  updateUnitStars: updateUnitStars,
  unitUnlocked: unitUnlocked
};
