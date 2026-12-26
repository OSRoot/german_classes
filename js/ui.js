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
      '<a class="brand" href="index.html">TELC B1 Schriftlich<small>Lesen · Hören · Schreiben · Sprechen schon bestanden</small></a>' +
      '<nav class="nav">' + nav + "</nav></div></header>"
    );
  }

  function toolbar() {
    return (
      '<div class="wrap"><div class="toolbar">' +
      '<button class="chip on" data-toggle="da" type="button">Darija</button>' +
      '<button class="chip on" data-toggle="tf" type="button">Tmaziɣt</button>' +
      '<a class="chip" href="pdfs.html">PDF download</a>' +
      "</div></div>"
    );
  }

  function footer() {
    return (
      '<footer class="wrap footer">' +
      tri(
        "Jeder deutsche Satz auf dieser Seite steht auch auf Darija aus Nador und auf Tmaziɣt aus Nador.",
        "كل جملة بالألمانية هنا مشروحة بدارجة الناظور وبتمازيغت الناظور.",
        "Kra n tefyirt s Talmanit da, tettwafassar s Ddarija n Naḍor d Tmaziɣt n Naḍor."
      ) +
      "<p>Übungen im TELC-B1-Format. Kein offizielles TELC-Material. Hörtexte bleiben auf YouTube beim Lehrer Orhan Yigit.</p>" +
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
})();
