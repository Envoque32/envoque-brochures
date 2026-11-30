/* ==========================================================
   ÈNVOQUE BROCHURE FRAMEWORK : ENGINE
   - Loads a brochure definition (data/<slug>.json) and renders spreads
   - Scales book points to screen (--pt) so type matches the book exactly
   - Navigation: arrows, keys, swipe, wheel, dots, contents drawer, hash deep links
   - Mounts per-spread interactions from interactions.js (the "toys")
   Add a new brochure = new data file + assets. No engine changes.
   ========================================================== */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const params = new URLSearchParams(location.search);
  const slug = params.get("b") || "little-brand-book";

  const state = { i: 0, spreads: [], book: null, busy: false, mobile: false };

  async function boot() {
    const [meta, spreads, divs] = await Promise.all([
      fetch(`data/${slug}.meta.json`).then(r => r.json()),
      fetch(`data/${slug}.spreads.json`).then(r => r.json()),
      fetch("data/divisions.json").then(r => r.json()),
    ]);
    state.meta = meta; state.spreads = spreads; state.divs = divs;
    injectDivisionTokens(divs);
    document.title = meta.title + " | Ènvoque";
    buildChrome(meta);
    buildSpreads(spreads);
    wireNav();
    measure();
    addEventListener("resize", measure);
    const start = indexFromHash();
    go(start, { instant: true });
    await preload(spreads);
    $(".loader").classList.add("is-done");
  }

  function injectDivisionTokens(divs) {
    const css = Object.entries(divs).map(([k, v]) =>
      Object.entries(v).map(([t, c]) => `--d-${k}-${t}:${c.hex};`).join("")).join("");
    const el = document.createElement("style");
    el.textContent = `:root{${css}}`;
    document.head.appendChild(el);
  }

  function buildChrome(meta) {
    $(".brand span").textContent = meta.short || "ÈNVOQUE";
    const ol = $(".drawer ol");
    ol.innerHTML = state.spreads.map((s, i) =>
      `<li><a href="#${s.id}" data-i="${i}"><b>${s.pages.length > 1 ? s.pages[0] : s.pages[0]}</b><span>${s.nav}</span></a></li>`).join("");
    $(".dots").innerHTML = state.spreads.map((s, i) =>
      `<button class="dot" aria-label="Go to ${s.nav}" data-i="${i}"></button>`).join("");
  }

  function buildSpreads(spreads) {
    const book = state.book = $(".book");
    book.innerHTML = spreads.map((s, i) => `
      <section class="spread ${s.single ? "single" : ""}" id="sp-${s.id}" data-i="${i}" data-kind="${s.kind}" aria-label="${s.title}">
        <img class="art" src="${s.bg}" alt="" decoding="async" ${i < 2 ? "" : 'loading="lazy"'}>
        <div class="copy">${s.html}</div>
      </section>`).join("");
    state.els = $$(".spread", book);
  }

  /* --- scale: 1 book point == --pt (px) --- */
  function measure() {
    const sp = $(".spread.is-active") || state.els[0];
    if (!sp) return;
    const w = sp.getBoundingClientRect().width;
    const bookW = sp.classList.contains("single") ? 419.53 : 839.05;
    document.documentElement.style.setProperty("--pt", (w / bookW) + "px");
    state.mobile = matchMedia("(max-width:820px),(max-aspect-ratio:1/1)").matches;
  }

  /* --- navigation --- */
  function indexFromHash() {
    const id = location.hash.slice(1);
    const i = state.spreads.findIndex(s => s.id === id);
    return i >= 0 ? i : 0;
  }

  function go(n, opts = {}) {
    n = Math.max(0, Math.min(state.spreads.length - 1, n));
    if (state.busy && !opts.instant) return;
    const prev = state.i, dir = n >= prev ? "fwd" : "back";
    const from = state.els[prev], to = state.els[n];
    state.i = n;

    // single (cover/back) pages use a narrower stage
    state.book.classList.toggle("is-single", !!state.spreads[n].single);

    if (opts.instant || prev === n || reduce) {
      state.els.forEach(e => e.classList.remove("is-active", "enter-fwd", "enter-back", "leave"));
      to.classList.add("is-active");
    } else {
      state.busy = true;
      from.classList.remove("is-active"); from.classList.add("leave");
      to.classList.add("is-active", dir === "fwd" ? "enter-fwd" : "enter-back");
      setTimeout(() => {
        from.classList.remove("leave");
        to.classList.remove("enter-fwd", "enter-back");
        state.busy = false;
      }, 900);
    }
    measure();
    requestAnimationFrame(measure);
    updateUI();
    history.replaceState(null, "", "#" + state.spreads[n].id);
    document.dispatchEvent(new CustomEvent("spread:change", { detail: { index: n, id: state.spreads[n].id, el: to, prev } }));
  }

  function updateUI() {
    const s = state.spreads[state.i];
    $$(".dot").forEach((d, i) => d.classList.toggle("is-active", i === state.i));
    $(".arrow.prev").disabled = state.i === 0;
    $(".arrow.next").disabled = state.i === state.spreads.length - 1;
    $(".folio").textContent = s.pages.length > 1 ? `${s.pages[0]} — ${s.pages[1]}` : `${s.pages[0]}`;
  }

  function wireNav() {
    $(".arrow.prev").addEventListener("click", () => go(state.i - 1));
    $(".arrow.next").addEventListener("click", () => go(state.i + 1));
    $(".dots").addEventListener("click", e => { const b = e.target.closest(".dot"); if (b) go(+b.dataset.i); });
    addEventListener("keydown", e => {
      if (e.target.closest("input,textarea")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") go(state.i + 1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") go(state.i - 1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(state.spreads.length - 1);
      else if (e.key.toLowerCase() === "c") toggleDrawer();
      else if (e.key === "Escape") toggleDrawer(false);
    });
    addEventListener("hashchange", () => { const i = indexFromHash(); if (i !== state.i) go(i); });

    // swipe
    let sx = 0, sy = 0, st = 0;
    const vp = $(".viewport");
    vp.addEventListener("pointerdown", e => { sx = e.clientX; sy = e.clientY; st = Date.now(); });
    vp.addEventListener("pointerup", e => {
      if (state.mobile) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - st < 700) go(state.i + (dx < 0 ? 1 : -1));
    });
    // wheel (debounced, desktop only)
    let wl = 0;
    vp.addEventListener("wheel", e => {
      if (state.mobile) return;
      const now = Date.now(); if (now - wl < 900) return;
      if (Math.abs(e.deltaY) > 28 || Math.abs(e.deltaX) > 28) { wl = now; go(state.i + ((e.deltaY || e.deltaX) > 0 ? 1 : -1)); }
    }, { passive: true });

    // drawer
    $(".btn.contents").addEventListener("click", () => toggleDrawer());
    $(".drawer .scrim").addEventListener("click", () => toggleDrawer(false));
    $(".drawer").addEventListener("click", e => {
      const a = e.target.closest("a[data-i]"); if (!a) return;
      e.preventDefault(); toggleDrawer(false); go(+a.dataset.i);
    });
    $(".btn.full").addEventListener("click", () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
  }

  function toggleDrawer(force) {
    const d = $(".drawer"); const open = force ?? !d.classList.contains("is-open");
    d.classList.toggle("is-open", open);
    d.setAttribute("aria-hidden", !open);
  }

  async function preload(spreads) {
    const imgs = $$(".art");
    let done = 0;
    const tick = () => $(".loader").style.setProperty("--p", (++done / imgs.length * 100) + "%");
    // wait for the first two to be decoded, then let the rest trickle in
    await Promise.all(imgs.slice(0, 2).map(i => i.decode().catch(() => { })));
    imgs.slice(0, 2).forEach(tick);
    imgs.slice(2).forEach(i => { i.loading = "eager"; i.decode?.().catch(() => { }).finally(tick); });
  }

  window.ENV = { go, state, measure, $, $$ };
  document.addEventListener("DOMContentLoaded", boot);
})();
