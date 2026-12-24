/*
 * digest.js — pq.ontograph light viewer.
 * One record at a time, found by its file name pq.$agentName[timestamp].json in pq/. No index file.
 * Focus: IndexedDB "pq.ontograph" store "focus" key "name". Empty -> record 2 pq.pq[20261223T183410643].
 * Only the opened record's contents (one quantOS URL) is digested. The undigested URL is the middle link.
 * before / after: the names stored in the record -> fetch pq/<name>.json -> derive -> buffer -> rerender.
 * Fallback: if the digested HTML (top page + nested pages) carries no attr-strategy context
 *   (no id="top", no iframe id, no class "<encode|asset>.<kind>.<type> <unique>"), draw only the triad wire
 *   before <> this record <> after. With matching context, draw the topology from iframe ids and asset classes.
 */
(function () {
  "use strict";
  const LIVE = "https://pqagi.github.io/pq.ontograph/pq/";
  const DEFAULT = "pq.X[20261224T191534698]";
  const $ = id => document.getElementById(id);
  const A62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  const norm = n => String(n || "").trim().replace(/\.json$/i, "");
  const fileUrl = (base, name) => base + encodeURIComponent(norm(name) + ".json").replace(/\[/g, "%5B").replace(/\]/g, "%5D");

  // ---------- IndexedDB focus ----------
  function idb() {
    return new Promise((res, rej) => {
      const r = indexedDB.open("pq.ontograph", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("focus");
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  }
  async function getFocus() {
    try { const db = await idb(); return await new Promise(res => { const q = db.transaction("focus").objectStore("focus").get("name"); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); }
    catch (e) { return null; }
  }
  async function setFocus(name) {
    try { const db = await idb(); await new Promise(res => { const t = db.transaction("focus", "readwrite"); t.objectStore("focus").put(name, "name"); t.oncomplete = res; t.onerror = res; }); } catch (e) {}
  }

  // ---------- records by name, buffered ----------
  const buffer = new Map();
  async function getRecord(name) {
    name = norm(name);
    if (buffer.has(name)) return buffer.get(name);
    const bases = /^https?:$/.test(location.protocol) ? [LIVE, "pq/"] : ["pq/"];
    let last = "";
    for (const b of bases) {
      try { const r = await fetch(fileUrl(b, name), { cache: "no-store" }); if (r.ok) { const rec = await r.json(); buffer.set(name, rec); return rec; } last = r.status + ""; }
      catch (e) { last = e.message; }
    }
    throw new Error("could not read pq/" + name + ".json (" + last + ")");
  }

  // ---------- quantOS decode ----------
  function b62decode(s) {
    if (!s || !/^[0-9A-Za-z]+$/.test(s)) throw new Error("not base62");
    let lead = 0; while (lead < s.length && s[lead] === "0") lead++;
    let n = 0n; for (const c of s) n = n * 62n + BigInt(A62.indexOf(c));
    const b = []; while (n > 0n) { b.push(Number(n & 255n)); n >>= 8n; }
    b.reverse();
    const out = new Uint8Array(lead + b.length); out.set(b, lead);
    return new TextDecoder().decode(out);
  }
  function decodePage(url) {
    const parts = String(url).trim().replace(/^https?:\/\/[^\/]+/i, "").split("/").filter(Boolean);
    const tags = ["ht", "he", "bo", "fo"], objs = [];
    for (let i = 0; i < 4; i++) {
      const p = parts[i] || "";
      if (p.slice(0, 2) !== tags[i]) throw new Error("segment " + (i + 1) + " is not " + tags[i]);
      objs.push(JSON.parse(b62decode(p.slice(3))));
    }
    const flat = o => Object.values(o || {}).map(v => typeof v === "string" ? v : JSON.stringify(v)).join("");
    return { ht: flat(objs[0]), html: "<html " + flat(objs[0]) + "><head>" + flat(objs[1]) + "</head><body>" + flat(objs[2]) + flat(objs[3]) + "</body></html>" };
  }
  const isParcel = u => { try { decodePage(u); return true; } catch (e) { return false; } };
  const titleOf = h => (((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(h) || [])[1]) || "").trim();
  const attr = (a, n) => { const m = new RegExp("\\b" + n + "\\s*=\\s*(['\"])([^'\"]*)\\1").exec(a); return m ? m[2] : null; };
  const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const Q = "['\"]";

  // attr strategy: class = shared "<encode|asset>.<kind>.<type>" (e.g. encode.fontFam) + unique name
  const SHARED = /^(encode|asset)\.[\w-]+$/;
  function assetClasses(h) {
    const out = [];
    for (const m of h.matchAll(/\bclass\s*=\s*"([^"]*)"/g)) {
      const toks = m[1].replace(/\\'/g, "'").split(/\s+/).filter(Boolean);
      const shared = toks.find(t => SHARED.test(t));
      if (!shared) continue;
      const u = toks.find(t => t !== shared) || "";
      out.push({ shared, unique: u, raw: m[1] });
    }
    return out;
  }
  const fill = (u, map) => u.replace(/'\s*\+\s*(\w+)\s*\+\s*'/g, (_, v) => map[v] != null ? map[v] : "{" + v + "}");

  function readPage(url) {
    const dp = decodePage(url), h = dp.html;
    const vars = {};
    for (const m of h.matchAll(new RegExp("\\b([A-Za-z_$][\\w$]*)\\s*=\\s*" + Q + "([^'\"]+)" + Q, "g"))) if (isParcel(m[2])) vars[m[1]] = m[2].trim();
    const frames = [];
    for (const m of h.matchAll(/<iframe\b([^>]*)>/g)) {
      const a = m[1], src = attr(a, "src"), id = attr(a, "id");
      frames.push({ id: id && !/['"+]/.test(id) ? id : null, cls: attr(a, "class"), src: src && isParcel(src) ? src.trim() : null, built: false, wrap: null });
    }
    for (const m of h.matchAll(new RegExp("getElementById\\(\\s*" + Q + "([\\w-]+)" + Q + "\\s*\\)\\.src\\s*=\\s*([A-Za-z_$][\\w$]*)\\b", "g"))) {
      const f = frames.find(x => x.id === m[1]); if (f && vars[m[2]] && !f.src) f.src = vars[m[2]];
    }
    // iframes the page builds at runtime: function (wrap, fid, src) ... '<iframe id="'+fid+'"'
    if (frames.some(f => !f.id)) {
      const calls = [...h.matchAll(new RegExp("\\b\\w+\\(\\s*" + Q + "(\\w+)" + Q + "\\s*,\\s*" + Q + "(\\w+)" + Q + "\\s*,\\s*([A-Za-z_$][\\w$]*)\\s*\\)", "g"))];
      const tmpl = frames.find(f => !f.id);
      const built = calls.filter(m => vars[m[3]]).map(() => Object.assign({}, tmpl));
      frames.splice(frames.indexOf(tmpl), 1, ...built);
      let k = 0;
      for (const m of calls) {
        if (!vars[m[3]] || frames.some(f => f.id === m[2])) continue;
        const f = built[k++]; if (!f) break;
        f.id = m[2]; f.src = vars[m[3]]; f.built = true; f.wrap = m[1];
        if (f.cls) f.cls = fill(f.cls, { fid: m[2], wid: m[1] });
      }
    }
    const assets = assetClasses(h).map(a => ({ shared: a.shared, unique: a.unique }));
    // runtime containers: class "... '+wid+'t" -> one per built wrap
    const expanded = [];
    assets.forEach(a => {
      if (/'\s*\+/.test(a.unique)) frames.filter(f => f.wrap).forEach(f => expanded.push({ shared: a.shared, unique: fill(a.unique, { wid: f.wrap, fid: f.id }), wrap: f.wrap }));
      else expanded.push(a);
    });
    const topId = /\bid\s*=\s*["']top["']/.test(dp.ht) || /<body\b[^>]*\bid\s*=\s*["']top["']/.test(h);
    const ids = uniq([...h.replace(/<script[\s\S]*?<\/script>/gi, "").matchAll(/\bid\s*=\s*["']([^"'\s+]+)["']/g)].map(m => m[1]));
    return { url: String(url).trim(), html: h, title: titleOf(h), frames: frames.filter(f => f.id && f.id !== "qos-ret"), assets: expanded, ids, topId,
      ret: /\bid=["']qos-ret["']/.test(h), writesRet: /(top|parent)\s*\.\s*document\s*\.\s*getElementById\(\s*['"]qos-ret['"]/.test(h) };
  }

  function buildTree(url, id, depth, ancestors, frame) {
    const node = { id, url: String(url).trim(), depth, frame, kids: [], page: null, error: null };
    if (ancestors.includes(node.url)) { node.error = "cycle"; return node; }
    try { node.page = readPage(url); } catch (e) { node.error = e.message; return node; }
    if (depth >= 6) return node;
    node.page.frames.forEach(f => {
      let kid = { id: f.id, frame: f, kids: [], page: null };
      if (f.src) kid = Object.assign(buildTree(f.src, f.id, depth + 1, ancestors.concat([node.url]), f), { frame: f });
      else kid.runtime = true;
      node.kids.push(kid);
    });
    return node;
  }
  function matching(tree) {
    let hit = false;
    (function w(n) { const p = n.page; if (p && p.assets.some(a => SHARED.test(a.shared) && a.unique)) hit = true; n.kids.forEach(w); })(tree);
    return hit;
  }

  // ---------- drawing ----------
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, at, text) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; return e; }
  const BW = 190, BH = 46, GAPX = 120, GAPY = 26, ROWH = 14;

  function draw(name, rec, before, after, go) {
    const chart = $("chart"); chart.textContent = "";
    let tree = null, mode = "fallback", why = "";
    try { tree = buildTree(rec.contents, null, 0, [], null); } catch (e) { why = e.message; }
    if (tree && tree.page && matching(tree)) mode = "topology";
    else if (tree && !tree.page) why = tree.error;

    // layout topology nodes
    const cur = { y: 96 };
    if (mode === "topology") (function lay(n, d) {
      n.depth = d; n.x = 16 + d * (BW + GAPX);
      const p = n.page;
      n.rows = [];
      if (p) {
        const own = d === 0 ? p.assets : p.assets;
        own.forEach(a => n.rows.push(a.shared + " · " + a.unique));
        n.rows = uniq(n.rows);
      }
      n.potential = d > 0 && !n.kids.length;
      const extra = n.rows.length + (n.potential ? 1 : 0);
      if (!n.kids.length) { n.y = cur.y; cur.y += BH + extra * ROWH + GAPY + (n.potential ? 30 : 0); return; }
      n.kids.forEach(k => lay(k, d + 1));
      n.y = (n.kids[0].y + n.kids[n.kids.length - 1].y) / 2;
      const bottom = n.y + BH + extra * ROWH + GAPY;
      if (bottom > cur.y) cur.y = bottom;
    })(tree, 0);

    const maxD = mode === "topology" ? (function md(n) { return n.kids.length ? Math.max(...n.kids.map(md)) : n.depth; })(tree) : 0;
    const W = mode === "topology" ? 16 + (maxD + 2) * (BW + GAPX) - GAPX + 16 + 60 : 16 + 3 * BW + 2 * GAPX + 16;
    const H = mode === "topology" ? cur.y + 10 : 96 + BH + 30;
    const svg = el("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, "data-mode": mode }); chart.appendChild(svg);
    const defs = el("defs", {});
    [["aDown", "#6cc4ff"], ["aUp", "#ffb86b"], ["aRec", "#ffd166"]].forEach(([id, c]) => {
      const m = el("marker", { id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" });
      m.appendChild(el("path", { d: "M0 0L10 5L0 10z", fill: c })); defs.appendChild(m);
    });
    svg.appendChild(defs);
    const drawn = { boxes: [], wires: [] };
    function box(x, y, label, sub, stroke, fillc, onClick, kind, w) {
      w = w || BW;
      const g = el("g", { "data-kind": kind || "box" });
      g.appendChild(el("rect", { x, y, width: w, height: BH, rx: 7, fill: fillc, stroke, "stroke-width": 1.5 }));
      g.appendChild(el("text", { x: x + w / 2, y: y + (sub ? 19 : 27), fill: "#fff", "font-size": label.length > 26 ? 10 : 12, "text-anchor": "middle" }, label));
      if (sub) g.appendChild(el("text", { x: x + w / 2, y: y + 35, fill: "#9fb6d3", "font-size": 9, "text-anchor": "middle" }, sub.length > 36 ? sub.slice(0, 35) + "…" : sub));
      if (onClick) { g.style.cursor = "pointer"; g.addEventListener("click", onClick); }
      svg.appendChild(g); drawn.boxes.push(label + (sub ? " [" + sub + "]" : ""));
    }
    function wire(x1, y1, x2, y2, color, marker, label, dash, both) {
      const mx = (x1 + x2) / 2;
      const p = el("path", { d: "M" + x1 + " " + y1 + " C" + mx + " " + y1 + " " + mx + " " + y2 + " " + x2 + " " + y2, fill: "none", stroke: color, "stroke-width": 1.6, "marker-end": "url(#" + marker + ")" });
      if (both) p.setAttribute("marker-start", "url(#" + marker + ")");
      if (dash) p.setAttribute("stroke-dasharray", dash);
      svg.appendChild(p);
      const lx = (x1 + x2) / 2;
      svg.appendChild(el("text", { x: lx, y: (y1 + y2) / 2 - 5, fill: color, "font-size": 12, "text-anchor": "middle" }, label || "<>"));
      drawn.wires.push((label || "<>") + " " + marker);
    }
    // triad: before <> this record <> after
    const bx = 16, mx0 = 16 + BW + GAPX, ax = 16 + 2 * (BW + GAPX), ty = 14, cy = ty + BH / 2;
    box(bx, ty, before || "before · (empty)", before ? "before · tap to open" : "before", "#ffd166", "#1a1a10", before ? () => go(before) : null, "before");
    box(mx0, ty, name, "this record · contents", "#ffffff", "#16294a", null, "record");
    box(ax, ty, after || "after · (empty)", after ? "after · tap to open" : "after", "#ffd166", "#1a1a10", after ? () => go(after) : null, "after");
    if (before) wire(bx + BW, cy, mx0, cy, "#ffd166", "aRec", "<>", null, true);
    else svg.appendChild(el("text", { x: (bx + BW + mx0) / 2, y: cy + 4, fill: "#ffd166", "font-size": 12, "text-anchor": "middle" }, "<>"));
    if (after) wire(mx0 + BW, cy, ax, cy, "#ffd166", "aRec", "<>", null, true);
    else svg.appendChild(el("text", { x: (mx0 + BW + ax) / 2, y: cy + 4, fill: "#ffd166", "font-size": 12, "text-anchor": "middle" }, "<>"));

    if (mode === "fallback") {
      svg.appendChild(el("text", { x: 16, y: ty + BH + 34, fill: "#8fb3e0", "font-size": 11 },
        why ? "contents not a quantOS page: " + why : "no matching attr context · triad wire only"));
      return { mode, drawn, before, after };
    }
    const rp = tree.page;
    wire(mx0 + BW / 2, ty + BH, tree.x + BW / 2, tree.y, "#ffffff", "aDown", "", "3 3");
    (function walk(n, parent) {
      const p = n.page, f = n.frame || {};
      const label = n.depth === 0 ? (rp.topId ? "#top" : name) : "#" + n.id;
      const kind = p ? titleOf(p.html) : (n.error || "src set at runtime");
      const cls = f.cls ? " · " + f.cls : "";
      box(n.x, n.y, label, kind + cls, p ? "#6cc4ff" : "#667788", p ? "#0f2338" : "#151a22", null, n.depth === 0 ? "page" : "iframe");
      n.rows.forEach((r, i) => { svg.appendChild(el("text", { x: n.x + 8, y: n.y + BH + 12 + i * ROWH, fill: "#9c9", "font-size": 9, "data-kind": "asset" }, r)); drawn.boxes.push(r); });
      if (n.potential) {
        const py = n.y + BH + n.rows.length * ROWH + 8;
        const g = el("g", { "data-kind": "potential" });
        g.appendChild(el("rect", { x: n.x + 20, y: py, width: BW - 40, height: 22, rx: 5, fill: "none", stroke: "#667788", "stroke-dasharray": "4 3" }));
        g.appendChild(el("text", { x: n.x + BW / 2, y: py + 15, fill: "#8a97aa", "font-size": 10, "text-anchor": "middle" }, "{.potential}"));
        svg.appendChild(g); drawn.boxes.push("{.potential}");
      }
      if (parent) {
        wire(parent.x + BW, parent.y + BH / 2 - 6, n.x, n.y + BH / 2 - 6, "#6cc4ff", "aDown", "yzx ↓");
        if (p && p.writesRet && rp.ret) wire(n.x, n.y + BH / 2 + 6, parent.x + BW, parent.y + BH / 2 + 6, "#ffb86b", "aUp", "zxy ↑", "5 3");
      }
      n.kids.forEach(k => walk(k, n));
    })(tree, null);
    if (rp.ret) { box(tree.x, cur.y - 10, "#qos-ret", "return · up channel", "#ffb86b", "#2a1d10", null, "return"); }
    return { mode, drawn, before, after, tree };
  }

  // ---------- open / propagate ----------
  let current = null;
  async function open(name) {
    name = norm(name);
    $("recname").textContent = name;
    let rec;
    try { rec = await getRecord(name); }
    catch (e) { $("mode").textContent = e.message; $("mode").className = "err"; $("chart").textContent = ""; $("mid").hidden = true; return; }
    const before = norm(rec.before), after = norm(rec.after);
    const mid = $("mid"); mid.setAttribute("href", String(rec.contents || "").trim()); mid.setAttribute("target", "_blank");
    mid.textContent = "quantOS URL · " + String(rec.contents || "").trim().length + " chars ↗"; mid.hidden = false;
    const res = draw(name, rec, before, after, open);
    $("mode").className = "";
    $("mode").textContent = res.mode === "topology" ? "matching attr context · topology from iframe ids and asset classes" : "fallback · no matching attr context · triad wire";
    $("prev").disabled = !before; $("next").disabled = !after;
    $("prev").onclick = () => before && open(before); $("next").onclick = () => after && open(after);
    current = { name, rec, before, after, mode: res.mode, drawn: res.drawn };
    window.__pq = current;
    await setFocus(name);
    // buffer neighbours so before/after propagate without waiting
    [before, after].filter(Boolean).forEach(n => getRecord(n).catch(() => {}));
  }
  (async function start() {
    const focus = await getFocus();
    window.__pqStart = { focus, opened: focus ? norm(focus) : DEFAULT };
    open(focus ? norm(focus) : DEFAULT);
  })();
  window.PQLight = { open, getRecord, buildTree, readPage, decodePage, getFocus, buffer };
})();
