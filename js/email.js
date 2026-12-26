(function () {
  const parts = window.EMAIL_PARTS || [];
  const phrases = window.EMAIL_PHRASES || [];
  const words = window.EMAIL_WORDS || [];
  const quiz = window.EMAIL_REGISTER || [];
  const tasks = window.EMAIL_TASKS || [];
  let task = tasks[0];
  let activeField = "p1";

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function norm(s) {
    return String(s || "").toLowerCase();
  }

  function wordsOf(text) {
    return String(text || "").trim().split(/\s+/).filter(Boolean).length;
  }

  function drawParts() {
    const box = document.getElementById("email-parts");
    const detail = document.getElementById("part-detail");
    box.innerHTML = parts.map(function (p, i) {
      return '<button class="chip' + (i === 0 ? " on" : "") + '" type="button" data-part="' + p.id + '">' +
        p.n + ". " + esc(p.title) + "</button>";
    }).join("");
    function show(id) {
      const p = parts.find(function (x) { return x.id === id; }) || parts[0];
      box.querySelectorAll("[data-part]").forEach(function (btn) {
        btn.classList.toggle("on", btn.dataset.part === p.id);
      });
      detail.innerHTML =
        "<h3>" + esc(p.n + ". " + p.title) + "</h3>" +
        tri(esc(p.de), esc(p.da), esc(p.tf)) +
        '<div class="model">' + esc(p.example) + "</div>";
    }
    box.addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-part]");
      if (btn) show(btn.dataset.part);
    });
    show(parts[0].id);
  }

  function drawRegister() {
    const box = document.getElementById("register-quiz");
    let score = 0;
    let done = 0;
    box.innerHTML = quiz.map(function (q, i) {
      return '<article class="quiz" data-i="' + i + '"><h3>' + (i + 1) + ".</h3>" +
        tri(esc(q.de), esc(q.da), esc(q.tf)) +
        '<div class="choices">' +
        '<button class="choice" type="button" data-a="du">du · informell</button>' +
        '<button class="choice" type="button" data-a="Sie">Sie · halbformell</button>' +
        "</div><div class=\"feedback\"></div></article>";
    }).join("") + '<p class="muted" id="register-score">0 / ' + quiz.length + "</p>";
    box.addEventListener("click", function (ev) {
      const btn = ev.target.closest(".choice");
      if (!btn || btn.disabled) return;
      const article = btn.closest(".quiz");
      const q = quiz[Number(article.dataset.i)];
      article.querySelectorAll(".choice").forEach(function (el) {
        el.disabled = true;
        if (el.dataset.a === q.answer) el.classList.add("ok");
      });
      if (btn.dataset.a !== q.answer) btn.classList.add("no");
      else score += 1;
      done += 1;
      const fb = article.querySelector(".feedback");
      fb.classList.add("show");
      fb.innerHTML = tri(esc(q.whyDe), esc(q.whyDa), esc(q.whyTf));
      document.getElementById("register-score").textContent = score + " / " + quiz.length;
    });
  }

  function drawPhrases() {
    const box = document.getElementById("phrase-list");
    const groups = Array.from(new Set(phrases.map(function (p) { return p.group; })));
    box.innerHTML = groups.map(function (g) {
      const rows = phrases.filter(function (p) { return p.group === g; }).map(function (p) {
        return '<article class="phrase-card"><b>' + esc(g) + "</b>" +
          '<p class="de">' + esc(p.informal) + "</p>" +
          (p.formal !== p.informal ? '<p class="muted">Sie: ' + esc(p.formal) + "</p>" : "") +
          tri(esc(p.informal), esc(p.da), esc(p.tf)) +
          "</article>";
      }).join("");
      return "<h3>" + esc(g) + "</h3><div class=\"phrase-grid\">" + rows + "</div>";
    }).join("");
  }

  function drawWords() {
    const box = document.getElementById("email-words");
    const search = document.getElementById("email-word-search");
    function paint() {
      const q = norm(search.value);
      const shown = words.filter(function (w) {
        return !q || norm(w.de + " " + w.da + " " + w.tf + " " + w.exDe).indexOf(q) !== -1;
      });
      box.innerHTML = shown.map(function (w) {
        return '<article class="vocab-card"><b>' + esc(w.de) + "</b>" +
          '<p class="da" dir="rtl">' + esc(w.da) + "</p>" +
          '<p class="tf">' + esc(w.tf) + "</p>" +
          tri(esc(w.exDe), esc(w.exDa), esc(w.exTf)) +
          "</article>";
      }).join("");
      document.getElementById("email-word-count").textContent = shown.length + " / " + words.length;
    }
    search.addEventListener("input", paint);
    paint();
  }

  function fields() {
    return ["anrede", "einleitung", "p1", "p2", "p3", "p4", "schluss", "gruss"];
  }

  function assembled() {
    return fields().map(function (id) {
      return document.getElementById("f-" + id).value.trim();
    }).filter(Boolean).join("\n\n");
  }

  function paintPreview() {
    const text = assembled();
    document.getElementById("email-preview").textContent = text || "Die E-Mail erscheint hier.";
    document.getElementById("email-count").textContent = wordsOf(text) + " Wörter";
  }

  function starter() {
    const informal = task.register === "du";
    document.getElementById("f-anrede").value = informal ? "Hallo " + task.to + "," : (
      task.to.indexOf("Frau") !== -1 ? "Sehr geehrte " + task.to + "," :
      task.to.indexOf("Herr") !== -1 ? "Sehr geehrter " + task.to + "," :
      "Sehr geehrtes Praxisteam,"
    );
    document.getElementById("f-gruss").value = (informal ? "Viele Grüße" : "Mit freundlichen Grüßen") + "\nAmina";
    paintPreview();
  }

  function drawTask() {
    const chips = document.getElementById("task-chips");
    chips.innerHTML = tasks.map(function (t) {
      return '<button class="chip' + (t.id === task.id ? " on" : "") + '" type="button" data-task="' + t.id + '">' +
        esc(t.title) + "</button>";
    }).join("");
    document.getElementById("task-info").innerHTML =
      tri(esc(task.situationDe), esc(task.situationDa), esc(task.situationTf)) +
      "<ol>" + task.points.map(function (p) {
        return "<li>" + tri(esc(p.de), esc(p.da), esc(p.tf)) + "</li>";
      }).join("") + "</ol>";
    document.getElementById("phrase-insert").innerHTML = phrases.map(function (p) {
      const text = task.register === "du" ? p.informal : p.formal;
      return '<button class="chip" type="button" data-phrase="' + esc(text) + '">' + esc(text) + "</button>";
    }).join("");
    fields().forEach(function (id) {
      document.getElementById("f-" + id).value = "";
    });
    starter();
    document.getElementById("email-check").innerHTML = "";
    document.getElementById("email-model").hidden = true;
  }

  function checkEmail() {
    const text = assembled();
    const low = norm(text);
    const rows = [];
    const informal = task.register === "du";
    const hasAnrede = informal
      ? /(hallo|liebe|lieber)\s/.test(low)
      : /(sehr geehrte|sehr geehrter|sehr geehrtes)/.test(low);
    const hasGruss = informal ? /viele grüße|liebe grüße/.test(low) : /mit freundlichen grüßen/.test(low);
    const mixed = informal
      ? /\b(ihnen|ihre|ihrer|ihren)\b/.test(low)
      : /\b(dein|deine|dir|dich)\b/.test(low);
    rows.push(["Anrede passt", hasAnrede, "Die Anrede fehlt oder passt nicht zu du / Sie."]);
    rows.push(["Gruß passt", hasGruss, "Der Gruß fehlt oder passt nicht zu du / Sie."]);
    rows.push(["du und Sie nicht gemischt", !mixed, "In einer E-Mail bleibt entweder du oder Sie."]);
    task.points.forEach(function (p, i) {
      const hit = (p.keys || []).some(function (k) { return low.indexOf(norm(k)) !== -1; });
      rows.push(["Leitpunkt " + (i + 1), hit, p.de]);
    });
    const count = wordsOf(text);
    rows.push(["Länge etwa 80–140 Wörter", count >= 70, "Aktuell " + count + " Wörter. Ein klarer Prüfungstext hat oft 80 bis 120 Wörter."]);
    const ok = rows.filter(function (r) { return r[1]; }).length;
    document.getElementById("email-check").innerHTML =
      '<div class="scorebox static"><span>Kontrolle</span><strong>' + ok + " / " + rows.length + "</strong></div>" +
      rows.map(function (r) {
        return '<p class="check-line ' + (r[1] ? "ok" : "no") + '">' + (r[1] ? "✓ " : "✗ ") + esc(r[0]) +
          (r[1] ? "" : " · " + esc(r[2])) + "</p>";
      }).join("");
  }

  function showModel() {
    const box = document.getElementById("email-model");
    box.hidden = false;
    box.innerHTML = "<h3>Muster</h3>" + task.model.map(function (line) {
      return '<div class="model">' + esc(line.de) + "</div>" + tri(esc(line.de), esc(line.da), esc(line.tf));
    }).join("");
  }

  document.getElementById("task-chips").addEventListener("click", function (ev) {
    const btn = ev.target.closest("[data-task]");
    if (!btn) return;
    task = tasks.find(function (t) { return t.id === btn.dataset.task; }) || tasks[0];
    drawTask();
  });
  document.getElementById("phrase-insert").addEventListener("click", function (ev) {
    const btn = ev.target.closest("[data-phrase]");
    if (!btn) return;
    const field = document.getElementById("f-" + activeField);
    const add = btn.dataset.phrase;
    field.value = field.value ? field.value.replace(/\s+$/, "") + " " + add : add;
    field.focus();
    paintPreview();
  });
  fields().forEach(function (id) {
    const el = document.getElementById("f-" + id);
    el.addEventListener("focus", function () { activeField = id; });
    el.addEventListener("input", paintPreview);
  });
  document.getElementById("btn-check").addEventListener("click", checkEmail);
  document.getElementById("btn-model").addEventListener("click", showModel);
  document.getElementById("btn-clear").addEventListener("click", drawTask);

  fillTri("#email-intro",
    "Eine Prüfungs-E-Mail hat immer denselben Aufbau. Zuerst kommt die Anrede, dann der Grund, dann die vier Leitpunkte, dann die Bitte um Antwort, dann der Gruß.",
    "إيميل الامتحان ديما عندو نفس الترتيب. الأول الافتتاح، من بعد السبب، من بعد أربع نقط المحتوى، من بعد طلب الجواب، من بعد الختام.",
    "Email n imtiḥan dima ɣur-s yiwen n usettef. Amezwaru azul n tazwara, ssyen ssebba, ssyen ukuẓ n tneqqiḍin, ssyen asuter n tiririt, ssyen azul n taggara."
  );
  fillTri("#saetze-intro",
    "Jeder Satz hat eine Aufgabe: danken, den Grund nennen, fragen, bitten oder grüßen. Die informelle Form steht zuerst, die Sie-Form darunter.",
    "كل جملة عندها وظيفة: الشكر، ذكر السبب، السؤال، الطلب، أو الختام. الصيغة غير الرسمية أولا، وصيغة Sie تحتها.",
    "Kra n tefyirt ɣur-s tawuri: tanemmirt, abdar n ssebba, aseqsi, asuter, neɣ azul. Talɣa ur tunṣibt d tamezwarut, talɣa Sie ddaw-as."
  );
  fillTri("#ueben-intro",
    "Zuerst ein Feld wählen, danach einen fertigen Satz antippen. Der Satz kommt in das aktive Feld. Danach kann der Text noch geändert werden.",
    "الأول اختيار الخانة، من بعد الضغط على جملة جاهزة. الجملة كتدخل للخانة النشيطة. من بعد يمكن تبديل النص.",
    "Amezwaru afran n texxamt, ssyen asiti ɣef tefyirt iwjden. Tafyirt tkeccem ɣer texxamt urmid. Ssyen yezmer ubeddel n uḍris."
  );
  fillTri("#register-intro",
    "Freundin, Freund und Familie bekommen du. Schule, Kurs, Vermieter, Arzt und Firma bekommen Sie. Anrede, Pronomen und Gruß müssen zusammenpassen.",
    "الصديقة والصديق والعائلة كياخدو du. المدرسة والكور ومالك الدار والطبيب والشركة كياخدو Sie. الافتتاح والضمير والختام لازم يكونو مناسبين لبعض.",
    "Tameddakelt, amdakkel d twacult ttawin du. Aɣerbaz, lkurs, bab n uxxam, amsuji d tkebbanit ttawin Sie. Azul, amqim d uzul n taggara ilaq ad mṣaḍan."
  );
  fillTri("#email-simple",
    "Jeder Leitpunkt braucht einen eigenen kurzen Absatz. Die Reihenfolge darf anders sein als in der Aufgabe. Alle vier Punkte müssen aber klar im Text stehen.",
    "كل نقطة محتوى كتحتاج فقرة قصيرة بوحدها. الترتيب يقدر يكون مختلف على السؤال. ولكن النقط الأربع لازم يبانو بوضوح ف النص.",
    "Kra n tneqqiṭ teḥwaj aḥric awezzlan. Asettef izmer ad yili d amxalef ɣef useqsi. Maca akk ukuẓ n tneqqiḍin ittxessa ad banent deg uḍris."
  );

  drawParts();
  drawRegister();
  drawPhrases();
  drawWords();
  drawTask();
})();
