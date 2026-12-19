// 进度激励：成就徽章定义与达成检测、打卡日历、星星币说明。纯逻辑，无 wx 依赖。

// 成就定义：check(save, ctx) 返回是否达成。ctx 为本轮战报（可选）。
var BADGES = [
  { id: 'first', icon: '星', name: '初出茅庐', desc: '完成第 1 轮复习', color: '#3B82F6',
    check: function (s) { return (s.sessions || 0) >= 1; } },
  { id: 'five', icon: '连', name: '连击达人', desc: '单轮连对 5 题', color: '#8B5CF6',
    check: function (s, c) { return ((c && c.maxCombo) || s.bestCombo || 0) >= 5; } },
  { id: 'perfect', icon: '满', name: '满分学霸', desc: '单元测拿到 3 星', color: '#F59E0B',
    check: function (s) {
      return Object.keys(s.unitStars || {}).some(function (k) { return (s.unitStars[k] || 0) >= 3; });
    } },
  { id: 'alleight', icon: '全', name: '八关通关', desc: '8 个单元全部点亮', color: '#10B981',
    check: function (s) {
      var ks = Object.keys(s.unitStars || {});
      return ks.length >= 8 && ks.every(function (k) { return (s.unitStars[k] || 0) >= 1; });
    } },
  { id: 'streak3', icon: '坚', name: '坚持三天', desc: '连续打卡 3 天', color: '#06B6D4',
    check: function (s) { return (s.streak || 0) >= 3; } },
  { id: 'streak7', icon: '惯', name: '习惯养成', desc: '连续打卡 7 天', color: '#0EA5E9',
    check: function (s) { return (s.streak || 0) >= 7; } },
  { id: 'coins100', icon: '币', name: '星星富豪', desc: '累计获得 100 星星币', color: '#EF4444',
    check: function (s) { return (s.coins || 0) >= 100; } },
  { id: 'nodiag', icon: '净', name: '错题清零', desc: '错题本清空且完成过 3 轮', color: '#EC4899',
    check: function (s) {
      return (s.sessions || 0) >= 3 && Object.keys(s.wrongBook || {}).length === 0;
    } }
];

function unlockedCount(save) {
  return BADGES.filter(function (b) { return (save.badges || []).indexOf(b.id) >= 0; }).length;
}

// 检测并写入新解锁的成就，返回本次新解锁的徽章数组
function syncBadges(save, ctx) {
  if (!Array.isArray(save.badges)) save.badges = [];
  var fresh = [];
  BADGES.forEach(function (b) {
    if (save.badges.indexOf(b.id) >= 0) return;
    var ok = false;
    try { ok = !!b.check(save, ctx); } catch (e) { ok = false; }
    if (ok) {
      save.badges.push(b.id);
      fresh.push(b);
    }
  });
  return fresh;
}

// ===== 家长约定卡：默认愿望 + 孩子自定义愿望 + 家长设置的兑换门槛 =====
var DEFAULT_WISHES = [
  { id: 'w0', text: '和爸爸妈妈一起看一集喜欢的动画', price: 30 },
  { id: 'w1', text: '周末去公园痛痛快快地玩 30 分钟', price: 40 },
  { id: 'w2', text: '挑一本喜欢的绘本一起读', price: 20 },
  { id: 'w3', text: '和同学约一次户外游戏', price: 50 },
  { id: 'w4', text: '睡前让爸爸妈妈讲一个故事', price: 20 },
  { id: 'w5', text: '选一次自己爱吃的健康小零食', price: 60 }
];

function validPrice(v, fallback) {
  return (typeof v === 'number' && isFinite(v) && v > 0) ? Math.floor(v) : fallback;
}

// 合并默认愿望与自定义愿望，并套用家长设置的价格
function allWishes(save) {
  var p = (save && save.promise) || {};
  var prices = p.prices || {};
  var list = DEFAULT_WISHES.map(function (w) {
    return {
      id: w.id, text: w.text,
      price: validPrice(prices[w.id], w.price),
      source: 'default'
    };
  });
  (p.customWishes || []).forEach(function (c) {
    list.push({
      id: c.id, text: c.text,
      price: validPrice(prices[c.id], c.price || 30),
      source: 'custom'
    });
  });
  return list;
}

function activeWish(save) {
  var list = allWishes(save);
  var p = (save && save.promise) || {};
  var found = p.activeId ? list.filter(function (w) { return w.id === p.activeId; })[0] : null;
  return found || list[0];
}

function nextWish(save, currentId) {
  var list = allWishes(save);
  if (!list.length) return null;
  var idx = 0;
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === currentId) { idx = i; break; }
  }
  return list[(idx + 1) % list.length];
}

function wishProgress(save, wish) {
  var coins = (save && save.coins) || 0;
  var price = Math.max(1, Math.floor(wish && wish.price) || 1);
  return {
    coins: coins,
    price: price,
    ratio: Math.min(1, coins / price),
    remain: Math.max(0, price - coins),
    ready: coins >= price
  };
}

// 最近 n 天的打卡格子：{date, coins, active}
function recentCheckins(save, n) {
  n = n || 14;
  var out = [];
  var ck = save.checkins || {};
  for (var i = n - 1; i >= 0; i--) {
    var d = new Date();
    d.setDate(d.getDate() - i);
    var m = d.getMonth() + 1, day = d.getDate();
    var key = d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
    out.push({ date: key, label: m + '/' + day, coins: ck[key] || 0, active: ck[key] !== undefined });
  }
  return out;
}

module.exports = {
  BADGES: BADGES,
  unlockedCount: unlockedCount,
  syncBadges: syncBadges,
  recentCheckins: recentCheckins,
  DEFAULT_WISHES: DEFAULT_WISHES,
  allWishes: allWishes,
  activeWish: activeWish,
  nextWish: nextWish,
  wishProgress: wishProgress
};
