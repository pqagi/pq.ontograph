"use strict";
document.addEventListener("DOMContentLoaded", function () {

"use strict";
var ALPHA = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
function enc(obj) {
  var bytes = new TextEncoder().encode(JSON.stringify(obj)), n = 0n, i, out = "";
  for (i = 0; i < bytes.length; i++) n = (n << 8n) | BigInt(bytes[i]);
  if (n === 0n) return "0";
  while (n > 0n) { out = ALPHA[Number(n % 62n)] + out; n /= 62n; }
  return out;
}
function digestOf(s) {
  var h = 0x811c9dc5, i;
  for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  var out = "";
  if (h === 0) return "0";
  while (h > 0) { out = ALPHA[h % 62] + out; h = Math.floor(h / 62); }
  return out;
}
function logLine(s) {
  var el = document.getElementById("log");
  el.value += (el.value ? "\n" : "") + s;
  el.scrollTop = el.scrollHeight;
}
var db = null;
function idbOpen() {
  return new Promise(function (res, rej) {
    var r = indexedDB.open("qos-history", 1);
    r.onupgradeneeded = function () {
      var s = r.result.createObjectStore("history", { keyPath: "address" });
      s.createIndex("byDigest", "digest", { unique: false });
    };
    r.onsuccess = function () { db = r.result; res(); };
    r.onerror = function () { rej(r.error); };
  });
}
function idbPut(rec) {
  return new Promise(function (res, rej) {
    var t = db.transaction("history", "readwrite");
    t.objectStore("history").put(rec);
    t.oncomplete = res;
    t.onerror = function () { rej(t.error); };
  });
}
function idbAll() {
  return new Promise(function (res) {
    var out = [];
    db.transaction("history").objectStore("history").openCursor().onsuccess = function (e) {
      var c = e.target.result;
      if (c) { out.push(c.value); c.continue(); } else res(out);
    };
  });
}
function idbByDigest(d) {
  return new Promise(function (res) {
    var out = [];
    db.transaction("history").objectStore("history").index("byDigest").openCursor(IDBKeyRange.only(d)).onsuccess = function (e) {
      var c = e.target.result;
      if (c) { out.push(c.value); c.continue(); } else res(out);
    };
  });
}
function showMemory(tag) {
  return idbAll().then(function (rows) {
    var el = document.getElementById("mem");
    if (!rows.length) { el.textContent = "memory: empty"; logLine(tag + ": memory empty"); return; }
    el.innerHTML = "";
    rows.forEach(function (r) {
      var d = document.createElement("div");
      d.textContent = r.address + " | digest " + r.digest + " | " + r.report;
      el.appendChild(d);
    });
    logLine(tag + ": memory holds " + rows.length + " record(s)");
  });
}
var CHILD_JS = `
"use strict";
var S = ["none","hidden","dotted","dashed","solid","double","groove","ridge","inset","outset"];
var ALPHA = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
function digestOf(s) {
  var h = 0x811c9dc5, i;
  for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  var out = "";
  if (h === 0) return "0";
  while (h > 0) { out = ALPHA[h % 62] + out; h = Math.floor(h / 62); }
  return out;
}
var ran = false;
setInterval(function () {
  var d = document.getElementById("sz");
  if (d) d.textContent = "child sees " + window.innerWidth + "x" + window.innerHeight + (ran ? " - ran" : " - waiting");
  if (ran) return;
  if (window.innerWidth >= 185 && window.innerWidth <= 215 && window.innerHeight >= 135 && window.innerHeight <= 165) {
    ran = true;
    var result = "bms|3modes|25829";
    var payload = digestOf(result) + "|" + result;
    var digits = [];
    for (var i = 0; i < payload.length; i++) {
      var c = payload.charCodeAt(i);
      digits.push(Math.floor(c / 10), c % 10);
    }
    var fe = window.frameElement, i = 0;
    function rest() { fe.style.border = "4px ridge #888"; }
    function step() {
      if (i >= digits.length) { rest(); return; }
      fe.style.border = "4px " + S[digits[i]] + " #888";
      i++;
      setTimeout(function () { rest(); setTimeout(step, 50); }, 50);
    }
    rest();
    setTimeout(step, 200);
  }
}, 25);
`;
var ADDRESS = "pqagi/pq.quantos/bench/bench-main.v10.js@v22";
document.getElementById("run").addEventListener("click", function () {
  var frame = document.getElementById("wk");
  var url = "https://quantos.one/ht_" + enc({ attr: 'lang="en"' })
    + "/he_" + enc({ html: '<link rel="stylesheet" href="https://pqagi.github.io/pq.ontograph/style.css">' })
    + "/bo_" + enc({ html: '<div style="font-family:system-ui;padding:6px;">idb worker</div><div id="sz" style="font-family:monospace;padding:0 6px;">child</div><script>' + CHILD_JS + '<\/script>' })
    + "/fo_" + enc({}) + "/base.html";
  frame.src = url;
  logLine("worker generated - tasking by size 200x150");
  setTimeout(function () { frame.width = 200; frame.height = 150; frame.style.width = "200px"; frame.style.height = "150px"; readReturn(frame); }, 600);
  setTimeout(function () { logLine("frame border at 4s: " + getComputedStyle(frame).borderTopStyle + " " + getComputedStyle(frame).borderTopWidth); }, 4000);
});
var S = ["none", "hidden", "dotted", "dashed", "solid", "double", "groove", "ridge", "inset", "outset"];
function readReturn(frame) {
  var digits = [], lastRest = true, lastDigitAt = 0;
  var iv = setInterval(function () {
    var st = getComputedStyle(frame).borderTopStyle;
    if (st === "ridge") { lastRest = true; }
    else if (lastRest && S.indexOf(st) >= 0) { digits.push(S.indexOf(st)); lastRest = false; lastDigitAt = Date.now(); }
  }, 25);
  var check = setInterval(function () {
    if (digits.length >= 10 && lastDigitAt && Date.now() - lastDigitAt > 1000) {
      clearInterval(check); clearInterval(iv);
      var payload = "";
      for (var i = 0; i + 1 < digits.length; i += 2) payload += String.fromCharCode(digits[i] * 10 + digits[i + 1]);
      var parts = payload.split("|");
      var rec = { address: ADDRESS, digest: parts[0], before: "", after: "", report: parts.slice(1).join("|"), returned: Date.now() };
      logLine("worker returned: digest " + rec.digest + " | " + rec.report);
      idbPut(rec).then(function () {
        logLine("record written by address: " + rec.address);
        return idbByDigest(rec.digest);
      }).then(function (rows) {
        logLine("byDigest lookup (value as address): " + rows.length + " record(s) found");
        return showMemory("after return");
      });
    }
  }, 200);
}
idbOpen().then(function () { return showMemory("on load"); }).catch(function (e) { logLine("idb error: " + e.message); });
logLine("codec check: enc({}) = " + enc({}) + " (canonical 8Dt)");

});
