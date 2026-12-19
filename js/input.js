// 文本输入封装：小游戏 Canvas 没有原生输入框，真机用 wx.showModal 的可编辑弹窗，
// 浏览器预览用 prompt 兜底，Node 测试环境直接回调空串（不阻塞自动化）。
function textInput(opts, cb) {
  opts = opts || {};
  var done = function (v) { if (typeof cb === 'function') cb(String(v == null ? '' : v)); };
  if (typeof wx !== 'undefined' && wx.showModal) {
    wx.showModal({
      title: opts.title || '请输入',
      content: opts.value || '',
      editable: true,
      placeholderText: opts.placeholder || '在这里输入',
      confirmText: '确定',
      cancelText: '取消',
      success: function (res) {
        if (!res || !res.confirm) return;
        // 某些预览环境 showModal 不支持 editable，不会回传 content，此时退回 prompt
        if (res.content === undefined && typeof window !== 'undefined' && typeof window.prompt === 'function') {
          var v = window.prompt(opts.title || '请输入', opts.value || '');
          if (v !== null) done(v);
          return;
        }
        done(res.content);
      },
      fail: function () { done(''); }
    });
  } else if (typeof window !== 'undefined' && typeof window.prompt === 'function') {
    var v = window.prompt(opts.title || '请输入', opts.value || '');
    if (v !== null) done(v);
  } else {
    done('');
  }
}

module.exports = { textInput: textInput };
