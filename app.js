(function () {
  "use strict";

  /* HELPERS UNIVERSALES (COMPATIBLE CON TODOS LOS NAVEGADORES Y WEBVIEWS) */
  function pad2(n) {
    var num = Math.max(0, Math.floor(Number(n) || 0));
    return (num < 10 ? "0" : "") + String(num);
  }

  function flatMapList(arr, mapper) {
    var out = [];
    if (!arr || !arr.length) return out;
    for (var i = 0; i < arr.length; i++) {
      var mapped = mapper(arr[i], i);
      if (Array.isArray(mapped)) {
        for (var j = 0; j < mapped.length; j++) out.push(mapped[j]);
      } else if (mapped !== undefined) {
        out.push(mapped);
      }
    }
    return out;
  }

  function copyToClipboard(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone).catch(function () {
        fallbackCopy(text, onDone);
      });
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      if (onDone) onDone();
    } catch (e) {}
  }

  var memStore = {};
  var Store = {
    get: function (key, fallback) {
      try {
        var raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return key in memStore ? memStore[key] : fallback;
      }
    },
    set: function (key, val) {
      try {
        window.localStorage.setItem(key, JSON.stringify(val));
      } catch (e) {
        memStore[key] = val;
      }
    }
  };

  var GLOBAL_MINDMAP = {
    label: "Superación del Miedo y la Ansiedad (8 Módulos)",
    children: [
      {
        label: "Nivel 1: Fundamentos y Diagnóstico",
        children: [
          { label: "Cap. 1: Miedo (amenaza conocida) vs. Ansiedad (aprehensión vaga) + 12 síntomas" },
          { label: "Cap. 1: Impacto crónico (SNC, corazón, digestión, inmunidad, EPOC)" },
          { label: "Cap. 2: 10 Fobias frecuentes y 5 Miedos Raíz de Albrecht" },
          { label: "Cap. 2: Ataque de pánico (≥4 signos) + TAG, TOC, Pánico y TEPT" }
        ]
      },
      {
        label: "Nivel 2: Pérdida, Personas y Decisiones",
        children: [
          { label: "Cap. 3: Miedo a perder → 5 pasos + Racha de estrellas (aversión positiva)" },
          { label: "Cap. 4: Antropofobia vs. Fobia social + 6 pasos con lenguaje «Yo»" },
          { label: "Cap. 5: Decisiones bajo presión → 3.ª opción + cuota 10→20 diarias" }
        ]
      },
      {
        label: "Nivel 3: Futuro, Exposición y Blindaje",
        children: [
          { label: "Cap. 6: Cronofobia (10 síntomas) → Círculo de control, meditación y retos" },
          { label: "Cap. 7: Miedo al ridículo → Desfocalizar juicio + Técnica del espejo" },
          { label: "Cap. 8: No recaer → Entorno sano, bitácora nocturna, salud y liderazgo" }
        ]
      }
    ]
  };

  var SOS_PROTOCOLS = [
    {
      id: "panico",
      label: "🚨 Pico de Ansiedad / Pánico",
      fisiologia: "Siéntate con espalda apoyada e inhala 4 s / exhala 6 s. Aunque sientas palpitaciones, opresión, mareo o calor (≥4 síntomas), es una descarga autolimitada de adrenalina, no una emergencia mortal.",
      reencuadre: "Cap. 1 y 2: La ansiedad responde a una amenaza indefinida, no a un peligro letal presente. Huir refuerza la alarma; permanecer respirando deja que el pico baje en pocos minutos.",
      accion: "Nombra 3 objetos visibles frente a ti y mantén la exhalación lenta durante 90 segundos sin abandonar el lugar."
    },
    {
      id: "perdida",
      label: "💔 Terror a Perder Algo/Alguien",
      fisiologia: "Haz 5 respiraciones simétricas (4 s inhalar, 4 s exhalar) hasta aflojar hombros y cuello.",
      reencuadre: "Cap. 3: Ampliar al panorama completo rompe la visión de túnel. Paralizarte hoy para evitar un duelo hipotético te hace perder el presente que sí tienes.",
      accion: "Pregúntate durante 60 segundos: «¿Mi acción actual nace de intención real o solo de miedo a perder?». Da hoy un paso de aprecio o crecimiento."
    },
    {
      id: "confrontar",
      label: "🗣️ Miedo a Hablar / Jefe o Pareja",
      fisiologia: "Relaja mandíbula y pecho con 3 respiraciones profundas; recuerda que tras hablar darás una caminata de 5 minutos para estabilizar tu presión arterial.",
      reencuadre: "Cap. 4: Tu temor a ser despedido o rechazado de inmediato suele ser una suposición falsa no verificada. Lo peor probable ante un planteamiento respetuoso es un simple «no».",
      accion: "Aborda UN solo problema puntual y empieza tu frase con «Yo estoy preocupado/a por...» evitando acusaciones con «Tú»."
    },
    {
      id: "decision",
      label: "⚖️ Parálisis al Tomar una Decisión",
      fisiologia: "Suelta la urgencia de complacer miradas ajenas: respira hondo para apagar la respuesta de pelea o huida que bloquea tu corteza ejecutiva.",
      reencuadre: "Cap. 5: No estás atrapado entre el Plan A y el Plan B de otros. Además, nunca pierdes al decidir por mérito: o aciertas o ganas experiencia empírica.",
      accion: "Busca una 3.ª alternativa integradora, elige por mérito objetivo en los próximos 2 minutos y ejecuta el primer paso físico de inmediato."
    },
    {
      id: "futuro",
      label: "⏳ Angustia por el Futuro (Cronofobia)",
      fisiologia: "Si notas pulso rápido o boca seca pensando en el tiempo, bebe un vaso de agua despacio y haz 5 respiraciones abdominales.",
      reencuadre: "Cap. 6: El futuro jamás llega de golpe; solo existe cuando se convierte en este minuto presente. La angustia viene de mirar lo incontrolable.",
      accion: "Escribe en 1 frase exacta qué temes y ejecuta ahora mismo un cambio sobre algo 100% controlable hoy (tu alimentación, tu próxima hora o una postulación)."
    },
    {
      id: "ridiculo",
      label: "🎭 Miedo al Ridículo en Público",
      fisiologia: "Endereza tu postura corporal, abre el pecho y suelta la tensión del cuello.",
      reencuadre: "Cap. 7 (Nemko): Este temor tiene una única causa: darle más peso a la opinión ajena que a lo que tú aportas. Las demás personas en la sala sienten la misma inseguridad.",
      accion: "Si faltan horas, ensaya 3 respuestas en voz alta frente al espejo; si ya estás ahí, pon el 100% de tu foco en aportar valor y hacer sentir cómodo a tu interlocutor."
    }
  ];

  var LAB_TEMPLATES = {
    perdida: {
      guia: "Cap. 3: Explora sin filtro qué temes perder, mira el panorama completo y audita tu intención con la pregunta «¿De verdad quiero esto en este momento?».",
      prefijo: "1. ¿Qué temo perder exactamente hoy?:\n2. Panorama completo (qué oportunidad se abriría más allá del miedo):\n3. Filtro de intención y motivación actual:\n4. Acción positiva para ganar mi estrella de hoy:"
    },
    asertividad: {
      guia: "Cap. 4: Prepara una conversación difícil enfocándote en UN solo problema, listando tus ganancias de hablar y redactando tu mensaje desde el «Yo».",
      prefijo: "• Único problema puntual a tratar:\n• Costo que pago si sigo callando:\n• Ganancias concretas de hablar hoy:\n• Suposición catastrófica que descarto:\n• Mi frase inicial con «Yo» (sin culpar con «Tú»):"
    },
    cronofobia: {
      guia: "Cap. 6: Desarma la vaguedad del miedo al futuro nombrándolo con exactitud y separando lo incontrolable de tu círculo de control diario.",
      prefijo: "• Escenario futuro exacto que me inquieta:\n• Lo que NO depende de mí (y suelto hoy):\n• 3 hábitos/acciones que SÍ controlo al 100% hoy:\n• Reto fuera de mi zona de confort para esta jornada:"
    },
    nocturna: {
      guia: "Cap. 8: Revisa y registra antes de dormir tus acciones constructivas, decisiones firmes y aportes a otros para consolidar autoestima y buen sueño.",
      prefijo: "• 3 acciones buenas o productivas que completé hoy:\n• Persona a la que ayudé o aporté valor:\n• Obstáculo que manejé con calma y mente preparada:\n• Mis 3 prioridades claras para mañana:"
    }
  };

  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  var state = {
    chapters: [],
    selectedCap: "all",
    practicaCat: "all",
    leitnerFilter: "all",
    cardIndex: 0,
    cardFlipped: false,
    slideIndex: 0,
    openAccordions: { c1_s1: true },
    leitnerMap: Store.get("cd_leitner", {}),
    favCards: Store.get("cd_favs", {}),
    readSections: Store.get("cd_read_sec", {}),
    notes: Store.get("cd_notes", []),
    quizHistory: Store.get("cd_quiz_hist", []),
    streak: Store.get("cd_streak", { count: 0, lastDate: "" }),
    decisions: Store.get("cd_decisions", { date: todayKey(), count: 0, goal: 10 }),
    quizMode: "estudio",
    quizQuestions: [],
    quizAnswers: {},
    quizFinished: false,
    quizTimerId: null,
    quizSecLeft: 600,
    mapZoom: 1,
    mapExpandAll: true,
    breathRunning: false,
    breathTimerId: null,
    breathPhaseTimeout: null,
    breathSecLeft: 180,
    hasMp3: false,
    ttsSpeaking: false,
    deferredInstallPrompt: null
  };

  if (state.decisions.date !== todayKey()) {
    state.decisions = { date: todayKey(), count: 0, goal: state.decisions.goal || 10 };
    Store.set("cd_decisions", state.decisions);
  }

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toast(msg) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.add("hidden"); }, 2600);
  }

  function initPrefs() {
    applyTheme(Store.get("cd_theme", "light"));
    applyScale(Store.get("cd_scale", "1"));
    $$(".scale-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { applyScale(btn.dataset.scale); });
    });
    $("#btn-theme").addEventListener("click", function () {
      applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light");
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    Store.set("cd_theme", theme);
    $("#theme-icon").textContent = theme === "light" ? "🌙" : "☀️";
    var meta = $("#meta-theme-color");
    if (meta) meta.setAttribute("content", theme === "light" ? "#e8edf5" : "#131929");
  }

  function applyScale(scale) {
    document.documentElement.setAttribute("data-scale", scale);
    Store.set("cd_scale", scale);
    $$(".scale-btn").forEach(function (b) { b.classList.toggle("active", b.dataset.scale === scale); });
  }

  function switchView(viewName) {
    $$(".view-section").forEach(function (s) { s.classList.toggle("active", s.id === "view-" + viewName); });
    $$(".nav-tab").forEach(function (t) { t.classList.toggle("active", t.dataset.view === viewName); });
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function initNavigation() {
    $$(".nav-tab").forEach(function (btn) {
      btn.addEventListener("click", function () { switchView(btn.dataset.view); });
    });
    $$("[data-goto]").forEach(function (btn) {
      btn.addEventListener("click", function () { switchView(btn.dataset.goto); });
    });
    $$("[data-subview]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        $$("[data-subview]").forEach(function (b) { b.classList.toggle("active", b === btn); });
        $$(".subview-pane").forEach(function (p) { p.classList.toggle("active", p.id === "sub-" + btn.dataset.subview); });
      });
    });
    $$("[data-estview]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        $$("[data-estview]").forEach(function (b) { b.classList.toggle("active", b === btn); });
        $$(".estview-pane").forEach(function (p) { p.classList.toggle("active", p.id === "est-" + btn.dataset.estview); });
      });
    });
  }

  function getActiveChapters() {
    if (state.selectedCap === "all") return state.chapters;
    return state.chapters.filter(function (c) { return String(c.id) === String(state.selectedCap); });
  }

  function renderChapterPills() {
    var wrap = $("#chapter-pills");
    var pills = [{ id: "all", label: "Todos (Cap. 1–8)" }].concat(
      state.chapters.map(function (c) { return { id: String(c.id), label: c.numero + ": " + (c.tituloCorto || c.titulo) }; })
    );
    wrap.innerHTML = pills
      .map(function (p) {
        return '<button type="button" class="pill-btn neu-btn ' + (state.selectedCap === p.id ? "active" : "") + '" data-cap="' + escapeHtml(p.id) + '">' + escapeHtml(p.label) + '</button>';
      })
      .join("");

    $$("#chapter-pills [data-cap]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.selectedCap = btn.dataset.cap;
        state.cardIndex = 0;
        state.cardFlipped = false;
        state.slideIndex = 0;
        if (state.selectedCap !== "all") {
          var capObj = state.chapters.find(function (c) { return String(c.id) === String(state.selectedCap); });
          if (capObj && capObj.secciones && capObj.secciones[0]) {
            state.openAccordions[capObj.secciones[0].id] = true;
          }
        }
        renderChapterPills();
        renderAllContent();
        startQuiz();
      });
    });
  }

  function renderChaptersStatus() {
    var grid = $("#loaded-chapters-grid");
    grid.innerHTML = state.chapters
      .map(function (c) {
        var lvlCls = c.nivel === 1 ? "lvl-1" : c.nivel === 2 ? "lvl-2" : "lvl-3";
        return (
          '<article class="neu-card" style="cursor:pointer" data-jump-cap="' + c.id + '">' +
            '<span class="level-pill ' + lvlCls + '">' + escapeHtml(c.numero) + ' • Nivel ' + c.nivel + '</span>' +
            '<h4 style="margin:0.45rem 0 0.25rem">' + escapeHtml(c.titulo) + '</h4>' +
            '<p class="helper-note" style="margin:0">' +
              (c.secciones || []).length + ' subtemas • ' + (c.tarjetas || []).length + ' tarjetas • ' + (c.slides || []).length + ' slides • ' + (c.cuestionario || []).length + ' casos' +
            '</p>' +
          '</article>'
        );
      })
      .join("");

    $$("#loaded-chapters-grid [data-jump-cap]").forEach(function (card) {
      card.addEventListener("click", function () {
        state.selectedCap = String(card.dataset.jumpCap);
        var capObj = state.chapters.find(function (c) { return String(c.id) === state.selectedCap; });
        if (capObj && capObj.secciones && capObj.secciones[0]) {
          state.openAccordions[capObj.secciones[0].id] = true;
        }
        renderChapterPills();
        renderAllContent();
        startQuiz();
        switchView("guia");
      });
    });
  }

  function updateStats() {
    var allCards = flatMapList(state.chapters, function (c) { return c.tarjetas || []; });
    var domCount = allCards.filter(function (t) { return state.leitnerMap[t.id] === "dominada"; }).length;
    $("#stat-dominadas").textContent = domCount + "/" + allCards.length;

    var allSecs = flatMapList(state.chapters, function (c) { return c.secciones || []; });
    var readCount = allSecs.filter(function (s) { return !!state.readSections[s.id]; }).length;
    var secPct = allSecs.length ? Math.round((readCount / allSecs.length) * 100) : 0;
    $("#stat-secciones").textContent = secPct + "%";

    $("#stat-racha").textContent = state.streak.count + " ★";

    var best = "—";
    if (state.quizHistory.length) {
      var maxPct = 0;
      for (var i = 0; i < state.quizHistory.length; i++) {
        if (state.quizHistory[i].pct > maxPct) maxPct = state.quizHistory[i].pct;
      }
      best = maxPct + "%";
    }
    $("#stat-mejor-test").textContent = best;

    var totalItems = allCards.length + allSecs.length;
    var globalPct = totalItems ? Math.round(((domCount + readCount) / totalItems) * 100) : 0;
    $("#progress-bar-fill").style.width = globalPct + "%";
  }

  function renderBlock(b) {
    if (b.tipo === "parrafo") return "<p>" + escapeHtml(b.texto) + "</p>";
    if (b.tipo === "perla") {
      return '<div class="perla-box"><strong>✨ ' + escapeHtml(b.titulo || "Punto Clave") + ":</strong> " + escapeHtml(b.texto) + "</div>";
    }
    if (b.tipo === "lista") {
      return (
        (b.titulo ? '<h4 style="margin:0.75rem 0 0.35rem">' + escapeHtml(b.titulo) + "</h4>" : "") +
        "<ul>" + (b.items || []).map(function (it) { return "<li>" + escapeHtml(it) + "</li>"; }).join("") + "</ul>"
      );
    }
    if (b.tipo === "tabla") {
      return (
        (b.titulo ? '<h4 style="margin:0.75rem 0 0.35rem">' + escapeHtml(b.titulo) + "</h4>" : "") +
        '<div class="table-scroll"><table class="study-table">' +
          "<thead><tr>" + (b.cabeceras || []).map(function (h) { return "<th>" + escapeHtml(h) + "</th>"; }).join("") + "</tr></thead>" +
          "<tbody>" +
            (b.filas || []).map(function (r) {
              return "<tr>" + r.map(function (cell) { return "<td>" + escapeHtml(cell) + "</td>"; }).join("") + "</tr>";
            }).join("") +
          "</tbody>" +
        "</table></div>"
      );
    }
    return "";
  }

  function renderTemario() {
    var box = $("#temario-container");
    var caps = getActiveChapters();
    box.innerHTML = flatMapList(caps, function (c) {
      return (c.secciones || []).map(function (s) {
        var isRead = !!state.readSections[s.id];
        var isOpen = !!state.openAccordions[s.id];
        return (
          '<article class="neu-card accordion-item ' + (isOpen ? "open" : "") + '" data-acc-id="' + escapeHtml(s.id) + '">' +
            '<button type="button" class="accordion-trigger" data-acc-btn="' + escapeHtml(s.id) + '">' +
              "<div>" +
                '<span class="eyebrow-tag">' + escapeHtml(c.numero) + (isRead ? " • ✓ Estudiado" : "") + "</span>" +
                "<div>" + escapeHtml(s.titulo) + "</div>" +
              "</div>" +
              '<span aria-hidden="true">▾</span>' +
            "</button>" +
            '<div class="accordion-body">' +
              (s.subtitulo ? '<p class="helper-note"><strong>' + escapeHtml(s.subtitulo) + "</strong></p>" : "") +
              (s.contenido || []).map(renderBlock).join("") +
              '<button type="button" class="pill-btn neu-btn btn-toggle-read ' + (isRead ? "active" : "") + '" data-read-id="' + escapeHtml(s.id) + '">' +
                (isRead ? "✓ Apartado dominado" : "Marcar apartado como estudiado") +
              "</button>" +
            "</div>" +
          "</article>"
        );
      });
    }).join("");

    $$("#temario-container [data-acc-btn]").forEach(function (tr) {
      tr.addEventListener("click", function () {
        var secId = tr.getAttribute("data-acc-btn");
        var parent = tr.parentElement;
        var nowOpen = !parent.classList.contains("open");
        parent.classList.toggle("open", nowOpen);
        state.openAccordions[secId] = nowOpen;
      });
    });

    $$("#temario-container .btn-toggle-read").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-read-id");
        state.readSections[id] = !state.readSections[id];
        state.openAccordions[id] = true;
        Store.set("cd_read_sec", state.readSections);
        renderTemario();
        updateStats();
        toast(state.readSections[id] ? "Apartado marcado como estudiado" : "Marca de estudio removida");
      });
    });
  }

  function renderPracticas() {
    var box = $("#practicas-container");
    var list = flatMapList(getActiveChapters(), function (c) {
      return (c.practicas || []).map(function (p) {
        return Object.assign({}, p, { capNum: c.numero });
      });
    });
    if (state.practicaCat !== "all") {
      list = list.filter(function (p) { return p.grupo === state.practicaCat; });
    }
    if (!list.length) {
      box.innerHTML = '<div class="neu-card"><p class="helper-note">No hay protocolos en esta categoría para el capítulo filtrado. Pulsa «Todos» para verlos.</p></div>';
      return;
    }
    box.innerHTML = list
      .map(function (p) {
        return (
          '<article class="neu-card" style="margin-bottom:0.85rem">' +
            '<span class="level-pill lvl-1">' + escapeHtml(p.capNum) + " • Protocolo #" + escapeHtml(p.numero) + " (" + escapeHtml(p.grupo) + ")</span>" +
            '<h3 style="margin:0.45rem 0 0.3rem;font-size:1.05rem">' + escapeHtml(p.titulo) + "</h3>" +
            '<p class="helper-note"><strong>Objetivo:</strong> ' + escapeHtml(p.objetivo) + "</p>" +
            "<ol>" + (p.pasos || []).map(function (st) { return "<li>" + escapeHtml(st) + "</li>"; }).join("") + "</ol>" +
            (p.clave ? '<div class="perla-box"><strong>Clave operativa:</strong> ' + escapeHtml(p.clave) + "</div>" : "") +
            '<div class="timer-btns-row">' +
              '<button type="button" class="pill-btn neu-btn btn-prac-lab" data-ptitle="' + escapeHtml(p.titulo) + '">⚡ Ir a Práctica</button>' +
              '<button type="button" class="pill-btn neu-btn btn-prac-wa" data-pnum="' + escapeHtml(p.numero) + '">📲 Enviar por WhatsApp</button>' +
            "</div>" +
          "</article>"
        );
      })
      .join("");

    $$("#practicas-container .btn-prac-lab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        $("#lab-title").value = btn.getAttribute("data-ptitle");
        switchView("lab");
        toast("Protocolo cargado en el Laboratorio");
      });
    });

    $$("#practicas-container .btn-prac-wa").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var pnum = String(btn.getAttribute("data-pnum"));
        var pr = list.find(function (x) { return String(x.numero) === pnum; });
        if (!pr) return;
        var pasosTxt = (pr.pasos || []).map(function (s, i) { return (i + 1) + ". " + s; }).join("\n");
        var txt = "*Protocolo #" + pr.numero + ": " + pr.titulo + "*\nObjetivo: " + pr.objetivo + "\n\nPasos:\n" + pasosTxt;
        window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank", "noopener");
      });
    });
  }

  function renderGlosario() {
    var box = $("#glosario-container");
    var terms = flatMapList(getActiveChapters(), function (c) { return c.glosario || []; });
    box.innerHTML = terms
      .map(function (g) {
        return (
          '<div class="neu-card" style="margin-bottom:0.75rem">' +
            '<h4 style="margin:0 0 0.3rem;color:var(--accent)">' + escapeHtml(g.termino) + "</h4>" +
            '<p style="margin:0;font-size:0.92rem">' + escapeHtml(g.definicion) + "</p>" +
          "</div>"
        );
      })
      .join("");
  }

  function getFilteredCards() {
    var cards = flatMapList(getActiveChapters(), function (c) { return c.tarjetas || []; });
    if (state.leitnerFilter === "fav") return cards.filter(function (t) { return !!state.favCards[t.id]; });
    if (state.leitnerFilter === "repasar") return cards.filter(function (t) { return !state.leitnerMap[t.id] || state.leitnerMap[t.id] === "repasar"; });
    if (state.leitnerFilter === "duda") return cards.filter(function (t) { return state.leitnerMap[t.id] === "duda"; });
    if (state.leitnerFilter === "dominada") return cards.filter(function (t) { return state.leitnerMap[t.id] === "dominada"; });
    return cards;
  }

  function renderFlashcards() {
    var stage = $("#flashcard-stage");
    var cards = getFilteredCards();
    if (!cards.length) {
      stage.innerHTML = '<div class="neu-card"><p class="helper-note">No hay tarjetas en este filtro actualmente. Selecciona «Todas» para continuar.</p></div>';
      return;
    }
    if (state.cardIndex >= cards.length) state.cardIndex = 0;
    var card = cards[state.cardIndex];
    var status = state.leitnerMap[card.id] || "repasar";
    var isFav = !!state.favCards[card.id];

    stage.innerHTML =
      '<div class="slides-topbar">' +
        '<span class="badge-pill neu-inset">Tarjeta ' + (state.cardIndex + 1) + " de " + cards.length + "</span>" +
        '<div style="display:flex;gap:0.4rem">' +
          '<button type="button" id="btn-card-flip" class="pill-btn neu-btn">🔄 Voltear</button>' +
          '<button type="button" id="btn-card-fav" class="pill-btn neu-btn ' + (isFav ? "active" : "") + '">' +
            (isFav ? "★ Fijada" : "☆ Fijar") +
          "</button>" +
        "</div>" +
      "</div>" +
      '<div class="flashcard-perspective">' +
        '<div id="active-flashcard" class="flashcard-3d ' + (state.cardFlipped ? "flipped" : "") + '" tabindex="0" role="button" aria-label="Toca para voltear la tarjeta">' +
          '<div class="card-face card-front neu-card">' +
            "<div>" +
              '<span class="level-pill lvl-1">' + escapeHtml(card.categoria) + "</span>" +
              '<h3 style="margin-top:0.85rem;font-size:1.14rem">' + escapeHtml(card.pregunta) + "</h3>" +
            "</div>" +
            '<p class="helper-note" style="margin-bottom:0">👆 Recuperación Activa: piensa tu respuesta y toca la tarjeta para girar</p>' +
          "</div>" +
          '<div class="card-face card-back neu-card">' +
            "<div>" +
              '<span class="eyebrow-tag">Respuesta Verificada</span>' +
              '<p style="margin:0.4rem 0 0.8rem;font-weight:600">' + escapeHtml(card.respuesta) + "</p>" +
              (card.accion ? '<div class="perla-box"><strong>Micro-acción hoy:</strong> ' + escapeHtml(card.accion) + "</div>" : "") +
            "</div>" +
            '<p class="helper-note" style="margin-bottom:0">Caja Leitner: <strong>' + escapeHtml(status.toUpperCase()) + "</strong></p>" +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="leitner-btns-grid">' +
        '<button type="button" class="neu-btn" data-rate="repasar">🔄 Repasar</button>' +
        '<button type="button" class="neu-btn" data-rate="duda">🤔 Con duda</button>' +
        '<button type="button" class="neu-btn-accent" data-rate="dominada">✓ Dominada</button>' +
      "</div>" +
      '<div class="slides-topbar">' +
        '<button type="button" id="btn-card-prev" class="pill-btn neu-btn">← Anterior</button>' +
        '<button type="button" id="btn-card-next" class="pill-btn neu-btn">Siguiente →</button>' +
      "</div>";

    function toggleFlip() {
      state.cardFlipped = !state.cardFlipped;
      var fc = $("#active-flashcard");
      if (fc) fc.classList.toggle("flipped", state.cardFlipped);
    }

    $("#active-flashcard").addEventListener("click", toggleFlip);
    $("#btn-card-flip").addEventListener("click", toggleFlip);

    $("#btn-card-fav").addEventListener("click", function () {
      state.favCards[card.id] = !state.favCards[card.id];
      Store.set("cd_favs", state.favCards);
      renderFlashcards();
    });

    $$("#flashcard-stage [data-rate]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.leitnerMap[card.id] = btn.getAttribute("data-rate");
        Store.set("cd_leitner", state.leitnerMap);
        state.cardFlipped = false;
        state.cardIndex = (state.cardIndex + 1) % cards.length;
        updateStats();
        renderFlashcards();
      });
    });

    $("#btn-card-prev").addEventListener("click", function () {
      state.cardFlipped = false;
      state.cardIndex = (state.cardIndex - 1 + cards.length) % cards.length;
      renderFlashcards();
    });

    $("#btn-card-next").addEventListener("click", function () {
      state.cardFlipped = false;
      state.cardIndex = (state.cardIndex + 1) % cards.length;
      renderFlashcards();
    });
  }

  function renderSlides() {
    var track = $("#slides-track");
    var slides = flatMapList(getActiveChapters(), function (c) {
      return (c.slides || []).map(function (s) {
        return Object.assign({}, s, { capNum: c.numero });
      });
    });
    if (state.slideIndex >= slides.length) state.slideIndex = 0;
    $("#slide-counter").textContent = slides.length ? (state.slideIndex + 1) + " / " + slides.length : "0 / 0";
    track.innerHTML = slides
      .map(function (s, i) {
        return (
          '<article class="neu-card slide-card" data-sidx="' + i + '">' +
            "<div>" +
              '<span class="eyebrow-tag">' + escapeHtml(s.capNum) + " • Diapositiva " + (i + 1) + "</span>" +
              '<h3 style="margin:0.35rem 0">' + escapeHtml(s.titulo) + "</h3>" +
              '<p class="helper-note" style="font-weight:700">' + escapeHtml(s.subtitulo || "") + "</p>" +
              "<ul>" + (s.puntos || []).map(function (pt) { return "<li>" + escapeHtml(pt) + "</li>"; }).join("") + "</ul>" +
            "</div>" +
            (s.cita ? '<div class="slide-quote">«' + escapeHtml(s.cita) + "»</div>" : "") +
          "</article>"
        );
      })
      .join("");

    track.onscroll = function () {
      if (!slides.length || !track.clientWidth) return;
      var idx = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      state.slideIndex = Math.max(0, Math.min(slides.length - 1, idx));
      $("#slide-counter").textContent = (state.slideIndex + 1) + " / " + slides.length;
    };
  }

  function goToSlide(delta) {
    var track = $("#slides-track");
    var items = $$("#slides-track .slide-card");
    if (!items.length) return;
    state.slideIndex = (state.slideIndex + delta + items.length) % items.length;
    var target = items[state.slideIndex];
    var leftPos = target.offsetLeft - track.offsetLeft;
    try {
      track.scrollTo({ left: leftPos, behavior: "smooth" });
    } catch (e) {
      track.scrollLeft = leftPos;
    }
    $("#slide-counter").textContent = (state.slideIndex + 1) + " / " + items.length;
  }

  function populateMindmapSelect() {
    var sel = $("#mindmap-select");
    var prev = sel.value;
    var opts = [{ val: "global", label: "🌐 Mapa Maestro Global (8 Capítulos)" }].concat(
      state.chapters
        .filter(function (c) { return !!c.mapa; })
        .map(function (c) { return { val: String(c.id), label: "🌿 " + c.numero + ": " + c.titulo }; })
    );
    sel.innerHTML = opts.map(function (o) {
      return '<option value="' + escapeHtml(o.val) + '">' + escapeHtml(o.label) + "</option>";
    }).join("");
    if (prev && opts.some(function (o) { return o.val === prev; })) sel.value = prev;
    else if (state.selectedCap !== "all") sel.value = String(state.selectedCap);
  }

  function buildTreeHtml(node, depth) {
    var kids = node.children || [];
    var hasKids = kids.length > 0;
    var openAttr = state.mapExpandAll || depth === 0 ? "true" : "false";
    return (
      '<li class="mm-node-row">' +
        '<button type="button" class="mm-node-btn ' + (depth === 0 ? "root-node" : "") + '" data-has-kids="' + hasKids + '" data-open="' + openAttr + '">' +
          "<span>" + escapeHtml(node.label) + "</span>" +
          (hasKids ? '<span class="mm-count">' + kids.length + "</span>" : "") +
        "</button>" +
        (hasKids
          ? '<ul style="display:' + (openAttr === "true" ? "block" : "none") + '">' +
              kids.map(function (k) { return buildTreeHtml(k, depth + 1); }).join("") +
            "</ul>"
          : "") +
      "</li>"
    );
  }

  function renderMindmap() {
    var selVal = $("#mindmap-select").value || "global";
    var foundCap = state.chapters.find(function (c) { return String(c.id) === selVal; });
    var treeData = foundCap && foundCap.mapa ? foundCap.mapa : GLOBAL_MINDMAP;
    var canvas = $("#mindmap-canvas");
    canvas.innerHTML = '<ul class="mm-tree">' + buildTreeHtml(treeData, 0) + "</ul>";
    canvas.style.transform = "scale(" + state.mapZoom + ")";

    $$('#mindmap-canvas .mm-node-btn[data-has-kids="true"]').forEach(function (btn) {
      btn.addEventListener("click", function () {
        var ul = btn.nextElementSibling;
        if (!ul) return;
        var isOpen = btn.getAttribute("data-open") === "true";
        btn.setAttribute("data-open", isOpen ? "false" : "true");
        ul.style.display = isOpen ? "none" : "block";
      });
    });
  }

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function startQuiz() {
    clearInterval(state.quizTimerId);
    var pool = flatMapList(getActiveChapters(), function (c) { return c.cuestionario || []; });
    if (!pool.length) return;
    state.quizQuestions = state.quizMode === "examen" ? shuffleArray(pool).slice(0, 15) : pool.slice(0, 20);
    state.quizAnswers = {};
    state.quizFinished = false;

    var timerEl = $("#quiz-timer");
    if (state.quizMode === "examen") {
      state.quizSecLeft = state.quizQuestions.length * 40;
      timerEl.classList.remove("hidden");
      updateQuizTimerText();
      state.quizTimerId = setInterval(function () {
        state.quizSecLeft--;
        updateQuizTimerText();
        if (state.quizSecLeft <= 0) finishQuiz();
      }, 1000);
    } else {
      timerEl.classList.add("hidden");
    }
    renderQuizStage();
  }

  function updateQuizTimerText() {
    var sec = Math.max(0, state.quizSecLeft);
    $("#quiz-timer").textContent = "⏱️ " + pad2(Math.floor(sec / 60)) + ":" + pad2(sec % 60);
  }

  function finishQuiz() {
    clearInterval(state.quizTimerId);
    state.quizFinished = true;
    var total = state.quizQuestions.length;
    var hits = state.quizQuestions.filter(function (q) { return state.quizAnswers[q.id] === q.correcta; }).length;
    var pct = total ? Math.round((hits / total) * 100) : 0;

    state.quizHistory.unshift({
      fecha: new Date().toLocaleDateString("es-EC"),
      modo: state.quizMode,
      aciertos: hits + "/" + total,
      pct: pct
    });
    state.quizHistory = state.quizHistory.slice(0, 8);
    Store.set("cd_quiz_hist", state.quizHistory);
    updateStats();
    renderQuizHistory();
    renderQuizStage();
    toast("Evaluación calificada: " + pct + "% (" + hits + "/" + total + ")");
  }

  function renderQuizStage() {
    var box = $("#quiz-stage");
    if (!state.quizQuestions.length) {
      box.innerHTML = '<div class="neu-card"><p class="helper-note">Pulsa «Generar Nuevo Cuestionario» para comenzar.</p></div>';
      return;
    }
    var answeredCount = Object.keys(state.quizAnswers).length;
    var html = state.quizQuestions
      .map(function (q, idx) {
        var chosen = state.quizAnswers[q.id];
        var showFeedback = (state.quizMode === "estudio" && chosen !== undefined) || state.quizFinished;
        return (
          '<article class="neu-card" style="margin-bottom:0.9rem">' +
            '<span class="eyebrow-tag">Caso ' + (idx + 1) + " de " + state.quizQuestions.length + "</span>" +
            '<h3 style="margin:0.35rem 0 0.75rem;font-size:1.01rem">' + escapeHtml(q.pregunta) + "</h3>" +
            q.opciones
              .map(function (opt, oi) {
                var cls = "neu-btn quiz-option";
                if (showFeedback) {
                  if (oi === q.correcta) cls += " correct";
                  else if (chosen === oi) cls += " wrong";
                } else if (chosen === oi) {
                  cls += " active";
                }
                return '<button type="button" class="' + cls + '" data-qid="' + escapeHtml(q.id) + '" data-oidx="' + oi + '">' + escapeHtml(opt) + "</button>";
              })
              .join("") +
            (showFeedback ? '<div class="perla-box"><strong>Fundamento:</strong> ' + escapeHtml(q.explicacion) + "</div>" : "") +
          "</article>"
        );
      })
      .join("");

    if (!state.quizFinished && answeredCount > 0) {
      html += '<button type="button" id="btn-finish-quiz" class="primary-btn neu-btn-accent full-w" style="margin-bottom:1rem">Calificar y Guardar Puntaje (' + answeredCount + "/" + state.quizQuestions.length + ")</button>";
    } else if (state.quizFinished) {
      var hitsNow = state.quizQuestions.filter(function (q) { return state.quizAnswers[q.id] === q.correcta; }).length;
      var pctNow = Math.round((hitsNow / state.quizQuestions.length) * 100);
      html = '<div class="neu-card" style="margin-bottom:0.9rem;border:2px solid var(--accent)"><strong>Resultado Final: ' + pctNow + "% (" + hitsNow + " de " + state.quizQuestions.length + " aciertos)</strong></div>" + html;
    }

    box.innerHTML = html;

    $$("#quiz-stage [data-qid]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (state.quizFinished) return;
        var qid = btn.getAttribute("data-qid");
        if (state.quizMode === "estudio" && state.quizAnswers[qid] !== undefined) return;
        state.quizAnswers[qid] = Number(btn.getAttribute("data-oidx"));
        renderQuizStage();
      });
    });

    var finBtn = $("#btn-finish-quiz");
    if (finBtn) finBtn.addEventListener("click", finishQuiz);
  }

  function renderQuizHistory() {
    var box = $("#quiz-history");
    if (!state.quizHistory.length) {
      box.innerHTML = '<p class="helper-note">Tus puntajes aparecerán aquí al calificar un cuestionario.</p>';
      return;
    }
    box.innerHTML = state.quizHistory
      .map(function (h) {
        return (
          '<div class="neu-inset" style="padding:0.55rem 0.8rem;margin-bottom:0.45rem;display:flex;justify-content:space-between">' +
            "<span>" + escapeHtml(h.fecha) + " • " + escapeHtml(h.modo.toUpperCase()) + "</span>" +
            "<strong>" + escapeHtml(h.aciertos) + " (" + h.pct + "%)</strong>" +
          "</div>"
        );
      })
      .join("");
  }

  function initGlobalSearch() {
    var input = $("#global-search");
    var clearBtn = $("#btn-clear-search");
    var resultsBox = $("#search-results");

    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      clearBtn.classList.toggle("hidden", !q);
      if (q.length < 2) {
        resultsBox.classList.add("hidden");
        return;
      }
      var hits = [];
      state.chapters.forEach(function (c) {
        (c.secciones || []).forEach(function (s) {
          var bodyTxt = (s.contenido || [])
            .map(function (b) {
              var rowsTxt = b.filas ? flatMapList(b.filas, function (r) { return r; }).join(" ") : "";
              return b.texto || (b.items || []).join(" ") || rowsTxt;
            })
            .join(" ");
          if ((s.titulo + " " + bodyTxt).toLowerCase().indexOf(q) !== -1) {
            hits.push({ capId: String(c.id), secId: s.id, tipo: c.numero + " • Guía", titulo: s.titulo, view: "guia", sub: "temario" });
          }
        });
        (c.practicas || []).forEach(function (p) {
          if ((p.titulo + " " + p.objetivo).toLowerCase().indexOf(q) !== -1) {
            hits.push({ capId: String(c.id), tipo: "Protocolo #" + p.numero, titulo: p.titulo, view: "guia", sub: "practicas" });
          }
        });
        (c.glosario || []).forEach(function (g) {
          if ((g.termino + " " + g.definicion).toLowerCase().indexOf(q) !== -1) {
            hits.push({ capId: String(c.id), tipo: "Glosario", titulo: g.termino + ": " + g.definicion.slice(0, 70) + "...", view: "guia", sub: "glosario" });
          }
        });
        (c.tarjetas || []).forEach(function (t, tidx) {
          if ((t.pregunta + " " + t.respuesta).toLowerCase().indexOf(q) !== -1) {
            hits.push({ capId: String(c.id), cardIdx: tidx, tipo: c.numero + " • Tarjeta", titulo: t.pregunta, view: "estudio", sub: "tarjetas" });
          }
        });
      });

      resultsBox.classList.remove("hidden");
      if (!hits.length) {
        resultsBox.innerHTML = '<p class="helper-note">Sin resultados para «' + escapeHtml(input.value) + '».</p>';
        return;
      }
      var topHits = hits.slice(0, 12);
      resultsBox.innerHTML = topHits
        .map(function (h, i) {
          return (
            '<button type="button" class="search-hit" data-hidx="' + i + '">' +
              "<small>" + escapeHtml(h.tipo) + "</small>" +
              "<span>" + escapeHtml(h.titulo) + "</span>" +
            "</button>"
          );
        })
        .join("");

      $$("#search-results .search-hit").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var item = topHits[Number(btn.getAttribute("data-hidx"))];
          state.selectedCap = item.capId;
          if (item.secId) state.openAccordions[item.secId] = true;
          if (typeof item.cardIdx === "number") {
            state.leitnerFilter = "all";
            state.cardIndex = item.cardIdx;
            state.cardFlipped = false;
          }
          renderChapterPills();
          renderAllContent();
          resultsBox.classList.add("hidden");
          switchView(item.view);
          if (item.view === "guia") {
            var tab = document.querySelector('[data-subview="' + item.sub + '"]');
            if (tab) tab.click();
          } else if (item.view === "estudio") {
            var etab = document.querySelector('[data-estview="' + item.sub + '"]');
            if (etab) etab.click();
          }
        });
      });
    });

    clearBtn.addEventListener("click", function () {
      input.value = "";
      clearBtn.classList.add("hidden");
      resultsBox.classList.add("hidden");
    });
  }

  function initAudioAndNarrator() {
    var audio = $("#audio-el");
    var playBtn = $("#btn-audio-play");
    var seek = $("#audio-seek");
    var speedBtn = $("#btn-audio-speed");
    var fileInput = $("#audio-file-input");
    var speeds = [1, 1.25, 1.5, 2];
    var spIdx = 0;

    function fmt(sec) {
      if (!isFinite(sec) || sec < 0) return "00:00";
      return pad2(Math.floor(sec / 60)) + ":" + pad2(Math.floor(sec % 60));
    }

    /* Si se sirve por HTTP/HTTPS, verificamos silenciosamente si existe ./audio/resumen.mp3 */
    if (window.location.protocol.indexOf("http") === 0) {
      fetch("./audio/resumen.mp3", { method: "HEAD" })
        .then(function (r) {
          var ct = (r.headers && r.headers.get("content-type")) || "";
          if (r.ok && ct.indexOf("text/html") === -1) {
            audio.src = "./audio/resumen.mp3";
            audio.preload = "metadata";
            state.hasMp3 = true;
          }
        })
        .catch(function () {});
    }

    fileInput.addEventListener("change", function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      state.ttsSpeaking = false;
      var objUrl = URL.createObjectURL(file);
      audio.src = objUrl;
      state.hasMp3 = true;
      audio.playbackRate = speeds[spIdx];
      $("#audio-status").textContent = "Archivo cargado: " + file.name;
      audio.play().then(function () {
        playBtn.textContent = "⏸";
      }).catch(function () {});
    });

    audio.addEventListener("loadedmetadata", function () {
      state.hasMp3 = true;
      $("#audio-duration").textContent = fmt(audio.duration);
      $("#audio-status").textContent = "Audio MP3 listo para reproducir.";
    });
    audio.addEventListener("timeupdate", function () {
      $("#audio-current").textContent = fmt(audio.currentTime);
      if (audio.duration) seek.value = ((audio.currentTime / audio.duration) * 100).toFixed(1);
    });
    audio.addEventListener("ended", function () {
      playBtn.textContent = "▶";
    });

    var ttsSel = $("#tts-chapter-select");
    ttsSel.innerHTML = state.chapters
      .map(function (c) {
        return '<option value="' + c.id + '">' + escapeHtml(c.numero) + ": " + escapeHtml(c.tituloCorto) + "</option>";
      })
      .join("");

    function speakSelectedChapter() {
      if (!("speechSynthesis" in window)) {
        toast("Carga un archivo MP3 con el botón 📂 Cargar MP3");
        return;
      }
      window.speechSynthesis.cancel();
      var cap = state.chapters.find(function (c) { return String(c.id) === String(ttsSel.value); }) || state.chapters[0];
      if (!cap) return;
      var ut = new SpeechSynthesisUtterance(cap.resumenAudio);
      ut.lang = "es-ES";
      ut.rate = speeds[spIdx];
      ut.onstart = function () {
        state.ttsSpeaking = true;
        playBtn.textContent = "⏸";
        $("#audio-status").textContent = "🔊 Narrando síntesis de " + cap.numero + " (" + cap.titulo + ")...";
      };
      ut.onend = function () {
        state.ttsSpeaking = false;
        playBtn.textContent = "▶";
        $("#audio-status").textContent = "Narración finalizada. Puedes elegir otro capítulo o cargar un MP3.";
      };
      ut.onerror = function () {
        state.ttsSpeaking = false;
        playBtn.textContent = "▶";
      };
      window.speechSynthesis.speak(ut);
      toast("Narrando " + cap.numero + " (" + speeds[spIdx] + "x)");
    }

    function stopTts() {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      state.ttsSpeaking = false;
      if (audio.paused) playBtn.textContent = "▶";
    }

    playBtn.addEventListener("click", function () {
      if (state.hasMp3 && audio.src) {
        stopTts();
        if (audio.paused) {
          audio.play().then(function () { playBtn.textContent = "⏸"; }).catch(function () { speakSelectedChapter(); });
        } else {
          audio.pause();
          playBtn.textContent = "▶";
        }
      } else {
        if (state.ttsSpeaking) {
          stopTts();
          $("#audio-status").textContent = "Narrador detenido.";
        } else {
          speakSelectedChapter();
        }
      }
    });

    $("#btn-audio-back").addEventListener("click", function () {
      if (state.hasMp3 && audio.src) audio.currentTime = Math.max(0, audio.currentTime - 15);
    });
    $("#btn-audio-fwd").addEventListener("click", function () {
      if (state.hasMp3 && audio.src && audio.duration) audio.currentTime = Math.min(audio.duration, audio.currentTime + 15);
    });
    seek.addEventListener("input", function () {
      if (state.hasMp3 && audio.duration) audio.currentTime = (Number(seek.value) / 100) * audio.duration;
    });
    speedBtn.addEventListener("click", function () {
      spIdx = (spIdx + 1) % speeds.length;
      audio.playbackRate = speeds[spIdx];
      speedBtn.textContent = speeds[spIdx] + "x";
      if (state.ttsSpeaking) speakSelectedChapter();
    });

    $("#btn-tts-play").addEventListener("click", speakSelectedChapter);
    $("#btn-tts-stop").addEventListener("click", stopTts);
  }

  function softTone(freq) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq || 432, ctx.currentTime);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
      setTimeout(function () { try { ctx.close(); } catch (e) {} }, 1500);
    } catch (e) {}
  }

  function initBreathingPacer() {
    var circle = $("#breath-circle");
    var lbl = $("#breath-timer-lbl");
    var guide = $("#breath-guide-txt");
    var btn = $("#btn-breath-toggle");

    function fmt(s) { return pad2(Math.floor(s / 60)) + ":" + pad2(s % 60); }

    function stopBreath(resetClock) {
      clearInterval(state.breathTimerId);
      clearTimeout(state.breathPhaseTimeout);
      state.breathRunning = false;
      circle.classList.remove("inhale");
      circle.classList.remove("exhale");
      circle.textContent = "Listo";
      btn.textContent = "▶ Iniciar Respiración";
      if (resetClock) {
        state.breathSecLeft = 180;
        lbl.textContent = "Sesión de 03:00 min";
        guide.textContent = "Inhala 4 segundos por la nariz, exhala 4 segundos soltando hombros y cuello.";
      }
    }

    function runCycle() {
      if (!state.breathRunning) return;
      circle.classList.remove("exhale");
      circle.classList.add("inhale");
      circle.textContent = "Inhala 4s";
      guide.textContent = "Inhala lento y profundo expandiendo el abdomen (4 segundos)...";
      softTone(440);
      state.breathPhaseTimeout = setTimeout(function () {
        if (!state.breathRunning) return;
        circle.classList.remove("inhale");
        circle.classList.add("exhale");
        circle.textContent = "Exhala 4s";
        guide.textContent = "Exhala suave soltando mandíbula, cuello y pecho (4 segundos)...";
        softTone(330);
        state.breathPhaseTimeout = setTimeout(runCycle, 4000);
      }, 4000);
    }

    btn.addEventListener("click", function () {
      if (state.breathRunning) {
        stopBreath(false);
        return;
      }
      state.breathRunning = true;
      btn.textContent = "⏸ Pausar";
      runCycle();
      state.breathTimerId = setInterval(function () {
        state.breathSecLeft--;
        lbl.textContent = "Tiempo restante: " + fmt(Math.max(0, state.breathSecLeft));
        if (state.breathSecLeft <= 0) {
          stopBreath(true);
          softTone(528);
          toast("¡Regulación respiratoria completada!");
        }
      }, 1000);
    });

    $("#btn-breath-reset").addEventListener("click", function () { stopBreath(true); });
  }

  function initMomentumAndDecisions() {
    function syncUi() {
      $("#streak-count-val").textContent = state.streak.count + " ★";
      $("#streak-last-lbl").textContent =
        state.streak.lastDate === todayKey()
          ? "✓ Estrella de hoy registrada. ¡No rompas tu racha mañana!"
          : "Marca tu estrella al completar una acción positiva hoy.";
      $("#dec-today-val").textContent = String(state.decisions.count);
      $("#dec-goal-val").textContent = String(state.decisions.goal);
      updateStats();
    }

    $("#btn-add-star").addEventListener("click", function () {
      var today = todayKey();
      if (state.streak.lastDate === today) {
        toast("Ya registraste tu estrella de hoy. ¡Sigue así mañana!");
        return;
      }
      state.streak.count += 1;
      state.streak.lastDate = today;
      Store.set("cd_streak", state.streak);
      syncUi();
      toast("¡Estrella #" + state.streak.count + " ganada! Tu racha crece.");
    });

    $("#btn-add-dec").addEventListener("click", function () {
      state.decisions.count += 1;
      Store.set("cd_decisions", state.decisions);
      syncUi();
      if (state.decisions.count === state.decisions.goal) {
        toast("¡Meta de " + state.decisions.goal + " decisiones firmes cumplida hoy!");
      }
    });

    $("#btn-toggle-dec-goal").addEventListener("click", function () {
      state.decisions.goal = state.decisions.goal === 10 ? 20 : 10;
      Store.set("cd_decisions", state.decisions);
      syncUi();
      toast("Meta diaria ajustada a " + state.decisions.goal + " decisiones");
    });

    syncUi();
  }

  function initLabJournal() {
    var sel = $("#lab-template");
    var promptBox = $("#lab-prompts-box");
    var contentEl = $("#lab-content");
    var titleEl = $("#lab-title");

    function loadTpl(forceText) {
      var tpl = LAB_TEMPLATES[sel.value];
      promptBox.textContent = tpl.guia;
      if (forceText || !contentEl.value.trim()) contentEl.value = tpl.prefijo;
    }
    sel.addEventListener("change", function () { loadTpl(true); });
    loadTpl(true);

    function formatCurrentText() {
      var heading = sel.options[sel.selectedIndex].text;
      var t = titleEl.value.trim() || "Registro práctico";
      return "*" + heading + "*\n_" + t + "_\n\n" + contentEl.value.trim();
    }

    $("#btn-lab-save").addEventListener("click", function () {
      if (!contentEl.value.trim()) {
        toast("Completa la ficha antes de guardar");
        return;
      }
      state.notes.unshift({
        id: Date.now(),
        fecha: new Date().toLocaleDateString("es-EC"),
        tipo: sel.options[sel.selectedIndex].text,
        titulo: titleEl.value.trim() || "Ficha personal",
        texto: contentEl.value.trim()
      });
      Store.set("cd_notes", state.notes);
      titleEl.value = "";
      renderSavedNotes();
      toast("Ficha guardada en tu dispositivo");
    });

    $("#btn-lab-copy").addEventListener("click", function () {
      copyToClipboard(formatCurrentText(), function () {
        toast("Ficha copiada al portapapeles");
      });
    });

    $("#btn-lab-wa").addEventListener("click", function () {
      window.open("https://wa.me/?text=" + encodeURIComponent(formatCurrentText()), "_blank", "noopener");
    });

    renderSavedNotes();
  }

  function renderSavedNotes() {
    $("#saved-notes-count").textContent = String(state.notes.length);
    var list = $("#saved-notes-list");
    if (!state.notes.length) {
      list.innerHTML = '<p class="helper-note">Tus fichas se almacenan localmente en tu navegador con privacidad total.</p>';
      return;
    }
    list.innerHTML = state.notes
      .map(function (n) {
        return (
          '<div class="neu-inset saved-note-item">' +
            '<div style="display:flex;justify-content:space-between;gap:0.5rem">' +
              '<strong style="font-size:0.9rem">' + escapeHtml(n.titulo) + "</strong>" +
              '<small style="color:var(--text-muted)">' + escapeHtml(n.fecha) + "</small>" +
            "</div>" +
            '<small style="color:var(--accent);display:block;margin-bottom:0.35rem">' + escapeHtml(n.tipo) + "</small>" +
            '<p style="white-space:pre-wrap;margin:0 0 0.55rem;font-size:0.86rem">' + escapeHtml(n.texto) + "</p>" +
            '<button type="button" class="pill-btn neu-btn" data-del-note="' + n.id + '">Eliminar</button>' +
          "</div>"
        );
      })
      .join("");

    $$("#saved-notes-list [data-del-note]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var delId = String(btn.getAttribute("data-del-note"));
        state.notes = state.notes.filter(function (n) { return String(n.id) !== delId; });
        Store.set("cd_notes", state.notes);
        renderSavedNotes();
      });
    });
  }

  function initSosCompass() {
    var modal = $("#modal-sos");
    var grid = $("#sos-buttons");
    var resp = $("#sos-response");

    function showProtocol(p) {
      $$("#sos-buttons button").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-sos") === p.id); });
      resp.innerHTML =
        '<h3 style="margin:0 0 0.55rem;font-size:1.05rem">' + escapeHtml(p.label) + "</h3>" +
        "<p><strong>1. Regulación Fisiológica:</strong> " + escapeHtml(p.fisiologia) + "</p>" +
        "<p><strong>2. Reencuadre Cognitivo:</strong> " + escapeHtml(p.reencuadre) + "</p>" +
        '<div class="perla-box"><strong>3. Acción Inmediata (20s):</strong> ' + escapeHtml(p.accion) + "</div>";
    }

    grid.innerHTML = SOS_PROTOCOLS.map(function (p) {
      return '<button type="button" class="neu-btn" data-sos="' + escapeHtml(p.id) + '">' + escapeHtml(p.label) + "</button>";
    }).join("");

    $$("#sos-buttons [data-sos]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-sos");
        var found = SOS_PROTOCOLS.find(function (x) { return x.id === id; });
        if (found) showProtocol(found);
      });
    });
    showProtocol(SOS_PROTOCOLS[0]);

    function openSos() { modal.classList.remove("hidden"); }
    function closeSos() { modal.classList.add("hidden"); }
    $("#btn-sos-fab").addEventListener("click", openSos);
    $("#btn-hero-sos").addEventListener("click", openSos);
    $("#btn-close-sos").addEventListener("click", closeSos);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeSos(); });
  }

  function initPwaInstaller() {
    var installBtn = $("#btn-install");
    var iosModal = $("#modal-ios");
    var isStandalone =
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true;

    if (isStandalone) {
      installBtn.classList.add("hidden");
    }

    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      installBtn.classList.remove("hidden");
    });

    installBtn.addEventListener("click", function () {
      if (state.deferredInstallPrompt) {
        state.deferredInstallPrompt.prompt();
        state.deferredInstallPrompt.userChoice.then(function () {
          state.deferredInstallPrompt = null;
        });
      } else {
        iosModal.classList.remove("hidden");
      }
    });

    $("#btn-close-ios").addEventListener("click", function () { iosModal.classList.add("hidden"); });
    iosModal.addEventListener("click", function (e) { if (e.target === iosModal) iosModal.classList.add("hidden"); });

    if (window.location.protocol.indexOf("http") === 0 && window.location.pathname.slice(-11) === "/index.html") {
      try {
        var cleanPath = window.location.pathname.slice(0, -10) + window.location.search + window.location.hash;
        window.history.replaceState(null, "", cleanPath);
      } catch (e) {}
    }

    if ("serviceWorker" in navigator && window.location.protocol.indexOf("http") === 0) {
      var hadController = !!navigator.serviceWorker.controller;
      var refreshingSw = false;
      navigator.serviceWorker.addEventListener("controllerchange", function () {
        if (!hadController || refreshingSw) return;
        refreshingSw = true;
        window.location.reload();
      });
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("./sw.js").then(function (reg) {
          if (reg && reg.update) reg.update();
        }).catch(function () {});
      });
    }
  }

  function bindInteractiveControls() {
    $$("#practicas-filter [data-pcat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.practicaCat = btn.getAttribute("data-pcat");
        $$("#practicas-filter [data-pcat]").forEach(function (b) { b.classList.toggle("active", b === btn); });
        renderPracticas();
      });
    });

    $$("#leitner-filters [data-lfilter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.leitnerFilter = btn.getAttribute("data-lfilter");
        state.cardIndex = 0;
        state.cardFlipped = false;
        $$("#leitner-filters [data-lfilter]").forEach(function (b) { b.classList.toggle("active", b === btn); });
        renderFlashcards();
      });
    });

    $("#btn-slide-prev").addEventListener("click", function () { goToSlide(-1); });
    $("#btn-slide-next").addEventListener("click", function () { goToSlide(1); });

    $("#mindmap-select").addEventListener("change", renderMindmap);
    $("#btn-map-in").addEventListener("click", function () {
      state.mapZoom = Math.min(1.5, Number((state.mapZoom + 0.15).toFixed(2)));
      $("#mindmap-canvas").style.transform = "scale(" + state.mapZoom + ")";
      $("#btn-map-reset").textContent = Math.round(state.mapZoom * 100) + "%";
    });
    $("#btn-map-out").addEventListener("click", function () {
      state.mapZoom = Math.max(0.7, Number((state.mapZoom - 0.15).toFixed(2)));
      $("#mindmap-canvas").style.transform = "scale(" + state.mapZoom + ")";
      $("#btn-map-reset").textContent = Math.round(state.mapZoom * 100) + "%";
    });
    $("#btn-map-reset").addEventListener("click", function () {
      state.mapZoom = 1;
      $("#mindmap-canvas").style.transform = "scale(1)";
      $("#btn-map-reset").textContent = "100%";
    });
    $("#btn-map-expand").addEventListener("click", function () {
      state.mapExpandAll = !state.mapExpandAll;
      $("#btn-map-expand").textContent = state.mapExpandAll ? "Contraer" : "Expandir";
      renderMindmap();
    });

    $$("[data-qmode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.quizMode = btn.getAttribute("data-qmode");
        $$("[data-qmode]").forEach(function (b) { b.classList.toggle("active", b === btn); });
        startQuiz();
      });
    });
    $("#btn-start-quiz").addEventListener("click", startQuiz);
  }

  function renderAllContent() {
    renderChaptersStatus();
    renderTemario();
    renderPracticas();
    renderGlosario();
    renderFlashcards();
    renderSlides();
    populateMindmapSelect();
    renderMindmap();
    renderQuizHistory();
    updateStats();
  }

  function bootApp() {
    if (bootApp._ran) return;
    bootApp._ran = true;
    state.chapters = (window.PWA_CHAPTERS || []).slice().sort(function (a, b) { return Number(a.id) - Number(b.id); });
    initPrefs();
    initNavigation();
    initGlobalSearch();
    initAudioAndNarrator();
    initBreathingPacer();
    initMomentumAndDecisions();
    initLabJournal();
    initSosCompass();
    initPwaInstaller();
    bindInteractiveControls();
    renderChapterPills();
    renderAllContent();
    startQuiz();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootApp);
  } else {
    bootApp();
  }
})();
