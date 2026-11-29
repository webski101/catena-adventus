(function () {
  const C = window.CATENA;
  if (!C) return;

  const eraLabel = Object.fromEntries(C.eras.map((e) => [e.id, e.label]));
  const voiceOf = (id) => C.voices.find((v) => v.id === id);
  const readingOf = (id) => C.readings.find((r) => r.id === id);
  const commOf = (id) => C.commentaries.find((c) => c.id === id);

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  let state = {
    view: "readings",
    reading: "isaiah",
    verse: 1,
    compareReading: "mark",
    compareVerse: 1,
    timelineVoice: null,
    lectio: C.lectio.paths[0].id,
  };

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatQuote(text) {
    return escapeHtml(text).replace(/\[…\]/g, "<span class='ellipsis'>[…]</span>");
  }

  function commentsFor(readingId, verse) {
    return C.commentaries
      .filter((c) => c.reading === readingId && c.verses.includes(Number(verse)))
      .sort((a, b) => {
        const ya = (voiceOf(a.voice) || {}).floruit || a.year || 0;
        const yb = (voiceOf(b.voice) || {}).floruit || b.year || 0;
        return ya - yb || a.year - b.year;
      });
  }

  function renderCard(c) {
    const v = voiceOf(c.voice);
    const era = v ? v.era : "";
    const via = c.via ? `<p class="via">${escapeHtml(c.via)}</p>` : "";
    const note = c.note ? `<p class="note">${escapeHtml(c.note)}</p>` : "";
    const typ = c.typ === "QUOTE" ? "Direct quotation" : "Summary";
    const typClass = c.typ === "QUOTE" ? "quote" : "summary";
    return `<article class="card era-${era}">
      <div class="pills">
        <span class="pill ${typClass}">${typ}</span>
        <span class="pill era-${era}">${escapeHtml(eraLabel[era] || era)}</span>
        <span class="pill">${c.verses.map((n) => citeVerse(c.reading, n)).join(", ")}</span>
      </div>
      <div class="who">${escapeHtml(v ? v.name : c.voice)} <span class="dates">${escapeHtml(v ? v.dates : "")}</span></div>
      <div class="work">${escapeHtml(c.work)}</div>
      <blockquote>“${formatQuote(c.text)}”</blockquote>
      <p class="meta"><a href="${escapeHtml(c.source)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.sourceLabel)}</a> · opened ${C.meta.verifiedOn}</p>
      ${via}${note}
    </article>`;
  }

  function citeVerse(readingId, n) {
    const r = readingOf(readingId);
    if (readingId === "psalm") return `Ps 85:${n}`;
    if (readingId === "isaiah") return `Isa 40:${n}`;
    if (readingId === "peter") return `2 Pet 3:${n}`;
    if (readingId === "mark") return `Mk 1:${n}`;
    return `${r ? r.short : readingId}:${n}`;
  }

  function verseText(readingId, n) {
    const r = readingOf(readingId);
    const v = r.verses.find((x) => x.n === Number(n));
    return v ? v.text : "";
  }

  function renderCountdown() {
    const target = Date.UTC(2026, 11, 6, 8, 0, 0); // 6 Dec 2026, roughly morning in Rome; date-only is enough
    // Use local date in Africa/Lagos / any local: compare calendar dates
    const now = new Date();
    const start = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const end = Date.UTC(2026, 11, 6);
    const days = Math.round((end - start) / 86400000);
    const el = $("#countDays");
    const label = $("#countLabel");
    if (days > 1) {
      el.innerHTML = `${days}<small> days</small>`;
      label.textContent = "until the Second Sunday of Advent, 6 December 2026";
    } else if (days === 1) {
      el.innerHTML = `1<small> day</small>`;
      label.textContent = "until the Second Sunday of Advent, 6 December 2026";
    } else if (days === 0) {
      el.innerHTML = `Today`;
      label.textContent = "the Second Sunday of Advent, Year B";
    } else {
      el.innerHTML = `${Math.abs(days)}<small> days ago</small>`;
      label.textContent = "since the Second Sunday of Advent, 6 December 2026";
    }
  }

  function renderStats() {
    const s = C.meta.stats;
    $("#stats").innerHTML = [
      [s.commentaries, "verified quotations"],
      [s.voices, "distinct voices"],
      [s.span.toLocaleString(), "years, first to last voice"],
      ["4", "readings, covered verse by verse"],
    ]
      .map(([n, l]) => `<div class="stat"><div class="n">${n}</div><div class="l">${l}</div></div>`)
      .join("");
  }

  function renderReadTabs() {
    $("#readTabs").innerHTML = C.readings
      .map(
        (r) => `<button class="rtab ${r.id === state.reading ? "on" : ""}" data-reading="${r.id}" role="tab" aria-selected="${r.id === state.reading}">
        <b>${escapeHtml(r.role)}</b>${escapeHtml(r.title)}
      </button>`
      )
      .join("");
  }

  function renderExplorer() {
    const r = readingOf(state.reading);
    if (!r.verses.some((v) => v.n === state.verse)) state.verse = r.verses[0].n;
    const refrain = r.refrain
      ? `<div class="refrain"><strong>${escapeHtml(r.refrain.label)}.</strong> ${escapeHtml(r.refrain.text)}</div>`
      : "";
    const note = r.lectionaryNote ? `<p class="note">${escapeHtml(r.lectionaryNote)}</p>` : "";
    const verses = r.verses
      .map(
        (v) => `<div class="verse ${v.n === state.verse ? "on" : ""}" data-verse="${v.n}" tabindex="0" role="button" aria-pressed="${v.n === state.verse}">
        <div class="vn">${v.n}</div>
        <div>${escapeHtml(v.text)}</div>
      </div>`
      )
      .join("");

    const list = commentsFor(r.id, state.verse);
    const cards = list.length
      ? list.map(renderCard).join("")
      : `<p class="empty">No commentary is attached to this verse yet. Choose a neighbouring verse, or open Compare to see the whole reading.</p>`;

    $("#explorer").innerHTML = `
      <div class="scripture">
        <div class="role">${escapeHtml(r.role)} · Douay-Rheims</div>
        <h3>${escapeHtml(r.title)}</h3>
        ${note}${refrain}
        ${verses}
        <p class="note" style="margin-top:14px">Full chapter: <a href="${r.drbo}">drbo.org</a>. Mass lectionary: <a href="${r.usccb}">USCCB</a>.</p>
      </div>
      <div>
        <div class="catena-head">
          <h3>On ${citeVerse(r.id, state.verse)}</h3>
          <span>${list.length} ${list.length === 1 ? "voice" : "voices"} in the chain</span>
        </div>
        ${cards}
      </div>`;
  }

  function eraBand(era) {
    if (era === "patristic" || era === "early-medieval") return "early";
    if (era === "medieval" || era === "early-modern") return "middle";
    return "late";
  }
  const bandTitle = {
    early: "Church Fathers & early medieval",
    middle: "Medieval & early modern",
    late: "Modern & contemporary",
  };

  function renderCompare() {
    const r = readingOf(state.compareReading);
    if (!r.verses.some((v) => v.n === state.compareVerse)) state.compareVerse = r.verses[0].n;
    const optsR = C.readings
      .map((x) => `<option value="${x.id}" ${x.id === r.id ? "selected" : ""}>${escapeHtml(x.title)}</option>`)
      .join("");
    const optsV = r.verses
      .map((v) => `<option value="${v.n}" ${v.n === state.compareVerse ? "selected" : ""}>Verse ${v.n}</option>`)
      .join("");

    const list = commentsFor(r.id, state.compareVerse);
    const bands = { early: [], middle: [], late: [] };
    list.forEach((c) => {
      const v = voiceOf(c.voice);
      bands[eraBand(v.era)].push(c);
    });

    const cols = ["early", "middle", "late"]
      .map((b) => {
        const cards = bands[b].length ? bands[b].map(renderCard).join("") : `<p class="empty">No voice in this band on this verse.</p>`;
        return `<div class="compare-col"><h3>${bandTitle[b]}</h3>${cards}</div>`;
      })
      .join("");

    $("#comparePanel").innerHTML = `
      <div class="compare-controls">
        <label>Reading <select id="cmpReading">${optsR}</select></label>
        <label>Verse <select id="cmpVerse">${optsV}</select></label>
      </div>
      <div class="compare-verse"><strong>${citeVerse(r.id, state.compareVerse)}.</strong> ${escapeHtml(verseText(r.id, state.compareVerse))}</div>
      <div class="compare-grid">${cols}</div>`;
  }

  function renderTimeline() {
    const sorted = [...C.voices].sort((a, b) => a.floruit - b.floruit);
    const buttons = sorted
      .map(
        (v) => `<button class="tl-voice era-${v.era} ${state.timelineVoice === v.id ? "on" : ""}" data-voice="${v.id}">
        <span class="yr">${v.floruit === 2025 ? "2025" : v.floruit === 1992 ? "1992" : v.floruit}</span>
        <span class="nm">${escapeHtml(v.name.replace("St. ", "").replace("Pope ", "").replace("Catechism of the Catholic Church", "Catechism"))}</span>
      </button>`
      )
      .join("");

    let panel = "";
    if (state.timelineVoice) {
      const v = voiceOf(state.timelineVoice);
      const list = C.commentaries.filter((c) => c.voice === v.id);
      panel = `<div class="voice-panel">
        <div class="section-head">
          <h2 style="font-size:28px">${escapeHtml(v.name)}</h2>
          <p>${escapeHtml(v.dates)} · ${escapeHtml(v.role)} · ${escapeHtml(eraLabel[v.era])}</p>
        </div>
        ${list.map(renderCard).join("")}
      </div>`;
    } else {
      panel = `<p class="empty">Click a voice on the line to read every commentary we have from them.</p>`;
    }

    $("#timelinePanel").innerHTML = `<div class="tl-track"><div class="tl-line"></div><div class="tl-voices">${buttons}</div></div>${panel}`;
  }

  function renderThreads() {
    $("#threadsPanel").innerHTML = C.threads
      .map((t) => {
        const cards = t.commentary_ids.map((id) => commOf(id)).filter(Boolean).map(renderCard).join("");
        return `<article class="thread">
          <span class="badge-ours">Our summary, not a quotation</span>
          <h3>${escapeHtml(t.title)}</h3>
          <div class="pass">${escapeHtml(t.passages)}</div>
          <p class="essay">${escapeHtml(t.summary)}</p>
          ${cards}
        </article>`;
      })
      .join("");
  }

  function renderLectio() {
    $("#lectioIntro").textContent = C.lectio.intro;
    const path = C.lectio.paths.find((p) => p.id === state.lectio) || C.lectio.paths[0];
    const med = commOf(path.meditatio_id);
    const r = readingOf(path.reading);
    const tabs = C.lectio.paths
      .map(
        (p) => `<button class="rtab ${p.id === path.id ? "on" : ""}" data-lectio="${p.id}"><b>${escapeHtml(readingOf(p.reading).role)}</b>${escapeHtml(p.title)}</button>`
      )
      .join("");
    $("#lectioPanel").innerHTML = `
      <div class="lectio-tabs">${tabs}</div>
      <div class="step">
        <div class="k">1 · Lectio — read</div>
        <h3>${escapeHtml(path.title)}</h3>
        <p style="margin:8px 0 12px">${escapeHtml(path.lectio)}</p>
        <p class="refrain" style="border-color:#8a7030"><strong>${citeVerse(path.reading, path.verse)}.</strong> ${escapeHtml(verseText(path.reading, path.verse))}</p>
      </div>
      <div class="step dark">
        <div class="k">2 · Meditatio — a voice from the tradition</div>
        ${med ? renderCard(med) : ""}
      </div>
      <div class="step">
        <div class="k">3 · Oratio — pray</div>
        <span class="badge-ours">A prompt written for this page</span>
        <p style="font-family:var(--serif);font-size:22px;font-style:italic;margin-top:8px">${escapeHtml(path.oratio)}</p>
      </div>
      <div class="step">
        <div class="k">4 · Contemplatio — rest</div>
        <p>${escapeHtml(path.contemplatio)}</p>
      </div>`;
  }

  function renderSources() {
    const s = C.sources;
    $("#sourcesPanel").innerHTML = `
      <p style="color:var(--muted);margin-bottom:14px">Verified on ${escapeHtml(s.verifiedOn)}. ${C.meta.stats.commentaries} quotations from ${C.meta.stats.voices} voices, spanning ${C.meta.stats.span} years (c. ${C.meta.stats.firstYear}–${C.meta.stats.lastYear}).</p>
      <h3 style="font-family:var(--serif);font-size:24px;margin:12px 0 8px">Scripture</h3>
      <p style="color:var(--muted);margin-bottom:16px">${escapeHtml(s.scripture)}</p>
      <h3 style="font-family:var(--serif);font-size:24px;margin:12px 0 8px">Rules we kept</h3>
      <ul class="policy">${s.policy.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul>
      <h3 style="font-family:var(--serif);font-size:24px;margin:16px 0 8px">Pages opened on 29 November 2026</h3>
      <ul class="source-list">${s.links.map((l) => `<li><a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.title)}</a></li>`).join("")}</ul>
      <h3 style="font-family:var(--serif);font-size:24px;margin:18px 0 8px">The voices</h3>
      <div>${C.voices
        .sort((a, b) => a.floruit - b.floruit)
        .map((v) => `<p style="margin:0 0 6px"><strong>${escapeHtml(v.name)}</strong> (${escapeHtml(v.dates)}) — ${escapeHtml(v.role)}</p>`)
        .join("")}</div>`;
  }

  function showView(name) {
    state.view = name;
    $$(".view").forEach((el) => el.classList.toggle("on", el.id === "view-" + name));
    $$(".nav-btn").forEach((btn) => btn.classList.toggle("on", btn.dataset.view === name));
    if (name === "readings") {
      renderReadTabs();
      renderExplorer();
    }
    if (name === "compare") renderCompare();
    if (name === "timeline") renderTimeline();
    if (name === "threads") renderThreads();
    if (name === "lectio") renderLectio();
    if (name === "sources") renderSources();
  }

  document.addEventListener("click", (e) => {
    const nav = e.target.closest("[data-view]");
    if (nav && nav.classList.contains("nav-btn")) {
      showView(nav.dataset.view);
      return;
    }
    const rtab = e.target.closest("[data-reading]");
    if (rtab && rtab.closest("#readTabs")) {
      state.reading = rtab.dataset.reading;
      state.verse = readingOf(state.reading).verses[0].n;
      renderReadTabs();
      renderExplorer();
      return;
    }
    const verse = e.target.closest("[data-verse]");
    if (verse && verse.closest("#explorer")) {
      state.verse = Number(verse.dataset.verse);
      renderExplorer();
      return;
    }
    const voice = e.target.closest("[data-voice]");
    if (voice) {
      state.timelineVoice = voice.dataset.voice;
      renderTimeline();
      return;
    }
    const lect = e.target.closest("[data-lectio]");
    if (lect) {
      state.lectio = lect.dataset.lectio;
      renderLectio();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const verse = e.target.closest("[data-verse]");
    if (verse && verse.closest("#explorer")) {
      e.preventDefault();
      state.verse = Number(verse.dataset.verse);
      renderExplorer();
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.id === "cmpReading") {
      state.compareReading = e.target.value;
      state.compareVerse = readingOf(state.compareReading).verses[0].n;
      renderCompare();
    }
    if (e.target.id === "cmpVerse") {
      state.compareVerse = Number(e.target.value);
      renderCompare();
    }
  });

  renderCountdown();
  renderStats();
  showView("readings");
  // Open a striking default verse for first-load / screenshots: Isaiah 40:3, the seam of the Sunday
  state.reading = "isaiah";
  state.verse = 3;
  renderReadTabs();
  renderExplorer();
})();
