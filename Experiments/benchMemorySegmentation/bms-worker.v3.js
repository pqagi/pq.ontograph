/* benchMemorySegmentation worker - canonically linked via FO.
   Tasks arrive one-way from the top via width x height states (QSerial).
   Reports go up on this frame's own borders (framed tuples, as bench v9+).
   No sound. The worker acts only on a decoded task whose fn names an
   existing function; anything else is silence. */
/*PURE-BEGIN*/
var BMS_ALPHA = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
function bmsEnc(obj) {
  var bytes = new TextEncoder().encode(JSON.stringify(obj));
  var n = 0n;
  for (var i = 0; i < bytes.length; i++) n = (n << 8n) | BigInt(bytes[i]);
  if (n === 0n) return '0';
  var out = '';
  while (n > 0n) { out = BMS_ALPHA[Number(n % 62n)] + out; n = n / 62n; }
  return out;
}
var BMS_QS = {
  BASE: 1000, STEP: 10, SEP: { w: 990, h: 990 },
  encodeState: function (hi, lo) { return { w: 1000 + hi * 10, h: 1000 + lo * 10 }; },
  decodeState: function (w, h) { return [Math.round((w - 1000) / 10), Math.round((h - 1000) / 10)]; },
  encodeText: function (text) {
    var bytes = Array.prototype.map.call(new TextEncoder().encode(text), function (b) { return b; });
    var raw = [BMS_QS.encodeState((bytes.length >> 8) & 255, bytes.length & 255)];
    for (var i = 0; i < bytes.length; i += 2) raw.push(BMS_QS.encodeState(bytes[i], bytes[i + 1] || 0));
    var out = [], prev = null;
    raw.forEach(function (s) {
      if (prev && s.w === prev.w && s.h === prev.h) out.push(BMS_QS.SEP);
      out.push(s); prev = s;
    });
    return out;
  },
  decodeSizes: function (states) {
    var clean = states.filter(function (s) { return !(s.w === 990 && s.h === 990); });
    var pairs = clean.map(function (s) { return BMS_QS.decodeState(s.w, s.h); });
    if (!pairs.length) return '';
    var n = (pairs[0][0] << 8) | pairs[0][1], bytes = [];
    for (var i = 1; i < pairs.length && bytes.length < n; i++) { bytes.push(pairs[i][0]); if (bytes.length < n) bytes.push(pairs[i][1]); }
    return new TextDecoder().decode(new Uint8Array(bytes.slice(0, n)));
  }
};
function bmsEncBytes(bytes) {
  var n = 0n;
  for (var i = 0; i < bytes.length; i++) n = (n << 8n) | BigInt(bytes[i]);
  if (n === 0n) return '0';
  var out = '';
  while (n > 0n) { out = BMS_ALPHA[Number(n % 62n)] + out; n = n / 62n; }
  return out;
}
/*PURE-END*/
(function () {
  'use strict';
  function safeJson(x) { return JSON.stringify(x).replace(/</g, '\\u003c'); }
  var CANON_CSS = 'https://pqagi.github.io/pq.ontograph/style.css';
  var OUT_REPO = 'pq.ontograph', OUT_DIR = 'Experiments/benchMemorySegmentation';
  var token = '';
  var frag = location.hash || '';
  var tm = frag.match(/t=([^&]+)/);
  if (tm) token = decodeURIComponent(tm[1]);

  /* ---- border up-writer (bench v9 kit) ---- */
  var UP_STYLES = ['solid', 'dotted', 'dashed', 'double', 'groove', 'ridge'];
  var UP_SEP = [5, 5, 5, 0], UP_REST = [5, 5, 5, 5];
  function upDigits(v) { return [Math.floor(v / 216) % 6, Math.floor(v / 36) % 6, Math.floor(v / 6) % 6, v % 6]; }
  function upSame(a, b) { return a && b && a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3]; }
  function upStates(text) {
    var bytes = new TextEncoder().encode(text), sum = 0;
    bytes.forEach(function (b) { sum = (sum + b) % 65536; });
    var framed = Array.prototype.slice.call(bytes);
    framed.push(Math.floor(sum / 256), sum % 256);
    var raw = [Math.floor(framed.length / 256), framed.length % 256];
    framed.forEach(function (b) { raw.push(b); });
    var out = [], prev = null;
    raw.forEach(function (v) { var d = upDigits(v); if (upSame(d, prev)) out.push(UP_SEP); out.push(d); prev = d; });
    return out;
  }
  var upBusy = false, upQueue = [];
  function upCall(obj) {
    return new Promise(function (resolve) {
      upQueue.push({ obj: obj, resolve: resolve });
      if (upBusy) return;
      upBusy = true;
      (function next() {
        var item = upQueue.shift();
        if (!item) { upBusy = false; return; }
        var fe = window.frameElement;
        if (!fe) { item.resolve(); next(); return; }
        var states = upStates(JSON.stringify(item.obj)), tries = 0, restStreak = 0;
        (function waitRest() {
          var c = getComputedStyle(fe);
          var rest = c.borderTopStyle === 'ridge' && c.borderRightStyle === 'ridge' && c.borderBottomStyle === 'ridge' && c.borderLeftStyle === 'ridge';
          restStreak = rest ? restStreak + 1 : 0;
          if (restStreak >= 6 || tries > 240) {
            setTimeout(function () {
              var i = 0;
              var t = setInterval(function () {
                if (i >= states.length) {
                  clearInterval(t);
                  fe.style.borderTopStyle = 'ridge'; fe.style.borderRightStyle = 'ridge'; fe.style.borderBottomStyle = 'ridge'; fe.style.borderLeftStyle = 'ridge';
                  item.resolve(); next(); return;
                }
                var d = states[i]; i++;
                fe.style.borderTopStyle = UP_STYLES[d[0]]; fe.style.borderRightStyle = UP_STYLES[d[1]]; fe.style.borderBottomStyle = UP_STYLES[d[2]]; fe.style.borderLeftStyle = UP_STYLES[d[3]];
              }, 40);
            }, 150);
          } else { tries++; setTimeout(waitRest, 25); }
        })();
      })();
    });
  }

  /* ---- git helpers ---- */
  function gh(path, opts) {
    opts = opts || {};
    opts.headers = { 'Authorization': 'Bearer ' + token, 'Accept': 'application/vnd.github+json' };
    return fetch('https://api.github.com' + path, opts);
  }
  function b64decode(b64) {
    var bin = atob(b64.replace(/\n/g, '')), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function b64encode(text) {
    var bytes = new TextEncoder().encode(text), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  /* ---- the one task function ---- */
  var FNS = {
    run: function (task) {
      upCall({ fn: 'st', n: 1 });
      gh('/repos/' + task.own + '/' + task.rep + '/contents/' + task.pth).then(function (r) {
        if (!r.ok) { upCall({ fn: 'err', msg: 'read HTTP ' + r.status }); return null; }
        return r.json();
      }).then(function (j) {
        if (!j) return;
        var src = b64decode(j.content);
        upCall({ fn: 'st', n: 2, chars: src.length });
        var t0 = Date.now();
        var ht = bmsEnc({ attr: 'lang="en"' });
        var he = bmsEnc({ html: '<link rel="stylesheet" href="' + CANON_CSS + '">' });
        var render = "var pre=document.createElement('pre');"
          + "pre.style.cssText='white-space:pre-wrap;word-break:break-all;font-size:12px;padding:12px;';"
          + 'pre.textContent=SRC;document.body.appendChild(pre);';
        var bo, fo, mode = task.mode || 'single';
        if (mode === 'split') {
          var mid = Math.floor(src.length / 2);
          var nl = src.indexOf('\n', mid);
          if (nl < 0) nl = mid;
          var p1 = src.slice(0, nl + 1), p2 = src.slice(nl + 1);
          bo = bmsEnc({ html: '<script>window.__P1=' + safeJson(p1) + ';<\/script>' });
          fo = bmsEnc({ html: '<script>var SRC=(window.__P1||"")+' + safeJson(p2) + ';' + render + '<\/script>' });
        } else if (mode === 'b62') {
          var d = bmsEncBytes(new TextEncoder().encode(src));
          var dec = 'function dec(s){var n=0n;for(var i=0;i<s.length;i++)n=n*62n+BigInt("' + BMS_ALPHA + '".indexOf(s[i]));var b=[];while(n>0n){b.unshift(Number(n&255n));n=n>>8n;}return new TextDecoder().decode(new Uint8Array(b));}';
          bo = bmsEnc({ html: '<script>' + dec + 'var SRC=dec(' + JSON.stringify(d) + ');' + render + '<\/script>' });
          fo = bmsEnc({});
        } else {
          var viewer = 'var SRC=' + safeJson(src) + ';' + render;
          bo = bmsEnc({ html: '<script>' + viewer + '<\/script>' });
          fo = bmsEnc({});
        }
        var url = 'https://quantos.one/ht_' + ht + '/he_' + he + '/bo_' + bo + '/fo_' + fo + '/base.html';
        upCall({ fn: 'st', n: 3, len: url.length, bo: bo.length, fo: fo.length, ms: Date.now() - t0, mode: mode });
        var name = task.pth.split('/').pop().replace(/[^A-Za-z0-9._-]/g, '_') + '.' + mode + '.button.html';
        var outPath = OUT_DIR + '/' + name;
        var launcher = '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
          + '<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + name + '</title>\n</head>\n'
          + '<body style="background:#0b1020;padding:24px 16px;font-family:system-ui,sans-serif;">\n'
          + '<a href="' + url + '" style="display:block;text-align:center;background:#3a2408;color:#ffb066;border:2px solid #ff8c1a;border-radius:8px;padding:18px 12px;font-size:17px;font-weight:700;text-decoration:none;">' + name + '</a>\n</body>\n</html>\n';
        return gh('/repos/pqagi/' + OUT_REPO + '/contents/' + outPath).then(function (r) {
          return r.ok ? r.json() : null;
        }).then(function (existing) {
          var body = { message: 'benchMemorySegmentation: ' + name, content: b64encode(launcher) };
          if (existing && existing.sha) body.sha = existing.sha;
          return gh('/repos/pqagi/' + OUT_REPO + '/contents/' + outPath, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        }).then(function (r) {
          if (!r.ok) { upCall({ fn: 'err', msg: 'push HTTP ' + r.status }); return null; }
          return r.json();
        }).then(function (res) {
          if (res) upCall({ fn: 'done', sha: res.commit.sha.slice(0, 10), name: name }).then(function () { if (window.__bmsEnd) window.__bmsEnd(); });
        });
      }).catch(function (e) { upCall({ fn: 'err', msg: String(e.message || e).slice(0, 60) }).then(function () { if (window.__bmsEnd) window.__bmsEnd(); }); });
    }
  };

  /* ---- QSerial receiver on own size ---- */
  var states = [], lastKey = '', lastChange = Date.now(), busy = false;
  window.__bmsEnd = function () { busy = false; };
  setInterval(function () {
    if (busy) return;
    var key = window.innerWidth + 'x' + window.innerHeight;
    if (key !== lastKey) {
      lastKey = key; lastChange = Date.now();
      states.push({ w: window.innerWidth, h: window.innerHeight });
    } else if (states.length > 1 && Date.now() - lastChange > 500) {
      var text = BMS_QS.decodeSizes(states);
      states = [];
      var task = null;
      try { task = JSON.parse(text); } catch (e) { /* unreadable: no action */ }
      if (task && typeof task.fn === 'string' && FNS[task.fn]) {
        busy = true;
        upCall({ fn: 'st', n: 0 });
        FNS[task.fn](task);
        /* busy clears on done/err */
      }
    }
  }, 30);

  upCall({ fn: 'ready', codec: bmsEnc({}) });
})();
