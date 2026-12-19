// 英语期末夺星 · 北京版六年级上册英语期末复习小游戏
var Engine = require('./js/engine.js');
var Screens = require('./js/screens.js');

function shareInfo() {
  var r = Screens.S.lastReport;
  if (r) {
    return {
      title: '我在《英语期末夺星》拿到 ' + r.stars + ' 星！' + r.title + ' 正确率 ' + r.rate + '%',
      query: 'from=share&stars=' + r.stars + '&rate=' + r.rate
    };
  }
  return {
    title: '周末 20 分钟，带孩子扫完六年级上册英语期末考点！',
    query: 'from=share'
  };
}

if (typeof wx !== 'undefined') {
  if (wx.showShareMenu) {
    wx.showShareMenu({ menus: ['shareAppMessage'] });
  }
  if (wx.onShareAppMessage) {
    wx.onShareAppMessage(function () { return shareInfo(); });
  }
  if (wx.onShareTimeline) {
    wx.onShareTimeline(function () { return shareInfo(); });
  }
}

Engine.init();
Screens.start();

// 分享卡片回流：校验 query 后进入对应页面
if (typeof wx !== 'undefined' && wx.getLaunchOptionsSync) {
  try {
    var q = wx.getLaunchOptionsSync().query || {};
    if (q.from === 'share' && q.unit && /^[1-8]$/.test(q.unit)) {
      // 预留：分享指定单元挑战的落地入口
    }
  } catch (e) {}
}
