'use strict';
/* idb return test v5 - top page.
   Changes from v4: the top also polls the shared log for the worker's
   stored entry and finishes from the record itself - the log is the
   return channel; the framed border return stays as fallback.
   Changes from v2: border return framed with LENGTH + checksum and slower
   dwell (a garbled stream is rejected and reported, never written); the
   worker stores its rendered HTML as a raw blob in the shared IndexedDB
   itself and logs started/stored; the top reads the record back by address
   and by digest, renders the blob directly, and logs finished. The log
   store is shared: any frame on this origin can read or append it. */
var ALPHA = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
function enc(obj) {
  var bytes = new TextEncoder().encode(JSON.stringify(obj));
  var n = 0n;
  for (var i = 0; i < bytes.length; i++) n = (n << 8n) | BigInt(bytes[i]);
  if (n === 0n) return "0";
  var out = "";
  while (n > 0n) { out = ALPHA[Number(n % 62n)] + out; n = n / 62n; }
  return out;
}
function $(id) { return document.getElementById(id); }
function logLine(s) { $("log").textContent += ($("log").textContent ? "\n" : "") + s; }
var ADDRESS = "pqagi/pq.quantos/bench/bench-main.v10.js@v22";
var RESULT = "bms|3modes|25829";
function digestOf(s) {
  var h = 0n;
  for (var i = 0; i < s.length; i++) h = (h * 131n + BigInt(s.charCodeAt(i))) % 1000000007n;
  var out = "";
  var n = h;
  if (n === 0n) return "0";
  while (n > 0n) { out = ALPHA[Number(n % 62n)] + out; n = n / 62n; }
  return out;
}
var db = null;
function idbOpen() {
  return new Promise(function (res, rej) {
    var rq = indexedDB.open("qos-history", 2);
    rq.onupgradeneeded = function () {
      var d = rq.result;
      if (!d.objectStoreNames.contains("history")) {
        var st = d.createObjectStore("history", { keyPath: "address" });
        st.createIndex("byDigest", "digest", { unique: false });
      }
      if (!d.objectStoreNames.contains("log")) d.createObjectStore("log", { autoIncrement: true });
    };
    rq.onsuccess = function () { db = rq.result; res(); };
    rq.onerror = function () { rej(rq.error); };
  });
}
function idbAll() {
  return new Promise(function (res, rej) {
    var out = [];
    var rq = db.transaction("history", "readonly").objectStore("history").openCursor();
    rq.onsuccess = function () { var c = rq.result; if (c) { out.push(c.value); c.continue(); } else res(out); };
    rq.onerror = function () { rej(rq.error); };
  });
}
function idbLogAll() {
  return new Promise(function (res, rej) {
    var out = [];
    var rq = db.transaction("log", "readonly").objectStore("log").openCursor();
    rq.onsuccess = function () { var c = rq.result; if (c) { out.push(c.value); c.continue(); } else res(out); };
    rq.onerror = function () { rej(rq.error); };
  });
}
function idbLog(who, event) {
  return new Promise(function (res, rej) {
    var tx = db.transaction("log", "readwrite");
    tx.objectStore("log").add({ t: Date.now(), who: who, event: event, address: ADDRESS });
    tx.oncomplete = function () { res(); };
    tx.onerror = function () { rej(tx.error); };
  });
}
function idbByDigest(dg) {
  return new Promise(function (res, rej) {
    var out = [];
    var rq = db.transaction("history", "readonly").objectStore("history").index("byDigest").openCursor(IDBKeyRange.only(dg));
    rq.onsuccess = function () { var c = rq.result; if (c) { out.push(c.value); c.continue(); } else res(out); };
    rq.onerror = function () { rej(rq.error); };
  });
}
function idbGet(addr) {
  return new Promise(function (res, rej) {
    var rq = db.transaction("history", "readonly").objectStore("history").get(addr);
    rq.onsuccess = function () { res(rq.result || null); };
    rq.onerror = function () { rej(rq.error); };
  });
}
function showMemory() {
  return idbAll().then(function (all) {
    if (!all.length) { $("memory").textContent = "memory: empty"; return null; }
    var lines = all.map(function (r) { return r.address + " | digest " + r.digest + " | " + r.report + " | html blob " + (r.html ? r.html.length : 0) + " chars"; });
    $("memory").textContent = "memory holds " + all.length + " record(s):\n" + lines.join("\n");
    return all[0];
  });
}
function showLog() {
  return idbLogAll().then(function (all) {
    $("sharedlog").textContent = all.length ? all.map(function (e) { return e.who + " | " + e.event + " | " + new Date(e.t).toLocaleTimeString(); }).join("\n") : "log: empty";
  });
}
function renderBlob(rec) {
  if (!rec || !rec.html) return;
  var url = URL.createObjectURL(new Blob([rec.html], { type: "text/html" }));
  $("blobframe").src = url;
  logLine("blob rendered directly from memory (" + rec.html.length + " chars)");
}
var CHILD_JS = [
  "'use strict';",
  "var S = ['none','dotted','dashed','solid','double','groove','ridge','inset','outset','hidden'];",
  "var RESULT = 'bms|3modes|25829';",
  "var ADDRESS = 'pqagi/pq.quantos/bench/bench-main.v10.js@v22';",
  "function digestOf(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 131 + s.charCodeAt(i)) % 1000000007; var A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; if (h === 0) return '0'; var o = ''; while (h > 0) { o = A[h % 62] + o; h = Math.floor(h / 62); } return o; }",
  "function idbOpen() { return new Promise(function (res, rej) { var rq = indexedDB.open('qos-history', 2); rq.onupgradeneeded = function () { var d = rq.result; if (!d.objectStoreNames.contains('history')) { var st = d.createObjectStore('history', { keyPath: 'address' }); st.createIndex('byDigest', 'digest', { unique: false }); } if (!d.objectStoreNames.contains('log')) d.createObjectStore('log', { autoIncrement: true }); }; rq.onsuccess = function () { res(rq.result); }; rq.onerror = function () { rej(rq.error); }; }); }",
  "function put(db, store, val) { return new Promise(function (res, rej) { var tx = db.transaction(store, 'readwrite'); tx.objectStore(store).put(val); tx.oncomplete = function () { res(); }; tx.onerror = function () { rej(tx.error); }; }); }",
  "function add(db, store, val) { return new Promise(function (res, rej) { var tx = db.transaction(store, 'readwrite'); tx.objectStore(store).add(val); tx.oncomplete = function () { res(); }; tx.onerror = function () { rej(tx.error); }; }); }",
  "function frame() { var dg = digestOf(RESULT); var payload = dg + '|' + RESULT; var len = payload.length; var digits = []; function two(n) { digits.push(Math.floor(n / 10), n % 10); } function three(n) { digits.push(Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10); } two(len); var sum = 0; for (var i = 0; i < payload.length; i++) { three(payload.charCodeAt(i)); sum += payload.charCodeAt(i); } two(sum % 100); return digits; }",
  "function sendDigits(digits, done) { var fe = window.frameElement; if (!fe) { done(new Error('no frameElement')); return; } var i = 0; function step() { if (i >= digits.length) { fe.style.border = '4px ridge #888'; done(null); return; } fe.style.border = '4px ' + S[digits[i]] + ' #888'; setTimeout(function () { fe.style.border = '4px ridge #888'; i++; setTimeout(step, 90); }, 90); } step(); }",
  "var ran = false;",
  "setInterval(function () {",
  "  var st = document.getElementById('st');",
  "  st.textContent = 'child sees ' + innerWidth + 'x' + innerHeight + (ran ? ' - ran' : ' - waiting');",
  "  if (ran) return;",
  "  if (innerWidth >= 185 && innerWidth <= 215 && innerHeight >= 135 && innerHeight <= 165) {",
  "    ran = true;",
  "    var dg = digestOf(RESULT);",
  "    idbOpen().then(function (db) {",
  "      return add(db, 'log', { t: Date.now(), who: 'worker', event: 'started', address: ADDRESS }).then(function () {",
  "        var rec = { address: ADDRESS, digest: dg, report: RESULT, html: document.documentElement.outerHTML, fetched: new Date().toISOString() };",
  "        return put(db, 'history', rec).then(function () {",
  "          return add(db, 'log', { t: Date.now(), who: 'worker', event: 'stored', address: ADDRESS });",
  "        });",
  "      }).then(function () {",
  "        document.getElementById('sent').textContent = 'sent: ' + dg + '|' + RESULT;",
  "        sendDigits(frame(), function () {});",
  "      });",
  "    }).catch(function (e) { document.getElementById('sent').textContent = 'worker idb FAILED: ' + e.message; });",
  "  }",
  "}, 300);"
].join("\n");
function childUrl() {
  var he = { html: "<title>idb worker v5</title>" };
  var bo = { html: "<h1>idb worker v5</h1><div id='st'>waiting</div><div id='sent'></div><script>" + CHILD_JS + "<\/script>" };
  var fo = {};
  return "https://quantos.one/ht_" + enc({ attr: "lang=\"en\"" }) + "/he_" + enc(he) + "/bo_" + enc(bo) + "/fo_" + enc(fo) + "/base.html";
}
document.addEventListener("DOMContentLoaded", function () {
$("run").addEventListener("click", function () {
  var f = $("wk");
  f.style.width = "200px"; f.style.height = "150px";
  f.setAttribute("width", "200"); f.setAttribute("height", "150");
  f.src = childUrl();
  logLine("worker generated - tasking by size 200x150");
  var digits = [];
  var last = null;
  var finished = false;
  var startedAt = Date.now();
  function finishVia(dg, rep, via) {
    if (finished) return;
    finished = true;
    clearInterval(iv);
    clearInterval(pv);
    logLine("worker returned (" + via + "): digest " + dg + " | " + rep);
    idbByDigest(dg).then(function (found) {
      logLine("byDigest lookup (value as address): " + found.length + " record(s) found");
      return showMemory();
    }).then(function (rec) {
      renderBlob(rec);
      return idbLog("top", "finished");
    }).then(function () { return showLog(); }).catch(function (e) { logLine("top idb FAILED: " + e.message); });
  }
  var iv = setInterval(function () {
    var st = getComputedStyle(f).borderTopStyle;
    if (last === "ridge" && st !== "ridge") {
      var d = ["none","dotted","dashed","solid","double","groove","ridge","inset","outset","hidden"].indexOf(st);
      if (d >= 0 && d !== 6) digits.push(d);
    }
    last = st;
    if (digits.length >= 2) {
      var len = digits[0] * 10 + digits[1];
      var total = 2 + len * 3 + 2;
      if (digits.length >= total && !finished) {
        var payload = "";
        var sum = 0;
        for (var i = 0; i < len; i++) { var cc = digits[2 + i * 3] * 100 + digits[3 + i * 3] * 10 + digits[4 + i * 3]; payload += String.fromCharCode(cc); sum += cc; }
        var check = digits[2 + len * 3] * 10 + digits[3 + len * 3];
        if (check !== sum % 100) { clearInterval(iv); logLine("return REJECTED: checksum mismatch - borders give up, log poll continues"); showLog(); return; }
        var cut = payload.indexOf("|");
        var dg = payload.slice(0, cut);
        var rep = payload.slice(cut + 1);
        finishVia(dg, rep, "borders");
      }
    }
    if (!finished && Date.now() - startedAt > 60000) { clearInterval(iv); logLine("return TIMEOUT after 60s - digits received: " + digits.length); }
  }, 20);
  var pv = setInterval(function () {
    if (finished) { clearInterval(pv); return; }
    if (Date.now() - startedAt > 60000) { clearInterval(pv); logLine("log poll TIMEOUT after 60s - no stored entry seen"); return; }
    idbLogAll().then(function (all) {
      for (var i = 0; i < all.length; i++) {
        var e = all[i];
        if (e.who === "worker" && e.event === "stored" && e.t >= startedAt - 2000) {
          idbGet(ADDRESS).then(function (rec) { if (rec) finishVia(rec.digest, rec.report, "shared log"); });
          break;
        }
      }
    }).catch(function () {});
  }, 1000);
});
  logLine("codec check: enc({}) = " + enc({}) + " (canonical 8Dt)");
  idbOpen().then(function () { return showMemory(); }).then(function (rec) {
    if (rec) { logLine("on load: memory holds a record - rendering its blob"); renderBlob(rec); }
    else logLine("on load: memory empty");
    return showLog();
  }).catch(function (e) { logLine("idb open FAILED: " + e.message); });
});
