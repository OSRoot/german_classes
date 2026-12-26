(function () {
  const units = window.SCHULE_UNITS || [];
  const list = document.getElementById("unit-list");
  const view = document.getElementById("unit-view");
  const search = document.getElementById("unit-search");
  const filters = document.getElementById("unit-filters");
  const count = document.getElementById("unit-count");
  const map = document.getElementById("page-map");
  let kind = "alle";

  fillTri("#intro",
    "Alle 56 Seiten aus dem Schulheft sind hier. Gleiche Texte, die im PDF zweimal vorkommen, stehen einmal. Jeder Text hat Deutsch, Darija und Tmaziɣt. Lücken und Fragen lassen sich direkt lösen, danach erscheinen die Lösungen.",
    "كل 56 صفحة من كناش المدرسة موجودة هنا. النصوص اللي تكررات ف PDF كاينة مرة وحدة. كل نص فيه الألمانية والدارجة وتمازيغت. الفراغات والأسئلة كيتحلو مباشرة، ومن بعد كيبانو الحلول.",
    "Akk 56 n tesniwin seg udlis n uɣerbaz llant dagi. Iḍrisen i yettwasmersen sin iberdan deg PDF ttilin yiwet n tikkelt. Kra n uḍris deg-s Talmanit, Ddarija d Tmaziɣt. Tilemma d iseqsiyen ttwafsin dɣa, ssyen tban-d tifrat."
  );

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function kinds() {
    return ["alle"].concat(Array.from(new Set(units.map(function (u) { return u.kind; }))));
  }

  function drawMap() {
    if (!map) return;
    const rows = [];
    for (let p = 1; p <= 56; p += 1) {
      const unit = units.find(function (u) { return u.pages.indexOf(p) !== -1; });
      rows.push(
        '<a class="chip" href="schule.html?u=' + unit.id + '">S. ' + p + "</a>"
      );
    }
    map.innerHTML = rows.join("");
  }

  function drawList() {
    const q = (search.value || "").toLowerCase();
    const shown = units.filter(function (u) {
      const hay = (u.title + " " + u.kind + " " + u.pages.join(" ")).toLowerCase();
      return (kind === "alle" || u.kind === kind) && (!q || hay.indexOf(q) !== -1);
    });
    count.textContent = shown.length + " / " + units.length + " Einheiten · 56 Seiten";
    filters.innerHTML = kinds().map(function (k) {
      return '<button class="chip' + (k === kind ? " on" : "") + '" type="button" data-kind="' + k + '">' + k + "</button>";
    }).join("");
    list.innerHTML = shown.map(function (u) {
      return '<a class="unit-link" href="schule.html?u=' + encodeURIComponent(u.id) + '"><b>' +
        u.nr + ". " + esc(u.title) + "</b><span class='muted'>Seiten " + u.pageLabel + " · " + u.kind + "</span></a>";
    }).join("");
  }

  function currentId() {
    return new URLSearchParams(location.search).get("u");
  }

  function gapControl(unit, n) {
    const answer = unit.answers && unit.answers[n];
    const inBank = unit.bank && unit.bank.some(function (w) { return w.id === String(answer); });
    if (unit.bank && unit.bank.length && inBank) {
      const opts = ['<option value="">' + n + "</option>"].concat(unit.bank.map(function (w) {
        return '<option value="' + esc(w.id) + '">' + esc(w.id) + " · " + esc(w.text) + "</option>";
      })).join("");
      return '<select class="gap" data-gap="' + n + '">' + opts + "</select>";
    }
    return '<input class="gap" data-gap="' + n + '" type="text" placeholder="' + n + '">';
  }

  function renderText(unit) {
    const parts = String(unit.text || "").split(/\{\{(\d+)\}\}/);
    let html = "";
    for (let i = 0; i < parts.length; i += 1) {
      if (i % 2 === 0) html += esc(parts[i]).replace(/\n/g, "<br>");
      else html += gapControl(unit, parts[i]);
    }
    return '<div class="model schule-text" id="cloze">' + html + "</div>";
  }

  function renderQA(unit) {
    return (unit.questions || []).map(function (q, i) {
      return '<div class="qa"><label>' + esc(q.n) + ". " + esc(q.de) + "</label>" +
        tri(esc(q.de), esc(q.da), esc(q.tf)) +
        '<input type="text" data-qa="' + i + '" placeholder="Antwort in Stichworten">' +
        '<div class="feedback" data-fb="' + i + '"></div></div>';
    }).join("");
  }

  function norm(s) {
    return String(s || "").toLowerCase().replace(/[.,;:!?„“"']/g, " ").replace(/\s+/g, " ").trim();
  }

  function checkUnit(unit) {
    let ok = 0;
    let total = 0;
    Object.keys(unit.answers || {}).forEach(function (n) {
      total += 1;
      const el = view.querySelector('[data-gap="' + n + '"]');
      if (!el) return;
      const good = String(unit.answers[n]);
      const val = el.tagName === "SELECT" ? el.value : norm(el.value);
      const hit = el.tagName === "SELECT" ? val === good : (val && (norm(good).indexOf(val) !== -1 || val.indexOf(norm(good)) !== -1 || (unit.answerKeys && unit.answerKeys[n] || []).some(function (k) { return val.indexOf(norm(k)) !== -1; })));
      el.classList.remove("ok", "no");
      el.classList.add(hit ? "ok" : "no");
      if (hit) ok += 1;
    });
    (unit.questions || []).forEach(function (q, i) {
      total += 1;
      const input = view.querySelector('[data-qa="' + i + '"]');
      const fb = view.querySelector('[data-fb="' + i + '"]');
      const val = norm(input.value);
      const hit = val && (q.keys || []).some(function (k) { return val.indexOf(norm(k)) !== -1; });
      fb.classList.add("show");
      fb.innerHTML = tri("Lösung: " + esc(q.sol), "الحل: " + esc(q.solDa), "Tifrat: " + esc(q.solTf));
      if (hit) ok += 1;
    });
    document.getElementById("unit-score").textContent = ok + " / " + total;
    const sol = document.getElementById("unit-sol");
    if (sol) {
      sol.hidden = false;
      if (unit.answers && Object.keys(unit.answers).length) {
        sol.innerHTML = "<h3>Lösungen Lücken</h3><p>" + Object.keys(unit.answers).map(function (n) {
          const id = unit.answers[n];
          const word = (unit.bank || []).find(function (w) { return w.id === id; });
          return n + " = " + id + (word ? " · " + word.text : "");
        }).join("<br>") + "</p>";
      }
    }
  }

  function drawUnit(id) {
    const unit = units.find(function (u) { return u.id === id; });
    if (!unit) return;
    const catalog = document.getElementById("unit-catalog");
    const hero = document.getElementById("school-hero");
    if (catalog) catalog.hidden = true;
    if (hero) hero.hidden = true;
    const idx = units.indexOf(unit);
    const prev = units[idx - 1];
    const next = units[idx + 1];
    view.hidden = false;
    view.innerHTML =
      '<p class="muted">Einheit ' + unit.nr + " · PDF-Seiten " + unit.pageLabel + " · " + unit.kind + "</p>" +
      "<h2>" + esc(unit.title) + "</h2>" +
      tri(esc(unit.hintDe), esc(unit.hintDa), esc(unit.hintTf)) +
      (unit.example ? "<p><b>Beispiel 0:</b> " + esc(unit.example) + "</p>" : "") +
      renderText(unit) +
      (unit.bank && unit.bank.length ? '<div class="bank">' + unit.bank.map(function (w) { return "<span>" + esc(w.id) + " · " + esc(w.text) + "</span>"; }).join("") + "</div>" : "") +
      (unit.questions && unit.questions.length ? "<h3>Fragen</h3>" + renderQA(unit) : "") +
      '<p><button class="btn" type="button" id="check-unit">Prüfen</button> <button class="btn secondary" type="button" id="show-sol">Lösungen zeigen</button></p>' +
      '<div class="scorebox"><span>Punkte</span><strong id="unit-score">–</strong></div>' +
      '<div class="model" id="unit-sol" hidden></div>' +
      "<h3>Übersetzung</h3>" +
      tri(esc(unit.textPlain || unit.text), esc(unit.da), esc(unit.tf)) +
      '<div class="pager">' +
      (prev ? '<a class="btn secondary" href="schule.html?u=' + prev.id + '">Zurück</a>' : "") +
      '<a class="btn ghost" href="schule.html">Alle Einheiten</a>' +
      (next ? '<a class="btn" href="schule.html?u=' + next.id + '">Weiter</a>' : "") +
      "</div>";
    document.getElementById("check-unit").addEventListener("click", function () { checkUnit(unit); });
    document.getElementById("show-sol").addEventListener("click", function () {
      view.querySelectorAll("[data-gap]").forEach(function (el) {
        const n = el.dataset.gap;
        const good = unit.answers[n];
        if (!good) return;
        el.value = good;
      });
      (unit.questions || []).forEach(function (q, i) {
        const input = view.querySelector('[data-qa="' + i + '"]');
        if (input) input.value = q.sol;
      });
      checkUnit(unit);
    });
    view.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  filters.addEventListener("click", function (ev) {
    const btn = ev.target.closest("[data-kind]");
    if (!btn) return;
    kind = btn.dataset.kind;
    drawList();
  });
  search.addEventListener("input", drawList);
  drawMap();
  drawList();
  if (currentId()) drawUnit(currentId());
})();
