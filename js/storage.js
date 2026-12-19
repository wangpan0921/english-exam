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
    bestCombo: 0,
    sessions: 0,
    wrongBook: {},
    streak: 0,
    lastPlayDay: '',
    pureMode: false,
    coins: 0,
    badges: [],
    checkins: {},
    lastReport: null,
    // 家长约定卡：孩子自定义愿望、家长设置的兑换门槛、兑换记录
    promise: {
      prices: {},
      customWishes: [],
      activeId: null,
      history: [],
      redeemedTotal: 0
    }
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
  if (!Array.isArray(base.badges)) base.badges = [];
  if (!base.checkins || typeof base.checkins !== 'object') base.checkins = {};
  if (typeof base.coins !== 'number' || base.coins < 0) base.coins = 0;
  if (!base.promise || typeof base.promise !== 'object') base.promise = defaultData().promise;
  var pm = base.promise;
  if (!pm.prices || typeof pm.prices !== 'object') pm.prices = {};
  if (!Array.isArray(pm.customWishes)) pm.customWishes = [];
  if (!Array.isArray(pm.history)) pm.history = [];
  if (typeof pm.redeemedTotal !== 'number') pm.redeemedTotal = 0;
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
  if (!data.checkins || typeof data.checkins !== 'object') data.checkins = {};
  if (data.checkins[t] === undefined) data.checkins[t] = 0;
}

function addCoins(data, amount) {
  data.coins = (data.coins || 0) + amount;
  var t = todayStr();
  if (!data.checkins || typeof data.checkins !== 'object') data.checkins = {};
  data.checkins[t] = (data.checkins[t] || 0) + amount;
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

function promiseData(data) {
  if (!data.promise || typeof data.promise !== 'object') data.promise = defaultData().promise;
  return data.promise;
}

// 家长为某个愿望设置兑换门槛（至少需要的星星币数量）
function setWishPrice(data, wishId, price) {
  var p = promiseData(data);
  var n = Math.floor(Number(price));
  if (!isFinite(n) || n < 1) n = 1;
  if (n > 9999) n = 9999;
  p.prices[wishId] = n;
  save(data);
}

// 孩子手动写一个愿望，默认门槛 30 星，之后由家长调整
function addCustomWish(data, text) {
  var p = promiseData(data);
  var id = 'c' + Date.now() + Math.floor(Math.random() * 1000);
  p.customWishes.push({ id: id, text: String(text || '').trim(), price: 30 });
  p.activeId = id;
  save(data);
  return id;
}

function removeCustomWish(data, wishId) {
  var p = promiseData(data);
  p.customWishes = p.customWishes.filter(function (w) { return w.id !== wishId; });
  if (p.activeId === wishId) p.activeId = null;
  save(data);
}

function setActiveWish(data, wishId) {
  var p = promiseData(data);
  p.activeId = wishId;
  save(data);
}

// 兑换：星星币足够才扣除，并写入兑换记录
function redeemWish(data, wish) {
  var cost = Math.floor(Number(wish && wish.price));
  if (!isFinite(cost) || cost <= 0 || (data.coins || 0) < cost) return false;
  var p = promiseData(data);
  data.coins -= cost;
  p.history.unshift({ text: wish.text, cost: cost, date: todayStr() });
  if (p.history.length > 20) p.history.length = 20;
  p.redeemedTotal = (p.redeemedTotal || 0) + 1;
  save(data);
  return true;
}

function unitUnlocked(data, unitId) {
  // 全部单元始终开放：孩子可任意选择单元复习，不再按顺序解锁
  return true;
}

module.exports = {
  KEY: KEY,
  todayStr: todayStr,
  addDays: addDays,
  load: load,
  save: save,
  touchDay: touchDay,
  addCoins: addCoins,
  addEnergy: addEnergy,
  useEnergy: useEnergy,
  recordWrong: recordWrong,
  recordRight: recordRight,
  dueWrongs: dueWrongs,
  wrongCount: wrongCount,
  updateUnitStars: updateUnitStars,
  unitUnlocked: unitUnlocked,
  setWishPrice: setWishPrice,
  addCustomWish: addCustomWish,
  removeCustomWish: removeCustomWish,
  setActiveWish: setActiveWish,
  redeemWish: redeemWish
};
