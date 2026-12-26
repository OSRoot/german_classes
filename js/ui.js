(function () {
  const PAGE = document.body.dataset.page || "";

  function tri(de, da, tf) {
    return (
      '<div class="tri">' +
      '<p class="de" lang="de">' + de + "</p>" +
      '<p class="da" lang="ar" dir="rtl"><span class="tag">دارجة الناظور</span>' + da + "</p>" +
      '<p class="tf" lang="rif"><span class="tag">Tmaziɣt n Naḍor</span>' + tf + "</p>" +
      "</div>"
    );
  }
  window.tri = tri;

  function header() {
    const links = [
      ["index.html", "Start", "home"],
      ["lesen.html", "Lesen", "lesen"],
      ["bausteine.html", "Bausteine", "bausteine"],
      ["hoeren.html", "Hören", "hoeren"],
      ["schreiben.html", "Schreiben", "schreiben"],
      ["email.html", "E-Mail", "email"],
      ["schule.html", "Schule", "schule"],
      ["wortschatz.html", "Wörter", "wortschatz"],
      ["pdfs.html", "PDFs", "pdfs"]
    ];
    const nav = links
      .map(function (item) {
        const cls = PAGE === item[2] ? "active" : "";
        return '<a class="' + cls + '" href="' + item[0] + '">' + item[1] + "</a>";
      })
      .join("");
    return (
      '<header class="topbar"><div class="wrap">' +
      '<a class="brand" href="index.html">TELC B1 Schriftlich<small>Leseverstehen · Sprachbausteine · Hörverstehen · Schriftlicher Ausdruck</small></a>' +
      '<nav class="nav">' + nav + "</nav></div></header>"
    );
  }

  function toolbar() {
    return (
      '<div class="wrap"><div class="toolbar">' +
      '<button class="chip on" data-toggle="da" type="button">Darija</button>' +
      '<button class="chip on" data-toggle="tf" type="button">Tmaziɣt</button>' +
      '<a class="chip" href="wortschatz.html">Wortschatz</a>' +
      '<a class="chip" href="pdfs.html">PDF</a>' +
      "</div></div>"
    );
  }

  function footer() {
    return (
      '<footer class="wrap footer">' +
      tri(
        "Jeder deutsche Satz steht auf derselben Seite auch auf Darija aus Nador und auf Tmaziɣt aus Nador.",
        "كل جملة بالألمانية كتكون ف نفس الصفحة حتى بدارجة الناظور وبتمازيغت الناظور.",
        "Kra n tefyirt s Talmanit tella deg yiwet n tesna ula s Ddarija n Naḍor d Tmaziɣt n Naḍor."
      ) +
      "<p>Übungen im Format telc Deutsch B1. Kein offizielles telc-Material.</p>" +
      "</footer>"
    );
  }

  document.body.insertAdjacentHTML("afterbegin", header() + toolbar());
  document.body.insertAdjacentHTML("beforeend", footer());

  const saved = JSON.parse(localStorage.getItem("telc-lang") || '{"da":true,"tf":true}');
  function applyLang() {
    document.body.classList.toggle("hide-da", !saved.da);
    document.body.classList.toggle("hide-tf", !saved.tf);
    document.querySelectorAll("[data-toggle]").forEach(function (btn) {
      btn.classList.toggle("on", saved[btn.dataset.toggle]);
    });
  }
  document.querySelectorAll("[data-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      saved[btn.dataset.toggle] = !saved[btn.dataset.toggle];
      localStorage.setItem("telc-lang", JSON.stringify(saved));
      applyLang();
    });
  });
  applyLang();

  window.mountQuiz = function (root, items, storeKey) {
    const box = typeof root === "string" ? document.querySelector(root) : root;
    let score = 0;
    let done = 0;
    box.innerHTML = items
      .map(function (q, i) {
        const choices = q.choices
          .map(function (c, ci) {
            return (
              '<button class="choice" type="button" data-q="' + i + '" data-c="' + ci + '">' +
              tri(c.de, c.da, c.tf) +
              "</button>"
            );
          })
          .join("");
        return (
          '<article class="quiz" data-i="' + i + '">' +
          "<h3>" + (i + 1) + ". " + q.de + "</h3>" +
          tri(q.promptDe || q.de, q.da, q.tf) +
          '<div class="choices">' + choices + "</div>" +
          '<div class="feedback"></div></article>'
        );
      })
      .join("") +
      '<div class="scorebox"><span>Punkte</span><strong id="score-' + storeKey + '">0 / ' + items.length + "</strong></div>";

    box.addEventListener("click", function (ev) {
      const btn = ev.target.closest(".choice");
      if (!btn || btn.disabled) return;
      const qi = Number(btn.dataset.q);
      const ci = Number(btn.dataset.c);
      const q = items[qi];
      const article = btn.closest(".quiz");
      article.querySelectorAll(".choice").forEach(function (el) {
        el.disabled = true;
        const idx = Number(el.dataset.c);
        if (idx === q.answer) el.classList.add("ok");
      });
      if (ci !== q.answer) btn.classList.add("no");
      else score += 1;
      done += 1;
      const fb = article.querySelector(".feedback");
      fb.classList.add("show");
      fb.innerHTML = tri(q.whyDe, q.whyDa, q.whyTf);
      document.getElementById("score-" + storeKey).textContent = score + " / " + items.length;
      const prev = JSON.parse(localStorage.getItem("telc-progress") || "{}");
      prev[storeKey] = { score: score, done: done, total: items.length };
      localStorage.setItem("telc-progress", JSON.stringify(prev));
    });
  };

  window.fillTri = function (selector, de, da, tf) {
    const el = document.querySelector(selector);
    if (el) el.innerHTML = tri(de, da, tf);
  };

  const CAT_LABEL = {
    alle: "Alle",
    pruefung: "Prüfung",
    lesen: "Lesen",
    grammatik: "Grammatik",
    zeit: "Zeit",
    wohnen: "Wohnen",
    arbeit: "Arbeit",
    verkehr: "Verkehr",
    gesundheit: "Gesundheit",
    einkaufen: "Einkaufen",
    essen: "Essen",
    alltag: "Alltag",
    hoeren: "Hören",
    schreiben: "Schreiben",
    familie: "Familie",
    schule: "Schule",
    medien: "Medien",
    umwelt: "Umwelt"
  };

  window.mountVocab = function (root, words) {
    const box = typeof root === "string" ? document.querySelector(root) : root;
    const cats = ["alle"].concat(Array.from(new Set(words.map(function (w) { return w.cat; }))));
    box.innerHTML =
      '<input class="search" id="vocab-search" type="text" placeholder="Suche: Wohnung, Prüfung, weil...">' +
      '<div class="toolbar" id="vocab-cats"></div>' +
      '<p class="muted" id="vocab-count"></p>' +
      '<div class="vocab-grid" id="vocab-grid"></div>';
    let cat = "alle";
    function draw() {
      const q = (document.getElementById("vocab-search").value || "").toLowerCase();
      const list = words.filter(function (w) {
        const hay = (w.de + " " + w.da + " " + w.tf + " " + w.exDe + " " + w.exDa + " " + w.exTf).toLowerCase();
        return (cat === "alle" || w.cat === cat) && (!q || hay.indexOf(q) !== -1);
      });
      document.getElementById("vocab-count").textContent = list.length + " Wörter";
      document.getElementById("vocab-cats").innerHTML = cats.map(function (c) {
        return '<button class="chip' + (c === cat ? " on" : "") + '" type="button" data-cat="' + c + '">' +
          (CAT_LABEL[c] || c) + "</button>";
      }).join("");
      document.getElementById("vocab-grid").innerHTML = list.map(function (w) {
        return (
          '<article class="vocab-card"><h3>' + w.de + "</h3>" +
          '<p class="muted">' + (CAT_LABEL[w.cat] || w.cat) + "</p>" +
          '<p class="vocab-mean da" lang="ar" dir="rtl"><span class="tag">دارجة الناظور</span>' + w.da + "</p>" +
          '<p class="vocab-mean tf" lang="rif"><span class="tag">Tmaziɣt n Naḍor</span>' + w.tf + "</p>" +
          '<p class="muted">Beispiel</p>' +
          tri(w.exDe, w.exDa, w.exTf) +
          "</article>"
        );
      }).join("");
    }
    box.addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-cat]");
      if (!btn) return;
      cat = btn.dataset.cat;
      draw();
    });
    document.getElementById("vocab-search").addEventListener("input", draw);
    draw();
  };

  window.mountPlayer = function (listSel, stageSel, videos) {
    const list = document.querySelector(listSel);
    const stage = document.querySelector(stageSel);
    let current = 0;
    const meta = document.querySelector("#player-meta");
    function paintList() {
      list.innerHTML = videos.map(function (v, i) {
        return '<button type="button" data-i="' + i + '" class="' + (i === current ? "active" : "") + '"><b>' +
          (i + 1) + ".</b> " + v.title + "</button>";
      }).join("");
    }
    function paintMeta() {
      if (!meta) return;
      const v = videos[current];
      meta.innerHTML =
        "<h3>" + (current + 1) + " / " + videos.length + " · " + v.title + "</h3>" +
        '<div class="player-actions">' +
        '<button class="btn ghost" type="button" data-step="-1">Zurück</button>' +
        '<button class="btn" type="button" data-play="1">Abspielen</button>' +
        '<button class="btn ghost" type="button" data-step="1">Weiter</button>' +
        '<a class="btn secondary" href="https://www.youtube.com/watch?v=' + v.id +
        '" target="_blank" rel="noopener">YouTube</a></div>';
    }
    function paintStage(play) {
      const v = videos[current];
      if (play) {
        stage.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + v.id +
          '?rel=0&modestbranding=1&autoplay=1" title="' + v.title +
          '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
      } else {
        stage.innerHTML = '<div class="player-poster" id="play-now"><img src="https://i.ytimg.com/vi/' + v.id +
          '/hqdefault.jpg" alt=""><span>Abspielen</span></div>';
      }
      paintMeta();
    }
    function go(step, play) {
      current = (current + step + videos.length) % videos.length;
      paintList();
      paintStage(play);
    }
    list.addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-i]");
      if (!btn) return;
      current = Number(btn.dataset.i);
      paintList();
      paintStage(true);
    });
    stage.addEventListener("click", function (ev) {
      if (ev.target.closest("#play-now")) paintStage(true);
    });
    if (meta) {
      meta.addEventListener("click", function (ev) {
        const step = ev.target.closest("[data-step]");
        const play = ev.target.closest("[data-play]");
        if (step) go(Number(step.dataset.step), true);
        if (play) paintStage(true);
      });
    }
    paintList();
    paintStage(false);
  };
})();
