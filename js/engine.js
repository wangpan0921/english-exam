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

  // 带下划线的换行文本：marks 可为字符串或字符串数组，命中处画下划线
  wrapUnderlined: function (str, marks, x, y, size, color, lineHeight, maxWidth, align) {
    var text = String(str == null ? '' : str);
    var markList = (Array.isArray(marks) ? marks : (marks ? [marks] : []))
      .filter(function (m) { return !!m; }).map(String);
    var flagged = [];
    for (var i = 0; i < text.length; i++) flagged.push(false);
    var lower = text.toLowerCase();
    markList.forEach(function (mark) {
      var m = mark.toLowerCase();
      if (!m) return;
      var from = 0, pos;
      while ((pos = lower.indexOf(m, from)) >= 0) {
        for (var j = pos; j < pos + m.length; j++) flagged[j] = true;
        from = pos + m.length;
      }
    });

    var lines = [];
    var offset = 0;
    String(text).split('\n').forEach(function (p) {
      var pFlags = flagged.slice(offset, offset + p.length);
      offset += p.length + 1;
      if (!p) { lines.push([{ ch: '', mark: false }]); return; }
      var line = [], lw = 0, idx = 0;
      p.split(/(\s+)/).forEach(function (tk) {
        if (!tk) return;
        var tw = textWidth(tk, size);
        if (lw + tw > maxWidth && line.length && tk.trim()) {
          lines.push(line); line = []; lw = 0;
        }
        for (var k = 0; k < tk.length; k++) {
          line.push({ ch: tk[k], mark: !!pFlags[idx + k] });
        }
        idx += tk.length;
        lw += tw;
      });
      if (line.length) lines.push(line);
    });

    var lh = lineHeight || size * 1.45;
    lines.forEach(function (line, li) {
      var lineText = line.map(function (o) { return o.ch; }).join('');
      var sx = x;
      if (align === 'center') sx = x - textWidth(lineText, size) / 2;
      else if (align === 'right') sx = x - textWidth(lineText, size);
      UI.text(lineText, sx, y + li * lh, size, color, 'left');
      var runStart = -1, runX = 0;
      var lineY = y + li * lh + size * 0.58;
      for (var j = 0; j <= line.length; j++) {
        if (j < line.length && line[j].mark) {
          if (runStart < 0) {
            runStart = j;
            runX = sx + textWidth(line.slice(0, j).map(function (o) { return o.ch; }).join(''), size);
          }
        } else if (runStart >= 0) {
          var endX = sx + textWidth(line.slice(0, j).map(function (o) { return o.ch; }).join(''), size);
          ctx.strokeStyle = color || C.dark;
          ctx.lineWidth = Math.max(1.5, size * 0.12);
          ctx.beginPath();
          ctx.moveTo(runX, lineY);
          ctx.lineTo(endX, lineY);
          ctx.stroke();
          runStart = -1;
        }
      }
    });
    return lines.length * lh;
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

// ===== 烟花粒子特效：连击里程碑的覆盖层，绘制于所有页面之上 =====
var Fireworks = (function () {
  var rockets = [];
  var particles = [];
  var banners = [];
  // 在浅色背景上高对比的鲜艳色（避免浅黄/白，防止泛白不显眼）
  var palette = ['#EF4444', '#F43F5E', '#EC4899', '#D946EF', '#8B5CF6',
    '#6366F1', '#2563EB', '#0EA5E9', '#06B6D4', '#10B981', '#F59E0B'];

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function makeRocket() {
    var tx = rand(70, 305);
    var ty = rand(90, 280);
    return {
      x: tx + rand(-30, 30), y: H + 10,
      tx: tx, ty: ty,
      vx: 0, vy: -rand(320, 460),
      color: pick(palette), core: pick(['#FDE047', '#FBBF24', '#FB923C']), trail: []
    };
  }

  function burst(x, y, color, core) {
    var n = 56 + Math.floor(Math.random() * 24);
    for (var i = 0; i < n; i++) {
      var ang = (Math.PI * 2 * i) / n + rand(-0.05, 0.05);
      var speed = rand(70, 190);
      var l = rand(0.75, 1.35);
      particles.push({
        x: x, y: y, px: x, py: y,
        vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
        life: l, maxLife: l,
        color: Math.random() < 0.85 ? color : pick(palette),
        size: rand(2.2, 3.8), gravity: rand(90, 150), drag: rand(0.9, 1.6)
      });
    }
    // 中心闪光用亮金/橙，在浅背景上比纯白更醒目
    for (var j = 0; j < 10; j++) {
      var l2 = rand(0.25, 0.45);
      particles.push({
        x: x, y: y, px: x, py: y,
        vx: rand(-30, 30), vy: rand(-30, 30),
        life: l2, maxLife: l2, color: core || '#FBBF24',
        size: rand(3, 5), gravity: 20, drag: 2.2
      });
    }
  }

  function launch(count) {
    count = count || 1;
    for (var i = 0; i < count; i++) rockets.push(makeRocket());
  }

  function celebrate(combo, word) {
    launch(2);
    banners.push({
      text: '连击 ×' + (combo || 5) + '!',
      life: 1.5, maxLife: 1.5, y: 286, size: 30,
      fill: '#E11D48', stroke: '#9F1239'
    });
    // 把当时读出的鼓励词叠在烟花上方，大字突出（如 EXCELLENT）
    if (word) {
      banners.push({
        text: String(word).toUpperCase(),
        life: 1.8, maxLife: 1.8, y: 340, size: 42,
        fill: '#2563EB', stroke: '#1E3A8A'
      });
    }
  }

  function update(dt) {
    for (var i = rockets.length - 1; i >= 0; i--) {
      var r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.vy += 60 * dt;
      if (r.y <= r.ty || r.vy >= 0) {
        burst(r.x, r.y, r.color, r.core);
        rockets.splice(i, 1);
      }
    }
    for (var k = particles.length - 1; k >= 0; k--) {
      var p = particles[k];
      p.px = p.x; p.py = p.y;
      p.vx -= p.vx * p.drag * dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(k, 1);
    }
    for (var b = banners.length - 1; b >= 0; b--) {
      banners[b].life -= dt;
      if (banners[b].life <= 0) banners.splice(b, 1);
    }
  }

  function draw(c) {
    if (!rockets.length && !particles.length && !banners.length) return;
    c.save();
    // 不用 lighter：浅色背景上加法混合会把彩色冲成白色。改用正常混合保持饱和色。
    rockets.forEach(function (r) {
      c.strokeStyle = r.color;
      c.lineWidth = 2.4;
      c.lineCap = 'round';
      for (var t = 1; t < r.trail.length; t++) {
        c.globalAlpha = (t / r.trail.length) * 0.8;
        c.beginPath();
        c.moveTo(r.trail[t - 1].x, r.trail[t - 1].y);
        c.lineTo(r.trail[t].x, r.trail[t].y);
        c.stroke();
      }
      c.globalAlpha = 1;
      c.fillStyle = r.core || '#FBBF24';
      c.beginPath();
      c.arc(r.x, r.y, 3, 0, Math.PI * 2);
      c.fill();
    });
    particles.forEach(function (p) {
      var a = Math.max(0, p.life / p.maxLife);
      c.globalAlpha = a;
      // 白色细描边让彩色粒子在浅背景上更清晰
      c.strokeStyle = 'rgba(255,255,255,0.85)';
      c.lineWidth = p.size + 1.4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(p.px, p.py);
      c.lineTo(p.x, p.y);
      c.stroke();
      c.strokeStyle = p.color;
      c.lineWidth = p.size;
      c.beginPath();
      c.moveTo(p.px, p.py);
      c.lineTo(p.x, p.y);
      c.stroke();
      c.fillStyle = p.color;
      c.beginPath();
      c.arc(p.x, p.y, p.size * 0.62, 0, Math.PI * 2);
      c.fill();
    });
    c.globalAlpha = 1;
    banners.forEach(function (b) {
      var t = 1 - b.life / b.maxLife;
      c.globalAlpha = Math.min(1, b.life / 0.5);
      var yy = b.y - t * 44;
      var size = b.size || 32;
      // 出现瞬间轻微放大回弹，增强“弹出”感
      var pop = b.life > b.maxLife - 0.16
        ? 1 + ((b.life - (b.maxLife - 0.16)) / 0.16) * 0.22
        : 1;
      c.font = '700 ' + Math.round(size * pop) + 'px "PingFang SC","Microsoft YaHei",sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      // 白色外描边 + 深色内描边 + 亮色填充：在浅背景上醒目
      c.lineJoin = 'round';
      c.lineWidth = Math.max(6, size * 0.22);
      c.strokeStyle = '#FFFFFF';
      c.strokeText(b.text, W / 2, yy);
      c.lineWidth = Math.max(3, size * 0.1);
      c.strokeStyle = b.stroke || '#9F1239';
      c.strokeText(b.text, W / 2, yy);
      c.fillStyle = b.fill || '#E11D48';
      c.fillText(b.text, W / 2, yy);
    });
    c.restore();
    c.globalAlpha = 1;
  }

  function clear() { rockets = []; particles = []; banners = []; }

  return { launch: launch, celebrate: celebrate, update: update, draw: draw, clear: clear };
})();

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
  Fireworks.update(dt);
  Fireworks.draw(ctx);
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
  H: H,
  Fireworks: Fireworks
};
