/* ÈNVOQUE BRAND GUIDE: THE JOURNEY (scroll engine) */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const isMobile = () => innerWidth <= 900;

  /* ---------- data ---------- */
  const DIVISIONS = [
    { id: "residential", live: true, name: "Residential Sales", short: "Residential", c: "#E64783", cs: "#BF4072", img: "arches", pos: "50% 50%",
      lede: "We focus on the moments that matter.",
      body: ["Every interaction, from appraisal to open home to auction day, is an opportunity to turn service into experience.", "Our residential team brings intention, calm confidence, and a sense of design to every campaign. We redefine the meaning of customer care by crafting emotional moments that connect buyers to property, because when people feel something, value follows."],
      inc: ["Residential Property", "Residential Land", "Apartments", "Townhouses & Duplexes"] },
    { id: "commercial", name: "Commercial Sales", short: "Commercial", c: "#C0615D", cs: "#A75855", img: "face", pos: "50% 40%",
      lede: "Precision, performance, and fresh perspective.",
      body: ["We bring precision, performance, and fresh perspective to commercial transactions. From flagship retail to office leasing, we elevate the experience with clear strategy, visual excellence, and an obsession with outcomes.", "Our advisory approach treats every commercial space as a branding opportunity, not just square metres."],
      inc: ["Apartment Buildings", "Shopping Complex", "Retail Commercial", "Multi-Functional Buildings", "Small, Medium, Large Scale"] },
    { id: "pm", live: true, name: "Property Management", short: "Property Mgmt", c: "#006A5B", cs: "#006A5B", img: "marble", pos: "50% 50%",
      lede: "Built on trust, transparency and proactive care.",
      body: ["We implement top-tier technology solutions that remove traditional operational bottlenecks, allowing our team to regain the most important function of their role: to serve.", "Our Property Management team delivers a service that is human, responsive, and deeply personal. With us, landlords are seen as partners, and tenants as clients. It’s not about collecting rent. It’s about protecting your asset and your peace of mind."],
      inc: ["Residential Letting", "Short Term Leasing", "Executive Leasing", "Furnished Leasing", "Small to Medium Portfolios", "Large Asset Portfolios", "Retail Commercial"] },
    { id: "lifestyle-rural", name: "Lifestyle & Rural Properties", short: "Lifestyle & Rural", c: "#6F1D46", cs: "#6F1D46", img: "dusk", pos: "50% 60%",
      lede: "We sell more than land. We sell a way of life.",
      body: ["From coastal retirement living to countryside estates, our rural and lifestyle team blends grounded local insight with high-end strategy and soulful storytelling.", "We honour the essence of every property, whether it’s sweeping acreage or a lakeside retreat, and elevate it with thoughtful design, market precision, and an experience-first approach. This is where authenticity meets aspiration, and where the country feels just as curated as the coast."],
      inc: ["Residential Complex", "Retirement Living", "Rural Properties", "Acreage", "Land Sales"] },
    { id: "development", name: "Development Projects & Advisory", short: "Development", c: "#1F2F5C", cs: "#1F2F5C", img: "dancer", pos: "62% 60%",
      lede: "From vision to sell-out.",
      body: ["Our team brings market intelligence, product strategy, buyer profiling and creative marketing to the table.", "Every development we take on gets a tailored roadmap and an Ènvoque-standard identity that drives both momentum and margin."],
      inc: ["Land Subdivisions", "Small to Medium Residential", "Large Residential", "Retirement Projects", "Build to Rent", "Joint Ventures", "Project Analysis & Advisory", "Site Analysis & Feasibility"] },
    { id: "holiday", name: "Holiday Letting", short: "Holiday Letting", c: "#B68150", cs: "#8A6646", img: "fluid", pos: "50% 50%",
      lede: "Where stays become stories.",
      body: ["Our Holiday Letting division transforms short stays into lasting impressions. From tailored owner consultation to guest care with soul, we deliver premium service, seamless systems, and unforgettable stays that build both return and reputation.", "Whether it’s a coastal hideaway or a weekend-worthy penthouse, our holiday letting service blends strategic presentation with lifestyle-led care."],
      inc: ["Short-Stay Property Management", "Owner Consultation & Onboarding", "Guest Concierge & Communications", "Premium Presentation & Styling", "Brand-Aligned Guest Packs", "Owner Performance Reporting"] },
    { id: "elite", name: "Elite", short: "Elite", c: "#2A2F3A", cs: "#2A2F3A", img: "aurora", pos: "50% 40%",
      lede: "The rare and remarkable.",
      body: ["We don’t just sell elite, we deliver curated experiences for those pursuing the rare and remarkable. These are high-emotion, high-impact assets that require discretion, deep insight, and tailored service.", "From private inspections to design-led campaigns, our elite approach goes beyond luxury. It evokes aspiration, inspires belief, and defines presence."],
      inc: ["Waterfront", "Oceanside", "Lakeside", "Harbourside", "Bespoke Architectural", "Penthouse Apartments", "Elite Masterpiece"] },
    { id: "wealth", live: true, name: "Wealth", short: "Wealth", c: "#4B2E83", cs: "#4B2E83", img: "violet", pos: "50% 50%",
      lede: "Strategic finance with emotional intelligence.",
      body: ["Life is emotional, wealth is structural. Our Wealth division bridges the two. We equip our clients with the financial clarity, tools, and advice to act with confidence before, during, and well beyond the deal.", "From everyday lending to long-range legacy planning, this is where financial empowerment becomes an extension of lifestyle. We call it ‘wealth intelligence’. You’ll call it ‘feeling in control’."],
      inc: ["Mortgage Broking", "Asset Finance", "Wealth Management", "Valuation Services", "Insurance Broking"] },
    { id: "client-experience", live: true, name: "Client Experience", short: "Client Experience", c: "#E0644A", cs: "#AF5442", img: "glow", pos: "50% 30%",
      lede: "Where service becomes signature.",
      body: ["This is the heartbeat of how our clients feel. From the first hello to well after the champagne settles, our Client Experience team turns every interaction into a curated memory.", "This division is dedicated to detail, led by empathy, and obsessed with moments that surprise and linger. Every connection is personal. Every gesture is intentional. Every experience is a chapter in the story we’re telling together."],
      inc: ["Client Concierge", "Renovation & Design Support", "Utility Connections", "Client & Referral Rewards", "Brand & Partnership Collaborations", "Community & Charity Engagements"] },
    { id: "lifestyle", name: "Lifestyle", short: "Lifestyle", c: "#0E7C86", cs: "#0E7A84", img: "boat", pos: "50% 50%",
      lede: "The future of aspirational living.",
      body: ["We don’t just broker luxury. We broker lifestyle. The Lifestyle division curates high-emotion, high-style assets with precision, individuality, and soul.", "Whether it’s a statement home, a private helicopter, or a luxury watercraft built for thrill and leisure, this is where freedom becomes refined. Because lifestyle isn’t a purchase. It’s a perspective."],
      inc: ["Aircraft", "Water Sports & Recreational", "Yachts", "Bespoke Elite"] },
  ];
  const LEGENDS = [
    ["Leadership", "Inspiring others through action and example."],
    ["Expertise", "Delivering skilled, knowledgeable, and trusted service."],
    ["Growth", "Committing to personal and professional development."],
    ["Empathy", "Leading with care, understanding, and compassion."],
    ["Nurturing", "Uplifting others and building positive environments."],
    ["Dedication", "Showing up with consistency, resilience, and focus."],
    ["Success", "Creating outcomes defined by impact, not ego."],
  ];

  /* ---------- build divisions + picker ---------- */
  const list = $("#dvlist"), picker = $("#picker");
  const ORDER = [...DIVISIONS.filter(d => d.live), ...DIVISIONS.filter(d => !d.live)], NLIVE = DIVISIONS.filter(d => d.live).length;
  ORDER.forEach((d, i) => {
    const el = document.createElement("article");
    el.className = "dv"; el.id = "dv-" + d.id; el.style.setProperty("--c", d.c); el.style.setProperty("--cs", d.cs || d.c); el.dataset.id = d.id;
    el.innerHTML = `<div class="dvv"><div class="im" data-par="0.12" style="background-image:url(assets/img/${d.img}.jpg);background-position:${d.pos}"></div></div>
      <div class="dvt"><span class="tag">${d.live ? String(i + 1).padStart(2, "0") + " / " + String(NLIVE).padStart(2, "0") + " · Available now" : "Coming next"}</span>
      <h3 class="pan">${d.name.replace(/ &amp; | & /, " &<br>").replace(/^(\w+) (\w+)$/, "$1<br>$2")}</h3>
      <p class="lede ivy">${d.lede}</p><div class="body">${d.body.map(p => `<p>${p}</p>`).join("")}</div>
      <div class="inc">${d.inc.map(x => `<span>${x}</span>`).join("")}</div>${!d.live ? `<span class="soon">Coming next</span>` : `<a class="act" href="${d.cta || "https://envoqueproperty.com.au/"}" target="_blank" rel="noopener">${d.ctaLabel || "Talk to our team"} <span aria-hidden="true">→</span></a>`}</div>`;
    list.appendChild(el);
    const b = document.createElement("button");
    b.type = "button"; b.textContent = d.short; b.style.setProperty("--c", d.c); b.dataset.id = d.id;
    b.addEventListener("click", () => {
      $$("#picker button").forEach(x => x.classList.toggle("on", x === b));
      document.documentElement.style.setProperty("--accent", lighten(d.c));
      $$(".dv").forEach(x => x.classList.toggle("dim", x.dataset.id !== d.id));
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      clearTimeout(b._t); b._t = setTimeout(() => $$(".dv").forEach(x => x.classList.remove("dim")), 2600);
    });
    (d.live ? picker : (picker.querySelector(".soonwrap") || (() => { const w = document.createElement("div"); w.className = "soonwrap"; w.innerHTML = "<span>Coming next</span>"; picker.appendChild(w); return w; })())).appendChild(b);
  });
  function lighten(hex) { // lift a division colour so it reads on dark grounds (accent use only)
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, m = 0.55;
    const f = v => Math.round(v + (255 - v) * m).toString(16).padStart(2, "0");
    return "#" + f(r) + f(g) + f(b);
  }

  /* ---------- rail + chapter names ---------- */
  const secs = $$("main > section"), rail = $(".rail");
  secs.forEach(s => { const a = document.createElement("a"); a.href = "#" + s.id; a.setAttribute("aria-label", s.dataset.title); a.innerHTML = `<span>${s.dataset.name}</span>`; rail.appendChild(a); });
  const railA = $$("a", rail);

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal").forEach(el => io.observe(el));

  /* ---------- intro ---------- */
  const intro = $("#intro");
  addEventListener("load", () => setTimeout(() => intro.classList.add("go"), 150));
  setTimeout(() => intro.classList.add("go"), 900);
  if (!reduce && matchMedia("(pointer:fine)").matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    intro.addEventListener("pointermove", e => {
      const r = intro.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      tx = (px - .5) * -34; ty = (py - .5) * -24;
      intro.style.setProperty("--lx", px * 100 + "%"); intro.style.setProperty("--ly", py * 100 + "%");
    });
    (function loop() { cx += (tx - cx) * .06; cy += (ty - cy) * .06; intro.style.setProperty("--mx", cx.toFixed(1) + "px"); intro.style.setProperty("--my", cy.toFixed(1) + "px"); requestAnimationFrame(loop); })();
  }

  /* ---------- manifesto beats (pinned) ---------- */
  const man = $("#manifesto"), beats = $$(".beat", man), dots = $(".dots", man), three = $$(".three span", man);
  beats.forEach(() => dots.appendChild(document.createElement("i")));
  const dotEls = $$("i", dots), mbg = $(".bgimg", man);

  /* ---------- pillars (horizontal) ---------- */
  const pil = $("#pillars"), track = $(".track", pil), pbar = $(".pbar", pil), panels = $$(".pl", pil);

  /* ---------- legends ---------- */
  const hw = $("#heartwrap"), lw = $$(".legend-word span"), vi = $$(".vi i"), vname = $("#vname"), vdesc = $("#vdesc");
  let lastV = -1;

  /* ---------- tribe chips ---------- */
  const reply = $("#reply"), chips = $$(".chip"), base = reply.textContent;
  chips.forEach(c => {
    const on = () => { chips.forEach(x => x.classList.toggle("on", x === c)); reply.textContent = c.dataset.r; };
    c.addEventListener("pointerenter", on); c.addEventListener("click", on); c.tabIndex = 0; c.addEventListener("focus", on);
  });
  $("#chips").addEventListener("pointerleave", () => { chips.forEach(x => x.classList.remove("on")); reply.textContent = base; });

  /* ---------- parallax + scroll loop ---------- */
  const par = $$("[data-par]"), hpar = $$("[data-hp]"), chapname = $("#chapname"), chapbar = $(".chapnow b i");
  let vh = innerHeight, ticking = false;
  const sectionProgress = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - vh)); };

  function frame() {
    ticking = false;
    const sy = scrollY, doc = document.documentElement;
    doc.style.setProperty("--sp", (sy / (doc.scrollHeight - vh)).toFixed(4));

    // chapter indicator
    let cur = 0; secs.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < vh * .5) cur = i; });
    chapname.textContent = secs[cur].dataset.name; railA.forEach((a, i) => a.classList.toggle("on", i === cur));
    const cr = secs[cur].getBoundingClientRect(); chapbar.style.setProperty("--p", clamp(-cr.top / Math.max(1, cr.height - vh)).toFixed(3));

    // parallax
    if (!reduce) par.forEach(el => {
      const host = el.parentElement, r = host.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const k = parseFloat(el.dataset.par), off = (r.top + r.height / 2 - vh / 2) * -k;
      el.style.transform = `translate3d(0,${off.toFixed(1)}px,0)`;
    });

    // manifesto
    { const p = sectionProgress(man), n = beats.length, idx = Math.min(n - 1, Math.floor(p * n * .999));
      beats.forEach((b, i) => b.classList.toggle("on", i === idx)); man.querySelector('.pin').dataset.n = String(idx + 1).padStart(2, '0'); dotEls.forEach((d, i) => d.classList.toggle("on", i === idx));
      if (idx === 6) { const local = p * n - 6; three.forEach((s, i) => s.classList.toggle("on", local > i * .3 + .05)); } else three.forEach(s => s.classList.remove("on"));
      mbg.style.opacity = idx === 2 || idx === 7 ? .28 : idx === 6 ? .18 : 0; }

    // pillars: vertical scroll drives horizontal travel (desktop only)
    if (!isMobile()) { const raw = sectionProgress(pil), n = panels.length - 1, dist = track.scrollWidth - innerWidth;
      // dwell: hold each panel fully in view, then glide quickly to the next (smootherstep inside each segment)
      const seg = raw * n, i0 = Math.min(n - 1, Math.floor(seg)), f = seg - i0, HOLD = .34, t = clamp((f - HOLD) / (1 - 2 * HOLD)), e = t * t * t * (t * (t * 6 - 15) + 10);
      const p = raw >= 1 ? 1 : (i0 + e) / n;
      track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`; pbar.style.setProperty("--hp", p.toFixed(3));
      if (!reduce) hpar.forEach(el => { const r = el.parentElement.getBoundingClientRect(); const off = (r.left + r.width / 2 - innerWidth / 2) * -parseFloat(el.dataset.hp); el.style.transform = `translate3d(${off.toFixed(1)}px,0,0)`; }); }
    else track.style.transform = "";

    // legends
    { const p = sectionProgress(hw), n = LEGENDS.length, v = Math.min(n - 1, Math.floor(p * n * .999));
      if (v !== lastV) { lastV = v; lw.forEach((s, i) => s.classList.toggle("on", i === v)); vi.forEach((s, i) => s.classList.toggle("on", i <= v)); vname.textContent = LEGENDS[v][0]; vdesc.textContent = LEGENDS[v][1]; } }
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", () => { vh = innerHeight; req(); });
  frame();

  /* ---------- smooth anchor nav ---------- */
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const t = $(a.getAttribute("href")); if (!t) return; e.preventDefault();
    t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });
})();
