'use strict';
/* hybrid pickup v1 - reads the shared memory and log, shows the task
   report, renders the stored blob, and marks the pickup in the same log. */
function $(id) { return document.getElementById(id); }
var db = null;
function idbOpen() {
  return new Promise(function (res, rej) {
    var rq = indexedDB.open("qos-history", 2);
    rq.onupgradeneeded = function () {
      var d = rq.result;
      if (!d.objectStoreNames.contains("history")) { var st = d.createObjectStore("history", { keyPath: "address" }); st.createIndex("byDigest", "digest", { unique: false }); }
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
function showAll() {
  return idbAll().then(function (all) {
    var tasks = all.filter(function (r) { return r.address.indexOf("task/") === 0; });
    $("memory").textContent = tasks.length ? tasks.map(function (r) { return r.address + " | digest " + r.digest + " | " + r.report + " | html blob " + (r.html ? r.html.length : 0) + " chars"; }).join("\n") : "no task records yet";
    var rec = tasks[tasks.length - 1];
    if (rec && rec.html) $("blobframe").src = URL.createObjectURL(new Blob([rec.html], { type: "text/html" }));
    return idbLogAll();
  }).then(function (all) {
    $("sharedlog").textContent = all.length ? all.map(function (e) { return e.who + " | " + e.event + " | " + (e.address || "") + " | " + new Date(e.t).toLocaleTimeString(); }).join("\n") : "log: empty";
  });
}
document.addEventListener("DOMContentLoaded", function () {
  idbOpen().then(showAll).catch(function (e) { $("memory").textContent = "idb open FAILED: " + e.message; });
  $("pickup").addEventListener("click", function () {
    idbAll().then(function (all) {
      var tasks = all.filter(function (r) { return r.address.indexOf("task/") === 0; });
      var rec = tasks[tasks.length - 1];
      if (!rec) return;
      var tx = db.transaction("log", "readwrite");
      tx.objectStore("log").add({ t: Date.now(), who: "pickup", event: "picked-up", address: rec.address });
      tx.oncomplete = function () { showAll(); };
    });
  });
});
