/* ==========================================================
   ÈNVOQUE BROCHURE : INTERACTION LAYER ("toys")
   Rules: every toy comes from the book's own motif, is isolated in try/catch,
   respects prefers-reduced-motion, never moves or hides print copy, and
   is anchored to measured book coordinates (pt of 839.05 x 595.28).
   ========================================================== */
(function () {
  "use strict";
  const { $, $$ } = window.ENV;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const W = 839.05, H = 595.28;
  const pct = (v, t) => (v / t * 100).toFixed(3) + "%";
  const fine = matchMedia("(pointer:fine)").matches;

  /* ---------- helpers ---------- */
  function layer(sp, cls) {
    let l = sp.querySelector(".fx." + cls);
    if (!l) { l = document.createElement("div"); l.className = "fx " + cls; sp.appendChild(l); }
    return l;
  }
  function hotspot(sp, x, y, w, h, label, onEnter, onLeave, onClick) {
    const b = document.createElement("button");
    b.className = "hot"; b.setAttribute("aria-label", label); b.type = "button";
    b.style.cssText = `left:${pct(x, W)};top:${pct(y, H)};width:${pct(w, W)};height:${pct(h, H)};z-index:5`;
    if (onEnter) { b.addEventListener("pointerenter", onEnter); b.addEventListener("focus", onEnter); }
    if (onLeave) { b.addEventListener("pointerleave", onLeave); b.addEventListener("blur", onLeave); }
    if (onClick) b.addEventListener("click", onClick);
    sp.appendChild(b); return b;
  }
  function canvasFor(sp) {
    let c = sp.querySelector("canvas.fx-canvas");
    if (!c) { c = document.createElement("canvas"); c.className = "fx-canvas"; sp.appendChild(c); }
    const r = sp.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    c.width = r.width * d; c.height = r.height * d;
    const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0);
    return { c, g, w: r.width, h: r.height };
  }
  function loop(fn) {
    let id, on = true;
    const t = (ts) => { if (!on) return; fn(ts); id = requestAnimationFrame(t); };
    id = requestAnimationFrame(t);
    return () => { on = false; cancelAnimationFrame(id); };
  }
  // hover-glow tied to the pointer for any spread
  function pointerVars(sp) {
    const mv = e => {
      const r = sp.getBoundingClientRect();
      sp.style.setProperty("--mx", ((e.clientX - r.left) / r.width).toFixed(4));
      sp.style.setProperty("--my", ((e.clientY - r.top) / r.height).toFixed(4));
    };
    sp.addEventListener("pointermove", mv);
  }

  /* ==========================================================
     TOYS: keyed by spread id. Each returns an optional teardown.
     ========================================================== */
  const TOYS = {};

  /* COVER: soft light follows the cursor across the fluid art (marble sheen) */
  TOYS.cover = sp => {
    const l = layer(sp, "sheen");
    l.style.cssText = "position:absolute;inset:0;pointer-events:none;mix-blend-mode:soft-light;opacity:.9;background:radial-gradient(circle at calc(var(--mx,.5)*100%) calc(var(--my,.4)*100%),rgba(255,255,255,.55),rgba(255,255,255,0) 38%);transition:background .08s linear";
    pointerVars(sp);
  };

  /* WHO WE ARE: title words rise in; the stacked headline settles like a title card */
  TOYS.who = sp => {
    if (reduce) return;
    const heads = $$(".pan,.ivy-i", sp).filter(e => parseFloat(e.style.getPropertyValue("--s")) > 25);
    heads.forEach((e, i) => { e.animate([{ opacity: 0, transform: "translateY(18px)", filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "none" }], { duration: 1100, delay: 250 + i * 180, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }); });
  };

  /* WHAT MAKES US DIFFERENT / MANIFESTO: lines reveal in reading order */
  const revealLines = (sp, minSize, step = 140) => {
    if (reduce) return;
    const els = $$(".ln", sp).filter(e => parseFloat(e.style.getPropertyValue("--s")) >= minSize)
      .sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top) || parseFloat(a.style.left) - parseFloat(b.style.left));
    els.forEach((e, i) => e.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 900, delay: 200 + i * step, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }));
  };
  TOYS.manifesto = sp => revealLines(sp, 30, 260);
  TOYS.different = sp => revealLines(sp, 8, 70);

  /* ÈNVOQUE IS: five delivered words (Connection...Belonging) light in turn on hover,
     and a thin rule draws under the hovered word */
  TOYS.is = sp => {
    const words = ["CONNECTION.", "TRANSFORMATION.", "STYLE.", "CONFIDENCE.", "BELONGING."];
    $$(".ln", sp).filter(e => words.includes(e.textContent.trim())).forEach(e => {
      e.style.cursor = "default"; e.style.transition = "color .4s, letter-spacing .5s cubic-bezier(.16,1,.3,1)";
      e.style.borderBottom = "1px solid transparent";
      e.addEventListener("pointerenter", () => { e.style.letterSpacing = ".08em"; e.style.color = "#F8DF7C"; e.style.borderBottomColor = "#F8DF7C"; });
      e.addEventListener("pointerleave", () => { e.style.letterSpacing = ""; e.style.color = ""; e.style.borderBottomColor = "transparent"; });
    });
  };

  /* MEANING: Evoke / Invoke / Vogue. Hover a card and its numeral and word lift;
     the other two quiet down. Click pins it. */
  TOYS.meaning = sp => {
    const cols = [{ x: 475.5, name: "EVOKE" }, { x: 591, name: "INVOKE" }, { x: 708, name: "VOGUE" }];
    const lines = $$(".ln", sp);
    const group = c => lines.filter(e => {
      const x = parseFloat(e.style.left) / 100 * W, y = parseFloat(e.style.top) / 100 * H;
      return Math.abs(x - c.x) < 4 && y > 440;
    });
    const sets = cols.map(group);
    sets.flat().forEach(e => e.style.transition = "transform .6s cubic-bezier(.16,1,.3,1), opacity .4s, color .4s");
    let pinned = -1;
    const focus = i => sets.forEach((s, k) => s.forEach(e => { e.style.opacity = i < 0 || k === i ? 1 : .35; e.style.transform = k === i ? "translateY(-6px)" : ""; if (/^[123]\./.test(e.textContent)) e.style.color = k === i ? "#F8DF7C" : ""; }));
    cols.forEach((c, i) => hotspot(sp, c.x - 8, 438, 108, 110, c.name,
      () => focus(i), () => focus(pinned), () => { pinned = pinned === i ? -1 : i; focus(pinned); }));
  };

  /* PILLARS: four pillars (Experience, Panache, ...). Gentle depth: art drifts opposite the cursor */
  TOYS.pillars = sp => {
    if (reduce || !fine) return;
    const art = $(".art", sp); art.style.transition = "transform .5s cubic-bezier(.16,1,.3,1)"; art.style.transform = "scale(1.04)";
    sp.addEventListener("pointermove", e => {
      const r = sp.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      art.style.transform = `scale(1.04) translate(${-x * 1.6}%,${-y * 1.6}%)`;
    });
    sp.addEventListener("pointerleave", () => art.style.transform = "scale(1.04)");
  };

  /* THE EXPERIENCE: deep green aurora. A slow luminous drift sits behind the print */
  TOYS.experience = sp => {
    const l = layer(sp, "aurora");
    l.style.cssText = "position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;opacity:.55;background:radial-gradient(40% 55% at 25% 55%,rgba(0,175,134,.55),transparent 70%),radial-gradient(35% 50% at 70% 35%,rgba(107,168,219,.35),transparent 70%);filter:blur(24px)";
    if (reduce) return;
    l.animate([{ transform: "translate(-3%,2%) scale(1)" }, { transform: "translate(3%,-2%) scale(1.08)" }, { transform: "translate(-3%,2%) scale(1)" }], { duration: 14000, iterations: Infinity, easing: "ease-in-out" });
  };

  /* OUR TRIBE: "we work with all types". Tribe lines wake up as the pointer passes */
  TOYS.tribe = sp => {
    const items = $$(".ln", sp).filter(e => parseFloat(e.style.getPropertyValue("--s")) >= 9 && parseFloat(e.style.getPropertyValue("--s")) < 20 && e.textContent.trim().length > 3);
    items.forEach(e => { e.style.transition = "color .35s, transform .5s cubic-bezier(.16,1,.3,1)"; e.addEventListener("pointerenter", () => { e.style.color = "#6BA8DB"; e.style.transform = "translateX(4px)"; }); e.addEventListener("pointerleave", () => { e.style.color = ""; e.style.transform = ""; }); });
  };

  /* HEARTBEAT: a real pulse behind "A HEARTBEAT" (lub-dub at ~60bpm) and an ECG trace */
  TOYS.heartbeat = sp => {
    const l = layer(sp, "pulse");
    // centred on the headline block, left page
    l.style.cssText = `position:absolute;left:${pct(30, W)};top:${pct(60, H)};width:${pct(250, W)};height:${pct(110, H)};pointer-events:none;border-radius:50%;background:radial-gradient(closest-side,rgba(245,168,201,.55),rgba(245,168,201,0));mix-blend-mode:screen;opacity:0`;
    if (reduce) { l.style.opacity = .35; return; }
    l.animate([
      { opacity: .0, transform: "scale(.85)", offset: 0 }, { opacity: .85, transform: "scale(1.08)", offset: .1 }, { opacity: .25, transform: "scale(.98)", offset: .2 },
      { opacity: .7, transform: "scale(1.04)", offset: .3 }, { opacity: 0, transform: "scale(.9)", offset: .55 }, { opacity: 0, transform: "scale(.85)", offset: 1 }
    ], { duration: 1600, iterations: Infinity, easing: "ease-out" });
    // ECG
    const { g, w, h } = canvasFor(sp);
    const pts = [[0, .5], [.18, .5], [.22, .46], [.25, .5], [.30, .5], [.33, .56], [.36, .08], [.40, .92], [.43, .5], [.52, .5], [.58, .42], [.64, .5], [1, .5]];
    const x0 = w * 40 / W, x1 = w * 400 / W, yc = h * 188 / H, amp = h * 26 / H;
    let t0 = 0;
    const stop = loop(ts => {
      t0 = t0 || ts; const prog = ((ts - t0) % 3200) / 3200;
      g.clearRect(0, 0, w, h); g.lineWidth = 1.4; g.lineJoin = "round"; g.strokeStyle = "rgba(255,255,255,.9)"; g.beginPath();
      const len = x1 - x0, head = prog * 1.25;
      pts.forEach(([px, py], i) => { const X = x0 + px * len; if (px > head) return; const Y = yc + (py - .5) * 2 * amp; i ? g.lineTo(X, Y) : g.moveTo(X, Y); });
      g.stroke();
      const tail = Math.min(head, 1) * len; g.fillStyle = "#fff"; g.beginPath(); g.arc(x0 + tail, yc, 2.4, 0, 7); g.fill();
    });
    return stop;
  };

  /* PROPERTY / DIVISIONS: hovering a division heading tints a wash in that division's colour */
  const divisionTint = (map) => sp => {
    const tint = layer(sp, "tint");
    tint.style.cssText = "position:absolute;inset:0;pointer-events:none;opacity:0;mix-blend-mode:multiply;transition:opacity .5s,background .5s";
    const lines = $$(".ln", sp);
    Object.entries(map).forEach(([word, [x0, x1, color]]) => {
      const head = lines.filter(e => e.textContent.trim().toUpperCase().startsWith(word));
      head.forEach(e => {
        e.style.transition = "color .4s"; e.style.cursor = "default";
        const on = () => { tint.style.background = `linear-gradient(90deg,transparent ${x0}%,${color} ${x0}%,${color} ${x1}%,transparent ${x1}%)`; tint.style.opacity = .22; e.style.color = color; };
        const off = () => { tint.style.opacity = 0; e.style.color = ""; };
        e.addEventListener("pointerenter", on); e.addEventListener("pointerleave", off);
      });
    });
  };
  TOYS["divisions-a"] = divisionTint({ RESIDENTIAL: [0, 25, "#E64783"], COMMERCIAL: [25, 50, "#C0615D"], PROPERTY: [50, 75, "#006A5B"], "LIFESTYLE": [75, 100, "#003B49"] });
  TOYS["divisions-b"] = divisionTint({ DEVELOPMENT: [0, 25, "#184172"], HOLIDAY: [25, 50, "#B68150"], ELITE: [50, 75, "#2D1A46"] });

  /* WEALTH / LIFESTYLE / EXPERIENCE DIV: headline words rise in as the spread lands */
  TOYS.wealth = sp => revealLines(sp, 18, 200);
  TOYS["experience-div"] = sp => revealLines(sp, 18, 200);
  TOYS.lifestyle = sp => revealLines(sp, 18, 200);

  /* MORE THAN A BRAND: "A CULTURAL SHIFT" rule: cursor-lit spotlight on the closing page */
  TOYS.more = sp => {
    const l = layer(sp, "spot");
    l.style.cssText = "position:absolute;inset:0;pointer-events:none;mix-blend-mode:soft-light;background:radial-gradient(circle at calc(var(--mx,.5)*100%) calc(var(--my,.5)*100%),rgba(255,255,255,.5),transparent 34%)";
    pointerVars(sp);
  };

  /* BACK COVER: the web address is a real link */
  TOYS.back = sp => {
    const t = $$(".ln", sp).find(e => /envoqueproperty\.com\.au/.test(e.textContent));
    if (!t) return;
    const a = document.createElement("a"); a.href = "https://envoqueproperty.com.au"; a.target = "_blank"; a.rel = "noopener";
    a.setAttribute("aria-label", "Visit envoqueproperty.com.au");
    a.style.cssText = `position:absolute;left:${pct(36, 419.53)};top:${pct(320, H)};width:${pct(36, 419.53)};height:${pct(215, H)};z-index:6`;
    sp.appendChild(a);
  };


  /* CONTENTS: every printed entry becomes a real link to its spread (matched by the book's folios) */
  TOYS.contents = sp => {
    const { state, go } = window.ENV;
    const lines = $$(".ln", sp);
    const nums = lines.filter(e => /^\d{1,2}$/.test(e.textContent.trim()) && parseFloat(e.style.getPropertyValue("--s")) > 10);
    nums.forEach(n => {
      // The printed folios on this page are off by one spread from Pillars onward, so link by TITLE, not number.
      const BY_TITLE = { "who we are": "who", "what makes us": "different", "the meaning": "meaning", "brand pillars": "pillars",
        "the ènvoque experience": "experience", "our tribe": "tribe", "a brand with a heartbeat": "heartbeat", "the legends": "heartbeat",
        "ènvoque property": "property", "ènvoque wealth": "wealth", "ènvoque experience": "experience-div", "ènvoque lifestyle": "lifestyle", "more than a brand": "more" };
      const yy = parseFloat(n.style.top);
      const t0 = lines.find(e => Math.abs(parseFloat(e.style.top) - yy) < 0.9 && e !== n && parseFloat(e.style.left) > parseFloat(n.style.left));
      const key = t0 && Object.keys(BY_TITLE).find(k => t0.textContent.trim().toLowerCase().startsWith(k));
      const idx = key ? state.spreads.findIndex(s => s.id === BY_TITLE[key]) : -1;
      if (idx < 0) return;
      const y = parseFloat(n.style.top);
      const title = lines.find(e => Math.abs(parseFloat(e.style.top) - y) < 0.9 && e !== n && parseFloat(e.style.left) > parseFloat(n.style.left));
      if (!title) return;
      const x0 = parseFloat(n.style.left) / 100 * W - 6, x1 = parseFloat(title.style.left) / 100 * W + (title.getBoundingClientRect().width / sp.getBoundingClientRect().width * W) + 6;
      const y0 = y / 100 * H - 4;
      const b = hotspot(sp, x0, y0, x1 - x0, 20, "Go to " + title.textContent.trim(), null, null, () => go(idx));
      const on = () => { title.style.color = "#F8DF7C"; n.style.color = "#F8DF7C"; title.style.transform = "translateX(5px)"; };
      const off = () => { title.style.color = ""; n.style.color = ""; title.style.transform = ""; };
      title.style.transition = "color .3s, transform .5s cubic-bezier(.16,1,.3,1)"; n.style.transition = "color .3s";
      b.addEventListener("pointerenter", on); b.addEventListener("pointerleave", off); b.addEventListener("focus", on); b.addEventListener("blur", off);
    });
  };

  /* PROPERTY: a slow band of light travels across "Where performance meets presence" */
  TOYS.property = sp => {
    const l = layer(sp, "sweep");
    l.style.cssText = `position:absolute;left:${pct(570, W)};top:${pct(345, H)};width:${pct(230, W)};height:${pct(60, H)};pointer-events:none;overflow:hidden;mix-blend-mode:soft-light`;
    const band = document.createElement("div");
    band.style.cssText = "position:absolute;top:-20%;bottom:-20%;width:40%;left:-45%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.85),transparent)";
    l.appendChild(band);
    if (reduce) return;
    band.animate([{ left: "-45%" }, { left: "110%" }], { duration: 3600, iterations: Infinity, delay: 600, easing: "ease-in-out" });
  };

  /* ---------- mount / unmount on spread change ---------- */
  const teardown = new Map();
  const mounted = new Set();
  function mount(id, el) {
    if (!TOYS[id]) return;
    try {
      if (!mounted.has(id)) { mounted.add(id); const r = TOYS[id](el); if (typeof r === "function") teardown.set(id, r); }
      else if (TOYS[id].replay) TOYS[id].replay(el);
    } catch (err) { console.warn("toy failed:", id, err); }
  }
  document.addEventListener("spread:change", e => {
    const { id, el, prev } = e.detail;
    // pause canvas loops on spreads we left; restart by re-mounting on return
    const leftId = window.ENV.state.spreads[prev]?.id;
    if (leftId && leftId !== id && teardown.has(leftId)) { teardown.get(leftId)(); teardown.delete(leftId); mounted.delete(leftId); const c = window.ENV.state.els[prev].querySelector("canvas.fx-canvas"); c && c.getContext("2d").clearRect(0, 0, c.width, c.height); }
    mount(id, el);
  });
  // re-draw canvases on resize
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { const id = window.ENV.state.spreads[window.ENV.state.i].id; if (teardown.has(id)) { teardown.get(id)(); teardown.delete(id); mounted.delete(id); mount(id, window.ENV.state.els[window.ENV.state.i]); } }, 250); });
})();
