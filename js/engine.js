// 轻量 Canvas 2D 引擎：375×667 逻辑坐标、等比适配、圆角 UI、触摸命中
var W = 375;
var H = 667;

var C = {
  bg: '#F3F6FF',
  card: '#FFFFFF',
  dark: '#1E293B',
  muted: '#64748B',
  line: '#E2E8F0',
  primary: '#3B82F6',
  primaryDark: '#2563EB',
  success: '#10B981',
  danger: '#EF4444',
  amber: '#F59E0B',
  purple: '#8B5CF6',
  softBlue: '#EFF6FF',
  softGreen: '#ECFDF5',
  softRed: '#FEF2F2',
  softAmber: '#FFFBEB'
};

var canvas = null;
var ctx = null;
var scale = 1;
var offsetX = 0;
var offsetY = 0;
var winW = 375;
var winH = 667;
var hitAreas = [];
var current = null;
var lastTime = 0;
var frame = 0;

function getInfo() {
  if (typeof wx !== 'undefined') {
    if (wx.getWindowInfo) return wx.getWindowInfo();
    if (wx.getSystemInfoSync) return wx.getSystemInfoSync();
  }
  return { windowWidth: 375, windowHeight: 667, pixelRatio: 2 };
}

function roundRect(c, x, y, w, h, r) {
  var rr = Math.min(r || 0, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.arcTo(x + w, y, x + w, y + h, rr);
  c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr);
  c.arcTo(x, y, x + w, y, rr);
  c.closePath();
}

function charWidth(ch, size) {
  return /[\u4e00-\u9fa5\uff00-\uffef]/.test(ch) ? size * 1.02 : size * 0.56;
}

function textWidth(str, size) {
  var w = 0;
  for (var i = 0; i < str.length; i++) w += charWidth(str[i], size);
  return w;
}

function splitLines(str, size, maxWidth) {
  var lines = [];
  var paragraphs = String(str).split('\n');
  paragraphs.forEach(function (p) {
    if (!p) { lines.push(''); return; }
    // 含空格的英文/中英混排按词换行，避免把英文单词从中间拆断
    if (/\s/.test(p)) {
      var tokens = p.split(/(\s+)/);
      var wline = '', ww = 0;
      tokens.forEach(function (tk) {
        if (!tk) return;
        var tw = textWidth(tk, size);
        if (ww + tw > maxWidth && wline.trim()) {
          lines.push(wline.replace(/\s+$/, ''));
          wline = tk.replace(/^\s+/, '');
          ww = textWidth(wline, size);
        } else {
          wline += tk;
          ww += tw;
        }
      });
      if (wline.trim()) lines.push(wline.replace(/\s+$/, ''));
      return;
    }
    var line = '';
    var w = 0;
    for (var i = 0; i < p.length; i++) {
      var cw = charWidth(p[i], size);
      if (w + cw > maxWidth && line) {
        lines.push(line);
        line = p[i];
        w = cw;
      } else {
        line += p[i];
        w += cw;
      }
    }
    if (line) lines.push(line);
  });
  return lines;
}

