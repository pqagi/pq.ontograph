"use strict";
document.addEventListener("DOMContentLoaded", function () {

"use strict";
var ALPHA = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
var CANON_CSS = "https://pqagi.github.io/pq.ontograph/style.css";
var WORKER_URL = "https://quantos.one/ht_4pXJdudELnQRiprVp88qK1wM6zDEL7/he_5yC4G3Na8McJ7Yhne04pMTPZsPVy4hHUWAG5UK9awYzh5BHFB70XTj2pCe8RqqW4WOx0PSs32vap52M0oJGipiu5MqvijXZDCZWfSqfUF0wQziwONCR6TFRMWTaH/bo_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_8Dt/base.html";
var logEl = document.getElementById("log");
function log(t){ logEl.value += t + "\n"; logEl.scrollTop = logEl.scrollHeight; }
function decRaw(s62) {
  var n = 0n;
  for (var i = 0; i < s62.length; i++) { var v = ALPHA.indexOf(s62[i]); if (v < 0) return null; n = n * 62n + BigInt(v); }
  var bytes = [];
  while (n > 0n) { bytes.unshift(Number(n & 255n)); n >>= 8n; }
  return new TextDecoder().decode(new Uint8Array(bytes));
}
function enc(obj){
  var bytes = new TextEncoder().encode(JSON.stringify(obj));
  var n = 0n;
  for (var i = 0; i < bytes.length; i++) n = (n << 8n) | BigInt(bytes[i]);
  if (n === 0n) return "0";
  var out = "";
  while (n > 0n){ out = ALPHA[Number(n % 62n)] + out; n = n / 62n; }
  return out;
}
log("codec check: enc({}) = " + enc({}) + " (canonical 8Dt)");

/* QSerial sender (matched pair with the worker receiver; SEP between repeats) */
var QS = {
  SEP: { w: 990, h: 990 },
  encodeState: function (hi, lo) { return { w: 1000 + hi * 10, h: 1000 + lo * 10 }; },
  encodeText: function (text) {
    var bytes = Array.prototype.map.call(new TextEncoder().encode(text), function (b) { return b; });
    var raw = [QS.encodeState((bytes.length >> 8) & 255, bytes.length & 255)];
    for (var i = 0; i < bytes.length; i += 2) raw.push(QS.encodeState(bytes[i], bytes[i + 1] || 0));
    var out = [], prev = null;
    raw.forEach(function (s) {
      if (prev && s.w === prev.w && s.h === prev.h) out.push(QS.SEP);
      out.push(s); prev = s;
    });
    return out;
  },
  send: function (el, text, stepMs, done) {
    var states = QS.encodeText(text), i = 0;
    el.style.width = states[0].w + "px"; el.style.height = states[0].h + "px";
    var t = setInterval(function () {
      i++;
      if (i >= states.length) { clearInterval(t); if (done) done(); return; }
      el.style.width = states[i].w + "px"; el.style.height = states[i].h + "px";
    }, stepMs || 90);
    return states.length;
  }
};

/* border reader for the worker's reports (bench v10 readFrom) */
var STYLES_IN = ["solid", "dotted", "dashed", "double", "groove", "ridge"];
function readFrom(el, onCall) {
  var lastTuple = "", restPolls = 0, armed = false, bytes = [], need = -1, gotLen = 0, restCount = 0;
  setInterval(function () {
    var c = getComputedStyle(el);
    var tuple = [c.borderTopStyle, c.borderRightStyle, c.borderBottomStyle, c.borderLeftStyle].join("|");
    if (!armed) {
      if (tuple === "ridge|ridge|ridge|ridge") { restPolls++; if (restPolls >= 4) { armed = true; bytes = []; need = -1; gotLen = 0; } }
      else restPolls = 0;
      lastTuple = tuple; return;
    }
    if (tuple === "ridge|ridge|ridge|ridge") {
      restCount++;
      if (restCount >= 4 && (gotLen > 0 || bytes.length > 0)) { armed = false; restPolls = 0; bytes = []; need = -1; gotLen = 0; }
      lastTuple = tuple; return;
    }
    restCount = 0;
    if (tuple === lastTuple) return;
    lastTuple = tuple;
    var digits = [c.borderTopStyle, c.borderRightStyle, c.borderBottomStyle, c.borderLeftStyle].map(function (x) { return STYLES_IN.indexOf(x); });
    if (digits.some(function (d) { return d < 0; })) return;
    var v = digits[0] * 216 + digits[1] * 36 + digits[2] * 6 + digits[3];
    if (v > 255) return;
    if (gotLen === 0) { need = v * 256; gotLen = 1; return; }
    if (gotLen === 1) { need += v; gotLen = 2; return; }
    bytes.push(v);
    if (bytes.length >= need) {
      armed = false; restPolls = 0;
      var chk = (bytes[need - 2] << 8) | bytes[need - 1];
      var body = bytes.slice(0, need - 2), sum = 0;
      body.forEach(function (b) { sum = (sum + b) % 65536; });
      if (sum !== chk) { log("report checksum failed - ignored"); return; }
      var call = null;
      try { call = JSON.parse(new TextDecoder().decode(new Uint8Array(body))); } catch (e) {}
      if (call) onCall(call);
    }
  }, 25);
}

var frame = null, readySeen = false;
function onReport(call) {
  if (call.fn === "ready") {
    log("worker ready | codec " + call.codec + " | pick a segmentation mode");
    readySeen = true;
    document.querySelectorAll(".mode").forEach(function (b) { b.disabled = false; });
  } else if (call.fn === "st") {
    if (call.len) log("built | mode " + call.mode + " | url " + call.len + " chars | bo " + call.bo + " fo " + call.fo + " | encode " + call.ms + " ms");
    else log("stage " + call.n + (call.chars ? " | source " + call.chars + " chars" : ""));
  } else if (call.fn === "done") {
    log("DONE | pushed " + call.name + " | commit " + call.sha);
    log("pages: https://pqagi.github.io/pq.ontograph/Experiments/benchMemorySegmentation/" + call.name);
  } else if (call.fn === "err") {
    log("ERROR | " + call.msg);
  }
}
function sendTask(mode) {
  var task = { fn: "run", mode: mode,
    own: document.getElementById("own").value.trim(),
    rep: document.getElementById("rep").value.trim(),
    pth: document.getElementById("pth").value.trim() };
  var n = QS.send(frame, JSON.stringify(task), 90, function () { log("task sent | worker is running"); });
  log("tasking worker via width x height | " + n + " states");
}
["single", "split", "b62"].forEach(function (m) {
  document.getElementById("m-" + m).onclick = function () { sendTask(m); };
});
document.getElementById("run").onclick = function () {
  var tok = document.getElementById("tok").value.trim();
  if (!tok) { log("token needed"); return; }
  readySeen = false;
  var wrap = document.getElementById("wrap");
  wrap.innerHTML = "";
  frame = document.createElement("iframe");
  frame.id = "wk";
  frame.style.width = "1000px"; frame.style.height = "1000px";
  var ht = enc({ attr: "lang=\"en\"" });
  var he = enc({ html: "<link rel=\"stylesheet\" href=\"" + CANON_CSS + "\">" });
  var bo = enc({ html: "<div style=\"font-family:system-ui;padding:8px;\">bms worker</div>" });
  var fo = enc({});
  window.__lastWorkerSegs = { ht: decRaw(ht), he: decRaw(he), bo: decRaw(bo), fo: decRaw(fo) };
  if (window.__partsMatch) window.__partsMatch();
  frame.src = WORKER_URL + "#t=" + encodeURIComponent(tok);
  wrap.appendChild(frame);
  log("worker frame generated via QuantOS URL | token in fragment only");
  readFrom(frame, onReport);
};
/* ---- button records from git: list only, nothing propagated ---- */
(function () {
  var box = document.getElementById("records");
  function esc(t){ return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;"); }
  function row(name, meta, href, kind) {
    return '<div style="padding:8px 0;border-bottom:1px solid #26304d;">'
            + '<a href="' + href + '" style="color:#ffb066;text-decoration:none;font-weight:700;">' + esc(name) + '</a>'
      + ' <button data-open="' + esc(href) + '" data-kind="' + esc(kind || "file") + '" style="width:auto;padding:4px 12px;font-size:13px;">OPEN</button>' 
      + '<div style="color:#aab4cc;font-size:13px;">' + esc(meta) + '</div></div>';
  }
  var html = "";
  var SNAP = "https://pqagi.github.io/pq.ontograph/Experiments/benchMemorySegmentation/buttons-index.json";
  function section(title, files, base) {
    html += '<div style="color:#e8ecf6;font-weight:700;margin:14px 0 4px 0;">' + title + ' \u00b7 ' + files.length + '</div>';
    files.forEach(function (f) { html += row(f.name, f.size + " B", base + f.name, "file"); });
    box.innerHTML = html;
  }
  function fromSnapshot() {
    return fetch(SNAP).then(function (r) { return r.json(); }).then(function (snap) {
      section("Prototypes \u00b7 temporary/prototypes", snap.prototypes, "https://pqagi.github.io/pq.ontograph/temporary/prototypes/");
      section("Labs \u00b7 temporary/labs", snap.labs, "https://pqagi.github.io/pq.ontograph/temporary/labs/");
      section("This experiment \u00b7 Experiments/benchMemorySegmentation", snap.experiment, "https://pqagi.github.io/pq.ontograph/Experiments/benchMemorySegmentation/");
      html += '<div style="color:#aab4cc;font-size:13px;margin-top:8px;">folder lists: snapshot committed in git (the API allowance on this connection is spent)</div>';
      box.innerHTML = html;
    });
  }
  function apiList(path) {
    var tokEl = document.getElementById("tok");
    var tok = tokEl ? tokEl.value.trim() : "";
    var opts = tok ? { headers: { "Authorization": "Bearer " + tok, "Accept": "application/vnd.github+json" } } : {};
    return fetch("https://api.github.com/repos/pqagi/pq.ontograph/contents/" + path, opts).then(function (r) { return r.json(); }).then(function (j) {
      if (!Array.isArray(j)) throw new Error((j && j.message) || "api unavailable");
      return j;
    });
  }
  fetch("https://pqagi.github.io/pq.ontograph/pq/index.json").then(function (r) { return r.json(); }).then(function (idx) {
    html += '<div style="color:#e8ecf6;font-weight:700;margin:10px 0 4px 0;">Records \u00b7 pq/index.json \u00b7 ' + idx.records.length + '</div>';
    idx.records.forEach(function (rec) {
      html += row(rec.title || rec.record, rec.agent + " \u00b7 " + (rec.saved || "") + " \u00b7 url " + rec.urlLength + " chars \u00b7 " + (rec.shortAddress || ""),
        "https://pqagi.github.io/pq.ontograph/pq/" + rec.file, "record");
    });
    box.innerHTML = html;
    loadFolders();
  }).catch(function (e) { box.innerHTML = '<div style="color:#ff9c9c;">records failed: ' + esc(e.message) + '</div>'; });

  // ===== builder merged in: decode / compose / second iframe / parts match =====
  function dec(s62) {
    var n = 0n;
    for (var i = 0; i < s62.length; i++) { var v = ALPHA.indexOf(s62[i]); if (v < 0) return null; n = n * 62n + BigInt(v); }
    var bytes = [];
    while (n > 0n) { bytes.unshift(Number(n & 255n)); n >>= 8n; }
    try { return new TextDecoder().decode(new Uint8Array(bytes)); } catch (e) { return null; }
  }
  function segOf(url, key) {
    var m = url.match(new RegExp(key + "[_+]([0-9A-Za-z]+)"));
    return m ? m[1] : null;
  }
  function decodeUrl(url) {
    var out = {};
    ["ht", "he", "bo", "fo"].forEach(function (k) { var g = segOf(url, k); out[k] = g ? dec(g) : null; });
    return out;
  }
  var openedSegs = null, openedName = "";
  function fillFields(segs) {
    ["ht", "he", "bo", "fo"].forEach(function (k) {
      document.getElementById("f-" + k).value = segs[k] ? segs[k] : "{}";
    });
  }
  function readFields() {
    var out = {};
    ["ht", "he", "bo", "fo"].forEach(function (k) {
      try { out[k] = JSON.parse(document.getElementById("f-" + k).value || "{}"); } catch (e) { out[k] = null; }
    });
    return out;
  }
  window.__partsMatch = partsMatch;
  function partsMatch() {
    var lastWorkerSegs = window.__lastWorkerSegs || null;
    var box = document.getElementById("match");
    if (!openedSegs) { box.innerHTML = "parts match: nothing opened yet."; return; }
    if (!lastWorkerSegs) { box.innerHTML = "parts match: start the worker first \u2014 the match runs against the last worker build."; return; }
    var lines = [];
    ["ht", "he", "bo", "fo"].forEach(function (k) {
      var a = null, b = null;
      try { a = JSON.parse(openedSegs[k] || "{}"); } catch (e) {}
      try { b = JSON.parse(lastWorkerSegs[k] || "{}"); } catch (e) {}
      if (!a || !b) return;
      var keys = {};
      Object.keys(a).forEach(function (x) { keys[x] = 1; });
      Object.keys(b).forEach(function (x) { keys[x] = 1; });
      Object.keys(keys).forEach(function (x) {
        var av = a[x], bv = b[x];
        if (typeof av === "string" && av === bv && av.length > 0) {
          lines.push(k + "." + x + " \u00b7 " + av.length + " chars \u00b7 IDENTICAL \u00b7 upcycle candidate");
        }
      });
      if (JSON.stringify(a) === JSON.stringify(b)) lines.push(k + " \u00b7 whole segment identical");
    });
    box.innerHTML = "parts match \u00b7 " + esc(openedName) + " vs last worker build:<br>" +
      (lines.length ? lines.map(esc).join("<br>") : "no identical parts \u2014 nothing to upcycle from this one");
  }
  function openInFrame(url, name) {
    openedName = name || url.slice(0, 60);
    openedSegs = decodeUrl(url);
    fillFields(openedSegs);
    document.getElementById("stage2").src = url;
    log("second iframe \u2190 " + openedName);
    partsMatch();
  }
  document.getElementById("u-dec").onclick = function () {
    var u = document.getElementById("u-in").value.trim();
    if (!u) return;
    openInFrame(u, "decoded URL");
  };
  document.getElementById("u-comp").onclick = function () {
    var segs = readFields();
    if (segs.ht === null || segs.he === null || segs.bo === null || segs.fo === null) {
      document.getElementById("u-out").textContent = "a field is not valid JSON \u2014 nothing composed";
      return;
    }
    var url = "https://quantos.one/ht_" + enc(segs.ht) + "/he_" + enc(segs.he) + "/bo_" + enc(segs.bo) + "/fo_" + enc(segs.fo) + "/base.html";
    document.getElementById("u-out").textContent = "composed \u00b7 " + url.length + " chars \u00b7 ht " + enc(segs.ht).length + " \u00b7 he " + enc(segs.he).length + " \u00b7 bo " + enc(segs.bo).length + " \u00b7 fo " + enc(segs.fo).length;
    var a = document.getElementById("u-open");
    a.href = url;
    a.style.display = "block";
    a.onclick = function (ev) { ev.preventDefault(); openInFrame(url, "composed from fields"); };
  };
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest ? ev.target.closest("[data-open]") : null;
    if (!b) return;
    var fileUrl = b.getAttribute("data-open"), kind = b.getAttribute("data-kind");
    log("opening from repo \u00b7 " + fileUrl.split("/").pop());
    fetch(fileUrl).then(function (r) { return r.text(); }).then(function (txt) {
      var url = null;
      if (kind === "record") {
        try { url = JSON.parse(txt).contents; } catch (e) {}
      } else {
        var m = txt.match(/href="(https:\/\/quantos\.one\/[^"]+)"/);
        if (m) url = m[1];
      }
      if (!url) { log("no QuantOS URL inside that file"); return; }
      openInFrame(url, fileUrl.split("/").pop());
    }).catch(function (e) { log("open failed: " + e.message); });
  });
  var moreBtn = document.getElementById("moreBtn");
  var loadedCount = 0;
  function setMore(label, enabled) { moreBtn.textContent = label; moreBtn.disabled = !enabled; }
  moreBtn.addEventListener("click", function () { loadFolders(); });
  function loadFolders() {
    setMore("loading folders\u2026", false);
    apiList("temporary/prototypes").then(function (files) {
      loadedCount += files.length;
      section("Prototypes \u00b7 temporary/prototypes", files, "https://pqagi.github.io/pq.ontograph/temporary/prototypes/");
      return apiList("temporary/labs");
    }).then(function (files) {
      loadedCount += files.length;
      section("Labs \u00b7 temporary/labs", files, "https://pqagi.github.io/pq.ontograph/temporary/labs/");
      return apiList("Experiments/benchMemorySegmentation");
    }).then(function (files) {
      loadedCount += files.length;
      section("This experiment \u00b7 Experiments/benchMemorySegmentation", files, "https://pqagi.github.io/pq.ontograph/Experiments/benchMemorySegmentation/");
      setMore("all loaded \u00b7 " + loadedCount + " files", false);
    }).catch(function (e) {
      html += '<div style="color:#ff9c9c;font-size:13px;margin-top:8px;">git api: ' + esc(e.message) + ' - showing the committed snapshot instead</div>';
      box.innerHTML = html;
      var done = function () { setMore("MORE TO LOAD - blocked: " + e.message + " \u00b7 tap to retry", true); };
      fromSnapshot().then(done).catch(done);
    });
  }

})();

});
