// 发音播放模块：按英文文本查 audio-map 播放本地 mp3
// 纯本地资源，不联网、不上报、不收集个人信息
var AUDIO_MAP = require('./audio-map.js');

var ctx = null;
var enabled = true;
var rewardSeq = ['excellent', 'great', 'awesome', 'wonderful', 'amazing', 'perfect'];
var rewardIdx = 0;

function hasWx() {
  return typeof wx !== 'undefined' && typeof wx.createInnerAudioContext === 'function';
}

function norm(s) {
  return String(s || '').toLowerCase().replace(/[.!?]$/, '').replace(/\s+/g, ' ').trim();
}

function getCtx() {
  if (!hasWx()) return null;
  if (!ctx) {
    ctx = wx.createInnerAudioContext();
    // 短音效、频繁播放用 WebAudio 驱动更稳；iOS 静音也发声
    if (wx.setInnerAudioOption) {
      try { wx.setInnerAudioOption({ obeyMuteSwitch: false, mixWithOthers: true }); } catch (e) {}
    }
    ctx.obeyMuteSwitch = false;
    ctx.onError(function () {});
  }
  return ctx;
}

// 播放指定英文文本的发音；返回是否命中并发起播放
function speak(text) {
  if (!enabled) return false;
  var key = norm(text);
  var file = AUDIO_MAP[key];
  if (!file) return false;
  var c = getCtx();
  if (!c) return false;
  try {
    c.stop();
    c.src = file;
    c.play();
    return true;
  } catch (e) {
    return false;
  }
}

// 取下一个连对奖励词（轮换），同时推进序列
function nextRewardWord() {
  var word = rewardSeq[rewardIdx % rewardSeq.length];
  rewardIdx++;
  return word;
}

// 连对奖励：轮换鼓励语，无需外部传词；返回本次播放的单词
function speakReward() {
  var word = nextRewardWord();
  return speak(word) ? word : '';
}

// 连续答对达到里程碑时回到开头，让每轮奖励从 Excellent 开始
function resetRewards() {
  rewardIdx = 0;
}

function setEnabled(v) {
  enabled = !!v;
  if (!enabled && ctx) {
    try { ctx.stop(); } catch (e) {}
  }
}

function isEnabled() {
  return enabled;
}

function has(text) {
  return !!AUDIO_MAP[norm(text)];
}

module.exports = {
  speak: speak,
  nextRewardWord: nextRewardWord,
  speakReward: speakReward,
  resetRewards: resetRewards,
  setEnabled: setEnabled,
  isEnabled: isEnabled,
  has: has
};