var UI = {
  W: W,
  H: H,
  C: C,
  frame: function () { return frame; },

  clear: function (color) {
    ctx.fillStyle = color || C.bg;
    ctx.fillRect(-offsetX / scale - 2, -offsetY / scale - 2, winW / scale + 4, winH / scale + 4);
  },

  rect: function (x, y, w, h, fill, stroke, r) {
    roundRect(ctx, x, y, w, h, r || 0);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  },

  text: function (str, x, y, size, color, align, bold) {
    ctx.font = (bold ? '600 ' : '400 ') + (size || 14) + 'px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillStyle = color || C.dark;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(str), x, y);
  },

  wrap: function (str, x, y, size, color, lineHeight, maxWidth, align) {
    var lines = splitLines(str, size, maxWidth);
    lines.forEach(function (line, i) {
      UI.text(line, x, y + i * (lineHeight || size * 1.45), size, color, align);
    });
    return lines.length * (lineHeight || size * 1.45);
  },

  wrapHeight: function (str, size, lineHeight, maxWidth) {
    return splitLines(str, size, maxWidth).length * (lineHeight || size * 1.45);
  },

  fit: function (str, size, maxWidth) {
    var s = String(str || '');
    if (textWidth(s, size) <= maxWidth) return s;
    var limit = maxWidth - size * 0.9;
    var out = '';
    for (var i = 0; i < s.length; i++) {
      if (textWidth(out + s[i], size) > limit) break;
      out += s[i];
    }
    return out.replace(/\s+$/, '') + '…';
  },

  button: function (x, y, w, h, label, onClick, opt) {
    opt = opt || {};
    var fill = opt.fill || C.primary;
    var color = opt.color || '#FFFFFF';
    var size = opt.size || 16;
    var r = opt.r === undefined ? 12 : opt.r;
    var border = opt.stroke || null;
    UI.rect(x, y, w, h, fill, border, r);
    var align = opt.align || 'center';
    var tx = align === 'left' ? x + (opt.padLeft || 14) : x + w / 2;
    UI.text(label, tx, y + h / 2, size, color, align, !!opt.bold);
    if (onClick) hitAreas.push({ x: x, y: y, w: w, h: h, fn: onClick, label: opt.hitLabel || label || '' });
  },

  hit: function (x, y, w, h, onClick, hitLabel) {
    if (onClick) hitAreas.push({ x: x, y: y, w: w, h: h, fn: onClick, label: hitLabel || '' });
  },

  card: function (x, y, w, h, fill) {
    UI.rect(x, y, w, h, fill || C.card, C.line, 14);
  },

  pill: function (x, y, w, h, label, fill, color, size) {
    UI.rect(x, y, w, h, fill || C.softBlue, null, h / 2);
    UI.text(label, x + w / 2, y + h / 2, size || 11, color || C.primary, 'center');
  },

  progress: function (x, y, w, h, ratio, fill) {
    UI.rect(x, y, w, h, '#E2E8F0', null, h / 2);
    var fw = Math.max(0, Math.min(1, ratio)) * w;
    if (fw > 2) UI.rect(x, y, fw, h, fill || C.primary, null, h / 2);
  },

  stars: function (cx, cy, count, size) {
    for (var i = 0; i < 3; i++) {
      var sx = cx + (i - 1) * (size * 1.3);
      drawStar(sx, cy, size / 2, i < count ? C.amber : '#CBD5E1');
    }
  },

  hitAreas: function () { return hitAreas; }
};

function drawStar(cx, cy, r, color) {
  ctx.beginPath();
  for (var i = 0; i < 10; i++) {
    var a = -Math.PI / 2 + i * Math.PI / 5;
    var rr = i % 2 === 0 ? r : r * 0.45;
    var px = cx + Math.cos(a) * rr;
    var py = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function resize() {
  var info = getInfo();
  winW = info.windowWidth;
  winH = info.windowHeight;
  var dpr = info.pixelRatio || 1;
  canvas.width = Math.round(info.windowWidth * dpr);
  canvas.height = Math.round(info.windowHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  scale = Math.min(info.windowWidth / W, info.windowHeight / H);
  offsetX = (info.windowWidth - W * scale) / 2;
  offsetY = (info.windowHeight - H * scale) / 2;
}

function toLogical(clientX, clientY) {
  return {
    x: (clientX - offsetX) / scale,
    y: (clientY - offsetY) / scale
  };
}

function bindTouch() {
  if (typeof wx === 'undefined') return;
  var startPos = null;
  wx.onTouchStart(function (e) {
    if (!e.touches || !e.touches.length) return;
    startPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  });
  wx.onTouchEnd(function (e) {
    if (!e.changedTouches || !e.changedTouches.length) return;
    var t = e.changedTouches[0];
    if (startPos) {
      var dx = t.clientX - startPos.x;
      var dy = t.clientY - startPos.y;
      if (dx * dx + dy * dy > 900) return; // 拖动不触发点击
    }
    var p = toLogical(t.clientX, t.clientY);
    for (var i = hitAreas.length - 1; i >= 0; i--) {
      var a = hitAreas[i];
      if (p.x >= a.x && p.x <= a.x + a.w && p.y >= a.y && p.y <= a.y + a.h) {
        a.fn();
        return;
      }
    }
    if (current && current.onTap) current.onTap(p.x, p.y);
  });
}

function tick(dt) {
  frame++;
  hitAreas = [];
  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);
  UI.clear();
  if (current) {
    if (current.update) current.update(dt);
    if (current.render) current.render(UI);
  }
  ctx.restore();
}

function loop(ts) {
  var dt = lastTime ? Math.min(0.05, (ts - lastTime) / 1000) : 0.016;
  lastTime = ts;
  tick(dt);
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(loop);
  }
}

function init() {
  if (typeof wx !== 'undefined') {
    canvas = wx.createCanvas();
  } else {
    return;
  }
  ctx = canvas.getContext('2d');
  resize();
  if (wx.onWindowResize) wx.onWindowResize(resize);
  bindTouch();
  requestAnimationFrame(loop);
}

function setScreen(s) {
  current = s;
  if (current.enter) current.enter();
}

function getCanvas() { return canvas; }

module.exports = {
  init: init,
  tick: tick,
  setScreen: setScreen,
  getCanvas: getCanvas,
  UI: UI,
  C: C,
  W: W,
  H: H
};
