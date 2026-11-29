/* Khalis Touati portfolio: rendering and interactions (vanilla JS, no framework) */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Escape text, then turn [[placeholders]] into highlighted marks */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function fmt(s) {
    return esc(s).replace(/\[\[(.+?)\]\]/g, '<mark class="todo" title="To replace in js/data.js">$1</mark>');
  }
  const isTodo = (s) => /\[\[.+?\]\]/.test(String(s));

  const KIND = {
    work: { label: "Work", color: "var(--series-1)" },
    study: { label: "Education", color: "var(--series-2)" },
    project: { label: "Group project", color: "var(--series-3)" },
  };
  const NOW = 2026.92; // late November 2026

  /* ================= ABOUT ================= */
  const HL = "raw tables into clear answers";
  $("#pitch").innerHTML = fmt(PROFILE.pitch).replace(HL, `<span class="hl">${HL}</span>`);
  $("#facts").innerHTML = [
    ["Based in", PROFILE.location],
    ["Studying", "BUT Informatique, year 2 of 3"],
    ["Looking for", `Internship from ${PROFILE.internship.start}, ${PROFILE.internship.length}`],
  ].map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${fmt(v)}</dd></div>`).join("");

  $$("[data-note]").forEach((el) => { el.innerHTML = fmt(NOTES[el.dataset.note] || ""); });

  /* skills bar chart + table view */
  (function skills() {
    let html = '<div class="bars"><div class="bars-axis" aria-hidden="true">';
    for (let i = 0; i <= 5; i++) html += `<span style="left:${i * 20}%">${i}</span>`;
    html += "</div>";
    let group = "";
    SKILLS.forEach((s) => {
      if (s.group !== group) { group = s.group; html += `<div class="bars-group">${esc(group)}</div>`; }
      html += `<div class="bars-label">${esc(s.name)}</div>
        <div class="bars-track" tabindex="0" role="img" aria-label="${esc(s.name)}: ${s.level} out of 5"
             data-tip="<b>${esc(s.name)}</b>${s.level} out of 5">
          <div class="bar-fill" style="width:${s.level * 20}%"></div>
        </div>`;
    });
    $("#skillsChart").innerHTML = html + "</div>";
    $("#skillsTable").innerHTML = `<table class="df"><thead><tr><th scope="col">area</th><th scope="col">skill</th><th scope="col" class="num">level (1 to 5)</th></tr></thead><tbody>${
      SKILLS.map((s) => `<tr><td>${esc(s.group)}</td><td>${esc(s.name)}</td><td class="num">${s.level}</td></tr>`).join("")
    }</tbody></table>`;
  })();

  /* languages dot plot */
  (function langs() {
    const steps = ["A1", "A2", "B1", "B2", "C1", "C2", "Native"];
    const x = (pos) => ((pos - 0.5) / 7) * 100;
    let html = '<div class="dots">';
    LANGUAGES.forEach((l) => {
      const left = x(l.pos);
      const textSide = l.pos >= 6 ? `right:${100 - left + 3}%` : `left:calc(${left}% + 10px)`;
      html += `<div class="dots-name">${esc(l.name)}</div>
        <div class="dots-row" role="img" aria-label="${esc(l.name)}: ${esc(l.label)}">
          <span class="dots-stem" style="width:${left}%"></span>
          <span class="dots-mark" style="left:${left}%"></span>
          <span class="dots-text" style="${textSide}">${esc(l.label)}</span>
        </div>`;
    });
    html += `<div class="dots-axis" aria-hidden="true">${steps.map((s) => `<span>${s}</span>`).join("")}</div></div>`;
    $("#langChart").innerHTML = html;
  })();

  $("#softTable tbody").innerHTML = SOFT_SKILLS.map((s) => `<tr><td>${fmt(s.name)}</td><td>${fmt(s.proof)}</td></tr>`).join("");
  $("#interests").innerHTML = INTERESTS.map((i) => `<li><b>${fmt(i.name)}</b><br><span>${fmt(i.text)}</span></li>`).join("");

  /* ================= EXPERIENCE ================= */
  (function timeline() {
    const from = 2022.5, to = 2028.75, span = to - from;
    const pct = (y) => ((y - from) / span) * 100;
    const rows = TIMELINE.map((r) => ({
      label: r.label, kind: r.kind,
      item: r.tip || (r.edu !== undefined ? EDUCATION[r.edu] : EXPERIENCE[r.ref]),
      segs: r.segs.map(([a, b]) => [a, b === "now" ? NOW : b]),
      planned: r.planned ? [NOW, r.planned] : null,
    }));

    $("#timelineLegend").innerHTML = ["work", "study", "project"].map((k) => `<li><i style="background:${KIND[k].color}"></i>${KIND[k].label}</li>`).join("")
      + '<li><i style="border:2px dashed var(--ink-2)"></i>Planned</li>';

    let labels = "", plot = "";
    rows.forEach((r) => {
      const c = KIND[r.kind].color;
      const tip = `<b>${esc(r.item.title)}</b>${esc(r.item.org)}<br>${esc(r.item.when)}`;
      labels += `<div class="tl-label">${esc(r.label)}</div>`;
      plot += `<div class="tl-row">` + r.segs.map(([a, b]) =>
        `<span class="tl-bar" tabindex="0" role="img" aria-label="${esc(r.item.title)}, ${esc(r.item.when)}" data-tip="${esc(tip)}"
           style="left:${pct(a)}%;width:${pct(b) - pct(a)}%;background:${c}"></span>`).join("");
      if (r.planned) {
        const [a, b] = r.planned;
        plot += `<span class="tl-bar is-planned" tabindex="0" role="img" aria-label="Planned until 2028"
          data-tip="<b>Planned</b>Third year of the BUT, until 2028" style="left:${pct(a)}%;width:${pct(b) - pct(a)}%;color:${c}"></span>`;
      }
      plot += "</div>";
    });
    let axis = "", grid = "";
    for (let y = 2023; y <= 2028; y++) {
      axis += `<span class="${y % 2 ? "yr-odd" : ""}" style="left:${pct(y)}%">${y}</span>`;
      grid += `<span class="tl-grid" style="left:${pct(y)}%"></span>`;
    }
    $("#timeline").innerHTML = `
      <div class="tl-labels"><div class="tl-axis-pad"></div>${labels}</div>
      <div class="tl-plot">
        <div class="tl-axis" aria-hidden="true">${axis}</div>${grid}
        ${plot}
        <div class="tl-now" style="left:${pct(NOW)}%"><span>Today</span></div>
      </div>`;
  })();

  function entry(e, withChips) {
    return `<li>
      <div class="entry-head">
        <h3 class="entry-title"><i style="background:${KIND[e.kind].color}" aria-hidden="true"></i>${fmt(e.title)}</h3>
        <span class="entry-when">${fmt(e.when)}</span>
      </div>
      <p class="entry-org">${fmt(e.org)}, ${fmt(e.where)}</p>
      <p class="entry-text">${fmt(e.text)}</p>
      ${withChips && e.gained ? `<div class="chips" aria-label="Skills used">${e.gained.map((g) => `<span class="chip">${fmt(g)}</span>`).join("")}</div>` : ""}
    </li>`;
  }
  $("#expList").innerHTML = EXPERIENCE.map((e) => entry(e, true)).join("");
  $("#eduList").innerHTML = EDUCATION.map((e) => entry(e, false)).join("");
  $("#refList").innerHTML = REFERENCES.map((r) => `<li><strong>${fmt(r.name)}</strong><span>${fmt(r.role)}</span><span>${fmt(r.org)}</span><a href="mailto:${esc(r.email)}">${esc(r.email)}</a></li>`).join("");

  /* ================= PROJECTS ================= */
  const ordered = PROJECTS.slice().sort((a, b) => (a.featured || 99) - (b.featured || 99));
  const labelOf = (p) => p.label || (p.team === "Individual" ? "Coursework" : "Project");
  const year = (p) => (String(p.when).match(/20\d\d/g) || [""]).pop();

  function thumb(p) {
    const tools = p.tech.filter((t) => !isTodo(t)).slice(0, 3).join(", ") || "project";
    const gen = `<div class="thumb-gen" aria-hidden="true">&gt;&gt;&gt; project.tools<b>${esc(tools)}</b></div>`;
    const img = p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy" onerror="this.remove()">` : "";
    return `<div class="thumb">${gen}${img}</div>`;
  }

  $("#tiles").innerHTML = ordered.map((p) => `
    <li class="tile${p.favourite ? " is-fav" : ""}" data-id="${p.id}">
      <button class="tile-btn" type="button" aria-haspopup="dialog">
        <span class="tile-bar"><span>${esc(labelOf(p).toLowerCase())}</span><span>${p.favourite ? "my favourite" : esc(p.status === "In progress" ? "in progress" : year(p))}</span></span>
        ${thumb(p)}
        <span class="tile-body">
          <span class="tile-title">${fmt(p.title)}</span>
          <span class="tile-short">${fmt(p.short)}</span>
          <span class="chips">${p.tech.map((t) => `<span class="chip">${fmt(t)}</span>`).join("")}</span>
        </span>
      </button>
    </li>`).join("");

  /* filters: OR inside a field, AND between fields */
  const FIELDS = {
    tech: { el: "#fTech", get: (p) => p.tech },
    team: { el: "#fTeam", get: (p) => [p.team] },
  };
  const active = { tech: new Set(), team: new Set() };

  Object.entries(FIELDS).forEach(([key, f]) => {
    const counts = new Map();
    PROJECTS.forEach((p) => f.get(p).forEach((v) => { if (!isTodo(v)) counts.set(v, (counts.get(v) || 0) + 1); }));
    const values = Array.from(counts.keys()).sort((a, b) => counts.get(b) - counts.get(a) || a.localeCompare(b));
    $(f.el).innerHTML = values.map((v) =>
      `<button type="button" class="fchip" aria-pressed="false" data-field="${key}" data-value="${esc(v)}">${esc(v)}<span class="count">${counts.get(v)}</span></button>`
    ).join("");
  });

  function galleryCode() {
    const list = (set) => "[" + Array.from(set).map((v) => `<span class="str">"${esc(v)}"</span>`).join(", ") + "]";
    const tools = active.tech.size ? list(active.tech) : '<span class="kw">None</span>';
    const team = active.team.size ? list(active.team) : '<span class="kw">None</span>';
    $("#galleryCode").innerHTML = `projects.gallery(tools=${tools}, team=${team})   <span class="com"># best work first</span>`;
  }

  function applyFilters() {
    let shown = 0;
    ordered.forEach((p) => {
      const ok = Object.entries(active).every(([key, set]) => set.size === 0 || FIELDS[key].get(p).some((v) => set.has(v)));
      $(`.tile[data-id="${p.id}"]`).hidden = !ok;
      if (ok) shown++;
    });
    const n = active.tech.size + active.team.size;
    $("#resultCount").textContent = n
      ? `${shown} of ${PROJECTS.length} projects match. Select a project for the full write-up.`
      : `${PROJECTS.length} projects, best work first. Select a project for the full write-up.`;
    $("#emptyState").hidden = shown !== 0;
    galleryCode();
  }
  document.addEventListener("click", (e) => {
    const chip = e.target.closest(".fchip");
    if (!chip) return;
    const on = chip.getAttribute("aria-pressed") !== "true";
    chip.setAttribute("aria-pressed", String(on));
    active[chip.dataset.field][on ? "add" : "delete"](chip.dataset.value);
    applyFilters();
  });
  $$("[data-clear-filters]").forEach((b) => b.addEventListener("click", () => {
    Object.values(active).forEach((s) => s.clear());
    $$(".fchip").forEach((c) => c.setAttribute("aria-pressed", "false"));
    applyFilters();
  }));
  applyFilters();

  /* project pop-up */
  const pd = $("#projectDialog");
  function openProject(p) {
    const fields = [["Dates", p.when], ["Status", p.status], ["Work type", p.team + (p.teamSize ? `, ${p.teamSize}` : "")]];
    const links = (p.links || []).map((l) => isTodo(l.url)
      ? `<span class="btn btn-ghost">${fmt(l.label)}: ${fmt(l.url)}</span>`
      : `<a class="btn btn-ghost" href="${esc(l.url)}" target="_blank" rel="noopener">${fmt(l.label)}</a>`).join("");
    $("#projectBody").innerHTML = `
      <header class="dialog-head">
        <div><p class="pd-label">${esc(labelOf(p))}, ${esc(p.context.toLowerCase())}</p><h2 id="pdTitle">${fmt(p.title)}</h2></div>
        <div class="dialog-actions"><button class="btn btn-ghost" type="button" data-close>Close</button></div>
      </header>
      ${p.image ? `<div class="thumb pd-shot"><img src="${esc(p.image)}" alt="Screenshot of ${esc(p.title)}" onerror="this.parentNode.remove()"></div>` : ""}
      <dl class="pd-fields">${fields.map(([k, v]) => `<div><dt>${k}</dt><dd>${fmt(v)}</dd></div>`).join("")}</dl>
      <div class="pd-sec"><h3>Context</h3><p>${fmt(p.contextText)}</p></div>
      <div class="pd-sec"><h3>Objectives</h3><p>${fmt(p.objectives)}</p></div>
      <div class="pd-sec"><h3>What I did</h3><ul>${p.did.map((d) => `<li>${fmt(d)}</li>`).join("")}</ul></div>
      <div class="pd-sec"><h3>Organisation</h3><p>${fmt(p.organisation)}</p></div>
      <div class="pd-sec"><h3>Tools and technologies</h3><p>${fmt(p.stack || p.tech.join(", "))}</p></div>
      ${links ? `<div class="pd-links">${links}</div>` : ""}`;
    pd.showModal();
  }
  $("#tiles").addEventListener("click", (e) => {
    const tile = e.target.closest(".tile");
    if (tile) openProject(PROJECTS.find((p) => p.id === tile.dataset.id));
  });

  /* CV pop-up: view, then download */
  const cvd = $("#cvDialog");
  $("#cvDownload").href = PROFILE.cv;
  $("#cvFallbackLink").href = PROFILE.cv;
  $("#openCv").addEventListener("click", () => {
    const frame = $("#cvFrame");
    if (!frame.getAttribute("data")) frame.setAttribute("data", PROFILE.cv);
    cvd.showModal();
  });
  $$(".dialog").forEach((d) => d.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]") || e.target === d) d.close();
  }));

  /* ================= CONTACT ================= */
  $("#linkList").innerHTML = [
    { k: "email", v: PROFILE.email, href: "mailto:" + PROFILE.email },
    { k: "linkedin", v: PROFILE.linkedin.replace(/^https?:\/\/(www\.)?/, ""), href: PROFILE.linkedin },
    { k: "github", v: PROFILE.github.replace(/^https?:\/\//, ""), href: PROFILE.github },
    { k: "location", v: PROFILE.location, href: null },
    { k: "cv", v: "Download the PDF", href: PROFILE.cv, download: true },
  ].map((l) => l.href
    ? `<li><a href="${esc(l.href)}"${l.download ? " download" : ' target="_blank" rel="noopener"'}><span class="key">${l.k}</span><span class="val">${fmt(l.v)}</span></a></li>`
    : `<li><span class="static"><span class="key">${l.k}</span><span class="val">${fmt(l.v)}</span></span></li>`).join("");

  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target, err = $("#formError");
    const name = f.name.value.trim(), email = f.email.value.trim(), msg = f.message.value.trim();
    let problem = "";
    if (!name) problem = "Add your name so I know who is writing.";
    else if (!/^\S+@\S+\.\S+$/.test(email)) problem = "Enter a valid email address so I can reply.";
    else if (!msg) problem = "Write a message before sending.";
    err.hidden = !problem;
    err.textContent = problem;
    if (problem) return;
    const subject = encodeURIComponent(`Portfolio contact from ${name}`);
    const body = encodeURIComponent(`${msg}\n\n${name}\n${email}`);
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  });

  /* ================= SHARED UI ================= */
  $$("[data-toggle-table]").forEach((btn) => btn.addEventListener("click", () => {
    const id = btn.dataset.toggleTable;
    const on = btn.getAttribute("aria-pressed") !== "true";
    btn.setAttribute("aria-pressed", String(on));
    btn.textContent = on ? "Show as chart" : "Show as table";
    $(`#${id}Chart`).hidden = on;
    $(`#${id}Table`).hidden = !on;
  }));

  /* tooltip for chart marks, on hover and keyboard focus */
  const tip = $("#tooltip");
  function showTip(el, x, y) {
    tip.innerHTML = el.dataset.tip;
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    let left = x + 14, top = y - r.height - 10;
    if (left + r.width > window.innerWidth - 8) left = x - r.width - 14;
    if (top < 60) top = y + 18;
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }
  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest("[data-tip]");
    if (el) showTip(el, e.clientX, e.clientY); else tip.hidden = true;
  });
  document.addEventListener("focusin", (e) => {
    const el = e.target.closest("[data-tip]");
    if (!el) return;
    const r = el.getBoundingClientRect();
    showTip(el, r.left + Math.min(r.width, 40), r.top);
  });
  document.addEventListener("focusout", () => { tip.hidden = true; });
  window.addEventListener("scroll", () => { tip.hidden = true; }, { passive: true });

  /* light / dark */
  const tbtn = $("#themeToggle");
  function syncTheme() {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    tbtn.textContent = dark ? "Lights on" : "Lights off";
    tbtn.setAttribute("aria-pressed", String(dark));
  }
  tbtn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("kt-theme", next); } catch (e) {}
    syncTheme();
  });
  syncTheme();

  /* "Run all": number the cells one after the other, like a notebook executing */
  (function runAll() {
    const ins = $$("[data-prompt]");
    const finish = () => { $("#runState").textContent = `(${ins.length} cells run)`; };
    const number = (i) => {
      ins[i].textContent = `In [${i + 1}]:`;
      const out = ins[i].parentNode.querySelector("[data-out]");
      if (out) out.textContent = `Out[${i + 1}]:`;
    };
    if (reduceMotion) { ins.forEach((_, i) => number(i)); finish(); return; }
    ins.forEach((el) => (el.textContent = "In [*]:"));
    let i = 0;
    const step = () => {
      if (i >= ins.length) { finish(); return; }
      number(i++);
      setTimeout(step, 110);
    };
    setTimeout(step, 250);
  })();

  /* active section in the top nav */
  const navLinks = $$("[data-nav]");
  const sections = navLinks.map((a) => $(a.getAttribute("href")));
  function onScroll() {
    const line = window.innerHeight * 0.3;
    let idx = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) idx = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) idx = sections.length - 1;
    navLinks.forEach((a, j) => (j === idx ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
