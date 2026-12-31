(function () {
  var L = window.AvanzaLogic;
  var app = document.getElementById("app");
  var db = null;
  var rev = 0;
  var mode = "local";
  var stack = [{ name: "day" }];
  var draft = null;
  var resume = null;
  var dayDraft = null;
  var ui = { menu: false, shopTab: "venta", fabOpen: false, stockFilter: "Todos", histFilter: "Todos", histMode: "grafica", histLimit: 20, cashMovesLimit: 30, loyaltyFilter: "Todos", loyaltyCronoMode: "semana", loyaltyWeekStart: "", loyaltyMonth: "", loyaltyDay: "", q: "", error: "", showLater: false, catalogLine: "", catalogItem: "", editFor: "", editLine: "", editItem: "", countryOpen: false, bankOpen: false, phrase: null, phraseTyped: false, clientOpen: { datos: false, ventas: false, cobrar: false }, clientMoves: { salesLimit: 20, paysLimit: 20, rangeOpen: false, from: "", to: "", active: false }, edu: "hoy", eduOverlay: null, eduExpand: "", eduReader: false, eduAudio: false, eduAudioPlaying: false, eduEventId: "", eduEventsOpen: false, eduAutoQuote: "", adminTab: "home", adminDay: "", adminMonth: "", adminEduPane: "", adminDayEdit: "", adminBookTarget: "actual", adminEventForm: false, adminBookPaste: "", adminNextPaste: "", adminPageEdit: -1, adminEventId: "", adminEventImages: [], adminEventDraft: null, adminBookQuery: "", adminBookHits: [], adminBookBusy: false, adminBookNote: "", adminBookFocus: false, adminBookCaret: 0, adminPickedTitle: "", adminPickedAuthor: "" };
  ui.adminClubForm = false;
  ui.adminClubId = "";
  ui.adminClubImage = "";
  ui.adminClubDraft = null;
  ui.leadExpand = "";
  ui.leadNetOpen = "";
  ui.leadInviteNote = "";
  ui.accountOpen = false;
  ui.accountStep = "login";
  ui.accountCode = "";
  ui.accountPhone = "";
  ui.accountPass = "";
  ui.accountNote = "";
  ui.accountBusy = false;
  ui.accountOwner = "";
  ui.accountBusiness = "";
  ui.accountCountry = "";
  ui.accountGender = "";
  ui.accountForgot = false;
  ui.accountRecoverPass = "";
  ui.adminAccountId = "";
  ui.adminCuentas = {};
  ui.adminCuentasBusy = false;
  ui.adminCuentaNote = "";
  ui.adminCuentaUserDraft = null;
  ui.adminCuentaPassDraft = null;
  ui.adminSolicitudes = [];
  ui.adminSolicitudId = "";
  ui.adminSolicitudNote = "";
  ui.accountSponsor = "";
  ui.accountRequestName = "";
  var leadSaveTimer = 0;
  var dirtyPeople = {};
  var NET_KEY = "n21-net-id";
  var BONUS_PV = [
    { pv: 10000, pct: 21 },
    { pv: 7000, pct: 18 },
    { pv: 4000, pct: 15 },
    { pv: 2400, pct: 12 },
    { pv: 1200, pct: 9 },
    { pv: 600, pct: 6 },
    { pv: 300, pct: 3 },
  ];
  var eduSpotifyApi = null;
  var eduSpotifyCtrl = null;
  var eduSpotifyUri = "";
  var eduAudioCtx = null;
  var eduAnalyser = null;
  var eduWaveRaf = 0;
  var loyaltyNotifyTimers = [];
  var portalPassed = false;
  var typeTimer = 0;
  var netFrame = 0;
  var rimFrame = 0;
  var COUNTRIES = [
    { id: "AR", name: "Argentina", currency: "ARS" },
    { id: "BO", name: "Bolivia", currency: "BOB" },
    { id: "BR", name: "Brasil", currency: "BRL" },
    { id: "CL", name: "Chile", currency: "CLP" },
    { id: "CO", name: "Colombia", currency: "COP", ready: true },
    { id: "CR", name: "Costa Rica", currency: "CRC" },
    { id: "EC", name: "Ecuador", currency: "USD" },
    { id: "SV", name: "El Salvador", currency: "USD" },
    { id: "GT", name: "Guatemala", currency: "GTQ" },
    { id: "HN", name: "Honduras", currency: "HNL" },
    { id: "MX", name: "México", currency: "MXN" },
    { id: "NI", name: "Nicaragua", currency: "NIO" },
    { id: "PA", name: "Panamá", currency: "USD" },
    { id: "PY", name: "Paraguay", currency: "PYG" },
    { id: "PE", name: "Perú", currency: "PEN" },
    { id: "DO", name: "República Dominicana", currency: "DOP" },
    { id: "UY", name: "Uruguay", currency: "UYU" },
  ];
  // Fletes Amway por país (referencia pública LATAM). Solo se fijan valores verificados; no inventar.
  // CO empresario, envío estándar: $25.199 si la orden no llega a 350 PV (vigente feb 2026).
  var AMWAY_SHIPPING = {
    CO: { standard: 25199, freePv: 350, hint: "Referencia Amway CO (empresario): $25.199 si la orden no llega a 350 PV. Editable si tu factura dice otro valor." },
  };
  var BANKS = [
    { id: "efectivo", name: "Efectivo", color: "#1f6b4a", color2: "#2f9e6d", letter: "$" },
    { id: "nequi", name: "Nequi", color: "#200020", color2: "#da0081", letter: "N" },
    { id: "daviplata", name: "Daviplata", color: "#ed1c24", color2: "#ff6b6b", letter: "D" },
    { id: "bancolombia", name: "Bancolombia", color: "#fdcb04", color2: "#1a1a1a", letter: "B", dark: true },
    { id: "davivienda", name: "Davivienda", color: "#ed1c24", color2: "#b01018", letter: "Dv" },
    { id: "bogota", name: "Banco de Bogotá", color: "#0033a0", color2: "#0050d0", letter: "BB" },
    { id: "bbva", name: "BBVA", color: "#072146", color2: "#004481", letter: "BBVA" },
    { id: "popular", name: "Banco Popular", color: "#00a3e0", color2: "#0077a8", letter: "BP" },
    { id: "occidente", name: "Banco de Occidente", color: "#e30613", color2: "#9e0410", letter: "BO" },
    { id: "avvillas", name: "AV Villas", color: "#ed1c24", color2: "#f36f21", letter: "AV" },
    { id: "caja-social", name: "Banco Caja Social", color: "#00a651", color2: "#007a3d", letter: "BCS" },
    { id: "agrario", name: "Banco Agrario", color: "#006633", color2: "#99cc33", letter: "BA" },
    { id: "scotiabank", name: "Scotiabank Colpatria", color: "#ec111a", color2: "#d10000", letter: "S" },
    { id: "falabella", name: "Banco Falabella", color: "#70b83b", color2: "#3d7a1f", letter: "F" },
    { id: "itau", name: "Itaú", color: "#ff6200", color2: "#ec7000", letter: "I" },
    { id: "lulo", name: "Lulo Bank", color: "#1d1d1b", color2: "#7cfc00", letter: "L" },
    { id: "nu", name: "Nu", color: "#820ad1", color2: "#9b30ef", letter: "Nu" },
    { id: "rappipay", name: "RappiPay", color: "#ff441f", color2: "#ff7744", letter: "R" },
    { id: "breb", name: "Llave Bre-B", color: "#1aa7c9", color2: "#7ed321", letter: "B" },
    { id: "otro", name: "Otro banco / billetera", color: "#3d5a6c", color2: "#5d7a8c", letter: "?" },
  ];
  var CATALOG = [
    { line: "Nutrición", items: ["Daily + 1", "Vive en Sintonía", "Programa NutriHábitos", "Suplementos Dietarios", "Alimentos", "Bebidas Energizantes"] },
    { line: "Cuidado de la Piel", items: ["Limpiadores", "Tónicos", "Sueros y Mascarillas", "Hidratantes", "Cuidado para los Ojos", "Protectores Solares"] },
    { line: "Maquillaje", items: ["Rostro", "Ojos", "Labios"] },
    { line: "Cuidado Personal", items: ["Cabello", "Cuerpo", "Higiene Bucal"] },
    { line: "Hogar", items: ["Lavandería", "Superficies", "Lavaplatos", "Accesorios"] },
    { line: "Otros", items: ["Bolsas y Accesorios", "Otros"] },
    { line: "Promociones", items: ["Paquetes"] },
  ];
  var toastText = "";
  var toastTimer = null;
  var modal = null;
  var statementPreview = null;
  var info = { urls: [] };
  var saving = false;
  var saveQueued = false;
  var authReady = false;
  var cloudUser = null;
  var ignoreCloudRev = 0;
  var catalogPending = false;
  var CATALOG_VERSION = "co-2026-1";
  var loginError = "";

  function route() { return stack[stack.length - 1]; }
  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // Búsqueda flexible: sin tildes ni puntos/espacios (L.C.O. ≈ lco, Vitamina ≈ vitamina).
  function foldSearch(s) {
    var t = String(s || "").toLowerCase();
    try { t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    return t.replace(/[^a-z0-9]+/g, "");
  }
  function textMatch(haystack, needle) {
    var q = foldSearch(needle);
    if (!q) return true;
    return foldSearch(haystack).indexOf(q) >= 0;
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function person() { return (db.settings && db.settings.owner) || (isEntrepreneurView() ? "" : "Charles"); }
  function snap() { return L.snapshot(db, L.todayISO()); }
  function lesson() {
    var list = window.AVANZA_LESSONS || [];
    return list[L.lessonIndex(L.todayISO(), list.length)] || list[0];
  }

  function ensureEdu() {
    if (!db.settings.role) db.settings.role = "admin";
    db.edu = db.edu || {};
    if (!Array.isArray(db.edu.quotes)) db.edu.quotes = [];
    db.edu.schedule = db.edu.schedule || {};
    if (!Array.isArray(db.edu.events)) db.edu.events = [];
    if (!Array.isArray(db.edu.club)) db.edu.club = [];
    if (!Array.isArray(db.edu.audios)) db.edu.audios = [];
    if (!db.edu.audioStart) db.edu.audioStart = L.todayISO();
    (db.edu.events || []).forEach(function (e) {
      if (!e) return;
      if (!Array.isArray(e.images) || !e.images.length) e.images = e.image ? [e.image] : [];
      e.images = e.images.filter(function (src) { return src && String(src).indexOf("data:image") === 0; });
      e.image = e.images[0] || "";
    });
    (db.edu.club || []).forEach(function (rule) {
      if (!rule) return;
      if (rule.image && String(rule.image).indexOf("data:image") !== 0) rule.image = "";
      if (!Array.isArray(rule.weekdays)) rule.weekdays = [];
      rule.weekdays = rule.weekdays.map(Number).filter(function (n) { return n >= 0 && n <= 6; });
      if (rule.mode !== "weekday") rule.mode = "date";
    });
    if (!db.edu.book || typeof db.edu.book !== "object") {
      db.edu.book = { id: "", title: "", author: "", pages: [], startDate: L.todayISO() };
    }
    if (!Array.isArray(db.edu.book.pages)) db.edu.book.pages = [];
    if (!db.edu.book.startDate) db.edu.book.startDate = L.todayISO();
    seedEduBookIfNeeded();
    ensureBookQueue();
    maybeAdvanceEduBook();
    syncQueueCurrentBook();
    ensureNextEduBook();
  }
  function eduEventTypes() {
    return ["Junta de negocio", "Seminario", "Convención", "Masterclass"];
  }
  function eduEventsSorted() {
    ensureEdu();
    var today = L.todayISO();
    var list = (db.edu.events || []).slice();
    var upcoming = [];
    var past = [];
    list.forEach(function (e) {
      if (String(e.date || "") >= today) upcoming.push(e);
      else past.push(e);
    });
    upcoming.sort(function (a, b) {
      return String(a.date || "").localeCompare(String(b.date || ""))
        || String(a.title || "").localeCompare(String(b.title || ""));
    });
    past.sort(function (a, b) {
      return String(b.date || "").localeCompare(String(a.date || ""))
        || String(a.title || "").localeCompare(String(b.title || ""));
    });
    return upcoming.concat(past);
  }
  function eduEventIsPast(ev) {
    var date = String((ev && ev.date) || "");
    return !!date && date < L.todayISO();
  }
  function eduEventsVisible() {
    var list = eduEventsSorted().filter(function (ev) { return !eduEventIsPast(ev); }).concat(eduClubFutureEvents());
    list.sort(function (a, b) {
      return String(a.date || "").localeCompare(String(b.date || ""))
        || String(a.time || "").localeCompare(String(b.time || ""))
        || String(a.title || "").localeCompare(String(b.title || ""));
    });
    return list;
  }
  function eduEventById(id) {
    ensureEdu();
    var found = (db.edu.events || []).filter(function (e) { return e.id === id; })[0] || null;
    return found || eduClubVirtualById(id);
  }
  function eduEventImages(ev) {
    if (!ev) return [];
    if (Array.isArray(ev.images) && ev.images.length) return ev.images.filter(Boolean);
    return ev.image ? [ev.image] : [];
  }
  function eduEventInviteText(ev) {
    if (!ev) return "";
    var lines = [];
    lines.push((ev.type || "Evento") + ": " + (ev.title || "Reunión"));
    lines.push(eduShortDate(ev.date || "") + (ev.time ? " · " + ev.time : "") + (ev.place ? " · " + ev.place : ""));
    if (ev.note) lines.push(ev.note);
    var zoom = safeUrl(ev.zoomUrl);
    if (zoom) {
      lines.push("Zoom: " + zoom);
      if (ev.zoomCode) lines.push("Código: " + ev.zoomCode);
    }
    var youtube = safeUrl(ev.youtubeUrl);
    if (youtube) lines.push("YouTube: " + youtube);
    var other = safeUrl(ev.otherUrl);
    if (other) lines.push("Enlace: " + other);
    lines.push("¡Te invito a participar!");
    return lines.join("\n");
  }
  function eduClubWeekdayName(n) {
    return ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][Number(n)] || "";
  }
  function eduIsoWeekday(iso) {
    var p = String(iso || "").split("-");
    if (p.length < 3) return -1;
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])).getDay();
  }
  function eduClubRules() {
    ensureEdu();
    return db.edu.club || [];
  }
  function eduClubRuleMatches(rule, iso) {
    if (!rule || !iso) return false;
    var from = String(rule.activeFrom || "");
    if (from && iso < from) return false;
    if (rule.mode === "weekday") {
      var days = Array.isArray(rule.weekdays) ? rule.weekdays : [];
      return days.indexOf(eduIsoWeekday(iso)) >= 0;
    }
    return String(rule.date || "") === iso;
  }
  function eduClubMeetingsOn(iso) {
    var out = [];
    eduClubRules().forEach(function (rule) {
      if (!rule || !rule.id || !eduClubRuleMatches(rule, iso)) return;
      out.push({
        key: rule.id + ":" + iso,
        ruleId: rule.id,
        date: iso,
        time: rule.time || "",
        image: rule.image || "",
        zoomUrl: rule.zoomUrl || "",
        youtubeUrl: rule.youtubeUrl || "",
        title: "Club de Crecimiento",
      });
    });
    out.sort(function (a, b) { return String(a.time || "").localeCompare(String(b.time || "")); });
    return out;
  }
  function eduClubKeys(iso) {
    return eduClubMeetingsOn(iso).map(function (m) { return m.key; });
  }
  function eduClubMeetingDone(iso, key) {
    var c = (db.checkins || {})[iso] || {};
    var map = c.clubDone && typeof c.clubDone === "object" ? c.clubDone : {};
    return !!map[key];
  }
  function eduDayDone(iso) {
    var keys = eduClubKeys(iso);
    return L.isCheckinDone((db.checkins || {})[iso], keys.length ? keys : false);
  }
  function eduStreak(today) {
    return L.streakCount(db.checkins || {}, today, function (iso) {
      var keys = eduClubKeys(iso);
      return keys.length ? keys : false;
    });
  }
  function eduClubAsEvent(rule, iso) {
    var image = (rule && rule.image) || "";
    return {
      id: "club:" + rule.id + ":" + iso,
      club: true,
      type: "Club de Crecimiento",
      title: "Club de Crecimiento",
      date: iso,
      time: (rule && rule.time) || "",
      place: "",
      image: image,
      images: image ? [image] : [],
      zoomUrl: (rule && rule.zoomUrl) || "",
      youtubeUrl: (rule && rule.youtubeUrl) || "",
      note: "",
    };
  }
  function eduClubFutureEvents() {
    var today = L.todayISO();
    var out = [];
    eduClubRules().forEach(function (rule) {
      if (!rule || !rule.id) return;
      if (rule.mode === "weekday") {
        for (var i = 1; i <= 3; i++) {
          var iso = L.addDays(today, i);
          if (eduClubRuleMatches(rule, iso)) out.push(eduClubAsEvent(rule, iso));
        }
      } else if (String(rule.date || "") > today && eduClubRuleMatches(rule, rule.date)) {
        out.push(eduClubAsEvent(rule, rule.date));
      }
    });
    return out;
  }
  function eduClubVirtualById(id) {
    var raw = String(id || "");
    if (raw.indexOf("club:") !== 0) return null;
    var rest = raw.slice(5);
    var date = rest.slice(-10);
    var ruleId = rest.slice(0, Math.max(0, rest.length - 11));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !ruleId) return null;
    var rule = eduClubRules().filter(function (r) { return r && r.id === ruleId; })[0];
    if (!rule || !eduClubRuleMatches(rule, date)) return null;
    return eduClubAsEvent(rule, date);
  }
  function isZoomUrl(u) {
    var ok = safeUrl(u);
    if (!ok) return false;
    try {
      var host = new URL(ok).hostname.toLowerCase();
      return host === "zoom.us" || host.slice(-8) === ".zoom.us" || host === "zoom.com" || host.slice(-9) === ".zoom.com";
    } catch (e) {
      return false;
    }
  }
  function isYoutubeUrl(u) {
    var ok = safeUrl(u);
    if (!ok) return false;
    try {
      var host = new URL(ok).hostname.toLowerCase().replace(/^www\./, "");
      return host === "youtube.com" || host === "m.youtube.com" || host === "youtu.be" || host === "youtube-nocookie.com";
    } catch (e) {
      return false;
    }
  }
  function clearAdminClubForm() {
    ui.adminClubForm = false;
    ui.adminClubId = "";
    ui.adminClubImage = "";
    ui.adminClubDraft = null;
  }
  function pullAdminClubDraft() {
    if (!document.getElementById("club-time") && !document.getElementById("club-zoom")) return;
    var prev = ui.adminClubDraft || {};
    ui.adminClubDraft = {
      mode: prev.mode === "weekday" ? "weekday" : "date",
      date: ((document.getElementById("club-date") || {}).value || prev.date || "").trim(),
      weekdays: Array.isArray(prev.weekdays) ? prev.weekdays.slice() : [],
      time: ((document.getElementById("club-time") || {}).value || prev.time || "").trim(),
      zoomUrl: ((document.getElementById("club-zoom") || {}).value || prev.zoomUrl || "").trim(),
      youtubeUrl: ((document.getElementById("club-youtube") || {}).value || prev.youtubeUrl || "").trim(),
      activeFrom: prev.activeFrom || "",
    };
  }
  function refreshEduLegacy(iso) {
    var c = eduCheckin(iso);
    if (eduDayDone(iso)) {
      c.read = true;
      c.goalDone = true;
      if (!String(c.goal || "").trim()) c.goal = "Devocional empresarial";
    }
  }
  function markEduClubDone(iso, key) {
    if (!iso || !key) return;
    var c = eduCheckin(iso);
    if (!c.clubDone || typeof c.clubDone !== "object") c.clubDone = {};
    c.clubDone[key] = true;
    refreshEduLegacy(iso);
    persist();
  }
  function pullAdminEventDraft() {
    if (!document.getElementById("ae-title")) return;
    ui.adminEventDraft = {
      type: ((document.getElementById("ae-type") || {}).value || "").trim(),
      title: ((document.getElementById("ae-title") || {}).value || "").trim(),
      date: ((document.getElementById("ae-date") || {}).value || "").trim(),
      place: ((document.getElementById("ae-place") || {}).value || "").trim(),
      zoomUrl: ((document.getElementById("ae-zoom") || {}).value || "").trim(),
      zoomCode: ((document.getElementById("ae-zoom-code") || {}).value || "").trim(),
      otherUrl: ((document.getElementById("ae-other") || {}).value || "").trim(),
      note: ((document.getElementById("ae-note") || {}).value || "").trim(),
    };
  }
  function dataUrlToBlob(dataUrl) {
    var m = String(dataUrl || "").match(/^data:([^;]+);base64,(.+)$/);
    if (!m) return null;
    var bin = atob(m[2]);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: m[1] || "image/jpeg" });
  }

  function expandLessonText(book, lesson, i, total) {
    var idea = (lesson && lesson.idea) || "";
    var title = (lesson && lesson.title) || ("Día " + (i + 1));
    var name = (book && book.title) || "este libro";
    var author = (book && book.author) || "El autor";
    return "Hoy la lectura guiada de «" + name + "» se detiene en «" + title + "». " + author + " deja una idea que conviene leer despacio, porque una lectura de unos ocho minutos no se agota en la primera frase. " + idea + "\n\n"
      + "Para entenderlo mejor, piensa en una escena concreta de tu semana. Puede ser una venta, un gasto, una conversación en casa o una promesa pendiente. La idea de «" + title + "» no pide solo admiración: pide aplicación. Si la dejas únicamente en la mente, mañana se habrá enfriado. Si la bajas a un acto, empieza a formar carácter.\n\n"
      + "Lee otra vez la idea central: " + idea + " Pregúntate qué estorbo aparece cuando intentas vivirla: la prisa, la queja, el gasto impulsivo, la falta de orden o el miedo a empezar. Nombrar el estorbo ya es la mitad del trabajo. La otra mitad es elegir una respuesta pequeña y cumplible antes de que termine el día.\n\n"
      + "No hace falta cambiarlo todo hoy. Hace falta una sola aplicación. Puede ser anotar una cuenta, terminar una tarea, pedir un consejo, guardar una parte de lo ganado o corregir una palabra dicha con prisa. Escríbela si puedes. Lo que no se aterriza se olvida. Esta guía existe para formar hábito, no para adornar la mente.\n\n"
      + "Para que esta lectura alcance unos ocho minutos, detente un momento en «" + title + "». No basta con pasar los ojos por el texto. Vuelve a la idea que más te haya tocado y pregúntate dónde aparece esa misma escena en tu semana: en una venta, en un gasto, en una conversación de casa o en una promesa que todavía no cumples. La lectura guiada sirve cuando baja del libro a la jornada.\n\n"
      + "Después, elige una sola aplicación. No tres. Una. Puede ser anotar un gasto, terminar una tarea, pedir un consejo, guardar una parte de lo ganado o corregir una palabra dicha con prisa. Escríbela si puedes. Lo que no se aterriza se olvida antes de la noche. " + author + " no escribió para adornar la mente, y esta guía tampoco: escribió para formar un hábito. Si hoy sales con una acción clara, la lectura ya empezó a trabajar.\n\n"
      + "Antes de cerrar, vuelve al título «" + title + "» y déjalo un minuto sin prisa. Ese minuto también cuenta. La prisa lee y olvida; la atención lee y transforma. Día " + (i + 1) + " de " + total + " de «" + name + "»: una lectura completa, una idea clara y un paso concreto. Mañana el libro sigue. Hoy te toca esta página.";
  }
  function materializeBook(seed) {
    if (!seed) return null;
    if (Array.isArray(seed.pages) && seed.pages.length) return seed;
    var lessons = Array.isArray(seed.lessons) ? seed.lessons : [];
    return {
      id: seed.id,
      title: seed.title,
      author: seed.author || "",
      guidedVersion: seed.guidedVersion || 1,
      pages: lessons.map(function (lesson, i) {
        return { title: lesson.title || ("Día " + (i + 1)), text: expandLessonText(seed, lesson, i, lessons.length) };
      }),
    };
  }
  var eduCatalogCache = null;
  function eduSeedCatalog() {
    if (eduCatalogCache) return eduCatalogCache;
    var seed = window.N21_EDU_SEED || {};
    var books = Array.isArray(seed.books) && seed.books.length ? seed.books : (seed.defaultBook ? [seed.defaultBook] : []);
    eduCatalogCache = books.map(materializeBook).filter(function (b) { return b && b.pages && b.pages.length; });
    return eduCatalogCache;
  }
  function catalogBookById(id) {
    return eduSeedCatalog().filter(function (b) { return b && b.id === id; })[0] || null;
  }
  function catalogBookFor(book) {
    book = book || {};
    var match = catalogBookById(book.id);
    if (match) return match;
    var id = String(book.id || "");
    var title = String(book.title || "");
    if (id.indexOf("babilonia") === 0 || title.indexOf("Babilonia") >= 0) return eduSeedCatalog()[0] || null;
    return null;
  }
  function packSeedBook(seed, startDate) {
    seed = materializeBook(seed) || seed || {};
    return {
      id: seed.id,
      title: seed.title,
      author: seed.author || "",
      guidedVersion: seed.guidedVersion || 1,
      startDate: startDate || L.todayISO(),
      pages: (seed.pages || []).map(function (p, i) {
        return { i: i, title: p.title || ("Día " + (i + 1)), text: p.text || "" };
      }),
    };
  }
  function nextSeedBook(curId) {
    var books = eduSeedCatalog();
    if (!books.length) return null;
    var i = -1;
    var canon = catalogBookFor({ id: curId, title: (db.edu.book && db.edu.book.id === curId) ? db.edu.book.title : "" });
    var look = (canon && canon.id) || curId;
    for (var n = 0; n < books.length; n++) if (books[n].id === look) i = n;
    return books[(i + 1) % books.length];
  }
  function seedEduBookIfNeeded(force) {
    var catalog = eduSeedCatalog();
    var def = materializeBook((window.N21_EDU_SEED && window.N21_EDU_SEED.defaultBook) || catalog[0]);
    if (!def || !def.pages || !def.pages.length) return;
    var book = db.edu.book;
    var empty = !book.pages.length;
    var match = catalogBookFor(book);
    var replaceJunk = !book.guidedVersion && book.pages.length > 60;
    if (force || empty || replaceJunk) {
      db.edu.book = packSeedBook(def, book.startDate || L.todayISO());
      persist();
      return;
    }
    if (match && (book.id !== match.id || book.guidedVersion !== match.guidedVersion)) {
      db.edu.book = packSeedBook(match, book.startDate || L.todayISO());
      persist();
    }
  }

  function bookIsRead(id) {
    return !!(db.edu.booksRead && db.edu.booksRead[id]);
  }
  function ensureBookQueue() {
    var catalog = eduSeedCatalog();
    var ids = catalog.map(function (b) { return b.id; });
    if (!db.edu.booksRead || typeof db.edu.booksRead !== "object" || Array.isArray(db.edu.booksRead)) db.edu.booksRead = {};
    var queue = Array.isArray(db.edu.bookQueue) ? db.edu.bookQueue.filter(function (id) { return ids.indexOf(id) >= 0; }) : [];
    var cur = catalogBookFor(db.edu.book || {});
    var first = (cur && cur.id) || ids[0];
    if (!queue.length) {
      queue = first ? [first].concat(ids.filter(function (id) { return id !== first; })) : ids.slice();
    } else {
      ids.forEach(function (id) {
        if (queue.indexOf(id) >= 0) return;
        var insertAt = queue.length;
        for (var qi = 0; qi < queue.length; qi++) {
          if (bookIsRead(queue[qi])) { insertAt = qi; break; }
        }
        queue.splice(insertAt, 0, id);
      });
    }
    var changed = JSON.stringify(queue) !== JSON.stringify(db.edu.bookQueue || []);
    db.edu.bookQueue = queue;
    if (changed) persist();
  }
  function queueUnreadIds() {
    return (db.edu.bookQueue || []).filter(function (id) { return !bookIsRead(id); });
  }
  function allQueueBooksRead() {
    var queue = db.edu.bookQueue || [];
    return queue.length > 0 && queue.every(function (id) { return bookIsRead(id); });
  }
  function applyQueueHeadAsCurrent() {
    var queue = db.edu.bookQueue || [];
    if (!queue.length) return;
    if (bookIsRead(queue[0])) delete db.edu.booksRead[queue[0]];
  }
  function syncQueueCurrentBook() {
    var queue = db.edu.bookQueue || [];
    if (allQueueBooksRead()) db.edu.booksRead = {};
    var wantId = queue[0] || queueUnreadIds()[0];
    var seed = catalogBookById(wantId);
    if (!seed) return;
    var cur = db.edu.book || {};
    if (cur.id === seed.id && cur.guidedVersion === seed.guidedVersion && (cur.pages || []).length) return;
    var start = cur.id === seed.id ? (cur.startDate || L.todayISO()) : L.todayISO();
    db.edu.book = packSeedBook(seed, start);
    persist();
  }
  function moveBookToQueueEnd(id) {
    var queue = db.edu.bookQueue || [];
    db.edu.bookQueue = queue.filter(function (x) { return x !== id; }).concat([id]);
  }
  function maybeAdvanceEduBook() {
    var book = db.edu.book || {};
    var pages = book.pages || [];
    if (!pages.length || !book.startDate) return;
    var diff = L.daysBetween(book.startDate, L.todayISO());
    if (diff == null || diff < pages.length) return;
    var doneId = (catalogBookFor(book) || book).id;
    if (doneId) {
      db.edu.booksRead[doneId] = L.todayISO();
      moveBookToQueueEnd(doneId);
    }
    if (allQueueBooksRead()) db.edu.booksRead = {};
    var nextId = (db.edu.bookQueue || [])[0];
    var seed = catalogBookById(nextId);
    if (!seed) return;
    db.edu.book = packSeedBook(seed, L.todayISO());
    persist();
  }
  function ensureNextEduBook() {
    var queue = db.edu.bookQueue || [];
    var nextId = queue[1] || "";
    if (nextId && bookIsRead(nextId)) nextId = queueUnreadIds().filter(function (id) { return id !== queue[0]; })[0] || "";
    var seed = nextId ? catalogBookById(nextId) : null;
    if (!seed) {
      if (db.edu.nextBook) {
        db.edu.nextBook = null;
        db.edu.nextBookName = "";
        persist();
      }
      return;
    }
    var start = nextEduBookStart();
    var next = db.edu.nextBook;
    var same = next && next.id === seed.id && next.guidedVersion === seed.guidedVersion && Array.isArray(next.pages) && next.pages.length;
    if (same) {
      if (next.startDate !== start) {
        next.startDate = start;
        persist();
      }
      return;
    }
    db.edu.nextBook = packSeedBook(seed, start);
    db.edu.nextBookName = seed.title;
    persist();
  }
  function eduBookEnd(book) {
    book = book || {};
    var pages = book.pages || [];
    if (!book.startDate || !pages.length) return "";
    return L.addDays(book.startDate, pages.length - 1) || "";
  }
  function eduBookForDate(iso) {
    ensureEdu();
    var cur = db.edu.book || {};
    var cursor = cur.startDate || L.todayISO();
    if (String(iso) < String(cursor)) return cur;
    var sequence = (db.edu.bookQueue || []).filter(function (id) {
      return id === cur.id || !bookIsRead(id);
    });
    if (!sequence.length) sequence = [cur.id];
    if (sequence[0] !== cur.id) sequence = [cur.id].concat(sequence.filter(function (id) { return id !== cur.id; }));
    for (var i = 0; i < sequence.length; i++) {
      var seed = i === 0 ? cur : catalogBookById(sequence[i]);
      if (!seed) continue;
      var packed = i === 0 ? cur : packSeedBook(seed, cursor);
      var pages = packed.pages || [];
      if (!pages.length) continue;
      var end = L.addDays(cursor, pages.length - 1);
      if (String(iso) >= String(cursor) && String(iso) <= String(end)) {
        packed.startDate = cursor;
        return packed;
      }
      cursor = L.addDays(end, 1);
    }
    return cur;
  }
  function adminMonthKey() {
    if (ui.adminMonth && /^\d{4}-\d{2}$/.test(ui.adminMonth)) return ui.adminMonth;
    return (ui.adminDay || L.todayISO()).slice(0, 7);
  }
  function adminMonthLabel(ym) {
    var months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    var p = String(ym || "").split("-");
    return (months[Number(p[1]) - 1] || "") + " " + (p[0] || "");
  }
  function eduLongDate(iso) {
    var names = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
    var months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    var p = String(iso || "").split("-");
    if (p.length < 3) return iso || "";
    var dt = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return names[dt.getDay()] + ", " + Number(p[2]) + " de " + months[Number(p[1]) - 1];
  }
  function shiftAdminMonth(delta) {
    var ym = adminMonthKey();
    var y = Number(ym.slice(0, 4));
    var m = Number(ym.slice(5, 7)) + delta;
    while (m < 1) { m += 12; y -= 1; }
    while (m > 12) { m -= 12; y += 1; }
    ui.adminMonth = y + "-" + String(m).padStart(2, "0");
  }

  function splitEduTextToPages(raw) {
    var text = String(raw || "").replace(/\r\n/g, "\n").trim();
    if (!text) return [];
    var target = 2900;
    var pages = [];
    function pushPage(chunk) {
      var clean = String(chunk || "").trim();
      if (!clean) return;
      pages.push({ i: pages.length, title: "Día " + (pages.length + 1), text: clean });
    }
    var blocks = text.split(/\n\s*\n/).map(function (b) { return b.trim(); }).filter(Boolean);
    var source = blocks.length >= 3 ? blocks : text.split(/\n+/).map(function (b) { return b.trim(); }).filter(Boolean);
    var buf = "";
    source.forEach(function (part) {
      if (part.length > target * 1.8) {
        if (buf) { pushPage(buf); buf = ""; }
        var words = part.split(/\s+/);
        var line = "";
        words.forEach(function (w) {
          var next = line ? line + " " + w : w;
          if (line && next.length > target) {
            pushPage(line);
            line = w;
          } else line = next;
        });
        if (line) buf = line;
        return;
      }
      var joined = buf ? buf + "\n\n" + part : part;
      if (buf && joined.length > target) {
        pushPage(buf);
        buf = part;
      } else buf = joined;
    });
    if (buf.trim()) pushPage(buf);
    return pages.slice(0, 500);
  }
  function eduPlaylistAudio(iso) {
    ensureEdu();
    var list = db.edu.audios || [];
    if (!list.length) return { url: "", label: "", index: -1 };
    var start = db.edu.audioStart || L.todayISO();
    var diff = L.daysBetween(start, iso || L.todayISO());
    if (diff == null) diff = 0;
    var idx = ((diff % list.length) + list.length) % list.length;
    var item = list[idx] || {};
    return { url: item.url || "", label: item.label || ("Audio " + (idx + 1)), index: idx };
  }
  function cleanGutenbergText(raw) {
    var t = String(raw || "");
    var start = t.search(/\*\*\*\s*START OF (THIS|THE) PROJECT GUTENBERG[\s\S]*?\*\*\*/i);
    if (start >= 0) {
      var nl = t.indexOf("\n", start);
      t = nl >= 0 ? t.slice(nl + 1) : t.slice(start);
    }
    var end = t.search(/\*\*\*\s*END OF (THIS|THE) PROJECT GUTENBERG/i);
    if (end >= 0) t = t.slice(0, end);
    return t.replace(/\r\n/g, "\n").trim();
  }
  function currentEduBookActive() {
    var book = (db.edu && db.edu.book) || {};
    var pages = book.pages || [];
    if (!pages.length || !book.startDate) return false;
    var elapsed = L.daysBetween(book.startDate, L.todayISO());
    return elapsed != null && elapsed >= 0 && elapsed < pages.length;
  }
  function nextEduBookStart() {
    var end = eduBookEnd((db.edu && db.edu.book) || {});
    if (end) {
      var after = L.addDays(end, 1);
      if (after && after >= L.todayISO()) return after;
    }
    return L.todayISO();
  }
  function installEduReadings(meta, rawText, asNext) {
    var text = cleanGutenbergText(rawText) || String(rawText || "").trim();
    var pages = splitEduTextToPages(text);
    if (!pages.length) return 0;
    var pack = {
      id: L.uid("book"),
      title: (meta && meta.title) || "Lectura",
      author: (meta && meta.author) || "",
      startDate: asNext ? nextEduBookStart() : L.todayISO(),
      pages: pages,
      guidedVersion: 1,
    };
    if (asNext) {
      db.edu.nextBook = pack;
      db.edu.nextBookName = pack.title;
    } else {
      db.edu.book = pack;
    }
    persist();
    return pages.length;
  }
  function uniqueUrls(list) {
    var seen = {};
    return (list || []).filter(function (u) {
      u = String(u || "").replace(/^http:\/\//i, "https://");
      if (!u || seen[u]) return false;
      seen[u] = true;
      return true;
    }).map(function (u) { return String(u).replace(/^http:\/\//i, "https://"); });
  }
  function gutenbergTextUrls(id, formats) {
    var urls = [];
    Object.keys(formats || {}).forEach(function (k) {
      if (String(k).indexOf("text/plain") === 0 && formats[k]) urls.push(formats[k]);
    });
    if (id) {
      urls.push("https://www.gutenberg.org/cache/epub/" + id + "/pg" + id + ".txt");
      urls.push("https://www.gutenberg.org/files/" + id + "/" + id + "-0.txt");
      urls.push("https://www.gutenberg.org/ebooks/" + id + ".txt.utf-8");
    }
    return uniqueUrls(urls);
  }
  function fetchFirstText(urls) {
    var i = 0;
    function next() {
      if (i >= urls.length) return Promise.resolve("");
      var url = urls[i++];
      return fetch(url).then(function (res) {
        if (!res.ok) return next();
        return res.text().then(function (txt) {
          var clean = String(txt || "");
          if (clean.length < 1200) return next();
          if (/<html/i.test(clean.slice(0, 200))) return next();
          return clean;
        });
      }).catch(function () { return next(); });
    }
    return next();
  }
  function cleanWikiText(raw) {
    var t = String(raw || "");
    t = t.replace(/\{\{[\s\S]*?\}\}/g, "");
    t = t.replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, "$1");
    t = t.replace(/'{2,}/g, "");
    t = t.replace(/^=+\s*(.*?)\s*=+$/gm, "$1");
    t = t.replace(/<[^>]+>/g, "");
    return t.replace(/\n{3,}/g, "\n\n").trim();
  }
  function pickIaId(ids) {
    return ((ids || []).filter(function (id) {
      id = String(id || "");
      return id && !/^isbn_/i.test(id);
    })[0] || "");
  }
  function wikiApi(lang, params) {
    return fetch("https://" + lang + ".wikisource.org/w/api.php?" + params + "&format=json&origin=*").then(function (r) { return r.json(); });
  }
  function fetchWikiBook(lang, title) {
    lang = lang || "es";
    title = String(title || "").trim();
    if (!title) return Promise.resolve("");
    return wikiApi(lang, "action=parse&prop=wikitext&page=" + encodeURIComponent(title)).then(function (j) {
      var wt = (j.parse && j.parse.wikitext && (j.parse.wikitext["*"] || j.parse.wikitext)) || "";
      return wikiApi(lang, "action=query&list=allpages&aplimit=80&apprefix=" + encodeURIComponent(title + "/")).then(function (q) {
        var pages = ((q.query && q.query.allpages) || []).map(function (p) { return p.title; });
        pages.sort(function (a, b) { return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" }); });
        if (!pages.length) {
          var cleaned = cleanWikiText(wt);
          return cleaned.length >= 1200 ? cleaned : "";
        }
        var texts = [];
        var i = 0;
        function next() {
          if (i >= pages.length) return texts.join("\n\n");
          var page = pages[i++];
          return wikiApi(lang, "action=query&prop=extracts&explaintext=1&titles=" + encodeURIComponent(page)).then(function (ex) {
            var p = Object.keys((ex.query && ex.query.pages) || {}).map(function (k) { return ex.query.pages[k]; })[0] || {};
            if (p.extract) texts.push(p.extract);
            return next();
          }).catch(function () { return next(); });
        }
        return Promise.resolve().then(next).then(function (all) {
          var clean = String(all || "").trim();
          return clean.length >= 1200 ? clean : cleanWikiText(wt);
        });
      });
    }).catch(function () { return ""; });
  }
  function enrichAdminBookHit(hit) {
    hit = hit || {};
    if (hit.wikiTitle || hit.gutenbergId || hit.wikidataId) return Promise.resolve(hit);
    var q = encodeURIComponent(hit.title || "");
    return Promise.all([
      fetch("https://www.wikidata.org/w/api.php?action=wbsearchentities&limit=4&language=es&format=json&origin=*&search=" + q).then(function (r) { return r.json(); }).catch(function () { return { search: [] }; }),
      fetch("https://www.wikidata.org/w/api.php?action=wbsearchentities&limit=4&language=en&format=json&origin=*&search=" + q).then(function (r) { return r.json(); }).catch(function () { return { search: [] }; }),
      wikiApi("es", "action=query&list=search&srlimit=4&srsearch=" + q).catch(function () { return { query: { search: [] } }; }),
      wikiApi("en", "action=query&list=search&srlimit=4&srsearch=" + q).catch(function () { return { query: { search: [] } }; }),
    ]).then(function (pack) {
      var wd = ((pack[0] && pack[0].search) || []).concat((pack[1] && pack[1].search) || [])[0];
      if (wd && wd.id) hit.wikidataId = wd.id;
      var wsEs = (((pack[2] && pack[2].query) || {}).search || [])[0];
      var wsEn = (((pack[3] && pack[3].query) || {}).search || [])[0];
      if (wsEs && wsEs.title) { hit.wikiLang = "es"; hit.wikiTitle = wsEs.title; }
      else if (wsEn && wsEn.title) { hit.wikiLang = "en"; hit.wikiTitle = wsEn.title; }
      if (!hit.wikidataId) return hit;
      return fetch("https://www.wikidata.org/w/api.php?action=wbgetentities&props=claims|sitelinks&format=json&origin=*&ids=" + encodeURIComponent(hit.wikidataId)).then(function (r) { return r.json(); }).then(function (data) {
        var ent = data.entities && data.entities[hit.wikidataId];
        if (!ent) return hit;
        var gid = (((ent.claims || {}).P2034 || [])[0] || {}).mainsnak;
        if (gid && gid.datavalue) hit.gutenbergId = gid.datavalue.value;
        var sl = ent.sitelinks || {};
        if (sl.eswikisource) { hit.wikiLang = "es"; hit.wikiTitle = sl.eswikisource.title; }
        else if (sl.enwikisource) { hit.wikiLang = "en"; hit.wikiTitle = sl.enwikisource.title; }
        hit.free = !!(hit.gutenbergId || hit.wikiTitle || hit.ia);
        return hit;
      }).catch(function () { return hit; });
    });
  }
  function fetchAdminBookText(hit) {
    hit = hit || {};
    var jobs = [];
    if (hit.gutenbergId) {
      jobs.push(fetchFirstText(gutenbergTextUrls(hit.gutenbergId, hit.formats)));
    }
    if (hit.wikiTitle) jobs.push(fetchWikiBook(hit.wikiLang || "es", hit.wikiTitle));
    if (hit.ia) {
      jobs.push(fetchFirstText([
        "https://archive.org/download/" + hit.ia + "/" + hit.ia + "_djvu.txt",
        "https://archive.org/stream/" + hit.ia + "/" + hit.ia + "_djvu.txt",
      ]));
    }
    return jobs.reduce(function (chain, job) {
      return chain.then(function (txt) { return txt || job; });
    }, Promise.resolve(""));
  }
  function searchAdminBooks(q) {
    q = String(q || "").trim();
    ui.adminBookQuery = q;
    ui.adminBookHits = ui.adminBookHits || [];
    if (q.length < 2) {
      ui.adminBookBusy = false;
      ui.adminBookHits = [];
      ui.adminBookNote = "";
      ui.adminBookFocus = true;
      render();
      return;
    }
    ui.adminBookBusy = true;
    ui.adminBookNote = "";
    ui.adminBookFocus = true;
    render();
    var token = (ui.adminBookToken = (ui.adminBookToken || 0) + 1);
    var qq = encodeURIComponent(q);
    Promise.all([
      fetch("https://openlibrary.org/search.json?limit=8&q=" + qq).then(function (r) { return r.json(); }).catch(function () { return { docs: [] }; }),
      fetch("https://www.wikidata.org/w/api.php?action=wbsearchentities&limit=5&language=es&format=json&origin=*&search=" + qq).then(function (r) { return r.json(); }).catch(function () { return { search: [] }; }),
      fetch("https://www.wikidata.org/w/api.php?action=wbsearchentities&limit=5&language=en&format=json&origin=*&search=" + qq).then(function (r) { return r.json(); }).catch(function () { return { search: [] }; }),
      wikiApi("es", "action=query&list=search&srlimit=5&srsearch=" + qq).catch(function () { return { query: { search: [] } }; }),
      wikiApi("en", "action=query&list=search&srlimit=5&srsearch=" + qq).catch(function () { return { query: { search: [] } }; }),
      fetch("https://gutendex.com/books/?search=" + qq).then(function (r) { return r.ok ? r.json() : { results: [] }; }).catch(function () { return { results: [] }; }),
    ]).then(function (pack) {
      if (token !== ui.adminBookToken) return;
      var hits = [];
      var seen = {};
      function addHit(item) {
        var title = item.title || "Libro";
        var key = title.toLowerCase();
        if (seen[key]) return;
        seen[key] = true;
        hits.push(item);
      }
      ((pack[5] && pack[5].results) || []).slice(0, 5).forEach(function (b) {
        addHit({
          title: b.title || "Libro",
          author: ((b.authors || [])[0] && b.authors[0].name) || "",
          free: b.copyright === false,
          gutenbergId: b.copyright === false ? (b.id || "") : "",
          ia: "",
        });
      });
      (((pack[3] && pack[3].query) || {}).search || []).concat((((pack[4] && pack[4].query) || {}).search || [])).forEach(function (s, idx) {
        if ((s.wordcount || 0) < 400 && (s.size || 0) < 2500) return;
        addHit({
          title: s.title || "Libro",
          author: "",
          free: true,
          wikiLang: idx < ((((pack[3] && pack[3].query) || {}).search || []).length) ? "es" : "en",
          wikiTitle: s.title,
        });
      });
      ((pack[1] && pack[1].search) || []).concat((pack[2] && pack[2].search) || []).forEach(function (s) {
        addHit({
          title: s.label || s.title || "Libro",
          author: s.description || "",
          free: true,
          wikidataId: s.id || "",
        });
      });
      ((pack[0] && pack[0].docs) || []).slice(0, 8).forEach(function (d) {
        var ia = d.ebook_access === "public" ? pickIaId(d.ia) : "";
        addHit({
          title: d.title || "Libro",
          author: (d.author_name && d.author_name[0]) || "",
          free: !!(ia || d.has_fulltext),
          ia: ia,
        });
      });
      ui.adminBookBusy = false;
      ui.adminBookHits = hits.slice(0, 10);
      ui.adminBookNote = hits.length ? "" : "No encontré ese título. Prueba otro nombre o pega el texto.";
      ui.adminBookFocus = true;
      render();
    }).catch(function () {
      if (token !== ui.adminBookToken) return;
      ui.adminBookBusy = false;
      ui.adminBookNote = "No pude buscar ahora. Pega el texto o carga el archivo.";
      ui.adminBookFocus = true;
      render();
    });
  }
  function pickAdminBook(i) {
    var hit = (ui.adminBookHits || [])[Number(i)];
    if (!hit) return;
    ui.adminPickedTitle = hit.title || "";
    ui.adminPickedAuthor = hit.author || "";
    ui.adminBookQuery = hit.title || ui.adminBookQuery;
    ui.adminBookBusy = true;
    ui.adminBookNote = "Armando lecturas de «" + hit.title + "»…";
    render();
    enrichAdminBookHit(hit).then(function (ready) {
      return fetchAdminBookText(ready).then(function (txt) { return { hit: ready, txt: txt }; });
    }).then(function (res) {
      ui.adminBookBusy = false;
      var txt = res.txt || "";
      var ready = res.hit || hit;
      if (!txt) {
        ui.adminBookNote = "Encontré «" + (ready.title || hit.title) + "». No hay texto libre para descargar. Pégalo o carga el archivo y armo las lecturas.";
        render();
        return;
      }
      var asNext = currentEduBookActive();
      var n = installEduReadings({ title: ready.title || hit.title, author: ready.author || hit.author }, txt, asNext);
      if (!n) {
        ui.adminBookNote = "El texto llegó vacío o muy corto. Pega el libro y armo las lecturas.";
        render();
        return;
      }
      ui.adminNextPaste = "";
      ui.adminBookNote = asNext
        ? ("Siguiente libro listo: " + n + " lecturas diarias, desde " + eduShortDate(nextEduBookStart()) + ".")
        : ("Libro listo: " + n + " lecturas diarias.");
      toast(n + " lecturas diarias armadas.");
      render();
    }).catch(function () {
      ui.adminBookBusy = false;
      ui.adminBookNote = "No pude bajar el texto. Pégalo o carga el archivo.";
      render();
    });
  }

  function eduSlidesFromText(text) {
    var raw = String(text || "").trim();
    if (!raw) return ["Sin texto."];
    var CHUNK = 420;
    var paras = raw.split(/\n+/).map(function (p) { return p.trim(); }).filter(Boolean);
    var slides = [];
    var buf = "";
    function flush() {
      if (buf.trim()) slides.push(buf.trim());
      buf = "";
    }
    paras.forEach(function (p) {
      if (p.length > CHUNK * 1.6) {
        flush();
        var words = p.split(/\s+/);
        var line = "";
        words.forEach(function (w) {
          var t = line ? line + " " + w : w;
          if (line && t.length > CHUNK) {
            slides.push(line);
            line = w;
          } else line = t;
        });
        if (line) slides.push(line);
        return;
      }
      var next = buf ? buf + "\n\n" + p : p;
      if (buf && next.length > CHUNK) {
        flush();
        buf = p;
      } else buf = next;
    });
    flush();
    if (slides.length < 2) {
      // Forzar al menos 2–3 rayitas si el texto es mediano
      if (raw.length > 220) {
        var mid = Math.ceil(raw.length / 2);
        var cut = raw.lastIndexOf(" ", mid);
        if (cut < 80) cut = mid;
        return [raw.slice(0, cut).trim(), raw.slice(cut).trim()].filter(Boolean);
      }
    }
    return slides.length ? slides : [raw];
  }
  function authUserIsAdmin(user) {
    var email = String((user && user.email) || "").toLowerCase();
    return email.indexOf("573212007484@phone.") === 0 || email.indexOf("3212007484@phone.") === 0;
  }
  function isAdmin() {
    if (cloudUser && !cloudUser.isAnonymous && isPhoneAuthUser(cloudUser)) {
      return authUserIsAdmin(cloudUser);
    }
    var netId = "";
    try { netId = localStorage.getItem("n21-net-id") || ""; } catch (e) {}
    if (netId && netId !== "admin") return false;
    return !!(db && db.settings && db.settings.role === "admin");
  }
  function eduQuotePool() {
    var list = window.N21_EDU_QUOTES;
    return (Array.isArray(list) && list.length) ? list : [];
  }
  function eduDayPlan(iso) {
    ensureEdu();
    var date = iso || L.todayISO();
    var sch = db.edu.schedule[date] || {};
    var pool = eduQuotePool();
    var qi = sch.quoteIndex != null ? Number(sch.quoteIndex) : L.lessonIndex(date, Math.max(pool.length, 1));
    if (!(qi >= 0)) qi = 0;
    if (pool.length) qi = qi % pool.length;
    var quote = pool[qi] || { line: "Hoy es un buen día para avanzar.", author: "Network TwentyOne", book: "N21" };
    var book = eduBookForDate(date);
    var pages = book.pages || [];
    var pageIndex = sch.pageIndex != null ? Number(sch.pageIndex) : -1;
    if (pageIndex < 0 && pages.length && book.startDate) {
      var diff = L.daysBetween(book.startDate, date);
      if (diff != null && diff >= 0 && diff < pages.length) pageIndex = diff;
    }
    var page = pageIndex >= 0 && pages[pageIndex] ? pages[pageIndex] : null;
    var theme = sch.theme || (quote.author ? quote.author : "Devocional empresarial");
    return {
      date: date,
      theme: theme,
      quote: quote,
      quoteIndex: qi,
      page: page,
      pageIndex: pageIndex,
      pageLabel: page
        ? ("Lectura del día · " + (pageIndex + 1) + (pages.length ? "/" + pages.length : ""))
        : "Sin lectura del día",
      pageChapter: page && page.title ? page.title : "",
      audioUrl: sch.audioUrl || eduPlaylistAudio(date).url || "",
      audioLabel: sch.audioLabel || eduPlaylistAudio(date).label || "Audio del día",
      bookTitle: book.title || "",
      bookAuthor: book.author || "",
    };
  }
  function eduCheckin(iso) {
    var d = iso || L.todayISO();
    db.checkins[d] = db.checkins[d] || {};
    return db.checkins[d];
  }
  function eduProgress(iso) {
    var c = eduCheckin(iso);
    return {
      quoteSeen: !!c.quoteSeen,
      passageDone: !!c.passageDone,
      audioDone: !!c.audioDone,
    };
  }
  function eduViewDate() {
    return (dayDraft && dayDraft.date) || L.todayISO();
  }
  function setEduFlag(flag, value) {
    var c = eduCheckin(eduViewDate());
    c[flag] = !!value;
    // Compatibilidad con racha legacy
    refreshEduLegacy(eduViewDate());
    persist();
  }
  function spotifyUriFromUrl(raw) {
    var u = safeUrl(raw);
    if (!u) return "";
    try {
      var url = new URL(u);
      var path = url.pathname.replace(/^\/intl-[a-z]{2}\//i, "/").replace(/^\/embed\//i, "/");
      var kind = path.match(/^\/(track|album|playlist|episode|show)\/([A-Za-z0-9]+)/i);
      if (!kind) return "";
      return "spotify:" + kind[1].toLowerCase() + ":" + kind[2];
    } catch (e) {
      return "";
    }
  }
  function ensureSpotifyApi(cb) {
    if (eduSpotifyApi) {
      if (cb) cb(eduSpotifyApi);
      return;
    }
    var prev = window.onSpotifyIframeApiReady;
    window.onSpotifyIframeApiReady = function (API) {
      eduSpotifyApi = API;
      if (typeof prev === "function") try { prev(API); } catch (ePrev) {}
      if (cb) cb(API);
    };
    if (!document.getElementById("spotify-iframe-api")) {
      var s = document.createElement("script");
      s.id = "spotify-iframe-api";
      s.src = "https://open.spotify.com/embed/iframe-api/v1";
      s.async = true;
      document.head.appendChild(s);
    }
  }
  function audioIsDirectFile(raw) {
    var u = safeUrl(raw);
    if (!u) return false;
    return /\.(mp3|m4a|aac|ogg|wav|opus)(\?|#|$)/i.test(u);
  }
  function isSpotifyAudioUrl(raw) {
    var u = safeUrl(raw);
    if (!u) return false;
    try {
      var host = new URL(u).hostname.replace(/^www\./, "");
      return host.indexOf("spotify.com") >= 0 || host === "spotify.link";
    } catch (e) {
      return false;
    }
  }
  function audioEmbedUrl(raw) {
    var u = safeUrl(raw);
    if (!u) return "";
    try {
      var url = new URL(u);
      var host = url.hostname.replace(/^www\./, "");
      if (host.indexOf("spotify.com") >= 0 || host === "spotify.link") {
        var path = url.pathname
          .replace(/^\/intl-[a-z]{2}\//i, "/")
          .replace(/^\/embed\//i, "/");
        var kind = path.match(/^\/(track|album|playlist|episode|show)\/([A-Za-z0-9]+)/i);
        if (!kind) return "";
        // Sin autoplay: Spotify solo reproduce con toque real sobre el embed.
        return "https://open.spotify.com/embed/" + kind[1].toLowerCase() + "/" + kind[2]
          + "?utm_source=generator&theme=0";
      }
      if (host.indexOf("youtube.com") >= 0 || host === "youtu.be" || host.indexOf("music.youtube.com") >= 0) {
        var id = "";
        if (host === "youtu.be") id = url.pathname.replace(/^\//, "").split("/")[0];
        else if (url.searchParams.get("v")) id = url.searchParams.get("v");
        else {
          var m = url.pathname.match(/\/(?:embed|shorts|v|watch)\/([^/?#]+)/);
          if (m) id = m[1];
        }
        if (id) {
          return "https://www.youtube.com/embed/" + encodeURIComponent(id)
            + "?controls=1&rel=0&playsinline=1&modestbranding=1";
        }
      }
    } catch (e) {}
    return "";
  }

  function isMemberPhoneUser() {
    return !!(cloudUser && !cloudUser.isAnonymous && isPhoneAuthUser(cloudUser) && !authUserIsAdmin(cloudUser));
  }
  function localStateKey() {
    if (isMemberPhoneUser()) {
      var memberId = window.__n21BoundPersonId || "";
      if (!memberId || memberId === "admin") {
        try { memberId = localStorage.getItem(NET_KEY) || ""; } catch (e) { memberId = ""; }
      }
      if (memberId && memberId !== "admin") return "avanza-state-v1-" + memberId;
      return "avanza-state-v1-member-pending";
    }
    if (!portalPassed) return "avanza-state-v1";
    var id = viewerPersonId();
    if (id && id !== "admin") return "avanza-state-v1-" + id;
    return "avanza-state-v1";
  }
  function readLocal() {
    try { return JSON.parse(localStorage.getItem(localStateKey()) || "null"); }
    catch (e) { return null; }
  }
  function writeLocal(pack) {
    try { localStorage.setItem(localStateKey(), JSON.stringify(pack)); }
    catch (e) {}
  }
  var PERSONAL_KEYS = ["clients", "sales", "purchases", "consumption", "payments", "debts", "sources", "personal", "cashMoves", "cashWallets", "incomeOrigins", "checkins", "leadGoals", "products"];
  function phoneFromAuthUser(user) {
    var email = String((user && user.email) || "");
    if (email.indexOf("@phone.latribu365.app") < 0) return "";
    return email.split("@")[0] || "";
  }
  function authBoundPersonId() {
    if (!cloudUser || cloudUser.isAnonymous || !isPhoneAuthUser(cloudUser)) return "";
    if (authUserIsAdmin(cloudUser)) return "admin";
    var byUid = netPersonByUid(cloudUser.uid);
    if (byUid && byUid.id) return byUid.id;
    var byEmail = netPersonByEmail(cloudUser.email);
    if (byEmail && byEmail.id) return byEmail.id;
    var digits = phoneFromAuthUser(cloudUser);
    var byPhone = digits ? (netPersonByPhone(digits) || netPersonByPhone("+" + digits)) : null;
    if (byPhone && byPhone.id) return byPhone.id;
    return "";
  }
  function viewerPersonId() {
    if (cloudUser && !cloudUser.isAnonymous && isPhoneAuthUser(cloudUser) && authUserIsAdmin(cloudUser)) {
      if (portalPassed && readNetId() !== "admin") writeNetId("admin");
      window.__n21BoundPersonId = "admin";
      return "admin";
    }
    if (isMemberPhoneUser()) {
      var bound = authBoundPersonId();
      if (bound && bound !== "admin") {
        window.__n21BoundPersonId = bound;
        if (readNetId() !== bound) writeNetId(bound);
        return bound;
      }
      if (window.__n21BoundPersonId && window.__n21BoundPersonId !== "admin") return window.__n21BoundPersonId;
      var memberNet = readNetId();
      if (memberNet && memberNet !== "admin") return memberNet;
      return "";
    }
    if (!portalPassed) return "admin";
    var bound = authBoundPersonId();
    if (bound) {
      if (readNetId() !== bound) writeNetId(bound);
      return bound;
    }
    var id = readNetId();
    if (!id || id === "admin") return "admin";
    return id;
  }
  function isEntrepreneurView() {
    if (isMemberPhoneUser()) return true;
    var id = viewerPersonId();
    return !!(id && id !== "admin");
  }
  function cloneJson(value) {
    return JSON.parse(JSON.stringify(value == null ? null : value));
  }
  function personalSlice(state) {
    var src = state || {};
    var out = { settings: cloneJson(src.settings || {}) };
    PERSONAL_KEYS.forEach(function (key) { out[key] = cloneJson(src[key] == null ? (key === "checkins" || key === "leadGoals" ? {} : []) : src[key]); });
    if (out.settings) {
      out.settings.role = "member";
      delete out.settings.accountsVersion;
    }
    return out;
  }
  function catalogProductsFrom(shared, country) {
    return (shared && Array.isArray(shared.products) ? shared.products : []).map(function (p) {
      var row = cloneJson(p) || {};
      row.stockAdj = 0;
      row.publicPrice = null;
      row.salePrice = null;
      if (country && country !== "CO") row.suggestedPrice = null;
      return row;
    });
  }
  function emptyPersonalBook(shared, profile) {
    var country = (profile && profile.country) || "CO";
    var currency = "COP";
    for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].id === country) currency = COUNTRIES[i].currency;
    return {
      settings: {
        role: "member",
        owner: (profile && profile.owner) || "",
        businessName: (profile && profile.businessName) || "",
        country: country,
        currency: currency,
        amwayCode: (profile && profile.amwayCode) || "",
        ownerPhone: (profile && profile.ownerPhone) || "",
        people: [(profile && profile.owner) || ""],
        activePerson: (profile && profile.owner) || "",
        openingCash: 0,
        openingNequi: 0,
        reorderLeadDays: 5,
        distributorDiscount: (shared && shared.settings && shared.settings.distributorDiscount) || 0,
        pvPoints: 0,
      },
      clients: [],
      sales: [],
      purchases: [],
      consumption: [],
      payments: [],
      debts: [],
      sources: [],
      personal: { openingCash: 0, openingNequi: 0, openingBank: 0, movements: [] },
      cashMoves: [],
      cashWallets: [],
      incomeOrigins: [],
      checkins: {},
      leadGoals: {},
      products: catalogProductsFrom(shared, country),
    };
  }
  function countryCurrency(countryId) {
    var currency = "COP";
    for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].id === countryId) currency = COUNTRIES[i].currency;
    return currency;
  }
  function lockMemberProfile(book, person) {
    var profile = profileFromPerson(person) || {};
    var next = book || emptyPersonalBook(null, profile);
    next.settings = next.settings || {};
    if (profile.owner) next.settings.owner = profile.owner;
    if (profile.businessName) next.settings.businessName = profile.businessName;
    if (profile.amwayCode) next.settings.amwayCode = profile.amwayCode;
    if (profile.gender) next.settings.gender = profile.gender;
    if (profile.ownerPhone) next.settings.ownerPhone = profile.ownerPhone;
    next.settings.photo = profile.photo && String(profile.photo).indexOf("data:image") === 0 ? profile.photo : "";
    if (profile.country) {
      next.settings.country = profile.country;
      next.settings.currency = countryCurrency(profile.country);
      next.settings.ownerCountry = profile.country;
    }
    next.settings.role = "member";
    next.settings.people = [next.settings.owner || ""];
    next.settings.activePerson = next.settings.owner || "";
    return next;
  }
  function adminIdentity() {
    var admin = netPerson("admin") || {};
    return {
      owner: admin.profileName || admin.name || "",
      businessName: admin.businessName || "",
      phone: admin.authPhone || admin.phone || "",
      amwayCode: admin.amwayCode || "",
    };
  }
  function profileLooksLikeAdmin(profile) {
    var admin = adminIdentity();
    var row = profile || {};
    if (!admin.owner || !row.owner) return false;
    if (row.owner !== admin.owner) return false;
    if (admin.businessName && row.businessName && row.businessName !== admin.businessName) return false;
    return true;
  }
  function profileFromBookSafe(book, person) {
    var profile = profileFromBook(book);
    if (!person || person.id === "admin") return profile;
    if (profileLooksLikeAdmin(profile) && !profileLooksLikeAdmin(profileFromPerson(person))) {
      profile.owner = "";
      profile.businessName = "";
    }
    return profile;
  }
  function jimmyPhoneMatch(person) {
    var digits = phoneDigits((person && (person.authPhone || person.phone)) || "");
    return digits === "573122540135" || digits === "3122540135";
  }
  function repairKnownMemberIdentity(person) {
    if (!person || person.id !== "nmxyz14fz796d" || !jimmyPhoneMatch(person)) return false;
    var name = person.profileName || person.name || "";
    var biz = person.businessName || "";
    if (name && name !== "Charles" && biz && biz !== "CYE") return false;
    person.name = "Jimmy Santos";
    person.profileName = "Jimmy Santos";
    person.businessName = "Lexus";
    return true;
  }
  function persistRepairedIdentity(person) {
    if (!repairKnownMemberIdentity(person)) return Promise.resolve(false);
    var email = cloudUser && cloudUser.email;
    var canSave = !!(cloudUser && !cloudUser.isAnonymous && window.AvanzaCloud && window.AvanzaCloud.savePerson
      && (authUserIsAdmin(cloudUser) || personHasUid(person, cloudUser.uid)));
    if (!canSave) return Promise.resolve(true);
    return window.AvanzaCloud.savePerson(person).then(function () { return true; }).catch(function () { return true; });
  }
  function repairNetworkIdentities() {
    var changed = [];
    netPeople().forEach(function (person) {
      if (repairKnownMemberIdentity(person)) changed.push(person);
    });
    return changed;
  }
  function guardMemberIdentity() {
    if (!db || !db.settings || !isEntrepreneurView()) return false;
    var person = netPerson(viewerPersonId());
    if (!person || person.id === "admin") return false;
    repairKnownMemberIdentity(person);
    var admin = adminIdentity();
    var personName = person.profileName || person.name || "";
    var personBiz = person.businessName || "";
    var changed = false;
    var settingsName = db.settings.owner || "";
    var settingsBiz = db.settings.businessName || "";
    var nameLeaked = !!(admin.owner && settingsName === admin.owner && personName && personName !== admin.owner);
    var bizLeaked = !!(admin.businessName && settingsBiz === admin.businessName && personBiz && personBiz !== admin.businessName);
    if ((nameLeaked || !settingsName) && personName) {
      db.settings.owner = personName;
      changed = true;
    }
    if ((bizLeaked || !settingsBiz) && personBiz) {
      db.settings.businessName = personBiz;
      changed = true;
    }
    var ownPhone = person.authPhone || person.phone || "";
    if (ownPhone && (!db.settings.ownerPhone || (admin.phone && db.settings.ownerPhone === admin.phone && ownPhone !== admin.phone))) {
      db.settings.ownerPhone = ownPhone;
      changed = true;
    }
    if (person.amwayCode && db.settings.amwayCode !== person.amwayCode && (!db.settings.amwayCode || nameLeaked)) {
      db.settings.amwayCode = person.amwayCode;
      changed = true;
    }
    if (person.country && !db.settings.country) db.settings.country = person.country;
    db.settings.role = "member";
    db.settings.people = [db.settings.owner || ""];
    db.settings.activePerson = db.settings.owner || "";
    return changed;
  }
  function applyEntrepreneurState(shared, personal) {
    var next = cloneJson(shared || {}) || {};
    var book = personal || emptyPersonalBook(shared, {});
    PERSONAL_KEYS.forEach(function (key) {
      if (book[key] != null) next[key] = cloneJson(book[key]);
      else next[key] = key === "checkins" || key === "leadGoals" ? {} : (key === "personal" ? { openingCash: 0, openingNequi: 0, openingBank: 0, movements: [] } : []);
    });
    next.settings = Object.assign({}, book.settings || {}, { role: "member" });
    if (shared && shared.settings && shared.settings.distributorDiscount != null && next.settings.distributorDiscount == null) {
      next.settings.distributorDiscount = shared.settings.distributorDiscount;
    }
    var adminPhoto = "";
    ((shared && shared.network && shared.network.people) || []).forEach(function (row) {
      if (row && row.id === "admin" && row.photo) adminPhoto = row.photo;
    });
    if (adminPhoto && next.settings.photo === adminPhoto) next.settings.photo = "";
    next.edu = shared && shared.edu ? cloneJson(shared.edu) : next.edu;
    next.network = shared && shared.network ? cloneJson(shared.network) : next.network;
    return next;
  }
  function bookRecordCount(state) {
    var src = state || {};
    return (src.sales || []).length + (src.purchases || []).length + (src.clients || []).length
      + (src.payments || []).length + (src.cashMoves || []).length + (src.consumption || []).length
      + (src.debts || []).length + Object.keys(src.checkins || {}).length;
  }
  function checkinCount(state) {
    return Object.keys((state && state.checkins) || {}).length;
  }
  function leadGoalCount(state) {
    var goals = (state && state.leadGoals) || {};
    return Object.keys(goals).filter(function (planId) {
      var row = goals[planId];
      return row && typeof row === "object" && Object.keys(row).some(function (key) { return row[key] != null && row[key] !== ""; });
    }).length;
  }
  function mergeRecordLists(remoteList, localList) {
    var out = [];
    var seen = {};
    function add(row) {
      if (!row) return;
      var key = row.id ? String(row.id) : JSON.stringify(row);
      if (seen[key]) return;
      seen[key] = true;
      out.push(row);
    }
    (remoteList || []).forEach(add);
    (localList || []).forEach(add);
    return out;
  }
  function mergeBookStates(remoteState, localState) {
    var remote = remoteState ? cloneJson(remoteState) : {};
    var local = localState || {};
    ["clients", "sales", "purchases", "consumption", "payments", "debts", "sources", "cashMoves", "cashWallets", "incomeOrigins", "products"].forEach(function (key) {
      remote[key] = mergeRecordLists(remote[key], local[key]);
    });
    remote.checkins = Object.assign({}, remote.checkins || {});
    Object.keys(local.checkins || {}).forEach(function (iso) {
      remote.checkins[iso] = Object.assign({}, remote.checkins[iso] || {}, local.checkins[iso] || {});
    });
    remote.leadGoals = remote.leadGoals && typeof remote.leadGoals === "object" ? remote.leadGoals : {};
    Object.keys(local.leadGoals || {}).forEach(function (planId) {
      var src = local.leadGoals[planId] && typeof local.leadGoals[planId] === "object" ? local.leadGoals[planId] : {};
      var dest = remote.leadGoals[planId] && typeof remote.leadGoals[planId] === "object" ? remote.leadGoals[planId] : {};
      Object.keys(src).forEach(function (key) {
        if (src[key] == null || src[key] === "") return;
        if (src[key] && typeof src[key] === "object" && !Array.isArray(src[key])) dest[key] = Object.assign({}, dest[key] && typeof dest[key] === "object" ? dest[key] : {}, src[key]);
        else dest[key] = src[key];
      });
      remote.leadGoals[planId] = dest;
    });
    remote.settings = Object.assign({}, local.settings || {}, remote.settings || {});
    if (local.personal && (!remote.personal || !((remote.personal.movements || []).length))) remote.personal = cloneJson(local.personal);
    return remote;
  }
  function readLocalBook(personId) {
    var id = String(personId || "");
    if (!id || id === "admin") return null;
    try { return JSON.parse(localStorage.getItem("avanza-state-v1-" + id) || "null"); }
    catch (e) { return null; }
  }
  function recordIdSet(list) {
    var out = {};
    (list || []).forEach(function (row) {
      if (row && row.id) out[String(row.id)] = true;
    });
    return out;
  }
  function stripCopiedAdminRecords(book, adminState) {
    var next = book || {};
    var admin = adminState || window.__n21SharedAdminSlice || null;
    if (!admin) return { book: next, stripped: false };
    var stripped = false;
    function dropCopied(list, ids) {
      return (list || []).filter(function (row) {
        if (row && row.id && ids[String(row.id)]) {
          stripped = true;
          return false;
        }
        return true;
      });
    }
    next.sales = dropCopied(next.sales, recordIdSet(admin.sales));
    next.purchases = dropCopied(next.purchases, recordIdSet(admin.purchases));
    next.payments = dropCopied(next.payments, recordIdSet(admin.payments));
    var keepClientNames = {};
    (next.sales || []).forEach(function (row) { if (row && row.client) keepClientNames[String(row.client)] = true; });
    (next.payments || []).forEach(function (row) { if (row && row.client) keepClientNames[String(row.client)] = true; });
    next.clients = (next.clients || []).filter(function (row) {
      if (row && row.name && keepClientNames[String(row.name)]) return true;
      if (row && row.id && recordIdSet(admin.clients)[String(row.id)]) {
        stripped = true;
        return false;
      }
      return true;
    });
    next.debts = dropCopied(next.debts, recordIdSet(admin.debts));
    next.cashMoves = dropCopied(next.cashMoves, recordIdSet(admin.cashMoves));
    next.consumption = dropCopied(next.consumption, recordIdSet(admin.consumption));
    next.sources = dropCopied(next.sources, recordIdSet(admin.sources));
    next.cashWallets = dropCopied(next.cashWallets, recordIdSet(admin.cashWallets));
    var adminDays = admin.checkins || {};
    var keptCheckins = {};
    Object.keys(next.checkins || {}).forEach(function (iso) {
      if (adminDays[iso]) {
        stripped = true;
        return;
      }
      keptCheckins[iso] = next.checkins[iso];
    });
    next.checkins = keptCheckins;
    return { book: next, stripped: stripped };
  }
  function isolateMemberBook(book, person) {
    var cleaned = stripCopiedAdminRecords(personalSlice(book || emptyPersonalBook(null, profileFromPerson(person) || {})), window.__n21SharedAdminSlice);
    if (cleaned.stripped) {
      window.__n21BookNeedsUpload = true;
      window.__n21BookNeedsReplace = true;
    }
    return lockMemberProfile(cleaned.book, person);
  }
  function memberOpsResetAt(book) {
    return String((book && book.settings && book.settings.opsResetAt) || "");
  }
  function cloudMemberResetWins(cloud, local) {
    var cloudAt = memberOpsResetAt(cloud);
    return !!(cloudAt && cloudAt !== memberOpsResetAt(local));
  }
  function writeMemberLocalBook(personId, book, dirty) {
    var id = String(personId || "");
    if (!id || id === "admin" || !book) return;
    try {
      localStorage.setItem("avanza-state-v1-" + id, JSON.stringify({ baseRev: 0, state: book, dirty: !!dirty }));
    } catch (e) {}
  }
  function recoverMemberBook(personId, cloudState, person) {
    var localPack = readLocalBook(personId);
    var localState = localPack && localPack.state && localPack.state.settings && localPack.state.settings.role === "member"
      ? personalSlice(localPack.state)
      : null;
    var cloud = cloudState ? personalSlice(cloudState) : null;
    var chosen = cloud;
    if (localState) {
      if (cloud && cloudMemberResetWins(cloud, localState)) {
        chosen = cloud;
        window.__n21BookNeedsUpload = false;
        window.__n21BookNeedsReplace = false;
      } else {
        chosen = cloud ? mergeBookStates(cloud, localState) : localState;
        if (!cloud || localPack.dirty || bookRecordCount(chosen) > bookRecordCount(cloud) || leadGoalCount(chosen) > leadGoalCount(cloud) || checkinCount(chosen) > checkinCount(cloud)) {
          window.__n21BookNeedsUpload = true;
        }
      }
    }
    var next = isolateMemberBook(chosen || emptyPersonalBook(null, profileFromPerson(person) || {}), person);
    if (cloud && localState && cloudMemberResetWins(cloud, localState)) writeMemberLocalBook(personId, next, false);
    return next;
  }
  function bindCloudIdentity() {
    if (!cloudUser || cloudUser.isAnonymous || !isPhoneAuthUser(cloudUser)) {
      return Promise.resolve("");
    }
    if (authUserIsAdmin(cloudUser)) {
      window.__n21BoundPersonId = "admin";
      if (portalPassed) writeNetId("admin");
      return Promise.resolve("admin");
    }
    var phoneDigitsFromMail = phoneFromAuthUser(cloudUser);
    var phoneLooksReal = /^\d{10,15}$/.test(String(phoneDigitsFromMail || ""));
    var job = Promise.resolve(null);
    if (window.AvanzaCloud && window.AvanzaCloud.findPersonByUid) {
      job = window.AvanzaCloud.findPersonByUid(cloudUser.uid);
    }
    return job.then(function (found) {
      if (found || !window.AvanzaCloud || !window.AvanzaCloud.findPersonByEmail) return found;
      return window.AvanzaCloud.findPersonByEmail(cloudUser.email);
    }).then(function (found) {
      if (found || !phoneLooksReal || !window.AvanzaCloud || !window.AvanzaCloud.findPersonByPhone) return found;
      return window.AvanzaCloud.findPersonByPhone(phoneDigitsFromMail);
    }).then(function (person) {
      if (!person || !person.id || person.id === "admin") {
        window.__n21BoundPersonId = "";
        return "";
      }
      window.__n21BoundPersonId = person.id;
      writeNetId(person.id);
      rememberPerson(person);
      return person.id;
    }).catch(function () {
      return window.__n21BoundPersonId || "";
    });
  }
  function loadMemberBook(personId, shared, person) {
    var profile = profileFromPerson(person) || {};
    var fallbackLocal = function () {
      window.__n21BookNeedsUpload = true;
      return recoverMemberBook(personId, null, person);
    };
    if (!personId || personId === "admin") {
      window.__n21BookLoadFailed = false;
      return Promise.resolve(isolateMemberBook(emptyPersonalBook(shared, profile), person));
    }
    if (!window.AvanzaCloud || !window.AvanzaCloud.loadBook) {
      window.__n21BookLoadFailed = false;
      return Promise.resolve(fallbackLocal());
    }
    return window.AvanzaCloud.loadBook(personId).then(function (row) {
      window.__n21BookLoadFailed = false;
      window.__n21BookNeedsUpload = false;
      if (row && row.state) return recoverMemberBook(personId, row.state, person);
      return recoverMemberBook(personId, null, person);
    }).catch(function () {
      window.__n21BookLoadFailed = true;
      return fallbackLocal();
    });
  }
  function profileFromPerson(person) {
    if (!person) return null;
    return {
      owner: person.profileName || person.name || "",
      businessName: person.businessName || "",
      country: person.country || "",
      amwayCode: person.amwayCode || "",
      ownerPhone: person.authPhone || person.phone || "",
      gender: person.gender || "",
      photo: person.photo || "",
    };
  }
  function profileReady(profile) {
    return !!(profile && profile.owner && profile.businessName && profile.country && profile.gender);
  }
  function profileFromBook(book) {
    var st = book && book.settings ? book.settings : {};
    return {
      owner: st.owner || "",
      businessName: st.businessName || "",
      country: st.country || "",
      gender: st.gender || "",
      photo: "",
    };
  }
  function mergeProfile(primary, secondary) {
    var a = primary || {};
    var b = secondary || {};
    return {
      owner: a.owner || b.owner || "",
      businessName: a.businessName || b.businessName || "",
      country: a.country || b.country || "",
      amwayCode: a.amwayCode || b.amwayCode || "",
      ownerPhone: a.ownerPhone || b.ownerPhone || "",
      gender: a.gender || b.gender || "",
      photo: a.photo || b.photo || "",
    };
  }
  function applyProfileToPerson(person, profile) {
    if (!person || !profile) return person;
    if (profile.owner) {
      person.profileName = profile.owner;
      person.name = profile.owner;
    }
    if (profile.businessName) person.businessName = profile.businessName;
    if (profile.country) person.country = profile.country;
    if (profile.gender) person.gender = profile.gender;
    if (profile.photo && String(profile.photo).indexOf("data:image") === 0) person.photo = profile.photo;
    return person;
  }
  var DEVICE_ACCOUNTS_KEY = "n21-device-accounts";
  function readDeviceAccounts() {
    try {
      var rows = JSON.parse(localStorage.getItem(DEVICE_ACCOUNTS_KEY) || "[]");
      return Array.isArray(rows) ? rows.filter(function (row) { return row && row.id; }) : [];
    } catch (e) { return []; }
  }
  function writeDeviceAccounts(rows) {
    try { localStorage.setItem(DEVICE_ACCOUNTS_KEY, JSON.stringify((rows || []).slice(0, 8))); }
    catch (e) {}
  }
  function rememberDeviceAccount(person, user) {
    if (!person || !person.id) return;
    var photo = person.photo || (db && db.settings && db.settings.photo) || "";
    if (String(photo).indexOf("data:image") !== 0) photo = "";
    var phone = person.authPhone || person.phone || ui.accountPhone || "";
    if (person.id === "admin") phone = ADMIN_PHONE;
    var email = "";
    if (user && user.email && String(user.email).indexOf("@phone.latribu365.app") < 0) email = user.email;
    else if (person.authEmail) email = person.authEmail;
    var next = {
      id: person.id,
      name: person.profileName || person.name || (person.id === "admin" ? "Administrador" : "Cuenta"),
      photo: photo,
      gender: person.gender || "",
      phone: phone,
      email: email,
      admin: person.id === "admin",
    };
    var rows = readDeviceAccounts().filter(function (row) { return row.id !== next.id; });
    rows.unshift(next);
    writeDeviceAccounts(rows);
  }
  function isolateAccountPhoto() {
    if (!db || !db.settings) return;
    var person = currentNetPerson();
    if (!person) return;
    var admin = netPerson("admin");
    var adminPhoto = admin && admin.photo ? String(admin.photo) : "";
    var own = person.photo && String(person.photo).indexOf("data:image") === 0 ? String(person.photo) : "";
    var current = db.settings.photo && String(db.settings.photo).indexOf("data:image") === 0 ? String(db.settings.photo) : "";
    if (person.id === "admin") {
      if (own) db.settings.photo = own;
      return;
    }
    if (own && own !== adminPhoto) {
      db.settings.photo = own;
      return;
    }
    if (current && adminPhoto && current === adminPhoto) db.settings.photo = own && own !== adminPhoto ? own : "";
    else if (!own) db.settings.photo = current && current !== adminPhoto ? current : "";
    if (db.settings.photo) person.photo = db.settings.photo;
    else if (person.photo && adminPhoto && person.photo === adminPhoto) person.photo = "";
  }
  function genderIcon(gender) {
    if (gender === "mujer") {
      return '<svg class="gender-ico" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="11" r="5.2" fill="currentColor"/><path d="M7.5 27c1.2-6 4.4-9 8.5-9s7.3 3 8.5 9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
    }
    if (gender === "hombre") {
      return '<svg class="gender-ico" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="10.5" r="5" fill="currentColor"/><path d="M8 27c.8-5.6 3.8-8.4 8-8.4s7.2 2.8 8 8.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
    }
    return '<svg class="gender-ico" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="11" r="5" fill="currentColor"/><path d="M8 27c1-5.8 4-8.6 8-8.6s7 2.8 8 8.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  }
  function personAvatarHtml(person) {
    var photo = person && person.photo;
    if (photo && String(photo).indexOf("data:image") === 0) {
      return '<span class="net-avatar has-photo"><img src="' + esc(photo) + '" alt=""></span>';
    }
    return '<span class="net-avatar">' + genderIcon(person && person.gender) + "</span>";
  }
  function keepLocalEduEdits(localState, remoteState) {
    if (!localState || !remoteState) return remoteState;
    remoteState.edu = remoteState.edu || {};
    if (localState.edu && Array.isArray(localState.edu.events)) remoteState.edu.events = localState.edu.events;
    if (localState.edu && Array.isArray(localState.edu.club)) remoteState.edu.club = localState.edu.club;
    return keepLocalClubProgress(localState, remoteState);
  }
  function recompressDataUrl(src, maxSide, maxChars) {
    return new Promise(function (resolve) {
      if (!src || String(src).indexOf("data:image") !== 0 || src.length <= maxChars) {
        resolve(src || "");
        return;
      }
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(maxSide / img.width, maxSide / img.height, 1);
        var w = Math.max(1, Math.round(img.width * scale));
        var h = Math.max(1, Math.round(img.height * scale));
        var canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        var q = 0.72;
        var url = canvas.toDataURL("image/jpeg", q);
        while (url.length > maxChars && q > 0.4) {
          q -= 0.08;
          url = canvas.toDataURL("image/jpeg", q);
        }
        while (url.length > maxChars && canvas.width > 280) {
          var nextW = Math.max(280, Math.round(canvas.width * 0.82));
          var nextH = Math.max(1, Math.round(canvas.height * (nextW / canvas.width)));
          var smaller = document.createElement("canvas");
          smaller.width = nextW;
          smaller.height = nextH;
          var sctx = smaller.getContext("2d");
          sctx.fillStyle = "#ffffff";
          sctx.fillRect(0, 0, nextW, nextH);
          sctx.drawImage(canvas, 0, 0, nextW, nextH);
          canvas = smaller;
          url = canvas.toDataURL("image/jpeg", 0.58);
        }
        resolve(url.length < src.length ? url : src);
      };
      img.onerror = function () { resolve(src); };
      img.src = src;
    });
  }
  function cloudSharedState(state) {
    try {
      var copy = JSON.parse(JSON.stringify(state || {}));
      if (copy.network && typeof copy.network === "object") {
        copy.network = {
          rootId: copy.network.rootId || "",
          diamondId: copy.network.diamondId || "",
        };
      }
      return copy;
    } catch (e) {
      return state || {};
    }
  }
  function cloudPayloadSize(state) {
    try { return JSON.stringify(cloudSharedState(state)).length; }
    catch (e) { return 0; }
  }
  function shrinkEduImages(state, maxSide, maxChars) {
    var jobs = [];
    var edu = state.edu || {};
    (edu.events || []).forEach(function (ev) {
      if (!ev) return;
      var images = Array.isArray(ev.images) && ev.images.length ? ev.images : (ev.image ? [ev.image] : []);
      images.forEach(function (src, idx) {
        jobs.push(recompressDataUrl(src, maxSide, maxChars).then(function (url) {
          images[idx] = url;
        }));
      });
      ev.images = images;
    });
    (edu.club || []).forEach(function (rule) {
      if (!rule || !rule.image) return;
      jobs.push(recompressDataUrl(rule.image, maxSide, maxChars).then(function (url) {
        rule.image = url;
      }));
    });
    return Promise.all(jobs).then(function () {
      (edu.events || []).forEach(function (ev) {
        if (!ev) return;
        ev.images = (ev.images || []).filter(Boolean);
        ev.image = ev.images[0] || "";
      });
      return true;
    });
  }
  function fitCloudState(state) {
    if (!state || cloudPayloadSize(state) < 860000) return Promise.resolve(false);
    return shrinkEduImages(state, 720, 28000).then(function () {
      if (cloudPayloadSize(state) <= 900000) return true;
      return shrinkEduImages(state, 560, 16000);
    });
  }
  function cloudSaved() {
    var pack = readLocal();
    if (pack && pack.dirty) return false;
    return mode === "cloud" || mode === "server";
  }
  function retryPendingCloudSave() {
    if (!portalPassed || saving || !db) return;
    var pack = readLocal();
    if (!pack || !pack.dirty) return;
    if (!window.AvanzaCloud || !cloudUser || cloudUser.isAnonymous || !isPhoneAuthUser(cloudUser)) return;
    mode = "cloud";
    persist();
  }
  function startCloudSaveWatch() {
    if (startCloudSaveWatch.started) return;
    startCloudSaveWatch.started = true;
    window.addEventListener("online", retryPendingCloudSave);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") retryPendingCloudSave();
    });
    setInterval(retryPendingCloudSave, 15000);
  }
  function keepLocalClubProgress(localState, remoteState) {
    if (!localState || !remoteState) return remoteState;
    var localClub = localState.edu && Array.isArray(localState.edu.club) ? localState.edu.club : [];
    remoteState.edu = remoteState.edu || {};
    if (!Array.isArray(remoteState.edu.club)) remoteState.edu.club = [];
    var have = {};
    remoteState.edu.club.forEach(function (rule) { if (rule && rule.id) have[rule.id] = true; });
    localClub.forEach(function (rule) {
      if (rule && rule.id && !have[rule.id]) remoteState.edu.club.push(rule);
    });
    var localChecks = localState.checkins || {};
    remoteState.checkins = remoteState.checkins || {};
    Object.keys(localChecks).forEach(function (iso) {
      var src = localChecks[iso] && localChecks[iso].clubDone;
      if (!src || typeof src !== "object") return;
      remoteState.checkins[iso] = remoteState.checkins[iso] || {};
      var dest = remoteState.checkins[iso].clubDone;
      if (!dest || typeof dest !== "object") dest = {};
      Object.keys(src).forEach(function (key) { if (src[key]) dest[key] = true; });
      remoteState.checkins[iso].clubDone = dest;
    });
    return remoteState;
  }
  function filledLeadValue(v) {
    return v != null && String(v).trim() !== "";
  }
  function keepLocalLeadGoals(localState, remoteState) {
    if (!localState || !remoteState) return remoteState;
    var localGoals = localState.leadGoals;
    if (!localGoals || typeof localGoals !== "object") return remoteState;
    remoteState.leadGoals = remoteState.leadGoals && typeof remoteState.leadGoals === "object" ? remoteState.leadGoals : {};
    Object.keys(localGoals).forEach(function (planId) {
      var src = localGoals[planId];
      if (!src || typeof src !== "object") return;
      var dest = remoteState.leadGoals[planId];
      if (!dest || typeof dest !== "object") dest = {};
      remoteState.leadGoals[planId] = dest;
      Object.keys(src).forEach(function (key) {
        var sv = src[key];
        if (sv && typeof sv === "object" && !Array.isArray(sv) && ("goal" in sv || "now" in sv || "due" in sv || "done" in sv)) {
          dest[key] = dest[key] && typeof dest[key] === "object" ? dest[key] : {};
          ["goal", "now", "due"].forEach(function (field) {
            if (filledLeadValue(sv[field])) dest[key][field] = sv[field];
          });
          if (sv.done) dest[key].done = true;
        } else if (key === "strategies" && sv && typeof sv === "object") {
          dest.strategies = dest.strategies && typeof dest.strategies === "object" ? dest.strategies : {};
          Object.keys(sv).forEach(function (sk) { if (sv[sk]) dest.strategies[sk] = true; });
        } else if (filledLeadValue(sv)) {
          dest[key] = sv;
        }
      });
    });
    return remoteState;
  }
  function mergeIdList() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) {
      var item = arguments[i];
      if (Array.isArray(item)) {
        item.forEach(function (id) {
          var value = String(id || "").trim();
          if (value && out.indexOf(value) < 0) out.push(value);
        });
      } else {
        var one = String(item || "").trim();
        if (one && out.indexOf(one) < 0) out.push(one);
      }
    }
    return out;
  }

  function keepLocalNetwork(localState, remoteState) {
    if (!localState || !remoteState) return remoteState;
    var localNet = localState.network;
    if (!localNet || !Array.isArray(localNet.people)) return remoteState;
    remoteState.network = remoteState.network && typeof remoteState.network === "object" ? remoteState.network : { diamondId: "", rootId: "", people: [] };
    if (!Array.isArray(remoteState.network.people)) remoteState.network.people = [];
    if (!remoteState.network.diamondId && localNet.diamondId) remoteState.network.diamondId = localNet.diamondId;
    if (!remoteState.network.rootId && localNet.rootId) remoteState.network.rootId = localNet.rootId;
    var have = {};
    remoteState.network.people.forEach(function (p) { if (p && p.id) have[p.id] = p; });
    localNet.people.forEach(function (src) {
      if (!src || !src.id) return;
      var dest = have[src.id];
      if (!dest) {
        remoteState.network.people.push(src);
        have[src.id] = src;
        return;
      }
      if (src.status === "active") dest.status = "active";
      if (src.name) dest.name = src.name;
      if (src.amwayCode) dest.amwayCode = src.amwayCode;
      if (src.sponsorId) dest.sponsorId = src.sponsorId;
      if (src.invite) dest.invite = src.invite;
      if (src.authUid) dest.authUid = src.authUid;
      if (src.authEmail) dest.authEmail = src.authEmail;
      var srcPhoneAt = Number(src.authPhoneAt) || 0;
      var destPhoneAt = Number(dest.authPhoneAt) || 0;
      var keepSrcPhone = srcPhoneAt > destPhoneAt || (srcPhoneAt === destPhoneAt && (src.authPhone || src.phone));
      if (keepSrcPhone) {
        if (src.phone) dest.phone = src.phone;
        if (src.authPhone) dest.authPhone = src.authPhone;
        if (src.authLoginEmail) dest.authLoginEmail = src.authLoginEmail;
        if (srcPhoneAt) dest.authPhoneAt = srcPhoneAt;
      } else if (!dest.authLoginEmail && src.authLoginEmail) {
        dest.authLoginEmail = src.authLoginEmail;
      }
      dest.authUids = mergeIdList(dest.authUids, src.authUids, src.authUid, dest.authUid);
      dest.authEmails = mergeIdList(dest.authEmails, src.authEmails, src.authEmail, dest.authEmail);
      if (src.gender) dest.gender = src.gender;
      if (src.photo) dest.photo = src.photo;
      if (src.profileName) dest.profileName = src.profileName;
      if (src.businessName) dest.businessName = src.businessName;
      if (src.country) dest.country = src.country;
      dest.monthPoints = dest.monthPoints && typeof dest.monthPoints === "object" ? dest.monthPoints : {};
      var srcPts = src.monthPoints && typeof src.monthPoints === "object" ? src.monthPoints : {};
      Object.keys(srcPts).forEach(function (ym) {
        var a = Number(srcPts[ym]) || 0;
        var b = Number(dest.monthPoints[ym]) || 0;
        dest.monthPoints[ym] = Math.max(a, b);
      });
      if (src.leadGoals && typeof src.leadGoals === "object") dest.leadGoals = src.leadGoals;
      if (src.streak) dest.streak = Math.max(Number(dest.streak) || 0, Number(src.streak) || 0);
    });
    return remoteState;
  }
  function markPersonDirty(person) {
    if (person && person.id) dirtyPeople[person.id] = true;
  }
  function cloudPeopleToSave() {
    ensureNetworkSoft();
    if (isEntrepreneurView()) {
      var me = netPerson(viewerPersonId());
      return me ? [me] : [];
    }
    var all = netPeople();
    if (all.length <= 80) return all;
    var out = [];
    var seen = {};
    function add(person) {
      if (!person || !person.id || seen[person.id]) return;
      seen[person.id] = true;
      out.push(person);
    }
    add(netPerson("admin"));
    Object.keys(dirtyPeople).forEach(function (id) { add(netPerson(id)); });
    return out;
  }
  function saveCloudPeople() {
    if (!window.AvanzaCloud || !window.AvanzaCloud.savePeople) return Promise.resolve();
    var rows = cloudPeopleToSave();
    rows.forEach(function (person) { if (person && person.id) delete dirtyPeople[person.id]; });
    return window.AvanzaCloud.savePeople(rows);
  }
  function rememberPerson(person) {
    if (!person || !person.id || !db) return person;
    ensureNetworkSoft();
    var found = netPerson(person.id);
    if (!found) {
      db.network.people.push(person);
      return person;
    }
    Object.keys(person).forEach(function (key) {
      if (person[key] == null || person[key] === "") return;
      found[key] = person[key];
    });
    return found;
  }
  function hydrateCloudNetwork(state) {
    if (!state || !window.AvanzaCloud) return Promise.resolve(state);
    state.network = state.network && typeof state.network === "object" ? state.network : {};
    var embedded = Array.isArray(state.network.people) ? state.network.people.slice() : [];
    var migrate = Promise.resolve();
    if (embedded.length && window.AvanzaCloud.savePeople) {
      migrate = window.AvanzaCloud.loadRedPeople().then(function (people) {
        var have = {};
        (people || []).forEach(function (row) { if (row && row.id) have[row.id] = true; });
        var missing = embedded.filter(function (row) { return row && row.id && !have[row.id]; });
        var job = missing.length ? window.AvanzaCloud.savePeople(missing) : Promise.resolve();
        return job.then(function () {
          if (!window.AvanzaCloud.stripEmbeddedNetwork) return;
          return window.AvanzaCloud.stripEmbeddedNetwork().then(function (next) {
            if (next) {
              rev = next;
              ignoreCloudRev = next;
            }
          });
        });
      }).catch(function () {});
    }
    return migrate.then(function () {
      if (!sessionEntered()) {
        state.network.people = [];
        if (!state.network.rootId) state.network.rootId = "admin";
        if (!state.network.diamondId) state.network.diamondId = "admin";
        return state;
      }
      var entrepreneur = isEntrepreneurView();
      var personId = viewerPersonId();
      var job = entrepreneur && personId && personId !== "admin" && window.AvanzaCloud.loadRedScope
        ? window.AvanzaCloud.loadRedScope(personId)
        : (window.AvanzaCloud.loadRedPeople ? window.AvanzaCloud.loadRedPeople() : Promise.resolve(embedded));
      return job.then(function (people) {
        state.network.people = (people && people.length) ? people : (embedded.length ? embedded : (state.network.people || []));
        if (!state.network.rootId) state.network.rootId = "admin";
        if (!state.network.diamondId) state.network.diamondId = "admin";
        if (!entrepreneur) watchAdminSolicitudes();
        var repairs = (state.network.people || []).map(function (person) { return persistRepairedIdentity(person); });
        return Promise.all(repairs).then(function () { return state; });
      }).catch(function () {
        if (!Array.isArray(state.network.people) || !state.network.people.length) state.network.people = embedded;
        (state.network.people || []).forEach(function (person) { repairKnownMemberIdentity(person); });
        return state;
      });
    });
  }
  function resolveSponsorPerson(code) {
    var want = normalizeAmwayCode(code);
    if (!want) return Promise.resolve(null);
    if (want === "ADMIN" || isAdminPhone(want)) {
      return cloudLookupPerson({ code: want }).then(function (found) {
        return found || cloudLookupPerson({ phone: ADMIN_PHONE });
      }).then(function (found) {
        return found || netPerson("admin");
      });
    }
    return cloudLookupPerson({ code: want });
  }
  function cloudLookupPerson(opts) {
    opts = opts || {};
    var local = (opts.code && netPersonByCode(opts.code))
      || (opts.uid && netPersonByUid(opts.uid))
      || (opts.email && netPersonByEmail(opts.email))
      || (opts.phone && netPersonByPhone(opts.phone))
      || null;
    if (!window.AvanzaCloud) return Promise.resolve(local);
    var job = Promise.resolve(null);
    if (opts.code && window.AvanzaCloud.findPersonByCode) {
      job = window.AvanzaCloud.findPersonByCode(opts.code);
    }
    return job.then(function (found) {
      if (found || !opts.uid || !window.AvanzaCloud.findPersonByUid) return found;
      return window.AvanzaCloud.findPersonByUid(opts.uid);
    }).then(function (found) {
      if (found || !opts.email || !window.AvanzaCloud.findPersonByEmail) return found;
      return window.AvanzaCloud.findPersonByEmail(opts.email);
    }).then(function (found) {
      if (found || !opts.phone || !window.AvanzaCloud.findPersonByPhone) return found;
      return window.AvanzaCloud.findPersonByPhone(opts.phone);
    }).then(function (found) {
      var person = found || local;
      if (found && local) {
        Object.keys(local).forEach(function (key) {
          if (person[key] == null || person[key] === "") person[key] = local[key];
        });
      }
      if (person && person.id && window.AvanzaCloud.loadPerson) {
        return window.AvanzaCloud.loadPerson(person.id).then(function (full) {
          if (full) {
            Object.keys(full).forEach(function (key) {
              if (full[key] != null && full[key] !== "") person[key] = full[key];
            });
          }
          rememberPerson(person);
          return person;
        }).catch(function () {
          rememberPerson(person);
          return person;
        });
      }
      if (person) rememberPerson(person);
      return person || null;
    }).catch(function () { return local; });
  }
  function adminPendingCount() {
    var n = 0;
    netPeople().forEach(function (person) {
      if (person && person.id !== "admin" && person.status === "invited" && !person.authUid) n += 1;
    });
    return n;
  }
  function watchAdminSolicitudes() {
    if (!isAdmin() || !window.AvanzaCloud || !window.AvanzaCloud.listenSolicitudes || watchAdminSolicitudes.started) return;
    watchAdminSolicitudes.started = true;
    window.AvanzaCloud.listenSolicitudes(function (rows) {
      ui.adminSolicitudes = rows || [];
      if (sessionEntered() && isAdmin()) render();
    });
  }
  function pendingLocalCloud(remote) {
    var local = readLocal();
    if (!local || !local.dirty || !local.state) return null;
    var remoteRev = remote && remote.state ? (remote.rev || 0) : 0;
    if ((local.baseRev || 0) !== remoteRev) return null;
    return local;
  }

  function persist() {
    if (saving) {
      saveQueued = true;
      persist.follow = persist.follow || [];
      return new Promise(function (resolve) { persist.follow.push(resolve); });
    }
    saving = true;
    return persistOnce().then(function () {
      return cloudSaved();
    }, function () {
      return false;
    }).then(function (ok) {
      saving = false;
      flushHeldCloud();
      if (saveQueued) {
        saveQueued = false;
        return persist().then(function (nextOk) {
          var queued = persist.follow || [];
          persist.follow = [];
          queued.forEach(function (resolve) { resolve(nextOk); });
          return nextOk;
        });
      }
      var waiters = persist.follow || [];
      persist.follow = [];
      waiters.forEach(function (resolve) { resolve(ok); });
      return ok;
    });
  }

  function waitCloud() {
    if (window.AvanzaCloud) return Promise.resolve(window.AvanzaCloud);
    return new Promise(function (resolve) {
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        resolve(window.AvanzaCloud || { enabled: false });
      }
      window.addEventListener("avanza-cloud-ready", finish, { once: true });
      setTimeout(finish, 8000);
    });
  }

  function mirrorServer() {
    fetch("/api/state", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rev: rev, state: db }),
    }).catch(function () {});
  }

  function applyCloudRemote(remote) {
    if (!remote || !remote.state) return;
    if (remote.rev === rev || remote.rev === ignoreCloudRev) {
      rev = remote.rev;
      return;
    }
    if (remote.rev > rev) {
      var localState = db;
      var pack = readLocal();
      var dirty = !!(pack && pack.dirty);
      var keepPeople = localState && localState.network && Array.isArray(localState.network.people)
        ? localState.network.people
        : [];
      db = remote.state;
      rev = remote.rev;
      if (db) {
        db.network = db.network && typeof db.network === "object" ? db.network : {};
        if (!Array.isArray(db.network.people) || !db.network.people.length) db.network.people = keepPeople;
      }
      if (isEntrepreneurView()) {
        var keepBook = localState ? personalSlice(localState) : (window.__n21PersonalBook || emptyPersonalBook(remote.state, profileFromPerson(netPerson(viewerPersonId())) || {}));
        db = applyEntrepreneurState(db, isolateMemberBook(keepBook, netPerson(viewerPersonId())));
      }
      if (dirty && localState) {
        db = keepLocalEduEdits(localState, db);
        db = keepLocalLeadGoals(localState, db);
        db = keepLocalNetwork(localState, db);
      }
      hydrateCloudNetwork(db).then(function () {
        ensureShape();
        var houseFix = !!window.__n21HouseRenamePending;
        writeLocal({ baseRev: rev, state: db, dirty: dirty || houseFix });
        if (dirty || houseFix) persist();
        else toast("Llegó un cambio desde otro celular.");
        if (ui.accountOpen) return;
        render();
      });
    }
  }

  function flushHeldCloud() {
    var held = watchCloud.held;
    watchCloud.held = null;
    if (held) applyCloudRemote(held);
  }

  function watchCloud() {
    if (!window.AvanzaCloud || watchCloud.started) return;
    watchCloud.started = true;
    window.AvanzaCloud.listen(function (remote) {
      if (!remote || !remote.state) return;
      if (saving) {
        watchCloud.held = remote;
        return;
      }
      applyCloudRemote(remote);
    });
  }

  function loadLocalState() {
    var local = readLocal();
    return fetch("/api/state").then(function (res) {
      if (!res.ok) throw new Error("no");
      return res.json();
    }).then(function (body) {
      mode = "server";
      if (local && local.dirty && local.baseRev === body.rev) {
        db = local.state;
        rev = body.rev;
      } else {
        db = body.state;
        rev = body.rev;
        writeLocal({ baseRev: rev, state: db, dirty: false });
      }
      ensureShape();
      return fetch("/api/info").then(function (r) { return r.json(); }).catch(function () { return { urls: [] }; });
    }).then(function (i) {
      info = i || { urls: [] };
    }).catch(function () {
      mode = "local";
      if (local && local.state) {
        db = local.state;
        rev = local.baseRev || 0;
      } else {
        db = isEntrepreneurView() ? emptyPersonalBook({}, {}) : clone(window.SEED);
        rev = 0;
      }
      ensureShape();
    });
  }

  function hasBooks() {
    return db && ((db.sales && db.sales.length) || (db.purchases && db.purchases.length));
  }

  function booksIn(state) {
    return !!(state && ((state.sales && state.sales.length) || (state.purchases && state.purchases.length)));
  }

  function adoptCloud(remote) {
    db = remote.state;
    rev = remote.rev || 0;
    mode = "cloud";
    repairNetworkIdentities();
    if (isEntrepreneurView()) {
      var member = netPerson(viewerPersonId());
      repairKnownMemberIdentity(member);
      db = applyEntrepreneurState(remote.state, isolateMemberBook(window.__n21PersonalBook || emptyPersonalBook(remote.state, profileFromPerson(member) || {}), member));
    }
    ensureShape();
    var saveCatalog = catalogPending;
    var houseFix = !!window.__n21HouseRenamePending;
    catalogPending = false;
    writeLocal({ baseRev: rev, state: db, dirty: houseFix });
    watchCloud();
    if (saveCatalog || houseFix) persist();
    render();
  }

  function startCloudSession() {
    return bindCloudIdentity().then(function () {
      return window.AvanzaCloud.load();
    }).then(function (remote) {
      if (remote && remote.state) window.__n21SharedAdminSlice = personalSlice(remote.state);
      if (!remote || !remote.state) return remote;
      return hydrateCloudNetwork(remote.state).then(function (state) {
        remote.state = state;
        window.__n21SharedAdminSlice = personalSlice(state);
        return remote;
      });
    }).then(function (remote) {
      if (!isEntrepreneurView() || !window.AvanzaCloud.loadBook) return remote;
      var personId = viewerPersonId();
      var person = ((remote && remote.state && remote.state.network && remote.state.network.people) || []).filter(function (p) { return p && p.id === personId; })[0]
        || netPerson(personId);
      return loadMemberBook(personId, remote && remote.state, person).then(function (book) {
        window.__n21PersonalBook = book;
        return remote;
      });
    }).then(function (remote) {
      var pending = pendingLocalCloud(remote);
      if (pending) {
        db = pending.state;
        if (isEntrepreneurView()) {
          var pendingBook = isolateMemberBook(personalSlice(pending.state), netPerson(viewerPersonId()));
          if (window.__n21PersonalBook && cloudMemberResetWins(window.__n21PersonalBook, pendingBook)) {
            db = applyEntrepreneurState(remote && remote.state ? remote.state : pending.state, window.__n21PersonalBook);
          } else {
            db = applyEntrepreneurState(remote && remote.state ? remote.state : pending.state, pendingBook);
          }
        }
        repairNetworkIdentities();
        rev = remote && remote.state ? (remote.rev || 0) : (pending.baseRev || 0);
        mode = "cloud";
        ensureShape();
        watchCloud();
        persist().then(function (ok) {
          if (ok) toast("Los cambios de este equipo quedaron guardados.");
          render();
        });
        render();
        return;
      }
      if (remote && booksIn(remote.state)) {
        var localPack = readLocal();
        if (localPack && localPack.dirty && localPack.state) {
          if (isEntrepreneurView()) {
            var localBook = isolateMemberBook(personalSlice(localPack.state), netPerson(viewerPersonId()));
            if (window.__n21PersonalBook && cloudMemberResetWins(window.__n21PersonalBook, localBook)) {
              window.__n21BookNeedsUpload = false;
            } else {
              window.__n21PersonalBook = isolateMemberBook(window.__n21PersonalBook ? mergeBookStates(window.__n21PersonalBook, localBook) : localBook, netPerson(viewerPersonId()));
              window.__n21BookNeedsUpload = true;
            }
          }
          remote.state = keepLocalEduEdits(localPack.state, remote.state);
          remote.state = keepLocalLeadGoals(localPack.state, remote.state);
          remote.state = keepLocalNetwork(localPack.state, remote.state);
          if (!isEntrepreneurView()) remote.state = mergeBookStates(remote.state, localPack.state);
          adoptCloud(remote);
          persist().then(function (ok) {
            if (ok) toast("Los cambios de este equipo quedaron guardados.");
            render();
          });
          return;
        }
        adoptCloud(remote);
        if (cloudPayloadSize(db) >= 860000) {
          fitCloudState(db).then(function () {
            persist().then(function (ok) {
              if (ok) toast("Ya se pueden guardar eventos, imágenes y el club.");
              render();
            });
          });
        }
        return;
      }
      var remoteRev = remote && remote.state ? (remote.rev || 0) : 0;
      return loadLocalState().then(function () {
        mode = "cloud";
        if (!hasBooks()) {
          if (remote && remote.state) adoptCloud(remote);
          else render();
          return;
        }
        return window.AvanzaCloud.save(remoteRev, db).then(function (next) {
          return saveCloudPeople().then(function () { return next; });
        }).then(function (next) {
          rev = next;
          ignoreCloudRev = next;
          writeLocal({ baseRev: rev, state: db, dirty: false });
          mirrorServer();
          watchCloud();
          toast("Tus cuentas quedaron guardadas en Firebase.");
          render();
        });
      });
    }).catch(function () {
      toast("No pude leer Firebase. Sigo con la copia de este celular.");
      return loadLocalState().then(render);
    });
  }

  function openAgendaFromLink() {
    try {
      var params = new URLSearchParams(location.search || "");
      if (params.get("open") !== "agenda") return;
      if (!db || !sessionEntered()) return;
      var loy = params.get("loyalty");
      if (loy === "seguimiento" || loy === "recompra") ui.loyaltyFilter = loy;
      stack = [{ name: "history" }, { name: "agenda" }];
      if (history.replaceState) history.replaceState({}, "", location.pathname + location.hash);
    } catch (e) {}
  }
  function boot() {
    waitCloud().then(function (cloud) {
      authReady = true;
      if (!cloud || !cloud.enabled) {
        return loadLocalState().then(function () {
          openAgendaFromLink();
          render();
        });
      }
      var ready = cloud.finishRedirect ? cloud.finishRedirect() : Promise.resolve(null);
      return ready.then(function () {
        cloudUser = cloud.user;
        return bootCloud(cloud);
      });
    });
  }

  function bootCloud(cloud) {
      cloudUser = cloud.user;
      startSessionWatch();
      startCloudSaveWatch();
      if (sessionExpired()) {
        clearSessionMark();
        portalPassed = false;
        if (cloudUser && window.AvanzaCloud.signOut) {
          return window.AvanzaCloud.signOut().catch(function () {}).then(function () {
            cloudUser = null;
            loginError = "La sesión se cerró por inactividad.";
            render();
          });
        }
        cloudUser = null;
        loginError = "La sesión se cerró por inactividad.";
        render();
        return;
      }
      if (!cloudUser) {
        if (sessionFresh()) {
          return resumeFreshSession().then(function (ok) {
            if (ok) return startCloudSession();
            render();
          });
        }
        render();
        return;
      }
      if (cloudUser && !cloudUser.isAnonymous && !isPhoneAuthUser(cloudUser)) {
        portalPassed = false;
        clearSessionMark();
        if (window.AvanzaCloud.signOut) window.AvanzaCloud.signOut().catch(function () {});
        cloudUser = null;
      }
      if (sessionFresh() && cloudUser && !cloudUser.isAnonymous && isPhoneAuthUser(cloudUser)) portalPassed = true;
      return startCloudSession().then(function () {
        if (portalPassed) {
          isolateAccountPhoto();
          rememberDeviceAccount(currentNetPerson() || netPerson(readNetId()) || (isAdmin() ? netPerson("admin") : null), cloudUser);
          if (window.__n21BookNeedsUpload || window.__n21HouseRenamePending) {
            window.__n21HouseRenamePending = false;
            persist();
          }
        }
        if (portalPassed || !cloudUser || cloudUser.isAnonymous || !readPendingAmway()) return;
        ui.accountCode = readPendingAmway();
        return enterWithAccount(cloudUser);
      });
  }

  function persistOnce() {
    if (db) {
      ensureShape();
      ensureLeadGoals();
      ensureNetwork();
    }
    writeLocal({ baseRev: rev, state: db, dirty: true });
    if (window.AvanzaCloud && cloudUser && !cloudUser.isAnonymous && isPhoneAuthUser(cloudUser)) mode = "cloud";
    if (mode === "cloud" && window.AvanzaCloud) {
      var localClubState = db;
      return fitCloudState(db).then(function () {
        writeLocal({ baseRev: rev, state: db, dirty: true });
        if (cloudPayloadSize(db) > 980000) {
          toast("Las imágenes ocupan demasiado. No pude guardar el cambio en la nube.");
        }
        if (isEntrepreneurView()) {
          if (window.__n21BookLoadFailed && !window.__n21BookNeedsUpload) {
            toast("No pude leer tus registros. No guardé para no mezclarlos.");
            return Promise.reject(new Error("book-load"));
          }
          var uid = cloudUser && cloudUser.uid;
          var personId = viewerPersonId();
          if (!uid || !personId || personId === "admin") {
            toast("No pude confirmar tu cuenta. El registro quedó pendiente.");
            return Promise.reject(new Error("book-auth"));
          }
          var bookPerson = netPerson(personId);
          repairKnownMemberIdentity(bookPerson);
          guardMemberIdentity();
          if (bookPerson) lockMemberProfile(db, bookPerson);
          isolateAccountPhoto();
          var outgoing = isolateMemberBook(personalSlice(db), bookPerson);
          var saveMemberBook = window.__n21BookNeedsReplace && window.AvanzaCloud.replaceBook
            ? window.AvanzaCloud.replaceBook
            : window.AvanzaCloud.saveBook;
          var resetGate = window.AvanzaCloud.loadBook
            ? window.AvanzaCloud.loadBook(personId).catch(function () { return null; })
            : Promise.resolve(null);
          return resetGate.then(function (remoteBook) {
            if (remoteBook && remoteBook.state && cloudMemberResetWins(remoteBook.state, outgoing)) {
              window.__n21PersonalBook = isolateMemberBook(remoteBook.state, bookPerson);
              db = applyEntrepreneurState(db, window.__n21PersonalBook);
              ensureShape();
              writeMemberLocalBook(personId, window.__n21PersonalBook, false);
              writeLocal({ baseRev: rev, state: db, dirty: false });
              window.__n21BookNeedsUpload = false;
              window.__n21BookNeedsReplace = false;
              return null;
            }
            return saveMemberBook(personId, uid, outgoing, bookPerson && bookPerson.authUids);
          }).then(function (saved) {
            if (!saved) return rev;
            if (saved && saved.state) {
              window.__n21PersonalBook = isolateMemberBook(saved.state, bookPerson);
              db = applyEntrepreneurState(db, window.__n21PersonalBook);
              ensureShape();
            }
            window.__n21BookNeedsReplace = false;
            if (bookPerson && window.AvanzaCloud.savePerson) return window.AvanzaCloud.savePerson(bookPerson);
            return window.AvanzaCloud.saveNetwork(db.network || {}, personId);
          }).then(function () {
            window.__n21BookNeedsUpload = false;
            window.__n21BookLoadFailed = false;
            return rev;
          });
        }
        markPersonDirty(currentNetPerson() || netPerson("admin"));
        return window.AvanzaCloud.save(rev, db).then(function (next) {
          return saveCloudPeople().then(function () { return next; });
        });
      }).then(function (next) {
        rev = next;
        ignoreCloudRev = next;
        persistOnce.tries = 0;
        window.__n21HouseRenamePending = false;
        writeLocal({ baseRev: rev, state: db, dirty: false });
        mirrorServer();
      }).catch(function (err) {
        if (err && err.remote && err.remote.state) {
          persistOnce.tries = 0;
          db = keepLocalEduEdits(localClubState, err.remote.state);
          db = keepLocalLeadGoals(localClubState, db);
          db = keepLocalNetwork(localClubState, db);
          if (db) {
            db.network = db.network && typeof db.network === "object" ? db.network : {};
            if ((!Array.isArray(db.network.people) || !db.network.people.length) && localClubState && localClubState.network) {
              db.network.people = localClubState.network.people || [];
            }
          }
          if (!isEntrepreneurView()) db = mergeBookStates(db, localClubState);
          if (isEntrepreneurView()) db = applyEntrepreneurState(db, personalSlice(localClubState));
          rev = err.remote.rev || 0;
          ensureShape();
          writeLocal({ baseRev: rev, state: db, dirty: true });
          saveQueued = true;
          return;
        }
        persistOnce.tries = (persistOnce.tries || 0) + 1;
        if (persistOnce.tries < 3) {
          return new Promise(function (resolve) {
            setTimeout(function () { resolve(persistOnce()); }, 800);
          });
        }
        persistOnce.tries = 0;
        writeLocal({ baseRev: rev, state: db, dirty: true });
        toast("No pude guardar en Firebase. Quedó pendiente en este celular y se reintentará.");
      });
    }
    if (mode !== "server") {
      writeLocal({ baseRev: rev, state: db, dirty: true });
      toast("Sin conexión con Firebase. El registro quedó pendiente.");
      return Promise.resolve();
    }
    return fetch("/api/state", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rev: rev, state: db }),
    }).then(function (res) {
      if (res.status === 409) {
        return res.json().then(function (body) {
          db = body.state;
          rev = body.rev;
          writeLocal({ baseRev: rev, state: db, dirty: false });
          toast("Había un cambio más reciente. Actualicé la pantalla.");
          render();
        });
      }
      return res.json().then(function (body) {
        rev = body.rev;
        writeLocal({ baseRev: rev, state: db, dirty: false });
      });
    }).catch(function () {
      mode = "local";
      writeLocal({ baseRev: rev, state: db, dirty: true });
      toast("Sin conexión con el computador. Guardé en este celular.");
    });
  }

  function ensureShape() {
    db.settings = db.settings || {};
    db.products = db.products || [];
    db.clients = db.clients || [];
    db.sales = db.sales || [];
    db.purchases = db.purchases || [];
    db.consumption = db.consumption || [];
    db.payments = db.payments || [];
    db.debts = db.debts || [];
    db.sources = db.sources || [];
    db.personal = db.personal || { openingCash: 0, openingNequi: 0, openingBank: 0, movements: [] };
    db.personal.movements = db.personal.movements || [];
    db.cashMoves = db.cashMoves || [];
    db.cashWallets = db.cashWallets || [];
    db.settings.walletBanks = db.settings.walletBanks || {};
    db.incomeOrigins = db.incomeOrigins || [];
    ensureIncomeOrigins();
    db.checkins = db.checkins || {};
    ensureEdu();
    ensureLeadGoals();
    ensureNetwork();
    guardMemberIdentity();
    if (!db.settings.owner) db.settings.owner = isEntrepreneurView() ? "" : "Charles";
    var solo = db.settings.people && db.settings.people.length === 1 && db.settings.people[0] === db.settings.owner && db.settings.activePerson === db.settings.owner;
    db.settings.people = [db.settings.owner];
    db.settings.activePerson = db.settings.owner;
    if (!solo) catalogPending = true;
    db.settings.amwayCode = db.settings.amwayCode || "";
    db.settings.ownerPhone = db.settings.ownerPhone || "";
    db.settings.payoutBankId = db.settings.payoutBankId || "";
    db.settings.payoutAccount = db.settings.payoutAccount || "";
    db.settings.payoutKind = db.settings.payoutKind || "";
    db.settings.opsResetAt = db.settings.opsResetAt || "";
    db.settings.ownerPlace = db.settings.ownerPlace || "";
    db.settings.ownerCity = db.settings.ownerCity || "";
    db.settings.ownerRegion = db.settings.ownerRegion || "";
    db.settings.ownerCountry = db.settings.ownerCountry || "";
    if (!db.settings.country) db.settings.country = "CO";
    if (!db.settings.currency) {
      var cur0 = "COP";
      for (var ci = 0; ci < COUNTRIES.length; ci++) {
        if (COUNTRIES[ci].id === db.settings.country) { cur0 = COUNTRIES[ci].currency; break; }
      }
      db.settings.currency = cur0;
    }
    if (!db.settings.repurchaseDone || typeof db.settings.repurchaseDone !== "object") db.settings.repurchaseDone = {};
    if (!db.settings.repurchaseReminders || typeof db.settings.repurchaseReminders !== "object") db.settings.repurchaseReminders = {};
    if (!db.settings.followUpDone || typeof db.settings.followUpDone !== "object") db.settings.followUpDone = {};
    if (typeof db.settings.loyaltyNotifyFollow !== "boolean") {
      db.settings.loyaltyNotifyFollow = db.settings.loyaltyNotify !== false;
    }
    if (typeof db.settings.loyaltyNotifyRebuy !== "boolean") {
      db.settings.loyaltyNotifyRebuy = db.settings.loyaltyNotify !== false;
    }
    delete db.settings.loyaltyNotify;
    var houseBefore = JSON.stringify({
      clients: (db.clients || []).map(function (c) { return c && c.name; }),
      sales: (db.sales || []).map(function (s) { return s && s.client; }),
      payments: (db.payments || []).map(function (p) { return p && p.client; }),
    });
    db.clients.forEach(function (c) {
      if (L.isHouseName(c.name)) {
        c.name = L.HOUSE;
        c.shortName = "Autoconsumo";
      }
    });
    db.sales.forEach(function (s) {
      if (L.isHouseName(s.client)) s.client = L.HOUSE;
    });
    db.payments.forEach(function (p) {
      if (L.isHouseName(p.client)) p.client = L.HOUSE;
    });
    (db.consumption || []).forEach(function (c) {
      if (!c.who || L.isHouseName(c.who) || c.who === "Hogar") c.who = L.HOUSE;
    });
    (db.debts || []).forEach(function (d) {
      if (d && L.isHouseName(d.who || d.client || d.name)) {
        if (d.who) d.who = L.HOUSE;
        if (d.client) d.client = L.HOUSE;
        if (d.name && L.isHouseName(d.name)) d.name = L.HOUSE;
      }
    });
    if (!db.clients.some(function (c) { return c.name === L.HOUSE; })) {
      db.clients.push({
        id: L.uid("c"),
        name: L.HOUSE,
        shortName: "Autoconsumo",
        email: "",
        address: "",
        phone: "",
        promise: "",
        legacy: false,
      });
    } else {
      db.clients.forEach(function (c) {
        if (c.name === L.HOUSE) c.shortName = "Autoconsumo";
      });
    }
    var houseKept = false;
    db.clients = (db.clients || []).filter(function (c) {
      if (!c || c.name !== L.HOUSE) return true;
      if (houseKept) return false;
      houseKept = true;
      return true;
    });
    var houseAfter = JSON.stringify({
      clients: (db.clients || []).map(function (c) { return c && c.name; }),
      sales: (db.sales || []).map(function (s) { return s && s.client; }),
      payments: (db.payments || []).map(function (p) { return p && p.client; }),
    });
    if (houseBefore !== houseAfter) window.__n21HouseRenamePending = true;
    installOfficialCatalog();
    applyUsageDefaults();
    applyMarket();
    db.products.forEach(placeProduct);
    foldStock();
    foldAccounts();
  }

  function foldAccounts() {
    if (isEntrepreneurView()) return;
    var version = "cuentas-2026-12";
    if (db.settings.accountsVersion === version) return;
    db.sales = (db.sales || []).filter(function (s) {
      return !(s.id === "vmx7easr8f6na" && s.product === "Proteína Vegetal");
    });
    var juanLeft = db.sales.some(function (s) { return s.client === "Juan Manuel"; }) || db.payments.some(function (p) { return p.client === "Juan Manuel"; });
    if (!juanLeft) db.clients = (db.clients || []).filter(function (c) { return c.name !== "Juan Manuel"; });
    var jeiverPaid = db.payments.some(function (p) { return p.client === "Jeiver" && L.num(p.amount) === 10000; });
    if (!jeiverPaid) {
      db.payments.push({
        id: "g13",
        date: "2026-11-13",
        client: "Jeiver",
        amount: 10000,
        method: "Efectivo",
        note: "Abono que ya estaba en el Excel",
        legacy: true,
      });
    }
    db.settings.accountsVersion = version;
    catalogPending = true;
  }

  function foldStock() {
    var version = "bodega-2026-12";
    if (db.settings.stockVersion === version) return;
    var kit = "Kit Glister + LOC + B Complex";
    if (!db.products.some(function (p) { return p.name === kit; })) {
      db.products.push({
        id: "premio-glister",
        name: kit,
        code: "",
        line: "Promociones",
        item: "Paquetes",
        category: "Paquetes",
        status: "activo",
        filed: true,
        custom: true,
        suggestedPrice: null,
        publicPrice: null,
        salePrice: null,
        minStock: 0,
        durationDays: null,
        legacy: false,
      });
    }
    var alias = {
      "Crema dental 50 g": "Pasta de Dientes Multiacción 50 g",
      "Crema dental 200 g": "Pasta de Dientes Multiacción 200 g",
      "Refrescante bucal en spray": "Refrescante Bucal en Spray",
      "Enjuague bucal multiacción": "Enjuague Bucal Multiacción",
      "Cepillo dental (unidad)": "Cepillo Dental Suave Multiacción",
      "Roll-on desodorante": "Desodorante y Antitranspirante Roll-On",
      "Shampoo anticaída Satinique": "Shampoo Anticaída",
      "Shampoo anticaspa": "Shampoo Anticaspa",
      "Crema para manos G&H": "Crema para Manos Nutritiva",
      "Barra de jabón nutritiva": "Barra de Jabón Nutritiva",
      "Limpiador nivelador en gel": "Limpiador Nivelador en Gel",
      "LOC limpiador multiusos": "L.O.C. Concentrado Multiusos",
      "LOC limpiador de cocina": "L.O.C. Limpiador Concentrado para Cocina",
      "Dish Drops lavaplatos": "Dish Drops Lavaplatos Líquido Concentrado",
      "SA8 detergente líquido ropa": "SA8 Detergente Líquido Concentrado para Ropa",
      "SA8 suavizante": "SA8 Suavizante Concentrado para Ropa",
      "SA8 blanqueador": "SA8 Blanqueador para Múltiples Telas",
      "SA8 detergente en polvo 3 kg": "SA8 Premium Detergente en Polvo Concentrado para Ropa",
      "Limpiador desinfectante": "Pursue Limpiador Desinfectante",
      "Botella oprimible con tapa": "Envase Flexible con Tapa",
      "Botella con pistola rociadora": "Botella con Pistola Rociadora",
      "Tapa vertedora y medidora": "Tapa Vertedora y Medidora",
      "Bomba dosificadora": "Dosificador de Bombeo",
      "Suplemento Vit. D, Ca y Mg": "Cal Mag D",
      "C Plus Extended Release": "C Plus 60 tabletas",
      "Daily Plus 30": "Daily Plus 30 tabletas",
      "Omega 3 Plus 30": "Omega 3 Plus 30 cápsulas",
      "Omega 3 Plus 90": "Omega 3 Plus 90 cápsulas",
      "Fibra en polvo": "Fibra en Polvo",
      "Slimmetry Advanced (premio)": "Slimmetry Advanced",
      "Proteína Vegetal (premio)": "Proteína Vegetal",
      "Crema hidratante Artistry 50 g": "Crema Hidratante",
      "Máscara + sérum de pestañas": "Máscara + Suero de Pestañas Natural Black",
      "Loción corporal refrescante": "Loción Corporal Refrescante",
      "Kit Glister + LOC + B Complex (premio)": kit,
    };
    function rename(list) {
      (list || []).forEach(function (row) {
        var next = alias[row.product];
        if (!next || row.product === next) return;
        if (!db.products.some(function (p) { return p.name === next; })) return;
        row.product = next;
      });
    }
    rename(db.purchases);
    rename(db.sales);
    rename(db.consumption);
    db.purchases.forEach(function (p) {
      if (p.type === "Envío") return;
      if (p.arrival === "Por llegar") p.arrival = "Recibida";
    });
    db.settings.stockVersion = version;
    catalogPending = true;
  }

  function installOfficialCatalog() {
    var list = window.TRIBU_CATALOG || [];
    if (!list.length) return;
    if (db.settings.catalogVersion === CATALOG_VERSION) {
      db.products.forEach(function (p) { if (!p.status) p.status = "activo"; });
      return;
    }
    var prevByCode = {};
    (db.products || []).forEach(function (p) {
      if (p && p.code) prevByCode[String(p.code)] = p;
    });
    var codes = {};
    list.forEach(function (p) { codes[String(p.code)] = true; });
    var custom = (db.products || []).filter(function (p) {
      return p.custom && p.code && !codes[String(p.code)];
    });
    db.products = list.map(function (p) {
      var prev = prevByCode[String(p.code)] || {};
      return {
        id: prev.id || ("cat-" + p.code),
        name: p.name,
        code: p.code,
        line: p.line,
        item: p.item,
        category: p.item,
        status: prev.status || "activo",
        filed: true,
        custom: false,
        publicPrice: null,
        salePrice: null,
        minStock: 0,
        durationDays: prev.durationCustom ? prev.durationDays : null,
        durationCustom: !!prev.durationCustom,
        photo: prev.photo || "",
        videos: Array.isArray(prev.videos) ? prev.videos : [],
        stockAdj: prev.stockAdj || 0,
        suggestedPrice: prev.suggestedPrice,
        legacy: false,
      };
    }).concat(custom);
    db.settings.catalogVersion = CATALOG_VERSION;
    catalogPending = true;
  }

  function applyUsageDefaults() {
    var version = "uso-2026-1";
    if (db.settings.usageVersion === version) return;
    var byCode = window.TRIBU_USAGE || {};
    var changed = false;
    db.products.forEach(function (p) {
      if (p.durationCustom) return;
      var days = byCode[String(p.code || "")];
      if (!days) return;
      if (p.durationDays !== days) {
        p.durationDays = days;
        changed = true;
      }
    });
    var prev = db.settings.usageVersion;
    db.settings.usageVersion = version;
    if (changed || prev !== version) catalogPending = true;
  }

  function marketKeys(code) {
    var raw = String(code || "").toUpperCase();
    if (!raw) return [];
    var keys = [raw];
    var base = raw.replace(/(SP|CO|S|V|D|E)$/, "");
    if (base && base !== raw && base.length >= 4) keys.push(base);
    return keys;
  }

  function applyMarket() {
    var market = window.TRIBU_MARKET;
    if (!market || !market.items || !market.items.length) return;
    if (currentCountry().id !== "CO") return;
    var byKey = {};
    var byName = {};
    db.products.forEach(function (p) {
      marketKeys(p.code).forEach(function (key) { byKey[key] = p; });
      byName[String(p.name || "").toLowerCase()] = p;
    });
    var changed = false;
    market.items.forEach(function (item) {
      var keys = marketKeys(item.code);
      var existing = null;
      keys.forEach(function (key) { if (!existing && byKey[key]) existing = byKey[key]; });
      if (!existing) existing = byName[String(item.name || "").toLowerCase()] || null;
      if (existing) {
        if (existing.suggestedPrice !== item.price) {
          existing.suggestedPrice = item.price;
          changed = true;
        }
        return;
      }
      var created = {
        id: "mkt-" + item.code,
        name: item.name,
        code: item.code,
        line: item.line || "",
        item: item.item || "",
        category: item.item || "Sin ubicar",
        status: "activo",
        filed: true,
        custom: true,
        suggestedPrice: item.price,
        publicPrice: null,
        salePrice: null,
        minStock: 0,
        durationDays: null,
        legacy: false,
      };
      db.products.push(created);
      keys.forEach(function (key) { byKey[key] = created; });
      byName[String(item.name).toLowerCase()] = created;
      changed = true;
    });
    if (db.settings.marketMonth !== market.month) {
      db.settings.marketMonth = market.month;
      changed = true;
    }
    if (market.updated && db.settings.marketUpdated !== market.updated) {
      db.settings.marketUpdated = market.updated;
      changed = true;
    }
    if (changed) catalogPending = true;
  }

  function placeProduct(p) {
    if (!p || p.filed) return;
    var n = String(p.name || "").toLowerCase();
    function put(line, item) {
      p.line = line;
      p.item = item;
      p.category = item;
      p.code = p.code || "";
      p.filed = true;
    }
    if (/crema dental|enjuague|refrescante bucal|cepillo|glister/.test(n)) return put("Cuidado Personal", "Higiene Bucal");
    if (/shampoo/.test(n)) return put("Cuidado Personal", "Cabello");
    if (/desodorante|loción|locion|jabón|jabon|manos/.test(n)) return put("Cuidado Personal", "Cuerpo");
    if (/nivelador/.test(n)) return put("Cuidado de la Piel", "Limpiadores");
    if (/sa8|detergente|suavizante|blanqueador/.test(n)) return put("Hogar", "Lavandería");
    if (/dish drops|lavaplatos/.test(n)) return put("Hogar", "Lavaplatos");
    if (/botella|tapa vertedora|bomba dosificadora/.test(n)) return put("Hogar", "Accesorios");
    if (/loc limpiador|desinfectante|cocina/.test(n)) return put("Hogar", "Superficies");
    if (/pestaña|pestana|máscara \+|mascara \+/.test(n)) return put("Maquillaje", "Ojos");
    if (/polvo suelto|ever perfect/.test(n)) return put("Maquillaje", "Rostro");
    if (/hidratante/.test(n)) return put("Cuidado de la Piel", "Hidratantes");
    if (/tónico|tonico/.test(n)) return put("Cuidado de la Piel", "Tónicos");
    if (/vit\.|iron|omega|fibra|c plus|daily plus|slimmetry|proteína|proteina/.test(n)) return put("Nutrición", "Suplementos Dietarios");
    var old = p.category || "";
    if (old === "Higiene oral") return put("Cuidado Personal", "Higiene Bucal");
    if (old === "Cuidado personal") return put("Cuidado Personal", "Cuerpo");
    if (old === "Hogar") return put("Hogar", "Superficies");
    if (old === "Nutrición" || old === "Premios") return put("Nutrición", "Suplementos Dietarios");
    if (old === "Belleza Artistry") return put("Maquillaje", "Rostro");
    p.line = p.line || "";
    p.item = p.item || "";
    p.code = p.code || "";
    p.category = p.item || "Sin ubicar";
    p.filed = true;
  }

  function toast(text) {
    toastText = text;
    var el = document.getElementById("toast");
    if (el) {
      el.hidden = false;
      el.textContent = text;
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastText = "";
      var node = document.getElementById("toast");
      if (node) node.hidden = true;
    }, 2800);
  }

  function goTab(name) {
    ui.menu = false;
    ui.fabOpen = false;
    ui.error = "";
    ui.eduReader = false;
    ui.eduAudio = false;
    if (name !== "day") ui.eduOverlay = null;
    if (name === "day") loadDayDraft();
    if (name === "admin" && !isAdmin()) {
      toast("Solo el administrador.");
      name = "day";
    }
    if (name === "home") {
      stack = [{ name: "history" }];
    } else {
      stack = [{ name: name }];
    }
    render();
  }
  function push(next) {
    ui.menu = false;
    ui.fabOpen = false;
    ui.error = "";
    if (next.name === "day") loadDayDraft();
    stack.push(next);
    render();
  }
  function clientLabel(name) {
    return L.isHouseName(name) ? L.HOUSE : name;
  }
  function isHomeClient(name) {
    return L.isHouseName(name);
  }
  function unitCharge(prod, client) {
    if (!prod) return 0;
    if (prod.salePrice != null && prod.salePrice !== "" && Number.isFinite(L.num(prod.salePrice)) && L.num(prod.salePrice) > 0) {
      return L.num(prod.salePrice);
    }
    if (prod.suggestedPrice) return L.num(prod.suggestedPrice);
    if (prod.publicPrice) return L.num(prod.publicPrice);
    return 0;
  }
  function fillSaleTotal(force) {
    if (!draft || draft.kind !== "venta" || !draft.product) return;
    if (draft.totalTouched && !force) return;
    var prod = findProduct(draft.product);
    var qty = parseMoney(draft.qty) || 1;
    var unit = unitCharge(prod, draft.client);
    if (unit > 0) draft.total = String(Math.round(unit * qty));
  }
  function sortBySold(items) {
    return items.slice().sort(function (a, b) {
      var d = L.num(b.soldQty) - L.num(a.soldQty);
      if (d) return d;
      return String(a.name || "").localeCompare(String(b.name || ""), "es");
    });
  }
  function createSaleLine(base) {
    var line = {
      id: L.uid("sl"),
      product: "",
      qty: "1",
      unitPrice: "",
      total: "",
      note: "",
    };
    if (base) Object.assign(line, base);
    return line;
  }
  function saleLines() {
    if (!draft || (draft.kind !== "venta" && draft.kind !== "cotizar")) return [];
    draft.saleLines = draft.saleLines || [createSaleLine()];
    return draft.saleLines;
  }
  function isQuoteDraft() {
    return !!(draft && draft.kind === "cotizar");
  }
  function amwayShippingFor(countryId) {
    return AMWAY_SHIPPING[countryId || ""] || null;
  }
  function defaultShipAmount() {
    var ship = amwayShippingFor(currentCountry().id);
    return ship && ship.standard > 0 ? String(Math.round(ship.standard)) : "";
  }
  function createBuyLine(base) {
    var line = {
      id: L.uid("bl"),
      product: "",
      qty: "1",
      amount: "",
    };
    if (base) Object.assign(line, base);
    return line;
  }
  function buyLines() {
    if (!draft || draft.kind !== "compra") return [];
    draft.buyLines = draft.buyLines || [createBuyLine()];
    return draft.buyLines;
  }
  function syncBuyLine(line) {
    if (!line) return;
    var qty = parseMoney(line.qty);
    if (!(qty > 0)) qty = 1;
    line.qty = String(qty);
    var amt = parseMoney(line.amount);
    if (amt < 0) line.amount = "";
  }
  function buyTotals() {
    var lines = buyLines();
    var products = 0;
    var net = 0;
    var iva = 0;
    for (var i = 0; i < lines.length; i++) {
      var paid = parseMoney(lines[i].amount);
      var rate = Number(lines[i].iva) || 0;
      var lineNet = parseMoney(lines[i].lineNet);
      if (!(lineNet > 0) && paid > 0) lineNet = rate > 0 ? Math.round(paid / (1 + rate / 100)) : paid;
      var lineIva = parseMoney(lines[i].ivaAmount);
      if (!(lineIva > 0) && rate > 0) lineIva = Math.max(0, paid - lineNet);
      products += paid;
      net += lineNet;
      iva += lineIva;
    }
    var shipOn = draft.shipApply === "Sí" || draft.shipApply === "si";
    var ship = shipOn ? parseMoney(draft.shipAmount) : 0;
    return { products: products, net: net, iva: iva, ship: ship, total: products + ship, shipOn: shipOn };
  }
  function loadScriptOnce(src, check) {
    return new Promise(function (resolve, reject) {
      if (check && check()) return resolve();
      var existing = document.querySelector('script[data-src="' + src + '"]');
      if (existing) {
        existing.addEventListener("load", function () { resolve(); });
        existing.addEventListener("error", function () { reject(new Error("script")); });
        return;
      }
      var s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.dataset.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error("script")); };
      document.head.appendChild(s);
    });
  }
  function ensurePdfJs() {
    return loadScriptOnce("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js", function () {
      return !!(window.pdfjsLib || window["pdfjs-dist/build/pdf"]);
    }).then(function () {
      var lib = window.pdfjsLib || window["pdfjs-dist/build/pdf"];
      if (!lib) throw new Error("pdfjs");
      lib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      return lib;
    });
  }
  function ensureTesseract() {
    return loadScriptOnce("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js", function () {
      return !!window.Tesseract;
    }).then(function () {
      if (!window.Tesseract) throw new Error("tesseract");
      return window.Tesseract;
    });
  }
  function readAsArrayBuffer(file) {
    if (file && typeof file.arrayBuffer === "function") return file.arrayBuffer();
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(new Error("lectura")); };
      reader.readAsArrayBuffer(file);
    });
  }
  function extractPdfText(file) {
    return ensurePdfJs().then(function (pdfjsLib) {
      return readAsArrayBuffer(file).then(function (buf) {
        return pdfjsLib.getDocument({ data: buf }).promise.then(function (pdf) {
          var parts = [];
          var chain = Promise.resolve();
          for (var p = 1; p <= pdf.numPages; p++) {
            (function (pageNo) {
              chain = chain.then(function () {
                return pdf.getPage(pageNo).then(function (page) {
                  return page.getTextContent().then(function (content) {
                    var byY = {};
                    (content.items || []).forEach(function (it) {
                      var y = Math.round((it.transform && it.transform[5]) || 0);
                      if (!byY[y]) byY[y] = [];
                      byY[y].push({ str: String(it.str || ""), x: (it.transform && it.transform[4]) || 0 });
                    });
                    Object.keys(byY).map(Number).sort(function (a, b) { return b - a; }).forEach(function (y) {
                      var row = byY[y].sort(function (a, b) { return a.x - b.x; }).map(function (t) { return t.str; }).join(" ");
                      row = row.replace(/\s+/g, " ").trim();
                      if (row) parts.push(row);
                    });
                  });
                });
              });
            })(p);
          }
          return chain.then(function () { return parts.join("\n"); });
        });
      });
    });
  }
  function extractImageText(file) {
    return ensureTesseract().then(function (Tesseract) {
      return Tesseract.recognize(file, "spa+eng", {
        logger: function () {},
      }).then(function (res) {
        return (res && res.data && res.data.text) || "";
      });
    });
  }
  function normalizeInvoiceBlob(text) {
    return String(text || "")
      .replace(/\u00a0/g, " ")
      .replace(/[ \t]+/g, " ")
      .replace(/\r/g, "\n");
  }
  function parseInvoiceMoneyCORaw(raw) {
    var t = String(raw || "").trim();
    if (!t) return 0;
    // Amway CO: 184.663,86 o 25.199,00
    if (/^\d{1,3}(?:\.\d{3})*,\d{2}$/.test(t)) {
      return Number(t.replace(/\./g, "").replace(",", ".")) || 0;
    }
    if (/^\d{1,3}(?:\.\d{3})+$/.test(t)) return Number(t.replace(/\./g, "")) || 0;
    if (t.indexOf(",") >= 0) return Number(t.replace(/\./g, "").replace(",", ".")) || 0;
    return Number(String(t).replace(/[^\d.]/g, "")) || 0;
  }
  function parseInvoiceMoneyCO(raw) {
    return Math.round(parseInvoiceMoneyCORaw(raw) || 0);
  }
  function invoiceTaxRate(rest) {
    var t = String(rest || "");
    var iva = t.match(/\bIVA\s*(\d{1,2}(?:[.,]\d{1,2})?)/i);
    if (iva) return Number(String(iva[1]).replace(",", ".")) || 0;
    if (/\b0,00\s*$/.test(t.trim()) && !/\bIVA\b/i.test(t)) return 0;
    return 0;
  }
  function invoiceLineHasIva19(rest) {
    return invoiceTaxRate(rest) === 19;
  }
  function invoicePaidAmount(baseRaw, rest) {
    var base = parseInvoiceMoneyCORaw(baseRaw);
    if (!(base > 0)) return 0;
    var rate = invoiceTaxRate(rest);
    if (rate > 0) return Math.round(base * (1 + rate / 100));
    return Math.round(base);
  }
  function normalizeProductCode(code) {
    var raw = String(code || "").trim().toUpperCase();
    if (!raw) return "";
    var stripped = raw.replace(/(CO|SP|SV|S|V)$/i, "");
    return stripped.length >= 4 ? stripped : raw;
  }
  function searchTokens(text) {
    var t = String(text || "").toLowerCase();
    try { t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    return t.replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter(function (word) {
      return word && word.length >= 2 && !/^(de|del|la|el|los|las|con|para|por|una|uno|the)$/.test(word);
    });
  }
  var INVOICE_CODE_ALIAS = {
    "328677": "127005",
  };
  function catalogProductRows() {
    var rows = [];
    var seen = {};
    function add(row) {
      if (!row || !row.name) return;
      var key = String(row.code || "") + "|" + row.name;
      if (seen[key]) return;
      seen[key] = true;
      rows.push(row);
    }
    (window.TRIBU_CATALOG || []).forEach(add);
    (db && db.products || []).forEach(add);
    return rows;
  }
  function findProductByCode(code) {
    var raw = String(code || "").trim().toUpperCase();
    var aliased = INVOICE_CODE_ALIAS[raw] || INVOICE_CODE_ALIAS[normalizeProductCode(raw)] || "";
    var norm = normalizeProductCode(aliased || raw);
    if (!raw && !aliased) return null;
    var list = catalogProductRows();
    for (var i = 0; i < list.length; i++) {
      var pc = String(list[i].code || "").trim().toUpperCase();
      if (!pc) continue;
      if (pc === raw || pc === aliased || normalizeProductCode(pc) === norm) return list[i];
    }
    return null;
  }
  function matchProductByName(desc) {
    var tokens = searchTokens(desc).filter(function (word) { return !/^\d+$/.test(word) && word !== "piezas" && word !== "pieza"; });
    if (tokens.length < 2) return null;
    var best = null;
    var bestScore = 0;
    var tie = false;
    var catalogOnly = window.TRIBU_CATALOG || [];
    (catalogOnly.length ? catalogOnly : catalogProductRows()).forEach(function (row) {
      var nameTokens = searchTokens(row.name);
      if (!nameTokens.length) return;
      var hit = 0;
      tokens.forEach(function (token) {
        if (nameTokens.indexOf(token) >= 0) hit += 1;
      });
      var distinctive = tokens.filter(function (token) { return token.length >= 5; });
      var distinctiveHit = distinctive.filter(function (token) { return nameTokens.indexOf(token) >= 0; }).length;
      if (distinctive.length && distinctiveHit < distinctive.length) return;
      if (hit < 2) return;
      if (hit > bestScore) {
        best = row;
        bestScore = hit;
        tie = false;
      } else if (hit === bestScore && best && best.name !== row.name) {
        tie = true;
      }
    });
    return tie ? null : best;
  }
  function matchProductFromInvoice(code, desc) {
    return findProductByCode(code) || matchProductByName(desc);
  }
  function packUnitCount(desc, product) {
    var t = String(desc || "") + " " + String((product && product.name) || "");
    var m = t.match(/(\d+)\s*piezas?/i) || t.match(/\bx\s*(\d+)\b/i) || t.match(/\b(\d+)\s*(?:und|unid(?:ades)?|latas?|piezas?)\b/i);
    var n = m ? Number(m[1]) : 1;
    if (!(n >= 2 && n <= 48)) n = 1;
    if (n === 1 && product && /bebida|energizante|\bxs\b/i.test(String(product.name || "") + " " + String(desc || ""))) {
      var xsPack = String(desc || "").match(/\b(6|12|24)\b/);
      if (xsPack) n = Number(xsPack[1]);
    }
    if (n >= 2 && n <= 48) return n;
    return 1;
  }
  function invoiceCodeFromHead(head) {
    var tokens = String(head || "").trim().split(/\s+/);
    for (var i = tokens.length - 1; i >= 0; i--) {
      var tok = String(tokens[i] || "").replace(/[™®]/g, "");
      if (/^(?:[A-Z]{1,3}\d{3,6}[A-Z]{0,3}|\d{5,7}[A-Z]{0,3})$/i.test(tok)) return tok.toUpperCase();
    }
    return "";
  }
  function refreshBuyLineTax(line) {
    if (!line) return;
    var paid = parseMoney(line.amount);
    var rate = Number(line.iva) || 0;
    if (!(paid >= 0) || line.amount === "" || line.amount == null) return;
    var net = rate > 0 ? Math.round(paid / (1 + rate / 100)) : paid;
    line.lineNet = String(net);
    line.ivaAmount = String(Math.max(0, paid - net));
    var units = parseMoney(line.qty) || 1;
    line.unitNet = String(units ? Math.round(net / units) : net);
  }
  function parseInvoiceEmissionDate(full) {
    var text = String(full || "");
    // 1) Prioridad: Fecha Emisión (puede traer hora: 10/12/2026 17:19:34)
    var em =
      text.match(/Fecha\s*(?:de\s*)?Emisi[oó]n\s*[:\s]*(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})(?:\s+\d{1,2}:\d{2}(?::\d{2})?)?/i) ||
      text.match(/Fecha\s*(?:de\s*)?Emisi[oó]n[\s\S]{0,120}?(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/i);
    if (em) {
      var ey = Number(em[3]);
      var emo = Number(em[2]);
      var ed = Number(em[1]);
      if (ey >= 2018 && emo >= 1 && emo <= 12 && ed >= 1 && ed <= 31) {
        return ey + "-" + String(emo).padStart(2, "0") + "-" + String(ed).padStart(2, "0");
      }
    }
    // 2) Otras fechas dd/mm/aaaa, ignorando contexto de resolución DIAN / autorretenedores
    var re = /\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})\b/g;
    var m;
    var best = "";
    var bestScore = -1;
    while ((m = re.exec(text))) {
      var y = Number(m[3]);
      var mo = Number(m[2]);
      var d = Number(m[1]);
      if (y < 2018 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) continue;
      var idx = m.index;
      var ctx = text.slice(Math.max(0, idx - 70), Math.min(text.length, idx + m[0].length + 24));
      if (/DIAN|Autorreten|Res\.?\s*DIAN|Resoluci[oó]n\s+\d+/i.test(ctx)) continue;
      var score = y * 10000 + mo * 100 + d;
      if (score > bestScore) {
        bestScore = score;
        best = y + "-" + String(mo).padStart(2, "0") + "-" + String(d).padStart(2, "0");
      }
    }
    return best;
  }
  // Kits premio / gratis → productos sueltos a $0 para stock real.
  function freeKitParts(productName) {
    var n = foldSearch(productName || "");
    if (!n) return null;
    if (n.indexOf("kitglister") >= 0 || (n.indexOf("glister") >= 0 && n.indexOf("loc") >= 0 && n.indexOf("complex") >= 0)) {
      return [
        "Pasta de Dientes Multiacción 200 g",
        "L.O.C. Concentrado Multiusos",
        "B Complex Dual Release",
      ];
    }
    return null;
  }
  function expandFreeKitLines(lines) {
    var out = [];
    (lines || []).forEach(function (row) {
      var amt = parseMoney(row.amount);
      var parts = freeKitParts(row.product);
      var looksFree = !(amt > 0) || /premio|gratis|regalo/i.test(String(row.product || ""));
      if (parts && looksFree) {
        var q = String(row.qty || "1");
        parts.forEach(function (name) {
          out.push({
            product: name,
            qty: q,
            amount: "0",
            code: row.code || "",
            iva: 0,
          });
        });
      } else {
        out.push(row);
      }
    });
    return out;
  }
  function parseAmwayInvoiceText(text) {
    var raw = normalizeInvoiceBlob(text);
    var rows = raw.split(/\n+/).map(function (l) { return l.replace(/\s+/g, " ").trim(); }).filter(Boolean);
    var out = { document: "", date: "", lines: [], shipAmount: 0, shipApply: false };
    var full = rows.join("\n");
    var doc =
      full.match(/\bN\.?\s*º?\s*(WN[A-Z0-9]{4,})\b/i) ||
      full.match(/\b(WN[A-Z0-9]{4,})\b/i) ||
      full.match(/(?:No\.?\s*(?:de\s*)?(?:Factura|Fact\.?)|Factura(?:\s*electr[oó]nica)?)\s*[:\s#]*(\d{8,})\b/i) ||
      full.match(/\b(10000\d{5,})\b/);
    if (doc) out.document = String(doc[1] || doc[0] || "").replace(/^N\.?\s*º?\s*/i, "").trim();
    out.date = parseInvoiceEmissionDate(full);

    // Filas Amway: # CANT 94 DESCRIPCIÓN [CÓDIGO] [IVA 19,00|0,00] UNITARIO TOTAL
    // El 94 es tarifa de impuesto, NO la cantidad.
    // PRECIO TOTAL es base sin IVA; si la línea trae IVA 19%, el valor pagado = base * 1.19.
    var rowRe = /^(\d{1,2})\s+(\d{1,3})\s+94\s+(.+)$/;
    var used = {};
    rows.forEach(function (line) {
      var m = line.match(rowRe);
      if (!m) return;
      var qty = Number(m[2]);
      if (!(qty > 0 && qty <= 500)) return;
      var rest = m[3];
      var moneyToks = rest.match(/\d{1,3}(?:\.\d{3})*,\d{2}/g) || [];
      if (!moneyToks.length) return;
      var baseTok = moneyToks[moneyToks.length - 1];
      var total = invoicePaidAmount(baseTok, rest);
      if (!Number.isFinite(total) || total < 0) return;

      if (/Cargo de Manejo|SRV0001|Flete|Env[ií]o Amway/i.test(rest)) {
        if (!(total > 0)) return;
        out.shipApply = true;
        out.shipAmount = total;
        return;
      }

      var head = rest
        .replace(/\d{1,3}(?:\.\d{3})*,\d{2}/g, " ")
        .replace(/\bIVA\b/gi, " ")
        .replace(/\b\d{1,2}[.,]\d{2}\b/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      var code = invoiceCodeFromHead(head);
      var desc = code ? head.replace(new RegExp("\\b" + code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"), " ").replace(/\s+/g, " ").trim() : head;
      if (!desc && !code) return;

      var prod = matchProductFromInvoice(code, desc);
      var name = prod ? prod.name : (desc || code);
      var rate = invoiceTaxRate(rest);
      var lineNetRaw = parseInvoiceMoneyCORaw(baseTok);
      var lineNet = Math.round(lineNetRaw);
      var ivaAmount = Math.max(0, total - lineNet);
      var unitNet = moneyToks.length >= 2 ? Math.round(parseInvoiceMoneyCORaw(moneyToks[moneyToks.length - 2])) : (qty ? Math.round(lineNetRaw / qty) : lineNet);
      var pack = packUnitCount(desc, prod);
      var units = qty * pack;
      if (used[name] != null) {
        var prev = out.lines[used[name]];
        prev.qty = String((Number(prev.qty) || 0) + units);
        prev.amount = String((Number(prev.amount) || 0) + total);
        prev.lineNet = String((Number(prev.lineNet) || 0) + Math.round(lineNet));
        prev.ivaAmount = String((Number(prev.ivaAmount) || 0) + ivaAmount);
        return;
      }
      used[name] = out.lines.length;
      out.lines.push({
        product: name,
        qty: String(units),
        amount: String(total),
        code: (prod && prod.code) || normalizeProductCode(code) || code,
        invoiceCode: code,
        iva: rate,
        ivaAmount: String(ivaAmount),
        unitNet: String(Math.round(unitNet)),
        lineNet: String(Math.round(lineNet)),
        pack: pack,
        invoiceQty: String(qty),
      });
    });

    if (!out.shipApply) {
      var shipLine = rows.filter(function (l) { return /Cargo de Manejo|SRV0001/i.test(l); })[0];
      if (shipLine) {
        var shipMoney = shipLine.match(/\d{1,3}(?:\.\d{3})*,\d{2}/g) || [];
        if (shipMoney.length) {
          out.shipApply = true;
          out.shipAmount = invoicePaidAmount(shipMoney[shipMoney.length - 1], shipLine);
        }
      }
    }
    out.lines = expandFreeKitLines(out.lines);
    out.buyPoints = parseInvoiceBuyPoints(full);
    return out;
  }
  function parseBuyPoints(raw) {
    var t = String(raw ?? "").trim().replace(/\s/g, "");
    if (!t) return null;
    if (t.indexOf(",") >= 0) t = t.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
    var n = Number(t);
    if (!Number.isFinite(n) || n < 0) return NaN;
    return Math.round(n * 100) / 100;
  }
  function formatBuyPoints(n) {
    if (n == null || n === "") return "";
    var v = Number(n);
    if (!Number.isFinite(v)) return "";
    return String(v).replace(".", ",");
  }
  function parseInvoiceBuyPoints(text) {
    var full = String(text || "");
    var label = /PTOS?\.?\s*ESTA\s*COMPRA|PUNTOS?\s+(?:DE\s+)?(?:ESTA\s+)?COMPRA/i;
    var same = full.match(/PTOS?\.?\s*ESTA\s*COMPRA\s*[:\-]?\s*([\d.]+,\d{1,2}|\d+[.,]\d+|\d+)/i)
      || full.match(/PUNTOS?\s+(?:DE\s+)?(?:ESTA\s+)?COMPRA\s*[:\-]?\s*([\d.]+,\d{1,2}|\d+[.,]\d+|\d+)/i);
    if (same) {
      var direct = parseBuyPoints(same[1]);
      if (Number.isFinite(direct)) return direct;
    }
    var lines = full.split(/\n+/);
    for (var i = 0; i < lines.length; i++) {
      if (!label.test(lines[i])) continue;
      var tail = lines[i].match(/([\d.]+,\d{1,2}|\d+[.,]\d+)\s*$/);
      if (tail) {
        var onLine = parseBuyPoints(tail[1]);
        if (Number.isFinite(onLine)) return onLine;
      }
      var next = String(lines[i + 1] || "").match(/^\s*([\d.]+,\d{1,2}|\d+[.,]\d+|\d+)\s*$/);
      if (next) {
        var below = parseBuyPoints(next[1]);
        if (Number.isFinite(below)) return below;
      }
    }
    return null;
  }
  function purchaseGroupPoints(group) {
    var rows = group || [];
    for (var i = 0; i < rows.length; i++) {
      if (rows[i] && rows[i].buyPoints != null && rows[i].buyPoints !== "") return rows[i].buyPoints;
    }
    return "";
  }
  function purchaseListTitle(base, group) {
    var title = base || "Compra";
    var pts = purchaseGroupPoints(group);
    if (pts !== "" && pts != null) title += " · " + formatBuyPoints(pts) + " pts";
    return title;
  }
  function buyPointsField() {
    return '<label class="field"><span>Puntos de la compra</span><input class="input" data-field="buyPoints" inputmode="decimal" value="' + esc(draft.buyPoints || "") + '" placeholder="Ej. 181,08"></label>';
  }
  function compraUsesBuyLines() {
    return !!(draft && draft.kind === "compra" && (!draft.editId || (draft.editPurchaseIds && draft.editPurchaseIds.length)));
  }
  function readBuyPointsOrFail(raw) {
    if (!String(raw || "").trim()) return "";
    var n = parseBuyPoints(raw);
    if (!Number.isFinite(n)) return null;
    return n;
  }
  function applyInvoiceScan(parsed, fileName) {
    if (!draft || draft.kind !== "compra" || (draft.editId && !compraUsesBuyLines())) return;
    var filled = 0;
    if (parsed.document) {
      draft.document = parsed.document;
      filled += 1;
    }
    if (parsed.date && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date)) {
      draft.date = parsed.date;
    }
    if (parsed.lines && parsed.lines.length) {
      var expanded = expandFreeKitLines(parsed.lines);
      draft.buyLines = expanded.map(function (row) {
        return createBuyLine({
          product: row.product,
          qty: row.qty || "1",
          amount: row.amount || "",
          code: row.code || "",
          invoiceCode: row.invoiceCode || row.code || "",
          iva: row.iva || 0,
          ivaAmount: row.ivaAmount || "0",
          unitNet: row.unitNet || "",
          lineNet: row.lineNet || "",
          pack: row.pack || 1,
          invoiceQty: row.invoiceQty || row.qty || "1",
        });
      });
      filled += expanded.length;
    }
    if (parsed.shipApply && parsed.shipAmount > 0) {
      draft.shipApply = "Sí";
      draft.shipAmount = String(Math.round(parsed.shipAmount));
      filled += 1;
    } else {
      draft.shipApply = "No";
    }
    if (parsed.buyPoints != null && Number.isFinite(parsed.buyPoints)) {
      draft.buyPoints = formatBuyPoints(parsed.buyPoints);
      filled += 1;
    }
    draft.invoiceScanName = fileName || "";
    if (!filled) {
      toast("Leí el archivo, pero no reconocí productos. Revisa o completa a mano.");
      return;
    }
    toast("Factura leída: " + filled + " dato(s). Revisa cantidades, valores y puntos.");
  }
  function scanInvoiceFile(file) {
    if (!file || !draft || draft.kind !== "compra" || (draft.editId && !compraUsesBuyLines())) return;
    var name = file.name || "factura";
    var type = String(file.type || "").toLowerCase();
    var isPdf = type.indexOf("pdf") >= 0 || /\.pdf$/i.test(name);
    var isImg = type.indexOf("image/") === 0 || /\.(jpe?g|png|webp|gif|heic)$/i.test(name);
    if (!isPdf && !isImg) {
      toast("Adjunta un PDF o una imagen de la factura.");
      return;
    }
    toast(isPdf ? "Leyendo PDF…" : "Leyendo imagen (puede tardar)…");
    var job = isPdf ? extractPdfText(file) : extractImageText(file);
    job.then(function (text) {
      if (!String(text || "").trim()) {
        toast("No pude sacar texto de ese archivo. Completa a mano.");
        return;
      }
      var parsed = parseAmwayInvoiceText(text);
      applyInvoiceScan(parsed, name);
      render();
    }).catch(function () {
      toast("No pude analizar la factura. Revisa conexión e inténtalo otra vez.");
    });
  }
  function buyDateScanRow() {
    return '<div class="buy-top-row">'
      + '<label class="field buy-date"><span>Fecha</span><input class="input" data-field="date" type="date" value="' + esc(draft.date || "") + '"></label>'
      + '<label class="field buy-doc"><span>No. factura</span><input class="input" data-field="document" value="' + esc(draft.document || "") + '" placeholder="WN…"></label>'
      + '<label class="buy-scan" title="Adjuntar factura (PDF, imagen o cámara)" aria-label="Adjuntar factura">'
      + '<input type="file" accept="image/*,application/pdf" data-invoice="pick">'
      + '<span class="buy-scan-ico" aria-hidden="true">' + icon("attach") + "</span>"
      + "</label>"
      + "</div>";
  }
  function buyLineCard(line, idx) {
    var amountRaw = line.amount;
    var amountShown = "";
    if (amountRaw !== "" && amountRaw != null) {
      var amtNum = parseMoney(amountRaw);
      amountShown = Number.isFinite(amtNum) && amtNum > 0 ? formatThousands(amtNum) : (amtNum === 0 ? "0" : "");
    }
    var canRemove = buyLines().length > 1;
    var pick = '<button type="button" class="field pick sale-pick buy-pick" data-act="picker" data-which="buyProduct:' + idx + '"><strong class="' + (line.product ? "" : "ph") + '">' + esc(line.product || "Elegir producto") + "</strong></button>";
    if (!line.product) {
      return '<div class="sale-line bare buy-line" data-buy-card="' + idx + '">' + pick + "</div>";
    }
    var trash = canRemove
      ? '<button type="button" class="buy-trash" data-act="buy-line-remove" data-line="' + idx + '" aria-label="Quitar producto">' + icon("trash") + "</button>"
      : "";
    var qty = '<div class="qty-stepper buy-qty" aria-label="Cantidad"><button type="button" class="qty-btn" data-act="buy-qty" data-line="' + idx + '" data-dir="-1" aria-label="Menos">−</button><input class="input" data-buy-line="' + idx + '" data-line-field="qty" inputmode="numeric" value="' + esc(line.qty || "1") + '" aria-label="Cantidad"><button type="button" class="qty-btn" data-act="buy-qty" data-line="' + idx + '" data-dir="1" aria-label="Más">+</button></div>';
    var price = '<span class="money-field buy-amount"><span class="money-prefix">' + esc(currencyPrefix()) + '</span><input class="input" data-buy-line="' + idx + '" data-line-field="amount" inputmode="numeric" value="' + esc(amountShown) + '" placeholder="0" aria-label="Total de la línea"></span>';
    var rate = Number(line.iva) || 0;
    var totalPaid = parseMoney(line.amount);
    var net = parseMoney(line.lineNet);
    if (!(net > 0) && totalPaid > 0) net = rate > 0 ? Math.round(totalPaid / (1 + rate / 100)) : totalPaid;
    var ivaAmount = parseMoney(line.ivaAmount);
    if (!(ivaAmount > 0) && rate > 0 && totalPaid > 0) ivaAmount = Math.max(0, totalPaid - net);
    var unitNet = parseMoney(line.unitNet);
    var units = parseMoney(line.qty) || 1;
    if (!(unitNet > 0) && net > 0 && Number(line.pack) > 1) unitNet = Math.round(net / (parseMoney(line.invoiceQty) || 1));
    if (!(unitNet > 0) && net > 0) unitNet = Math.round(net / units);
    var packNote = Number(line.pack) > 1
      ? ((line.invoiceQty || "1") + " paq. × " + line.pack + " und.")
      : "";
    var saleUnit = units > 0 ? Math.round(net / units) : net;
    var meta = '<div class="buy-line-meta">'
      + (line.code ? "<span>Código " + esc(line.code) + "</span>" : "")
      + (packNote ? "<span>" + esc(packNote) + "</span>" : "")
      + "<span>Unitario " + money(unitNet) + "</span>"
      + (Number(line.pack) > 1 ? "<span>Por und. " + money(saleUnit) + "</span>" : "")
      + "<span>IVA " + (rate ? (String(rate).replace(".", ",") + "% ") : "0% ") + money(ivaAmount) + "</span>"
      + "<span>Total " + money(totalPaid) + "</span>"
      + "</div>";
    return '<article class="card sale-line buy-line" data-buy-card="' + idx + '">'
      + '<div class="buy-line-row">' + linePhoto(line.product) + pick + qty + price + trash + "</div>"
      + meta
      + "</article>";
  }
  function saleGroupKey(s) {
    if (!s) return "";
    if (s.saleGroup) return "g:" + String(s.saleGroup);
    return "f:" + String(s.date || "") + "|" + String(s.client || "") + "|" + String(s.by || "");
  }
  function salesGroupedWith(sale) {
    if (!sale) return [];
    var key = saleGroupKey(sale);
    return (db.sales || []).filter(function (s) { return saleGroupKey(s) === key; })
      .slice()
      .sort(function (a, b) { return String(a.id || "").localeCompare(String(b.id || "")); });
  }
  function purchaseGroupKey(p) {
    if (!p) return "";
    if (p.purchaseGroup) return "g:" + String(p.purchaseGroup);
    var doc = String(p.document || "").trim().toUpperCase();
    if (doc) return "d:" + doc + "|" + String(p.date || "") + "|" + String(p.by || "");
    return "i:" + String(p.id || "");
  }
  function purchasesGroupedWith(buy) {
    if (!buy) return [];
    var key = purchaseGroupKey(buy);
    return (db.purchases || []).filter(function (p) { return purchaseGroupKey(p) === key; })
      .slice()
      .sort(function (a, b) { return String(a.id || "").localeCompare(String(b.id || "")); });
  }
  function lineStockRemaining(product, lineIndex) {
    if (!product) return 0;
    var base = productStock(product);
    if (draft && draft.kind === "venta" && (draft.editId || (draft.editSaleIds && draft.editSaleIds.length))) {
      var editIds = draft.editSaleIds && draft.editSaleIds.length
        ? draft.editSaleIds
        : [draft.editId];
      (db.sales || []).forEach(function (s) {
        if (editIds.indexOf(s.id) < 0) return;
        if (s.product === product) base += L.num(s.qty);
      });
    }
    var lines = saleLines();
    var used = 0;
    for (var i = 0; i < lines.length; i++) {
      if (i === lineIndex) continue;
      if (lines[i].product !== product) continue;
      used += parseMoney(lines[i].qty);
    }
    return base - used;
  }
  function formatThousands(n) {
    var v = Math.round(L.num(n));
    if (!(v > 0)) return "";
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  function syncSaleLine(line, lineIndex) {
    if (!line) return;
    var prod = findProduct(line.product);
    if (!prod) {
      line.total = "";
      return;
    }
    var qty = parseMoney(line.qty);
    if (!(qty > 0)) qty = 1;
    var unit = parseMoney(line.unitPrice);
    var priceEmpty = String(line.unitPrice || "").trim() === "";
    if (!(unit > 0) && priceEmpty) unit = unitCharge(prod, draft && draft.client);
    if (unit > 0 && priceEmpty) line.unitPrice = String(Math.round(unit));
    line.total = unit > 0 ? String(Math.round(unit * qty)) : "0";
    if (isQuoteDraft()) {
      line.qty = String(qty);
      return;
    }
    var left = lineStockRemaining(line.product, lineIndex);
    if (left < qty) {
      qty = Math.max(1, left);
      line.qty = String(qty);
      line.total = unit > 0 ? String(Math.round(unit * qty)) : "0";
    } else {
      line.qty = String(qty);
    }
  }
  function saleTotals() {
    var lines = saleLines();
    var subtotal = 0;
    for (var i = 0; i < lines.length; i++) subtotal += parseMoney(lines[i].total);
    var abono = parseMoney(draft.abono);
    if (abono < 0) abono = 0;
    if (abono > subtotal) abono = subtotal;
    var saldo = subtotal - abono;
    return { subtotal: subtotal, abono: abono, saldo: saldo };
  }
  function linePhoto(productName) {
    var prod = findProduct(productName) || {};
    var letter = String(productName || "?").trim().charAt(0).toUpperCase();
    return shot(prod.code, letter, false, prod.photo);
  }
  function saleLineCard(line, idx) {
    var quoting = isQuoteDraft();
    var prod = findProduct(line.product);
    var left = line.product ? lineStockRemaining(line.product, idx) : 0;
    var priceShown = line.unitPrice ? formatThousands(parseMoney(line.unitPrice)) : "";
    var canRemove = saleLines().length > 1;
    var pick = '<button type="button" class="field pick sale-pick" data-act="picker" data-which="lineProduct:' + idx + '"><span>Producto</span><strong class="' + (line.product ? "" : "ph") + '">' + esc(line.product || "Elegir producto") + "</strong></button>";
    if (!line.product) {
      return '<div class="sale-line bare" data-sale-card="' + idx + '">' + pick + "</div>";
    }
    var head = canRemove
      ? '<div class="sale-line-head"><button type="button" class="buy-trash" data-act="sale-line-remove" data-line="' + idx + '" aria-label="Quitar producto">' + icon("trash") + "</button></div>"
      : "";
    var metaBits = [];
    if (!quoting) metaBits.push("Stock disponible: " + trimNum(left));
    if (prod && prod.suggestedPrice) {
      metaBits.push("Te sale " + money(entrepreneurPrice(prod.suggestedPrice)));
      metaBits.push("Público " + money(prod.suggestedPrice));
    }
    var priceLabel = quoting ? "Precio venta al público" : "Precio venta";
    var details = '<div class="sale-line-meta">' + linePhoto(line.product) + (metaBits.length ? "<small>" + esc(metaBits.join(" · ")) + "</small>" : "") + "</div>"
      + '<div class="sale-line-grid"><label class="field"><span>Cantidad</span><div class="qty-stepper"><button type="button" class="qty-btn" data-act="sale-qty" data-line="' + idx + '" data-dir="-1" aria-label="Menos">−</button><input class="input" data-sale-line="' + idx + '" data-line-field="qty" inputmode="numeric" value="' + esc(line.qty || "1") + '"><button type="button" class="qty-btn" data-act="sale-qty" data-line="' + idx + '" data-dir="1" aria-label="Más">+</button></div></label>'
      + '<label class="field"><span>' + esc(priceLabel) + '</span><span class="money-field"><span class="money-prefix">' + esc(currencyPrefix()) + '</span><input class="input" data-sale-line="' + idx + '" data-line-field="unitPrice" inputmode="numeric" value="' + esc(priceShown) + '" placeholder="0"></span></label></div>'
      + '<div class="kv"><span>Total línea</span><strong data-line-total="' + idx + '">' + money(parseMoney(line.total)) + "</strong></div>";
    return '<article class="card sale-line" data-sale-card="' + idx + '">' + head + pick + details + "</article>";
  }
  function clientMatch(a, b) {
    if (isHomeClient(a) || isHomeClient(b)) return isHomeClient(a) && isHomeClient(b);
    return a === b;
  }
  function saleKey(s) {
    return String(s.id || ("sale|" + s.client + "|" + s.product + "|" + s.date + "|" + s.total));
  }
  function consumoKey(c) {
    return String(c.id || ("consumo|" + c.product + "|" + c.date + "|" + c.qty));
  }
  function paymentSaleIds(p) {
    if (!p) return [];
    if (Array.isArray(p.saleIds)) return p.saleIds.map(String).filter(Boolean);
    return [];
  }
  function clientChargeItems(clientName) {
    var items = [];
    (db.sales || []).forEach(function (s) {
      if (!clientMatch(s.client, clientName)) return;
      items.push({
        id: saleKey(s),
        kind: "sale",
        product: s.product,
        qty: L.num(s.qty),
        unit: L.num(s.qty) ? Math.round(L.num(s.total) / L.num(s.qty)) : 0,
        total: L.num(s.total),
        date: s.date,
      });
    });
    if (isHomeClient(clientName)) {
      (db.consumption || []).forEach(function (c) {
        items.push({
          id: consumoKey(c),
          kind: "consumo",
          product: c.product,
          qty: L.num(c.qty),
          unit: L.num(c.dealerUnit),
          total: Math.round(L.num(c.dealerUnit) * L.num(c.qty)),
          date: c.date,
        });
      });
    }
    items.sort(function (a, b) {
      var d = String(a.date || "").localeCompare(String(b.date || ""));
      if (d) return d;
      return String(a.id).localeCompare(String(b.id));
    });
    return items;
  }
  function allocateClientPayments(clientName) {
    var items = clientChargeItems(clientName);
    var paidMap = {};
    items.forEach(function (it) { paidMap[it.id] = 0; });
    function dueOf(id, total) {
      return Math.max(0, L.num(total) - L.num(paidMap[id]));
    }
    function applyAmount(ids, amount) {
      var rem = Math.max(0, L.num(amount));
      if (!(rem > 0)) return;
      var target = ids && ids.length
        ? items.filter(function (it) { return ids.indexOf(it.id) >= 0; })
        : items;
      for (var i = 0; i < target.length && rem > 0; i++) {
        var it = target[i];
        var room = dueOf(it.id, it.total);
        if (!(room > 0)) continue;
        var take = Math.min(room, rem);
        paidMap[it.id] += take;
        rem -= take;
      }
    }
    var pays = (db.payments || []).filter(function (p) {
      return clientMatch(p.client, clientName);
    }).slice().sort(function (a, b) {
      var d = String(a.date || "").localeCompare(String(b.date || ""));
      if (d) return d;
      return String(a.id || "").localeCompare(String(b.id || ""));
    });
    pays.forEach(function (p) {
      var ids = paymentSaleIds(p);
      if (ids.length) applyAmount(ids, p.amount);
    });
    pays.forEach(function (p) {
      var ids = paymentSaleIds(p);
      if (!ids.length) applyAmount(null, p.amount);
    });
    return items.map(function (it) {
      var paid = Math.min(L.num(it.total), L.num(paidMap[it.id]));
      var due = Math.max(0, L.num(it.total) - paid);
      var prod = findProduct(it.product) || {};
      var src = "";
      if (prod.photo && String(prod.photo).indexOf("data:image") === 0) src = prod.photo;
      else if (prod.code) src = "img/p/" + prod.code + ".png?v=web";
      return {
        id: it.id,
        product: it.product,
        qty: it.qty,
        unit: it.unit,
        total: it.total,
        paid: paid,
        due: due,
        date: it.date,
        imgSrc: src,
      };
    });
  }
  function openClientCharges(clientName) {
    return allocateClientPayments(clientName).filter(function (r) { return r.due > 0.5; });
  }
  function statementRows(clientName) {
    // En el ticket: pagos a productos sí bajan esa línea; pagos al total de la deuda
    // se muestran como "Abono realizado" sin alterar los subtotales de cada producto.
    var items = clientChargeItems(clientName);
    var linkedPaid = {};
    items.forEach(function (it) { linkedPaid[it.id] = 0; });
    function dueAfterLinked(id, total) {
      return Math.max(0, L.num(total) - L.num(linkedPaid[id]));
    }
    function applyLinked(ids, amount) {
      var rem = Math.max(0, L.num(amount));
      if (!(rem > 0) || !ids || !ids.length) return;
      var target = items.filter(function (it) { return ids.indexOf(it.id) >= 0; });
      for (var i = 0; i < target.length && rem > 0; i++) {
        var it = target[i];
        var room = dueAfterLinked(it.id, it.total);
        if (!(room > 0)) continue;
        var take = Math.min(room, rem);
        linkedPaid[it.id] += take;
        rem -= take;
      }
    }
    var pays = (db.payments || []).filter(function (p) {
      return clientMatch(p.client, clientName);
    }).slice().sort(function (a, b) {
      var d = String(a.date || "").localeCompare(String(b.date || ""));
      if (d) return d;
      return String(a.id || "").localeCompare(String(b.id || ""));
    });
    var accountPaid = 0;
    pays.forEach(function (p) {
      var ids = paymentSaleIds(p);
      if (ids.length) applyLinked(ids, p.amount);
      else accountPaid += Math.max(0, L.num(p.amount));
    });
    var rows = [];
    var sold = 0;
    items.forEach(function (it) {
      var lineTotal = dueAfterLinked(it.id, it.total);
      if (!(lineTotal > 0.5)) return;
      var prod = findProduct(it.product) || {};
      var src = "";
      if (prod.photo && String(prod.photo).indexOf("data:image") === 0) src = prod.photo;
      else if (prod.code) src = "img/p/" + prod.code + ".png?v=web";
      rows.push({
        product: it.product,
        qty: it.qty,
        unit: it.unit,
        total: lineTotal,
        date: it.date,
        imgSrc: src,
      });
      sold += lineTotal;
    });
    var paid = Math.min(accountPaid, sold);
    var due = Math.max(0, sold - paid);
    return { rows: rows, sold: sold, paid: paid, due: due, openOnly: !(paid > 0.5) };
  }
  function drawStatementImage(clientName, custom) {
    var isQuote = !!(custom && custom.kind === "quote");
    var st = isQuote
      ? { rows: custom.rows || [], sold: L.num(custom.total), paid: 0, due: L.num(custom.total) }
      : statementRows(clientName);
    var ticketTitle = isQuote ? "Cotización" : "Estado de cuenta";
    var rows = st.rows.slice(-10);
    var canvas = document.createElement("canvas");
    canvas.width = 1080;
    var rowH = 86;
    var bodyH = Math.max(rowH, rows.length * rowH);
    canvas.height = Math.max(1680, 700 + bodyH + 520);
    var g = canvas.getContext("2d");
    var W = canvas.width;
    var H = canvas.height;
    var x0 = 78;
    var w = W - 156;
    var y0 = 70;
    var h = H - 140;
    var zig = 16;
    var lime = "#8bc34a";
    var limeDeep = "#689f38";
    var green = "#1c6b45";
    var greenDark = "#0f3d28";
    var ink = "#1a2e22";
    var mute = "#5f7368";

    function roundRect(x, y, rw, rh, r) {
      var rr = Math.min(r, rw / 2, rh / 2);
      g.beginPath();
      g.moveTo(x + rr, y);
      g.arcTo(x + rw, y, x + rw, y + rh, rr);
      g.arcTo(x + rw, y + rh, x, y + rh, rr);
      g.arcTo(x, y + rh, x, y, rr);
      g.arcTo(x, y, x + rw, y, rr);
      g.closePath();
    }
    function ticketPath() {
      var notchY = y0 + 150;
      var notchR = 22;
      g.beginPath();
      g.moveTo(x0, y0 + zig);
      for (var tx = 0; tx < w; tx += zig * 2) {
        g.lineTo(x0 + Math.min(tx + zig, w), y0);
        g.lineTo(x0 + Math.min(tx + zig * 2, w), y0 + zig);
      }
      g.lineTo(x0 + w, notchY - notchR);
      g.arc(x0 + w, notchY, notchR, -Math.PI / 2, Math.PI / 2, true);
      g.lineTo(x0 + w, y0 + h - zig);
      for (var bx = w; bx > 0; bx -= zig * 2) {
        g.lineTo(x0 + Math.max(bx - zig, 0), y0 + h);
        g.lineTo(x0 + Math.max(bx - zig * 2, 0), y0 + h - zig);
      }
      g.lineTo(x0, notchY + notchR);
      g.arc(x0, notchY, notchR, Math.PI / 2, -Math.PI / 2, true);
      g.closePath();
    }
    function hexPath(cx, cy, r) {
      g.beginPath();
      for (var i = 0; i < 6; i++) {
        var a = Math.PI / 6 + i * Math.PI / 3;
        var hx = cx + r * Math.cos(a);
        var hy = cy + r * Math.sin(a);
        if (i === 0) g.moveTo(hx, hy);
        else g.lineTo(hx, hy);
      }
      g.closePath();
    }
    function drawHex(cx, cy, r, fill, stroke, alpha) {
      g.save();
      g.globalAlpha = alpha == null ? 1 : alpha;
      hexPath(cx, cy, r);
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = Math.max(1.5, r * 0.08);
        g.stroke();
      }
      g.restore();
    }
    function hexCluster(ox, oy, scale) {
      var s = scale || 1;
      var R = 28 * s;
      var dx = R * 1.62;
      var dy = R * 1.4;
      var cells = [
        [0, 0, R * 1.05, lime, 0.42],
        [dx, 0, R * 0.92, limeDeep, 0.34],
        [-dx * 0.55, dy, R * 0.88, "#aed581", 0.38],
        [dx * 0.55, dy, R * 1.0, lime, 0.3],
        [0, -dy * 0.95, R * 0.78, "#c5e1a5", 0.36],
        [dx * 1.05, dy * 0.95, R * 0.7, limeDeep, 0.28],
        [-dx, -dy * 0.2, R * 0.65, "#9ccc65", 0.32],
      ];
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i];
        drawHex(ox + c[0], oy + c[1], c[2], c[3], "#ffffff", c[4]);
        drawHex(ox + c[0], oy + c[1], c[2] * 0.72, null, "rgba(255,255,255,.55)", 0.55);
      }
    }
    function dashLine(x1, y, x2) {
      g.strokeStyle = "#c5dbc8";
      g.lineWidth = 2;
      g.setLineDash([5, 7]);
      g.beginPath();
      g.moveTo(x1, y);
      g.lineTo(x2, y);
      g.stroke();
      g.setLineDash([]);
    }

    // Fondo blanco
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, W, H);

    // Sombra de la tirilla
    g.save();
    g.shadowColor = "rgba(28, 107, 69, .14)";
    g.shadowBlur = 24;
    g.shadowOffsetY = 8;
    ticketPath();
    g.fillStyle = "#ffffff";
    g.fill();
    g.restore();

    ticketPath();
    g.fillStyle = "#ffffff";
    g.fill();

    // Hexágonos recortados a la silueta de la tirilla (dientes incluidos)
    g.save();
    ticketPath();
    g.clip();
    hexCluster(x0 + 92, y0 + 56, 1.05);
    hexCluster(x0 + w - 92, y0 + 58, 0.95);
    hexCluster(x0 + 100, y0 + h - 48, 1.0);
    hexCluster(x0 + w / 2, y0 + h - 42, 0.85);
    hexCluster(x0 + w - 100, y0 + h - 50, 1.0);
    g.fillStyle = "rgba(139, 195, 74, .16)";
    g.fillRect(x0 + 36, y0 + 96, w - 72, 48);
    g.restore();

    ticketPath();
    g.strokeStyle = lime;
    g.lineWidth = 3;
    g.stroke();

    // Título
    g.fillStyle = greenDark;
    g.font = "700 52px Segoe UI, system-ui, sans-serif";
    g.textAlign = "center";
    g.fillText(ticketTitle, W / 2, y0 + 132);
    g.textAlign = "left";

    // Datos cliente
    var infoY = y0 + 188;
    g.font = "600 26px Segoe UI, system-ui, sans-serif";
    g.fillStyle = mute;
    g.fillText("Cliente", x0 + 56, infoY);
    g.fillText("Fecha", x0 + w - 280, infoY);
    g.fillStyle = ink;
    g.font = "700 30px Segoe UI, system-ui, sans-serif";
    g.fillText(String(clientLabel(clientName)).slice(0, 28), x0 + 56, infoY + 36);
    g.fillText(L.formatLong(L.todayISO()), x0 + w - 280, infoY + 36);
    dashLine(x0 + 56, infoY + 48, x0 + w / 2 - 20);
    dashLine(x0 + w - 280, infoY + 48, x0 + w - 56);

    // Tabla de productos
    var tableX = x0 + 48;
    var tableW = w - 96;
    var tableY = infoY + 78;
    var headH = 58;
    roundRect(tableX, tableY, tableW, headH + bodyH + 18, 22);
    g.fillStyle = "#fff";
    g.fill();
    g.strokeStyle = limeDeep;
    g.lineWidth = 3;
    g.stroke();

    roundRect(tableX + 8, tableY + 8, tableW - 16, headH, 16);
    g.fillStyle = "#eef7e4";
    g.fill();
    g.strokeStyle = lime;
    g.lineWidth = 2;
    g.stroke();

    g.fillStyle = greenDark;
    g.font = "700 24px Segoe UI, system-ui, sans-serif";
    g.fillText("Descripción", tableX + 28, tableY + 44);
    g.fillText("Cant.", tableX + tableW - 330, tableY + 44);
    g.fillText("Precio", tableX + tableW - 230, tableY + 44);
    g.fillText("Subtotal", tableX + tableW - 120, tableY + 44);

    function loadImg(src) {
      return new Promise(function (resolve) {
        if (!src) return resolve(null);
        var img = new Image();
        img.onload = function () { resolve(img); };
        img.onerror = function () { resolve(null); };
        img.src = src;
      });
    }
    var payInfo = payoutDisplay();
    return Promise.all(rows.map(function (r) { return loadImg(r.imgSrc); }).concat([loadImg(bankLogoSrc(payInfo.bankId))])).then(function (imgs) {
      var payImg = imgs.pop();
      var y = tableY + headH + 18;
      if (!rows.length) {
        g.fillStyle = mute;
        g.font = "500 28px Segoe UI, system-ui, sans-serif";
        g.fillText("Sin movimientos en este corte.", tableX + 28, y + 40);
      }
      rows.forEach(function (r, i) {
        var ry = y + i * rowH;
        if (i % 2 === 1) {
          g.fillStyle = "#f4faef";
          g.fillRect(tableX + 10, ry, tableW - 20, rowH - 6);
        }
        var img = imgs[i];
        g.fillStyle = "#e8f5e0";
        roundRect(tableX + 22, ry + 10, 52, 52, 12);
        g.fill();
        if (img) {
          g.save();
          roundRect(tableX + 22, ry + 10, 52, 52, 12);
          g.clip();
          g.drawImage(img, tableX + 22, ry + 10, 52, 52);
          g.restore();
        } else {
          g.fillStyle = limeDeep;
          g.font = "700 22px Segoe UI, system-ui, sans-serif";
          g.fillText(String(r.product || "?").charAt(0).toUpperCase(), tableX + 40, ry + 44);
        }
        g.fillStyle = ink;
        g.font = "600 26px Segoe UI, system-ui, sans-serif";
        g.fillText(String(r.product || "").slice(0, 22), tableX + 88, ry + 44);
        g.font = "500 24px Segoe UI, system-ui, sans-serif";
        g.fillText(trimNum(r.qty), tableX + tableW - 310, ry + 44);
        g.fillText(money(r.unit), tableX + tableW - 240, ry + 44);
        g.font = "700 24px Segoe UI, system-ui, sans-serif";
        g.fillText(money(r.total), tableX + tableW - 120, ry + 44);
      });

      function wrapCenterLines(text, maxWidth, font) {
        g.font = font;
        var words = String(text || "").split(/\s+/);
        var lines = [];
        var cur = "";
        for (var wi = 0; wi < words.length; wi++) {
          var next = cur ? cur + " " + words[wi] : words[wi];
          if (cur && g.measureText(next).width > maxWidth) {
            lines.push(cur);
            cur = words[wi];
          } else {
            cur = next;
          }
        }
        if (cur) lines.push(cur);
        return lines;
      }

      var footY = tableY + headH + bodyH + 56;
      if (isQuote) {
        g.font = "600 30px Segoe UI, system-ui, sans-serif";
        g.fillStyle = mute;
        g.fillText("Total cotización", tableX + 8, footY);
        g.fillStyle = ink;
        g.fillText(money(st.sold), tableX + tableW - 8 - g.measureText(money(st.sold)).width, footY);
        footY += 28;
        var qBoxW = 360;
        var qBoxH = 92;
        var qBoxX = tableX + tableW - qBoxW;
        roundRect(qBoxX, footY, qBoxW, qBoxH, 18);
        g.fillStyle = "#fff";
        g.fill();
        g.strokeStyle = limeDeep;
        g.lineWidth = 3;
        g.stroke();
        g.fillStyle = mute;
        g.font = "600 24px Segoe UI, system-ui, sans-serif";
        g.fillText("Total", qBoxX + 22, footY + 34);
        g.fillStyle = green;
        g.font = "700 40px Segoe UI, system-ui, sans-serif";
        g.fillText(money(st.sold), qBoxX + 22, footY + 72);
        footY += qBoxH + 48;
        g.textAlign = "center";
        var quotePhrase = "No vendemos cosas, impulsamos propósitos. Gracias por permitirnos aportar valor a tu vida.";
        var quoteFont = "600 26px Segoe UI, system-ui, sans-serif";
        var quoteLines = wrapCenterLines(quotePhrase, w - 140, quoteFont);
        g.fillStyle = greenDark;
        g.font = quoteFont;
        for (var ql = 0; ql < quoteLines.length; ql++) {
          g.fillText(quoteLines[ql], W / 2, footY + ql * 34);
        }
      } else {
        g.font = "600 30px Segoe UI, system-ui, sans-serif";
        g.fillStyle = mute;
        g.fillText(st.openOnly ? "Total por cobrar" : "Total compra", tableX + 8, footY);
        g.fillStyle = ink;
        g.fillText(money(st.sold), tableX + tableW - 8 - g.measureText(money(st.sold)).width, footY);
        if (!st.openOnly && L.num(st.paid) > 0) {
          footY += 42;
          g.fillStyle = mute;
          g.fillText("Abono realizado", tableX + 8, footY);
          g.fillStyle = ink;
          var abonoTxt = "− " + money(st.paid);
          g.fillText(abonoTxt, tableX + tableW - 8 - g.measureText(abonoTxt).width, footY);
        }

        footY += 28;
        var boxW = 360;
        var boxH = 92;
        var boxX = tableX + tableW - boxW;
        roundRect(boxX, footY, boxW, boxH, 18);
        g.fillStyle = "#fff";
        g.fill();
        g.strokeStyle = limeDeep;
        g.lineWidth = 3;
        g.stroke();
        g.fillStyle = mute;
        g.font = "600 24px Segoe UI, system-ui, sans-serif";
        g.fillText("Saldo pendiente", boxX + 22, footY + 34);
        g.fillStyle = green;
        g.font = "700 40px Segoe UI, system-ui, sans-serif";
        g.fillText(money(st.due), boxX + 22, footY + 72);

        footY += boxH + 56;
        g.textAlign = "center";
        g.fillStyle = greenDark;
        g.font = "600 28px Segoe UI, system-ui, sans-serif";
        g.fillText("¡Gracias por tu compra!", W / 2, footY);
        g.fillStyle = mute;
        g.font = "500 24px Segoe UI, system-ui, sans-serif";
        g.fillText("Nos alegra un montón ser parte de tu día.", W / 2, footY + 36);
      }

      // Pie de página: cuenta de cobro de esta persona (cobro y cotización)
      var payY = y0 + h - 118;
      var logoSize = 46;
      var account = payInfo.account || "";
      var kindLabel = payInfo.kindLabel || "";
      g.font = "700 28px Segoe UI, system-ui, sans-serif";
      var accountW = account ? g.measureText(account).width : 0;
      var payW = (payInfo.bankId ? logoSize + 14 : 0) + accountW;
      var payX = (W - Math.max(payW, 80)) / 2;
      if (payInfo.bankId) {
        if (payImg) {
          g.drawImage(payImg, payX, payY - 10, logoSize, logoSize);
        } else {
          g.fillStyle = (payInfo.bank && payInfo.bank.color) || "#1a6a78";
          roundRect(payX, payY - 10, logoSize, logoSize, 10);
          g.fill();
          g.fillStyle = "#fff";
          g.font = "700 20px Segoe UI, system-ui, sans-serif";
          g.textAlign = "left";
          g.fillText(String((payInfo.bank && payInfo.bank.letter) || "?").slice(0, 2), payX + 12, payY + 22);
        }
      }
      if (account) {
        g.fillStyle = ink;
        g.font = "700 28px Segoe UI, system-ui, sans-serif";
        g.textAlign = "left";
        g.fillText(account, payX + (payInfo.bankId ? logoSize + 14 : 0), payY + 22);
      }
      g.textAlign = "center";
      if (kindLabel) {
        g.fillStyle = mute;
        g.font = "600 20px Segoe UI, system-ui, sans-serif";
        g.fillText(kindLabel, W / 2, payY + 46);
      }
      g.fillStyle = mute;
      g.font = "500 20px Segoe UI, system-ui, sans-serif";
      g.fillText(payInfo.owner || "", W / 2, kindLabel ? payY + 70 : payY + 50);
      g.textAlign = "left";

      return new Promise(function (resolve) {
        canvas.toBlob(function (blob) {
          resolve({ blob: blob, dataUrl: canvas.toDataURL("image/png"), due: st.due });
        }, "image/png");
      });
    });
  }
  function shareStatement(clientName) {
    if (!clientName) return;
    toast("Generando estado de cuenta…");
    drawStatementImage(clientName).then(function (pack) {
      var text = "Hola " + clientLabel(clientName) + ", te comparto tu estado de cuenta. Saldo pendiente: " + money(pack.due) + ".";
      statementPreview = {
        kind: "statement",
        client: clientName,
        dataUrl: pack.dataUrl,
        blob: pack.blob,
        text: text,
      };
      render();
      toast("Imagen generada. Revísala y luego comparte.");
    });
  }
  function quoteRowsFromDraft() {
    var lines = saleLines().filter(function (line) { return line.product && parseMoney(line.total) > 0; });
    return lines.map(function (line) {
      var prod = findProduct(line.product) || {};
      var src = "";
      if (prod.photo && String(prod.photo).indexOf("data:image") === 0) src = prod.photo;
      else if (prod.code) src = "img/p/" + prod.code + ".png?v=web";
      return {
        product: line.product,
        qty: parseMoney(line.qty) || 1,
        unit: parseMoney(line.unitPrice),
        total: parseMoney(line.total),
        date: L.todayISO(),
        imgSrc: src,
      };
    });
  }
  function shareQuote() {
    if (!isQuoteDraft() || !draft.client) return;
    var lines = saleLines();
    for (var i = 0; i < lines.length; i++) syncSaleLine(lines[i], i);
    var rows = quoteRowsFromDraft();
    if (!rows.length) {
      toast("Elige al menos un producto con precio.");
      return;
    }
    var total = 0;
    rows.forEach(function (r) { total += L.num(r.total); });
    toast("Generando cotización…");
    drawStatementImage(draft.client, { kind: "quote", rows: rows, total: total }).then(function (pack) {
      var text = "Hola " + clientLabel(draft.client) + ", te comparto esta cotización. Total: " + money(total) + ".";
      statementPreview = {
        kind: "quote",
        client: draft.client,
        dataUrl: pack.dataUrl,
        blob: pack.blob,
        text: text,
      };
      render();
      toast("Cotización lista. Revísala y luego comparte.");
    });
  }
  function statementPreviewHtml() {
    if (!statementPreview) return "";
    var isQuote = statementPreview.kind === "quote";
    var isEduQuote = statementPreview.kind === "edu-quote";
    var title = isEduQuote
      ? ("Cita del día · " + (statementPreview.client || ""))
      : ((isQuote ? "Cotización" : "Estado de cuenta") + " · " + clientLabel(statementPreview.client));
    var alt = isQuote ? "Cotización" : "Estado de cuenta";
    return '<div class="modal-back"><div class="modal statement-modal" role="dialog"><div class="statement-head"><h3>' + esc(title) + '</h3><div class="statement-tools"><button type="button" class="statement-share-ico" data-act="statement-share" aria-label="Compartir">' + icon("share") + '</button><button type="button" class="statement-close-x" data-act="statement-close" aria-label="Cerrar">' + icon("x") + '</button></div></div><img class="statement-img" src="' + esc(statementPreview.dataUrl) + '" alt="' + esc(alt) + '"></div></div>';
  }
  function back() {
    ui.error = "";
    if (route().name === "catalog" && ui.catalogSearch) {
      ui.catalogSearch = false;
      ui.q = "";
      render();
      return;
    }
    if (route().name === "catalog" && (ui.catalogItem || ui.catalogLine)) {
      if (ui.catalogItem) ui.catalogItem = "";
      else ui.catalogLine = "";
      ui.q = "";
      render();
      return;
    }
    if (stack.length <= 1) return;
    var leaving = route();
    if (leaving.name === "lead-goals") {
      document.querySelectorAll("[data-lead-goal], [data-lead-note], [data-lead-due]").forEach(function (el) {
        pullLeadField(el);
      });
      persist();
    }
    stack.pop();
    if (leaving.name === "caja-registros") ui.cajaRegReturn = false;
    if (resume && leaving.name === "form" && (leaving.kind === "producto" || leaving.kind === "cliente")) {
      draft = resume.draft;
      resume = null;
    }
    render();
  }

  function currencyMark(code) {
    var map = {
      COP: "$", ARS: "$", CLP: "$", MXN: "$", USD: "US$", BRL: "R$",
      PEN: "S/", CRC: "₡", GTQ: "Q", HNL: "L", NIO: "C$", BOB: "Bs",
      PYG: "₲", DOP: "RD$", UYU: "$U",
    };
    return map[code] || "$";
  }
  function activeCurrency() {
    return (db && db.settings && db.settings.currency) || currentCountry().currency || "COP";
  }
  function currencyPrefix() {
    return currencyMark(activeCurrency());
  }
  function money(n) {
    var v = Math.round(L.num(n));
    var sign = v < 0 ? "−" : "";
    var body = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return sign + currencyPrefix() + body;
  }
  function moneyField(label, name, placeholder) {
    var shown = draft[name] ? formatThousands(parseMoney(draft[name])) : "";
    return '<label class="field"><span>' + esc(label) + '</span><div class="money-field"><span class="money-prefix">' + esc(currencyPrefix()) + '</span><input class="input" data-field="' + esc(name) + '" inputmode="numeric" value="' + esc(shown) + '" placeholder="' + esc(placeholder || "0") + '"></div></label>';
  }
  function walletBalance(name) {
    var s = snap();
    var ch = L.cashChannel(name, db) || name;
    if (s.wallets && Object.prototype.hasOwnProperty.call(s.wallets, ch)) return L.num(s.wallets[ch]);
    if (isEfectivoWallet(ch) || ch === "Efectivo") return s.efectivo;
    if (isBancoWallet(ch) || ch === "Cuenta bancaria") return s.bank;
    return 0;
  }
  function bankById(id) {
    for (var i = 0; i < BANKS.length; i++) if (BANKS[i].id === id) return BANKS[i];
    return null;
  }
  function bankMark(id) {
    var b = bankById(id) || bankById("otro");
    var raster = {
      nequi: 1, bancolombia: 1, daviplata: 1, bogota: 1, bbva: 1, davivienda: 1, popular: 1,
      occidente: 1, avvillas: 1, "caja-social": 1, agrario: 1, scotiabank: 1, falabella: 1,
      itau: 1, lulo: 1, nu: 1, rappipay: 1, otro: 1, efectivo: 1, breb: 1
    };
    var ext = raster[b.id] ? ".png" : ".svg";
    return '<img class="bank-mark" src="img/banks/' + esc(b.id) + ext + '?v=236" width="32" height="32" alt="" decoding="async">';
  }
  function bankLogoSrc(id) {
    var b = bankById(id) || bankById("otro");
    var raster = {
      nequi: 1, bancolombia: 1, daviplata: 1, bogota: 1, bbva: 1, davivienda: 1, popular: 1,
      occidente: 1, avvillas: 1, "caja-social": 1, agrario: 1, scotiabank: 1, falabella: 1,
      itau: 1, lulo: 1, nu: 1, rappipay: 1, otro: 1, efectivo: 1, breb: 1
    };
    var ext = raster[b.id] ? ".png" : ".svg";
    return "img/banks/" + b.id + ext + "?v=236";
  }
  function cashWalletName(bank) {
    if (!bank) return "";
    if (bank.id === "breb") return "Llave Bre-B";
    return bank.name;
  }
  function payoutKindLabel(kind) {
    if (kind === "ahorros") return "Ahorros";
    if (kind === "corriente") return "Corriente";
    return "";
  }
  function resetPayoutUi() {
    ui.payoutBankId = "";
    ui.payoutKind = "";
    ui.payoutAccount = null;
    ui.payoutBankOpen = false;
  }
  function payoutDisplay() {
    var st = (db && db.settings) || {};
    var bank = bankById(st.payoutBankId);
    var account = String(st.payoutAccount || "").trim();
    if (!account) {
      var mePay = typeof currentNetPerson === "function" ? currentNetPerson() : null;
      var phone = String((mePay && (mePay.authPhone || mePay.phone)) || st.ownerPhone || "").replace(/\D+/g, "");
      if (phone.indexOf("57") === 0 && phone.length >= 12) phone = phone.slice(2);
      account = phone;
    }
    return {
      bankId: bank ? bank.id : "",
      bank: bank,
      account: account,
      kind: st.payoutKind || "",
      kindLabel: payoutKindLabel(st.payoutKind),
      owner: st.owner || "",
    };
  }
  function payoutBanks() {
    return BANKS.filter(function (b) { return b.id !== "efectivo"; });
  }
  function cashSourceBanks() {
    var editingCash = !!(draft && draft.kind === "caja-fuente" && draft.editWallet && isEfectivoWallet(draft.editWallet));
    return BANKS.filter(function (b) { return editingCash || b.id !== "efectivo"; });
  }
  function walletRecord(name) {
    return (db.cashWallets || []).filter(function (w) { return String(w.name || "") === name; })[0] || null;
  }
  function isEfectivoWallet(name) {
    return name === L.efectivoName(db) || name === "Efectivo";
  }
  function isBancoWallet(name) {
    return name === L.bancoName(db) || name === "Cuenta bancaria";
  }
  function walletBankId(name) {
    var row = walletRecord(name);
    if (row && row.bankId) return row.bankId;
    var map = (db.settings && db.settings.walletBanks) || {};
    if (map[name]) return map[name];
    if (isEfectivoWallet(name)) return "efectivo";
    if (isBancoWallet(name)) return map["Cuenta bancaria"] || map[L.bancoName(db)] || "otro";
    var guess = String(name || "").toLowerCase();
    for (var i = 0; i < BANKS.length; i++) {
      if (guess.indexOf(BANKS[i].name.toLowerCase()) >= 0 || guess.indexOf(BANKS[i].id) >= 0) return BANKS[i].id;
    }
    return "otro";
  }
  function walletOpeningValue(name) {
    if (isEfectivoWallet(name)) return L.num(db.settings.openingCash);
    if (isBancoWallet(name)) return L.num(db.settings.openingNequi);
    var row = walletRecord(name);
    return row ? L.num(row.opening) : 0;
  }
  function setWalletOpening(name, opening) {
    var val = L.num(opening) || 0;
    if (isEfectivoWallet(name)) {
      db.settings.openingCash = val;
      return;
    }
    if (isBancoWallet(name)) {
      db.settings.openingNequi = val;
      return;
    }
    var row = walletRecord(name);
    if (row) row.opening = val;
  }
  function setWalletBank(name, bankId) {
    db.settings.walletBanks = db.settings.walletBanks || {};
    if (isEfectivoWallet(name) || isBancoWallet(name)) {
      db.settings.walletBanks[name] = bankId || "";
      if (isBancoWallet(name)) db.settings.walletBanks["Cuenta bancaria"] = bankId || "";
      return;
    }
    var row = walletRecord(name);
    if (row) row.bankId = bankId || "";
  }
  function renameWalletRefs(from, to) {
    if (!from || !to || from === to) return;
    function fix(val) {
      if (val === from) return to;
      if (from === "Cuenta bancaria" && (val === "Nequi" || val === "Banco")) return to;
      return val;
    }
    (db.payments || []).forEach(function (p) { p.method = fix(p.method); });
    (db.purchases || []).forEach(function (p) { p.paidWith = fix(p.paidWith); });
    (db.cashMoves || []).forEach(function (m) {
      m.from = fix(m.from);
      m.to = fix(m.to);
    });
    if (db.settings.walletBanks && db.settings.walletBanks[from] != null) {
      db.settings.walletBanks[to] = db.settings.walletBanks[from];
      delete db.settings.walletBanks[from];
    }
  }
  function bankPickerHtml() {
    var selected = draft.bankId || "";
    var bank = bankById(selected);
    var chev = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var list = "";
    if (ui.bankOpen) {
      list = '<div class="bank-list">' + cashSourceBanks().map(function (b) {
        return '<button type="button" data-act="bank-pick" data-id="' + esc(b.id) + '"' + (b.id === selected ? ' class="on"' : "") + ">" + bankMark(b.id) + "<span>" + esc(cashWalletName(b)) + "</span></button>";
      }).join("") + "</div>";
    }
    return '<div class="bank-picker">'
      + '<span class="field"><span>Banco o billetera</span></span>'
      + '<button type="button" class="bank-chip' + (ui.bankOpen ? " open" : "") + '" data-act="bank-menu">'
      + (bank ? bankMark(bank.id) : bankMark("otro"))
      + "<span>" + esc(bank ? cashWalletName(bank) : "Elegir banco") + "</span>"
      + chev
      + "</button>"
      + list
      + '<p class="help">La fuente queda con el nombre del banco o billetera. En Caja se verá su logo.</p>'
      + "</div>";
  }
  function payoutPickerHtml() {
    var st = db.settings || {};
    var selected = ui.payoutBankId || st.payoutBankId || "";
    var bank = bankById(selected);
    var kind = ui.payoutKind || st.payoutKind || "";
    var account = ui.payoutAccount != null ? ui.payoutAccount : (st.payoutAccount || "");
    var chev = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var list = "";
    if (ui.payoutBankOpen) {
      list = '<div class="bank-list">' + payoutBanks().map(function (b) {
        return '<button type="button" data-act="payout-bank-pick" data-id="' + esc(b.id) + '"' + (b.id === selected ? ' class="on"' : "") + ">" + bankMark(b.id) + "<span>" + esc(cashWalletName(b)) + "</span></button>";
      }).join("") + "</div>";
    }
    var kinds = [
      { id: "ahorros", label: "Ahorros" },
      { id: "corriente", label: "Corriente" },
      { id: "na", label: "No aplica" },
    ].map(function (row) {
      return '<button type="button" class="chip' + (kind === row.id ? " on" : "") + '" data-act="payout-kind" data-id="' + row.id + '">' + row.label + "</button>";
    }).join("");
    return '<div class="payout-box">'
      + '<p class="help">Elige dónde quieres que te consignen. Eso sale en las imágenes de cobro y cotización.</p>'
      + '<div class="bank-picker">'
      + '<span class="field"><span>Dónde te consignan</span></span>'
      + '<button type="button" class="bank-chip' + (ui.payoutBankOpen ? " open" : "") + '" data-act="payout-bank-menu">'
      + (bank ? bankMark(bank.id) : bankMark("otro"))
      + "<span>" + esc(bank ? cashWalletName(bank) : "Elegir banco o billetera") + "</span>"
      + chev
      + "</button>"
      + list
      + "</div>"
      + '<span class="field"><span>Tipo de cuenta</span></span>'
      + '<div class="chips payout-kinds">' + kinds + "</div>"
      + '<label class="field"><span>Número de cuenta o celular</span><input class="input" id="payoutAccount" inputmode="text" value="' + esc(account) + '" placeholder="Ej. 3001234567"></label>'
      + "</div>";
  }
  function walletCardHtml(name) {
    var bankId = walletBankId(name);
    var bank = bankById(bankId) || bankById("otro");
    return '<button type="button" class="wallet-card bank-' + esc(bank.id) + '" data-act="edit-wallet" data-name="' + esc(name) + '">'
      + '<span class="wallet-card-top">' + bankMark(bank.id) + "<small>" + esc(name) + "</small></span>"
      + "<strong>" + money(walletBalance(name)) + "</strong>"
      + "</button>";
  }
  function purchaseNeedAmount() {
    if (!draft || draft.kind !== "compra") return 0;
    if (draft.editId && !(draft.editPurchaseIds && draft.editPurchaseIds.length)) {
      return parseMoney(draft.amount || draft.lineNoTax);
    }
    return buyTotals().total;
  }
  function purchaseIdKey(id) {
    return id == null ? "" : String(id);
  }
  function purchaseEditRows() {
    if (!draft || draft.kind !== "compra" || !draft.editId) return [];
    var ids = {};
    (draft.editPurchaseIds || []).forEach(function (id) {
      var key = purchaseIdKey(id);
      if (key) ids[key] = true;
    });
    var rows = (db.purchases || []).filter(function (p) { return p && ids[purchaseIdKey(p.id)]; });
    if (rows.length) return rows;
    var seed = (db.purchases || []).filter(function (p) { return p && purchaseIdKey(p.id) === purchaseIdKey(draft.editId); })[0];
    if (seed) return purchasesGroupedWith(seed);
    var doc = String(draft.document || "").trim().toUpperCase();
    if (!doc) return [];
    return (db.purchases || []).filter(function (p) {
      return String(p.document || "").trim().toUpperCase() === doc;
    });
  }
  function purchaseOldTotal() {
    if (!draft || draft.kind !== "compra" || !draft.editId) return 0;
    var rows = purchaseEditRows();
    if (rows.length) {
      return rows.reduce(function (s, p) { return s + L.costOfPurchase(p); }, 0);
    }
    if (draft.editOldTotal != null && draft.editOldTotal !== "") return L.num(draft.editOldTotal);
    return 0;
  }
  // En ajuste solo se exige caja por el incremento respecto a lo ya registrado.
  function purchaseCashExtra() {
    var need = purchaseNeedAmount();
    if (!draft || !draft.editId) return need > 0 ? need : 0;
    return Math.max(0, need - purchaseOldTotal());
  }
  function purchaseAdjustFundWallet(extra) {
    if (!(extra > 0.01)) return "";
    var selected = L.cashChannel(draft && draft.paidWith, db) || (draft && draft.paidWith) || "";
    if (selected && walletBalance(selected) + 0.01 >= extra) return selected;
    var names = L.walletNames(db);
    for (var i = 0; i < names.length; i++) {
      if (walletBalance(names[i]) + 0.01 >= extra) return names[i];
    }
    return "";
  }
  function purchaseEditCashPlan() {
    var rows = purchaseEditRows();
    var oldTotal = purchaseOldTotal();
    var newTotal = purchaseNeedAmount();
    var extra = Math.max(0, newTotal - oldTotal);
    var selected = L.cashChannel(draft && draft.paidWith, db) || (draft && draft.paidWith) || "";
    var original = "";
    var refund = {};
    var legacy = rows.length > 0;
    if (!rows.length) legacy = false;
    rows.forEach(function (p) {
      if (!p.legacy && L.purchaseMovesCash(p)) legacy = false;
      var ch = L.cashChannel(p.paidWith, db);
      if (!original && ch) original = ch;
      if (L.purchaseMovesCash(p) && ch) refund[ch] = (refund[ch] || 0) + L.costOfPurchase(p);
    });
    if (!original) original = selected;
    function covered(wallet) {
      if (!wallet) return false;
      return walletBalance(wallet) + (refund[wallet] || 0) + 0.01 >= newTotal;
    }
    if (!(extra > 0.01)) {
      var paySame = selected || original;
      if (!legacy && selected && !covered(selected)) paySame = original || selected;
      return { ok: true, extra: 0, paidWith: paySame, legacy: legacy, fundFrom: "", move: "" };
    }
    var fund = purchaseAdjustFundWallet(extra);
    if (!fund) return { ok: false, extra: extra, paidWith: selected || original, legacy: legacy, fundFrom: "", move: "" };
    if (!legacy && covered(selected)) {
      return { ok: true, extra: extra, paidWith: selected, legacy: false, fundFrom: "", move: "" };
    }
    if (legacy) {
      return { ok: true, extra: extra, paidWith: selected || original, legacy: true, fundFrom: fund, move: "sacar" };
    }
    var linePay = original || selected;
    if (fund === linePay) {
      return { ok: true, extra: extra, paidWith: linePay, legacy: false, fundFrom: "", move: "" };
    }
    return { ok: true, extra: extra, paidWith: linePay, legacy: false, fundFrom: fund, move: "traslado" };
  }
  function purchaseEditShortMessage() {
    if (!draft || draft.kind !== "compra" || !draft.editId) return "";
    var plan = purchaseEditCashPlan();
    if (plan.ok) return "";
    var bits = L.walletNames(db).map(function (n) { return n + ": " + money(walletBalance(n)); });
    return "El ajuste aumenta la factura en " + money(plan.extra) + " y ninguna fuente tiene ese saldo. " + bits.join(" · ") + ".";
  }
  function applyPurchaseAdjustCash(plan, d) {
    if (!plan || !(plan.extra > 0.01) || !plan.fundFrom) return;
    db.cashMoves = db.cashMoves || [];
    if (plan.move === "sacar") {
      db.cashMoves.push({
        id: L.uid("x"),
        date: d.date,
        kind: "sacar",
        amount: plan.extra,
        from: plan.fundFrom,
        to: "",
        note: "Ajuste factura " + (d.document || ""),
        by: person(),
        legacy: false,
        reason: "uso",
        debtId: "",
      });
      return;
    }
    if (plan.move === "traslado" && plan.fundFrom !== plan.paidWith) {
      db.cashMoves.push({
        id: L.uid("x"),
        date: d.date,
        kind: "traslado",
        amount: plan.extra,
        from: plan.fundFrom,
        to: plan.paidWith,
        note: "Ajuste factura " + (d.document || ""),
        by: person(),
        legacy: false,
      });
    }
  }
  function cashShortMessage() {
    if (!draft) return "";
    var amt = 0;
    var from = "";
    var verb = "sacar";
    if (draft.kind === "sacar" || draft.kind === "traslado") {
      amt = parseMoney(draft.amount);
      from = L.cashChannel(draft.from, db) || L.efectivoName(db);
      verb = "sacar";
    } else if (draft.kind === "compra") {
      if (draft.editId) return purchaseEditShortMessage();
      if (!draft.paidWith) return "";
      amt = purchaseCashExtra();
      from = L.cashChannel(draft.paidWith, db) || draft.paidWith;
      verb = "pagar";
    } else {
      return "";
    }
    if (!(amt > 0) || !from) return "";
    var have = walletBalance(from);
    if (draft.editId && draft.kind === "sacar") {
      var oldOut = (db.cashMoves || []).filter(function (m) { return m.id === draft.editId; })[0];
      if (oldOut && L.cashChannel(oldOut.from, db) === from) have += L.num(oldOut.amount);
    }
    if (amt <= have + 0.01) return "";
    var need = amt;
    var alt = L.walletNames(db).filter(function (n) {
      return n !== from && walletBalance(n) >= need - 0.01;
    });
    if (alt.length) {
      return from + " no alcanza para " + verb + " " + money(amt) + " adicionales. Solo hay " + money(have) + ". Selecciona " + alt[0] + ".";
    }
    var bits = L.walletNames(db).map(function (n) { return n + ": " + money(walletBalance(n)); });
    return "Ninguna fuente alcanza para " + verb + " " + money(amt) + " adicionales. " + bits.join(" · ") + ".";
  }
  function updateCashShortNote() {
    var msg = cashShortMessage();
    var el = document.getElementById("cash-short");
    var btn = document.querySelector("#entry button[type=\"submit\"]");
    if (el) {
      if (msg) {
        el.hidden = false;
        el.textContent = msg;
      } else {
        el.hidden = true;
        el.textContent = "";
      }
    }
    if (btn) btn.disabled = !!msg;
  }
  function cashSourceChoices(fieldName, opts) {
    var selected = draft[fieldName] || "";
    var names = L.walletNames(db);
    var extra = (opts && opts.extra) || [];
    var all = names.concat(extra.filter(function (x) { return names.indexOf(x) < 0; }));
    var needAmt = 0;
    if (draft && draft.kind === "compra" && fieldName === "paidWith") needAmt = purchaseCashExtra();
    var html = '<div class="choices cash-pick">' + all.map(function (id) {
      var bal = names.indexOf(id) >= 0 ? walletBalance(id) : 0;
      var shortChip = needAmt > 0 && names.indexOf(id) >= 0 && bal + 0.01 < needAmt;
      var balBit = names.indexOf(id) >= 0 ? "<small>" + money(walletBalance(id)) + "</small>" : "<small>No mueve caja</small>";
      var mark = names.indexOf(id) >= 0 ? bankMark(walletBankId(id)) : "";
      return '<button type="button" class="chip cash-chip ' + (selected === id ? "on" : "") + (shortChip ? " short" : "") + '" data-act="choice" data-name="' + esc(fieldName) + '" data-value="' + esc(id) + '"' + (shortChip ? ' data-cash-short="1"' : "") + '>' + mark + "<b>" + esc(id) + "</b>" + balBit + "</button>";
    }).join("")
      + '<button type="button" class="chip cash-chip add" data-act="create-base" data-kind="caja-fuente" data-cash-field="' + esc(fieldName) + '"><b>+ Otra fuente</b></button>'
      + "</div>";
    return html;
  }
  function ensureIncomeOrigins() {
    db.incomeOrigins = db.incomeOrigins || [];
    if (!db.incomeOrigins.length) {
      db.incomeOrigins = [
        { id: "o_prestamo", name: "Préstamo", key: "prestamo" },
        { id: "o_propio", name: "Recurso propio", key: "propio" },
      ];
      return;
    }
    var hasPrestamo = db.incomeOrigins.some(function (o) { return o.key === "prestamo" || o.name === "Deuda" || o.name === "Préstamo"; });
    var hasPropio = db.incomeOrigins.some(function (o) { return o.key === "propio" || o.name === "Recurso propio"; });
    if (!hasPrestamo) db.incomeOrigins.unshift({ id: "o_prestamo", name: "Préstamo", key: "prestamo" });
    if (!hasPropio) db.incomeOrigins.push({ id: "o_propio", name: "Recurso propio", key: "propio" });
    db.incomeOrigins.forEach(function (o) {
      if (o.name === "Deuda") { o.name = "Préstamo"; o.key = "prestamo"; }
      if (!o.key && o.name === "Préstamo") o.key = "prestamo";
      if (!o.key && o.name === "Recurso propio") o.key = "propio";
    });
  }
  function originIsLoan(name) {
    var o = (db.incomeOrigins || []).filter(function (x) { return x.name === name; })[0];
    if (o && (o.key === "prestamo" || o.name === "Préstamo" || o.name === "Deuda")) return true;
    return name === "Préstamo" || name === "Deuda";
  }
  function incomeOriginChoices() {
    ensureIncomeOrigins();
    var selected = draft.origin || ((db.incomeOrigins[0] && db.incomeOrigins[0].name) || "Préstamo");
    if (!draft.origin) draft.origin = selected;
    var cards = db.incomeOrigins.map(function (o) {
      var on = selected === o.name ? " on" : "";
      var sub = o.key === "prestamo" ? "Dinero prestado al negocio" : (o.key === "propio" ? "Tu dinero o de la casa" : "Fuente de ingreso");
      return '<div class="origin-card' + on + '">'
        + '<button type="button" class="origin-main" data-act="choice" data-name="origin" data-value="' + esc(o.name) + '">'
        + "<b>" + esc(o.name) + "</b><small>" + esc(sub) + "</small></button>"
        + '<button type="button" class="origin-edit" data-act="create-base" data-kind="origen-ingreso" data-origin-id="' + esc(o.id) + '" aria-label="Editar nombre">✎</button>'
        + "</div>";
    }).join("");
    return '<div class="origin-grid">' + cards
      + '<button type="button" class="origin-card add" data-act="create-base" data-kind="origen-ingreso"><b>+ Otra fuente</b><small>Trabajo, premio, socio…</small></button>'
      + "</div>";
  }
  function shopFabHtml() {
    if (sectionName() !== "home") return "";
    var fabMenu = ui.fabOpen
      ? '<div class="fab-menu">'
        + '<button type="button" class="fab-option" data-act="form" data-kind="venta"><span class="biz-ico sell">' + icon("bag") + "</span><b>Venta</b></button>"
        + '<button type="button" class="fab-option" data-act="push" data-to="ingreso-pick"><span class="biz-ico in">' + icon("deposit") + "</span><b>Ingresar</b></button>"
        + '<button type="button" class="fab-option" data-act="form" data-kind="compra"><span class="biz-ico buy">' + icon("cart") + "</span><b>Compra</b></button>"
        + '<button type="button" class="fab-option" data-act="form" data-kind="sacar"><span class="biz-ico out">' + icon("withdraw") + "</span><b>Sacar</b></button>"
        + "</div>"
      : "";
    return '<div class="fab-wrap">' + fabMenu + '<button type="button" class="shop-fab' + (ui.fabOpen ? " open" : "") + '" data-act="fab-toggle" aria-label="Añadir" aria-expanded="' + (ui.fabOpen ? "true" : "false") + '">' + (ui.fabOpen ? icon("x") : icon("plus")) + "</button></div>";
  }
  function marketSourceFor(countryId) {
    var sources = {
      CO: { file: "js/market.js", ready: true },
    };
    return sources[countryId] || null;
  }
  function pct(n) {
    var v = Math.round(n * 1000) / 10;
    return String(v).replace(".", ",") + "%";
  }

  function icon(name) {
    var paths = {
      home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M6 10.5V20h12v-9.5"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      x: '<path d="M6 6l12 12M18 6 6 18"/>',
      share: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.6 10.8 15.4 7.2M8.6 13.2 15.4 16.8"/>',
      coin: '<ellipse cx="12" cy="12" rx="8" ry="8"/><path d="M12 8v8M9.5 9.5c.6-1 3.4-1 4.2.6.7 1.4-.2 2.2-2.2 2.6-2 .4-2.8 1.1-2.2 2.4.7 1.4 3.6 1.5 4.4.4"/>',
      shop: '<path d="M3 10h18"/><path d="M4 10 5.2 5h13.6L20 10"/><path d="M5 10v9h14v-9"/><path d="M10 19v-5h4v5"/>',
      search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-3.5-3.5"/>',
      box: '<path d="M3 8l9-4 9 4-9 4-9-4z"/><path d="M3 8v8l9 4 9-4V8"/><path d="M12 12v8"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
      book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5V19"/>',
      people: '<circle cx="9" cy="8" r="3"/><circle cx="16" cy="9" r="2.3"/><path d="M3.5 19c.6-2.6 2.8-4 5.5-4s4.9 1.4 5.5 4"/><path d="M14 15.2c1.6-.4 3.2.2 4.2 1.6.6.8 1 1.6 1.2 2.2"/>',
      bag: '<path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
      cart: '<circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/><path d="M3 4h2l2.2 11h10.3l1.8-8H7.2"/><path d="M7.2 7h11.1"/>',
      cardpay: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
      shelves: '<path d="M4 4h16M4 12h16M4 20h16"/><path d="M8 4v16M16 4v16"/>',
      wallet: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M3 11h18"/><path d="M15 15h3"/>',
      bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>',
      leaf: '<path d="M5 19s1-9 8-13c6-3 7-1 7-1s1 8-3 12-12 2-12 2z"/><path d="M9 15c2-2 4-5 6-8"/>',
      drop: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
      spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
      gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.2v2.2M12 18.6V21M3.2 12h2.2M18.6 12H21M5.8 5.8l1.6 1.6M16.6 16.6l1.6 1.6M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6"/>',
      admin: '<path d="M12 3l7 3v5.2c0 4.2-2.7 7.8-7 9.3-4.3-1.5-7-5.1-7-9.3V6l7-3z"/><path d="M9.2 12.1l1.9 1.9 3.8-3.8"/>',
      menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
      check: '<path d="M5 12.5 10 17.5 19 7"/>',
      chat: '<path d="M5 6.5h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9l-4 3v-3a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z"/>',
      calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/><path d="M8 14h3M13 14h3M8 17h3"/>',
      calendarOff: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/><path d="M9 14.5h6"/>',
      withdraw: '<path d="M12 3v12"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/>',
      swap: '<path d="M7 8h11"/><path d="M14 5l4 3-4 3"/><path d="M17 16H6"/><path d="M10 13l-4 3 4 3"/>',
      deposit: '<path d="M12 21V9"/><path d="M8 13l4-4 4 4"/><path d="M5 5h14"/>',
      quote: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4"/><path d="M10 11h6M10 15h6M10 19h4"/>',
      attach: '<path d="M21.4 11.6 12.1 20.9a5.2 5.2 0 0 1-7.4-7.4l9.9-9.9a3.4 3.4 0 0 1 4.8 4.8l-9.2 9.2a1.6 1.6 0 0 1-2.3-2.3l8.1-8.1"/>',
      trash: '<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',
      play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
      pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" stroke="none"/>',
      headphones: '<path d="M4 13v3.5A2.5 2.5 0 0 0 6.5 19H9v-5H5.5A1.5 1.5 0 0 1 4 12.5V13z"/><path d="M20 13v3.5A2.5 2.5 0 0 1 17.5 19H15v-5h3.5A1.5 1.5 0 0 0 20 12.5V13z"/><path d="M4 13a8 8 0 0 1 16 0"/>',
      // Comillas tipográficas (mismo peso de trazo que Lectura / Audio)
      quoteMarks: '<path d="M9 18c2.2-2 3.2-4 3.2-6.2A3.2 3.2 0 1 0 9 14.8"/><path d="M17.5 18c2.2-2 3.2-4 3.2-6.2A3.2 3.2 0 1 0 17.5 14.8"/>',
      bookOpen: '<path d="M12 6.2c-1.7-1-4.2-1.5-7-.8v12.2c2.7-.7 5.1-.2 7 .8 1.7-1 4.2-1.5 7-.8V5.4c-2.7-.7-5.1-.2-7 .8z"/><path d="M12 6.2v12.2"/>',
      zoom: '<rect x="3" y="7" width="12.5" height="10" rx="2"/><path d="M15.5 10.2 21 8v8l-5.5-2.2z"/>',
      youtube: '<rect x="3" y="6.5" width="18" height="11" rx="3"/><path d="M10.2 9.6v4.8l4.6-2.4z" fill="currentColor" stroke="none"/>',
      // Negocio: tienda con toldo + carrito
      biz: '<path d="M3.2 9.4h11"/><path d="M4 9.4l.9-3.6h8.6l.9 3.6"/><path d="M4.2 5.8l1.4-2h8.8l1.4 2"/><path d="M5 9.4V19h9V9.4"/><path d="M8.2 19v-4.2h2.6V19"/><path d="M12.4 11.2h2.1l1.55 6.5h5.3l1.15-5.1H15"/><circle cx="16.4" cy="20.1" r="1"/><circle cx="20" cy="20.1" r="1"/>',
      // Educación: hemisferio cerebral + birrete académico
      grow: '<path d="M12 4.6c-3.4-.2-7.2 1.4-7.5 5.5-.3 3.4 1.5 6.4 3.9 8.1 1.4 1 3.3 1.4 3.6.2V4.6z"/><path d="M6.4 8.4c1.5-.5 3 .2 3.8 1.3M5.6 11.8c1.7.3 3.2-.3 4.4.9M6.8 15.2c1.3.7 2.8 1 4.2.4"/><path d="M12 9.1l6.4-2.6 2.9 3.3-6.4 2.6z"/><path d="M15 11.6v3.5c0 1.4.5 2.3 1.8 2.7"/><path d="M19.4 10.4v6.4"/><path d="M18.5 16.9c.45.7 1.5.7 1.95 0"/>',
      // Liderazgo: equipo + flecha curva + diamante
      gem: '<circle cx="6.6" cy="14.4" r="1.55" fill="currentColor" stroke="none"/><path d="M4 20.2c.35-1.85 1.55-2.75 2.6-2.75s2.25.9 2.6 2.75" fill="currentColor" stroke="none"/><circle cx="12" cy="13.2" r="1.85" fill="currentColor" stroke="none"/><path d="M8.7 20.2c.45-2.2 2-3.35 3.3-3.35s2.85 1.15 3.3 3.35" fill="currentColor" stroke="none"/><circle cx="17.4" cy="14.4" r="1.55" fill="currentColor" stroke="none"/><path d="M14.8 20.2c.35-1.85 1.55-2.75 2.6-2.75s2.25.9 2.6 2.75" fill="currentColor" stroke="none"/><path d="M5.8 12.2c1.2-3.6 5.2-5.6 9.2-4.2"/><path d="M13.2 6.4l1.9 1.5.1-2.5"/><path d="M17.5 3.5l2.05 1.55-2.05 3.7-2.05-3.7 2.05-1.55z"/><path d="M17.5 3.5v1.55"/><path d="M20.6 2.4v1.5M19.85 3.15h1.5"/>',
      target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><path d="M12 2.8v2.2M12 19v2.2M2.8 12h2.2M19 12h2.2"/>',
      tree: '<circle cx="12" cy="5" r="2.2"/><circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="18.5" r="2"/><path d="M12 7.2v4.2M12 11.4 6 16.4M12 11.4 18 16.4"/>',
    };
    if (name === "whatsapp") {
      return '<img class="wa-mark" src="img/whatsapp.png?v=72" width="32" height="32" alt="" decoding="async">';
    }
    // Iconos de transacciones (referencia): Venta / Compra / Sacar / Ingresar
    var txMap = { bag: "tx-venta", cart: "tx-compra", withdraw: "tx-sacar", deposit: "tx-ingresar" };
    if (txMap[name]) {
      return '<img class="tx-mark" src="img/' + txMap[name] + '.png" width="40" height="40" alt="" decoding="async">';
    }
    return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (paths[name] || "") + "</svg>";
  }

  function repurchaseKey(a) {
    return String(a.saleId || (a.client + "|" + a.product + "|" + a.bought));
  }
  function repurchaseAltKey(a) {
    return String((a.client || "") + "|" + (a.product || "") + "|" + (a.bought || ""));
  }
  function followUpKey(a) {
    return "fu|" + repurchaseKey(a);
  }
  function clearRepurchaseDoneKeys(keys) {
    db.settings.repurchaseDone = db.settings.repurchaseDone || {};
    (keys || []).forEach(function (k) {
      if (k) delete db.settings.repurchaseDone[k];
    });
  }
  function isRepurchaseDone(a) {
    var key = repurchaseKey(a);
    var alt = repurchaseAltKey(a);
    var reminders = (db.settings && db.settings.repurchaseReminders) || {};
    var writeOn = reminders[key] || reminders[alt] || a.writeOn || "";
    // Un recordatorio futuro (reagendado) vuelve a mostrar la recompra aunque se hubiera marcado ✓.
    if (writeOn && String(writeOn) > String(L.todayISO())) return false;
    var done = (db.settings && db.settings.repurchaseDone) || {};
    return !!(done[key] || done[alt]);
  }
  function isFollowUpDone(a) {
    var done = (db.settings && db.settings.followUpDone) || {};
    return !!done[followUpKey(a)];
  }
  function pendingRepurchases(list) {
    return (list || []).filter(function (a) { return !isRepurchaseDone(a); });
  }
  function pendingFollowUps(list) {
    return (list || []).filter(function (a) { return !isFollowUpDone(a); });
  }
  function productStock(name) {
    var it = snap().items.filter(function (i) { return i.name === name; })[0];
    return it ? L.num(it.stock) : 0;
  }
  function phoneDigits(phone) {
    var digits = String(phone || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.length === 10 && digits.charAt(0) === "3") digits = "57" + digits;
    return digits;
  }
  function waUrl(phone, text) {
    var digits = phoneDigits(phone);
    var enc = encodeURIComponent(text || "");
    if (digits) return "https://wa.me/" + digits + "?text=" + enc;
    return "https://api.whatsapp.com/send?text=" + enc;
  }
  function clientPhone(name) {
    var c = (db.clients || []).filter(function (x) { return x.name === name; })[0];
    return c && c.phone ? c.phone : "";
  }
  function canPickContacts() {
    return !!(navigator.contacts && typeof navigator.contacts.select === "function");
  }
  function contactAddressText(addr) {
    if (!addr) return "";
    if (typeof addr === "string") return addr.trim();
    var lines = [].concat(addr.addressLine || []);
    var parts = lines.concat([addr.city, addr.region, addr.postalCode, addr.country]).filter(function (p) {
      return String(p || "").trim();
    });
    return parts.join(", ");
  }
  function pickContactPhone(raw) {
    var text = String(raw || "").trim();
    if (!text) return "";
    var digits = text.replace(/\D/g, "");
    if (digits.length === 12 && digits.indexOf("57") === 0) return digits.slice(2);
    if (digits.length === 10) return digits;
    return text;
  }
  function contactPickButton(target) {
    return '<button type="button" class="btn ghost contact-pick" data-act="pick-contact" data-target="' + esc(target || "draft") + '">' + icon("people") + " Elegir de contactos</button>";
  }
  function applyPickedContact(target, contact) {
    var name = (contact.name && contact.name[0]) || "";
    var phone = pickContactPhone((contact.tel && contact.tel[0]) || "");
    var address = contactAddressText(contact.address && contact.address[0]);
    if (target === "edit") {
      var nameEl = document.getElementById("clientName");
      var phoneEl = document.getElementById("clientPhone");
      var addressEl = document.getElementById("clientAddress");
      var shortEl = document.getElementById("shortName");
      if (nameEl && name) nameEl.value = name;
      if (phoneEl && phone) phoneEl.value = phone;
      if (addressEl && address) addressEl.value = address;
      if (shortEl && name && !String(shortEl.value || "").trim()) shortEl.value = name.split(" ")[0];
      toast("Contacto cargado. Revisa y guarda.");
      return;
    }
    if (!(draft && draft.kind === "cliente")) return;
    pullDraft();
    if (name) draft.name = name;
    if (phone) draft.phone = phone;
    if (address) draft.address = address;
    render();
    toast("Contacto cargado. Revisa y guarda el cliente.");
  }
  function pickDeviceContact(target) {
    if (!canPickContacts()) {
      toast("Este celular no permite elegir contactos desde la app. Escríbelos a mano.");
      return;
    }
    var wanted = ["name", "tel", "address"];
    var runSelect = function (props) {
      return navigator.contacts.select(props.length ? props : ["name", "tel"], { multiple: false });
    };
    var req = typeof navigator.contacts.getProperties === "function"
      ? navigator.contacts.getProperties().then(function (available) {
          var props = wanted.filter(function (p) { return (available || []).indexOf(p) >= 0; });
          return runSelect(props);
        })
      : runSelect(wanted);
    Promise.resolve(req).then(function (list) {
      if (!list || !list.length) return;
      applyPickedContact(target || "draft", list[0] || {});
    }).catch(function (err) {
      if (err && (err.name === "AbortError" || err.name === "InvalidStateError")) return;
      toast("No pude abrir los contactos. Escríbelos a mano.");
    });
  }
  function normalizeVideoUrl(raw) {
    var u = String(raw || "").trim();
    if (!u) return "";
    if (!/^https?:\/\//i.test(u)) u = "https://" + u;
    try {
      var parsed = new URL(u);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
      return parsed.href;
    } catch (e) {
      return "";
    }
  }
  function shortVideoLabel(url) {
    try {
      var parsed = new URL(url);
      var host = parsed.hostname.replace(/^www\./, "");
      var path = parsed.pathname === "/" ? "" : parsed.pathname;
      var label = host + path;
      return label.length > 42 ? label.slice(0, 39) + "…" : label;
    } catch (e) {
      return String(url || "").slice(0, 42);
    }
  }
  function productVideoMessage(productName, url) {
    return "Hola! Te comparto el video de " + productName + ":\n\n" + url;
  }
  function productVideos(prod) {
    return (prod && Array.isArray(prod.videos)) ? prod.videos : [];
  }
  function loyaltyNotifyFollowOn() {
    return !(db && db.settings && db.settings.loyaltyNotifyFollow === false);
  }
  function loyaltyNotifyRebuyOn() {
    return !(db && db.settings && db.settings.loyaltyNotifyRebuy === false);
  }
  function loyaltyTypeNotifyOn(type) {
    return type === "seguimiento" ? loyaltyNotifyFollowOn() : loyaltyNotifyRebuyOn();
  }
  function loyaltyPendingCount() {
    var s = snap();
    var n = 0;
    if (loyaltyNotifyFollowOn()) n += pendingFollowUps(s.followNow).length;
    if (loyaltyNotifyRebuyOn()) n += pendingRepurchases(s.writeNow).length;
    return n;
  }
  function loyaltyRank(item) {
    var map = {
      "Vencido: escribir": 0,
      "Preguntar ya": 1,
      "Escribir ya": 2,
      "Esta semana": 3,
      "Programado": 4,
    };
    return map[item.status] != null ? map[item.status] : 9;
  }
  function loyaltyDueItems() {
    var s = snap();
    var follows = loyaltyNotifyFollowOn() ? pendingFollowUps(s.followNow).map(function (a) {
      return { type: "seguimiento", title: a.shortName, when: a.followOn || a.writeOn, key: followUpKey(a), status: a.status };
    }) : [];
    var buys = loyaltyNotifyRebuyOn() ? pendingRepurchases(s.writeNow).map(function (a) {
      return { type: "recompra", title: a.shortName, when: a.writeOn, key: repurchaseKey(a), status: a.status };
    }) : [];
    return follows.concat(buys);
  }
  function clearLoyaltyNotifyTimers() {
    loyaltyNotifyTimers.forEach(function (id) { clearTimeout(id); });
    loyaltyNotifyTimers = [];
  }
  function loyaltyNotifiedStore() {
    try { return JSON.parse(localStorage.getItem("tribu-loyalty-notified") || "{}"); }
    catch (e) { return {}; }
  }
  function saveLoyaltyNotified(store) {
    try { localStorage.setItem("tribu-loyalty-notified", JSON.stringify(store)); } catch (e) {}
  }
  function showLoyaltyNotification(item) {
    if (!loyaltyTypeNotifyOn(item.type)) return;
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    var who = item.title || "cliente";
    var title = item.type === "seguimiento" ? ("Recorderis seguimiento " + who) : ("Recorderis recompra " + who);
    var opts = {
      body: "Toca para abrir Fidelización y escribirle.",
      icon: "icon-192.png",
      badge: "icon-192.png",
      tag: "loyalty-" + item.key,
      renotify: false,
      data: { to: "agenda", filter: item.type },
    };
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then(function (reg) {
        reg.showNotification(title, opts);
      }).catch(function () {
        try { new Notification(title, opts); } catch (e) {}
      });
    } else {
      try { new Notification(title, opts); } catch (e) {}
    }
  }
  function scheduleLoyaltyNotifications() {
    clearLoyaltyNotifyTimers();
    if (!loyaltyNotifyFollowOn() && !loyaltyNotifyRebuyOn()) return;
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    var items = loyaltyDueItems();
    if (!items.length) return;
    var today = L.todayISO();
    var store = loyaltyNotifiedStore();
    if (store.day !== today) store = { day: today, keys: {} };
    var now = new Date();
    var start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 7, 0, 0, 0);
    var slot = 0;
    items.forEach(function (item) {
      if (store.keys[item.key]) return;
      var at = new Date(start.getTime() + slot * 10 * 60 * 1000);
      slot += 1;
      var delay = at.getTime() - now.getTime();
      if (delay < 0) delay = Math.min(2000 + (slot - 1) * 800, 120000);
      var timer = setTimeout(function () {
        var again = loyaltyNotifiedStore();
        if (again.day !== today) again = { day: today, keys: {} };
        if (again.keys[item.key]) return;
        if (!loyaltyTypeNotifyOn(item.type)) return;
        showLoyaltyNotification(item);
        again.keys[item.key] = true;
        saveLoyaltyNotified(again);
      }, delay);
      loyaltyNotifyTimers.push(timer);
    });
  }
  function requestLoyaltyNotify() {
    if (!("Notification" in window)) {
      toast("Este celular no permite notificaciones web.");
      return Promise.resolve(false);
    }
    if (Notification.permission === "granted") return Promise.resolve(true);
    if (Notification.permission === "denied") {
      toast("Las notificaciones están bloqueadas en el navegador.");
      return Promise.resolve(false);
    }
    return Notification.requestPermission().then(function (perm) {
      return perm === "granted";
    });
  }
  function countBadge(n, cls) {
    if (!(n > 0)) return "";
    var label = n > 99 ? "99+" : String(n);
    return '<span class="' + (cls || "nav-badge") + '">' + esc(label) + "</span>";
  }
  function shopDrawer() {
    if (!ui.menu) return "";
    var pending = loyaltyPendingCount();
    var items = [
      ["history", "Balance", "coin", "push"],
      ["clients", "Clientes", "people", "push"],
      ["inventory", "Stock", "shelves", "push"],
      ["catalog", "Productos", "box", "push"],
      ["agenda", "Fidelización", "chat", "push"],
      ["cotizar", "Cotizar", "quote", "push"],
    ];
    var links = items.map(function (it) {
      var badge = it[0] === "agenda" ? countBadge(pending, "drawer-badge") : "";
      return '<button type="button" class="drawer-link" data-act="menu-go" data-how="' + it[3] + '" data-to="' + it[0] + '"><span class="sc-ico">' + icon(it[2]) + "</span><b>" + esc(it[1]) + "</b>" + badge + "</button>";
    }).join("");
    return '<div class="drawer-back" data-act="menu-close" aria-hidden="true"></div><aside class="drawer" role="dialog" aria-label="Menú de negocio"><div class="drawer-head"><strong>Menú</strong><button type="button" class="icon-btn" data-act="menu-close" aria-label="Cerrar">×</button></div>' + links + "</aside>";
  }

  function header() {
    var r = route();
    var gear = '<button type="button" class="icon-btn gear" data-act="push" data-to="settings" aria-label="Configuración">' + icon("gear") + "</button>";
    var burger = '<button type="button" class="icon-btn" data-act="menu" aria-label="Menú">' + icon("menu") + "</button>";
    if (r.name === "day" || r.name === "lead" || r.name === "admin" || r.name === "home" || r.name === "history" || r.name === "register") {
      var flag = flagMark(currentCountry().id);
      var left = burger;
      var title = "Mi negocio";
      var sub = esc(db.settings.businessName || "Network TwentyOne (N21)") + " " + flag;
      if (r.name === "day") {
        left = '<span class="icon-btn head-mark" aria-hidden="true"><span class="nav-ico nav-ico-edu"></span></span>';
        title = "Educación";
        sub = "Network TwentyOne (N21) " + flag;
      } else if (r.name === "lead") {
        left = '<span class="icon-btn head-mark" aria-hidden="true"><span class="nav-ico nav-ico-lead"></span></span>';
        title = "Liderazgo";
        sub = "Network TwentyOne (N21) " + flag;
      } else if (r.name === "admin") {
        left = '<span class="icon-btn head-mark" aria-hidden="true">' + icon("admin") + "</span>";
        title = "Admin";
        sub = "Programación educativa " + flag;
      }
      return '<header class="shop-top"><div class="toprow">' + left + '<div class="shop-title"><strong>' + title + '</strong><small>' + sub + "</small></div>" + gear + "</div></header>";
    }
    var tools = r.name === "catalog"
      ? '<button type="button" class="icon-btn" data-act="catalog-search" aria-label="Buscar producto">' + icon("search") + '</button><button type="button" class="plus-btn" data-act="form" data-kind="producto" aria-label="Agregar producto">' + icon("plus") + "</button>"
      : "";
    return '<header class="subbar"><button type="button" class="icon-btn" data-act="back" aria-label="Volver">←</button><h1>' + esc(titleFor(r)) + "</h1>" + tools + "</header>";
  }

  function titleFor(r) {
    var map = {
      form: (function () {
        var editing = draft && (draft.editId || draft.editWallet || draft.editOriginId);
        var labels = {
          venta: draft && draft.editId ? "Ajustar venta" : "Nueva venta",
          pago: draft && draft.editId ? "Ajustar pago" : "Registrar pago",
          compra: draft && draft.editId ? "Ajustar compra" : "Nueva compra",
          consumo: "Consumo de autoconsumo",
          personal: "Dinero personal",
          sacar: draft && draft.editId ? "Ajustar sacada" : "Sacar dinero",
          traslado: "Trasladar en caja",
          ingresar: draft && draft.editId ? "Ajustar ingreso" : "Otro ingreso",
          "caja-fuente": draft && draft.editWallet ? "Ajustar fuente de caja" : "Nueva fuente de caja",
          "origen-ingreso": editing ? "Fuente de ingreso" : "Fuente de ingreso",
          deuda: "Nueva deuda",
          fuente: "Nueva fuente",
          producto: "Nuevo producto",
          cliente: "Nuevo cliente",
        };
        return labels[r.kind] || "Registrar";
      })(),
      "ingreso-pick": "Ingresar",
      picker: (function () {
        if (route().which === "client" && draft && draft.kind === "cotizar") return "Cotizar · Cliente";
        return "Elegir";
      })(),
      catalog: ui.catalogItem || ui.catalogLine || "Productos",
      clients: "Clientes",
      client: r.client || "Cliente",
      quote: "Cotizar",
      inventory: "Stock",
      money: "Balance",
      agenda: "Fidelización",
      history: "Balance",
      "caja-cobrar": "Por cobrar",
      "caja-deudas": "Deudas",
      "caja-movimientos": "Movimientos de caja",
      "caja-registros": ({ venta: "Ventas", compra: "Compras", ingreso: "Ingresos", sacada: "Sacadas" })[ui.cajaRegFilter] || "Caja",
      settings: "Ajustes",
      product: r.product || "Producto",
      day: "Educación",
      lead: "Liderazgo",
      "lead-goals": "Metas",
      "lead-net": "Red",
      "lead-points": "Puntos",
      admin: "Admin",
      move: "Movimiento",
    };
    return map[r.name] || "Network TwentyOne (N21)";
  }

  function sectionName() {
    var name = route().name;
    if (name === "day") return "day";
    if (name === "lead" || name === "lead-goals" || name === "lead-net" || name === "lead-points") return "lead";
    if (name === "admin" || String(name || "").indexOf("admin") === 0) return "admin";
    return "home";
  }

  function nav() {
    var section = sectionName();
    var pending = loyaltyPendingCount();
    var adminPending = adminPendingCount();
    // ids internos: home / day / lead / admin
    var items = [
      ["home", "biz", "Negocio"],
      ["day", "edu", "Educación"],
      ["lead", "lead", "Liderazgo"],
    ];
    if (isAdmin()) items.push(["admin", "admin", "Admin"]);
    return '<nav class="nav' + (isAdmin() ? " nav-4" : "") + '" aria-label="Secciones">' + items.map(function (it) {
      var on = section === it[0] ? " on" : "";
      var badge = it[0] === "home" ? countBadge(pending) : (it[0] === "admin" ? countBadge(adminPending) : "");
      var ico = it[1] === "admin"
        ? '<span class="nav-svg" aria-hidden="true">' + icon("admin") + "</span>"
        : '<span class="nav-ico nav-ico-' + it[1] + '" aria-hidden="true"></span>';
      return '<button type="button" class="' + on.trim() + '" data-act="tab" data-to="' + it[0] + '" aria-label="' + esc(it[2]) + '"><span class="bubble">' + ico + badge + "</span></button>";
    }).join("") + "</nav>";
  }

  function pill(status) {
    var kind = "mute";
    if (status === "AGOTADO" || status === "Agotado" || status === "Descontinuado" || status === "Cobrar ya" || status === "Escribir ya" || status === "Vencido: escribir" || status === "Preguntar ya") kind = "bad";
    else if (status === "Por acabarse" || status === "Reponer" || status === "Recordar" || status === "Esta semana") kind = "warn";
    else if (status === "OK" || status === "Al día" || status === "Recibida") kind = "good";
    return '<span class="pill ' + kind + '">' + esc(status) + "</span>";
  }

  function shortcut(act, extra, iconName, title, sub) {
    return '<button type="button" class="shortcut" data-act="' + act + '"' + (extra || "") + '><span class="sc-ico">' + icon(iconName) + "</span><b>" + title + "</b><small>" + sub + "</small></button>";
  }

  function biz(act, extra, tone, iconName, title, sub) {
    return '<button type="button" class="biz" data-act="' + act + '"' + (extra || "") + '><span class="biz-ico ' + tone + '">' + icon(iconName) + "</span><span><b>" + title + "</b><small>" + sub + "</small></span></button>";
  }

  function followCard(a) {
    var msg = L.followUpMessage(a);
    var phone = clientPhone(a.client);
    var wa = waUrl(phone, msg);
    var key = followUpKey(a);
    var actions = '<div class="rebuy-actions">'
      + '<button type="button" class="icon-btn wa" data-act="whatsapp" data-url="' + esc(wa) + '" data-text="' + esc(msg) + '" aria-label="Enviar por WhatsApp">' + icon("whatsapp") + "</button>"
      + '<button type="button" class="icon-btn done" data-act="followup-done" data-key="' + esc(key) + '" aria-label="Ya pregunté">' + icon("check") + "</button>"
      + "</div>";
    return '<article class="card rebuy-card loyalty-card tone-follow"><div class="row" style="border:0;padding:0"><span><span class="t">' + esc(a.shortName) + '</span><span class="d">Seguimiento · ' + esc(a.product) + " · " + esc(L.formatDay(a.followOn || a.writeOn)) + "</span></span>" + pill(a.status) + "</div><p>" + esc(msg) + "</p>" + actions + "</article>";
  }
  function rebuyCard(a) {
    var msg = L.repurchaseMessage(a);
    var phone = clientPhone(a.client);
    var wa = waUrl(phone, msg);
    var key = repurchaseKey(a);
    var actions = '<div class="rebuy-actions">'
      + '<button type="button" class="icon-btn wa" data-act="whatsapp" data-url="' + esc(wa) + '" data-text="' + esc(msg) + '" aria-label="Enviar por WhatsApp">' + icon("whatsapp") + "</button>"
      + '<button type="button" class="icon-btn cal" data-act="repurchase-reschedule" data-key="' + esc(key) + '" data-client="' + esc(a.shortName || a.client) + '" data-product="' + esc(a.product) + '" aria-label="Reagendar">' + icon("calendar") + "</button>"
      + '<button type="button" class="icon-btn done" data-act="repurchase-done" data-key="' + esc(key) + '" aria-label="Ya avisado">' + icon("check") + "</button>"
      + "</div>";
    return '<article class="card rebuy-card loyalty-card tone-rebuy"><div class="row" style="border:0;padding:0"><span><span class="t">' + esc(a.shortName) + '</span><span class="d">Recompra · ' + esc(a.product) + " · " + esc(L.formatDay(a.writeOn)) + "</span></span>" + pill(a.status) + "</div><p>" + esc(msg) + "</p>" + actions + "</article>";
  }

  function viewHome() {
    var s = snap();
    var tab = ui.shopTab === "compra" ? "compra" : (ui.shopTab === "pago" ? "pago" : "venta");
    var totalLabel = tab === "venta" ? "Vendido" : (tab === "pago" ? "Por cobrar" : "Comprado");
    var totalValue = tab === "venta" ? s.sold : (tab === "pago" ? s.receivable : s.investment);
    var hero = '<article class="shop-hero"><span>' + esc(totalLabel) + '</span><b class="' + (tab === "venta" ? "in" : (tab === "pago" ? "due" : "")) + '">' + money(totalValue) + '</b><small>Caja ' + money(s.cash) + " · Por cobrar " + money(s.receivable) + "</small></article>";
    var tabs = '<div class="shop-tabs three" role="tablist">'
      + '<button type="button" class="shop-tab' + (tab === "venta" ? " on" : "") + '" data-act="shop-tab" data-tab="venta">Venta</button>'
      + '<button type="button" class="shop-tab' + (tab === "pago" ? " on" : "") + '" data-act="shop-tab" data-tab="pago">Pago</button>'
      + '<button type="button" class="shop-tab' + (tab === "compra" ? " on" : "") + '" data-act="shop-tab" data-tab="compra">Compra</button>'
      + "</div>";
    var alerts = "";
    if (s.collectNow.length) alerts += '<button class="alert hot" data-act="push" data-to="clients">' + s.collectNow.length + " para cobrar</button>";
    if (s.restock.length) alerts += '<button class="alert warn" data-act="stock">' + s.restock.length + " por acabarse</button>";
    if (s.outOfStock.length) alerts += '<button class="alert warn" data-act="stock">' + s.outOfStock.length + " sin stock</button>";
    var pendingFollow = pendingFollowUps(s.followNow);
    var pendingBuy = pendingRepurchases(s.writeNow);
    var loyaltyBits = pendingFollow.slice(0, 3).map(followCard).concat(pendingBuy.slice(0, 3).map(rebuyCard));
    var rebuy = "";
    if (loyaltyBits.length && tab === "venta") {
      rebuy = '<section class="rebuy-block"><div class="rebuy-head"><h3>Fidelización</h3><button type="button" class="text-link" data-act="push" data-to="agenda">Ver todas</button></div>'
        + loyaltyBits.join("")
        + "</section>";
    }
    var rows = "";
    var listTitle = "Últimas ventas";
    if (tab === "venta") {
      var sales = db.sales.slice().sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); }).slice(0, 15);
      rows = sales.map(function (sale) {
        return '<button type="button" class="row" data-act="open-move" data-bucket="sales" data-id="' + esc(sale.id) + '"><span><span class="t">' + esc(clientLabel(sale.client)) + '</span><span class="d">' + esc(L.formatDay(sale.date)) + " · " + esc(sale.product) + " · " + trimNum(sale.qty) + '</span></span><span class="amt in">' + money(sale.total) + "</span></button>";
      }).join("") || '<p class="help">Todavía no hay ventas. Pulsa + y elige Venta.</p>';
    } else if (tab === "pago") {
      listTitle = "Últimos pagos";
      var pays = db.payments.slice().sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); }).slice(0, 15);
      rows = pays.map(function (p) {
        return '<button type="button" class="row" data-act="open-move" data-bucket="payments" data-id="' + esc(p.id) + '"><span><span class="t">' + esc(clientLabel(p.client)) + '</span><span class="d">' + esc(L.formatDay(p.date)) + " · " + esc(L.cashLabel(p.method)) + (p.note ? " · " + esc(p.note) : "") + '</span></span><span class="amt in">' + money(p.amount) + "</span></button>";
      }).join("") || '<p class="help">Todavía no hay pagos. La mayoría se fía: anota la venta y luego el abono aquí.</p>';
    } else {
      listTitle = "Últimas compras";
      var buyMoves = movements().filter(function (m) { return m.group === "compra"; }).slice(0, 15);
      rows = buyMoves.map(function (m) {
        return '<button type="button" class="row" data-act="open-move" data-bucket="purchases" data-id="' + esc(m.id) + '"><span><span class="t">' + esc(m.title) + '</span><span class="d">' + esc(L.formatDay(m.date)) + " · " + esc(m.detail) + '</span></span><span class="amt out">' + money(m.amount) + "</span></button>";
      }).join("") || '<p class="help">Todavía no hay compras. Pulsa + y elige Compra para meter mercancía al stock.</p>';
    }
    var side = tab === "compra"
      ? '<button type="button" class="btn ghost" data-act="push" data-to="catalog">Ver productos</button>'
      : "";
    return '<section class="screen shop">' + hero + tabs + (alerts ? '<div class="alerts">' + alerts + "</div>" : "") + rebuy + '<section class="card list-card"><h3>' + esc(listTitle) + "</h3>" + rows + "</section>" + side + "</section>";
  }

  function viewIngresoPick() {
    return '<section class="screen plain ingreso-pick">'
      + '<p class="pick-kicker">Ingresar a caja</p>'
      + "<h2>¿De qué tipo es el ingreso?</h2>"
      + '<div class="in-pick">'
      + '<button type="button" class="in-card pay" data-act="form" data-kind="pago">'
      + '<span class="biz-ico pay">' + icon("cardpay") + "</span>"
      + "<div><b>Registrar pago</b><small>Abono o pago de un cliente</small></div></button>"
      + '<button type="button" class="in-card other" data-act="form" data-kind="ingresar">'
      + '<span class="biz-ico in">' + icon("deposit") + "</span>"
      + "<div><b>Otro ingreso</b><small>Dinero a la caja para invertir o comprar</small></div></button>"
      + "</div></section>";
  }

  function viewRegister() {
    return '<section class="screen"><article class="hero-card"><p class="kicker">Formularios cortos</p><h2>¿Qué vas a anotar?</h2><p class="help">Elige una sola cosa. Se guarda con tu nombre: ' + esc(person()) + '.</p></article><div class="tiles"><button class="tile main" data-act="form" data-kind="venta"><b>Vendí</b><span>Cliente, producto y valor</span></button><button class="tile" data-act="form" data-kind="pago"><b>Me pagaron</b><span>Abono o pago completo</span></button><button class="tile" data-act="form" data-kind="compra"><b>Compré</b><span>Factura, envío o pedido</span></button><button class="tile" data-act="form" data-kind="consumo"><b>Consumo Autoconsumo</b><span>Sale del inventario</span></button><button class="tile" data-act="form" data-kind="personal"><b>Dinero de la casa</b><span>Gastos e ingresos personales</span></button><button class="tile" data-act="push" data-to="agenda"><b>Fidelización</b><span>Seguimiento y recompra</span></button></div></section>';
  }

  function moveTone(kind, bucket, cashKind) {
    if (bucket === "sales" || kind === "Venta") return "sell";
    if (bucket === "payments" || kind === "Pago") return "in";
    if (bucket === "purchases" || kind === "Compra" || kind === "Envío" || kind === "Kit inicio" || kind === "Regalo") return "buy";
    if (kind === "Ingreso" || cashKind === "ingresar") return "in";
    if (kind === "Sacar" || cashKind === "sacar") return "out";
    if (kind === "Traslado") return "swap";
    return "mute";
  }
  function movements() {
    var rows = [];
    var saleSeen = {};
    (db.sales || []).forEach(function (s) {
      var key = saleGroupKey(s);
      if (saleSeen[key]) return;
      saleSeen[key] = true;
      var group = salesGroupedWith(s);
      var amount = 0;
      var legacy = false;
      var names = [];
      group.forEach(function (g) {
        amount += L.num(g.total);
        if (g.legacy) legacy = true;
        names.push(g.product + " · " + g.qty);
      });
      var detail;
      if (group.length === 1) {
        detail = names[0] + (s.by ? " · " + s.by : "");
      } else {
        var preview = names.slice(0, 2).join(", ");
        if (names.length > 2) preview += " +" + (names.length - 2);
        detail = group.length + " productos · " + preview + (s.by ? " · " + s.by : "");
      }
      rows.push({
        date: s.date,
        kind: "Venta",
        title: clientLabel(s.client),
        detail: detail,
        amount: amount,
        sign: "in",
        bucket: "sales",
        id: group[0].id,
        saleIds: group.map(function (g) { return g.id; }),
        legacy: legacy,
        tone: "sell",
        group: "venta",
      });
    });
    db.payments.forEach(function (p) {
      if (p.method === "Ajuste") return;
      rows.push({ date: p.date, kind: "Pago", title: clientLabel(p.client), detail: L.cashLabel(p.method) + (p.note ? " · " + p.note : ""), amount: p.amount, sign: "in", bucket: "payments", id: p.id, legacy: p.legacy, tone: "in", group: "ingreso" });
    });
    var buySeen = {};
    (db.purchases || []).forEach(function (p) {
      var key = purchaseGroupKey(p);
      if (buySeen[key]) return;
      buySeen[key] = true;
      var group = purchasesGroupedWith(p);
      var amount = 0;
      var legacy = false;
      var productRows = [];
      var shipRows = [];
      group.forEach(function (g) {
        amount += L.costOfPurchase(g);
        if (g.legacy) legacy = true;
        if (g.type === "Envío") shipRows.push(g);
        else productRows.push(g);
      });
      var names = productRows.map(function (g) { return g.product + " · " + g.qty; });
      var detail;
      if (group.length === 1) {
        detail = (p.document || "Sin factura") + " · " + (p.product || "") + " · " + p.qty + (p.paidWith ? " · " + L.cashLabel(p.paidWith) : "");
      } else {
        var preview = names.slice(0, 2).join(", ");
        if (names.length > 2) preview += " +" + (names.length - 2);
        var shipBit = shipRows.length ? " + envío" : "";
        detail = productRows.length + " producto" + (productRows.length === 1 ? "" : "s") + shipBit
          + (preview ? " · " + preview : "")
          + (p.paidWith ? " · " + L.cashLabel(p.paidWith) : "");
      }
      rows.push({
        date: p.date,
        kind: "Compra",
        title: purchaseListTitle(p.document || (group.length > 1 ? "Factura" : (p.product || "Compra")), group),
        detail: detail,
        amount: amount,
        sign: "out",
        bucket: "purchases",
        id: group[0].id,
        purchaseIds: group.map(function (g) { return g.id; }),
        legacy: legacy,
        tone: "buy",
        group: "compra",
      });
    });
    db.consumption.forEach(function (c) {
      rows.push({ date: c.date, kind: "Consumo", title: c.product, detail: (c.who || L.HOUSE) + " · " + c.qty, amount: L.num(c.dealerUnit) * L.num(c.qty), sign: "out", bucket: "consumption", id: c.id, legacy: c.legacy, tone: "mute", group: "otros" });
    });
    (db.cashMoves || []).forEach(function (m) {
      if (m.kind === "traslado") {
        rows.push({ date: m.date, kind: "Traslado", title: L.cashLabel(m.from) + " → " + L.cashLabel(m.to), detail: m.note || "Entre cuentas de la caja", amount: m.amount, sign: "mute", bucket: "cashMoves", id: m.id, legacy: false, tone: "swap", group: "otros" });
      } else if (m.kind === "ingresar") {
        rows.push({ date: m.date, kind: "Ingreso", title: L.cashLabel(m.to), detail: (m.origin || "Ingreso") + (m.originDetail ? " · " + m.originDetail : "") + (m.note ? " · " + m.note : ""), amount: m.amount, sign: "in", bucket: "cashMoves", id: m.id, legacy: false, tone: "in", group: "ingreso" });
      } else {
        var sacarDetail = L.cashLabel(m.from) + (m.reason === "prestamo" ? " · Pagar préstamo" : "") + (m.note ? " · " + m.note : "");
        rows.push({ date: m.date, kind: "Sacar", title: m.reason === "prestamo" ? "Pago de préstamo" : "Salida de caja", detail: sacarDetail, amount: m.amount, sign: "out", bucket: "cashMoves", id: m.id, legacy: false, tone: "out", group: "sacada" });
      }
    });
    (db.personal.movements || []).forEach(function (m) {
      rows.push({ date: m.date, kind: m.kind === "ingreso" ? "Ingreso personal" : "Gasto personal", title: m.category || "Personal", detail: L.cashLabel(m.method) + (m.note ? " · " + m.note : ""), amount: m.amount, sign: m.kind === "ingreso" ? "in" : "out", bucket: "personal", id: m.id, legacy: false, tone: "mute", group: "otros" });
    });
    rows.sort(function (a, b) {
      var byDate = String(b.date || "").localeCompare(String(a.date || ""));
      if (byDate) return byDate;
      return String(b.id || "").localeCompare(String(a.id || ""));
    });
    return rows;
  }

  function cashLedger() {
    var rows = [];
    (db.payments || []).forEach(function (p) {
      if (p.method === "Ajuste") return;
      if (!L.cashChannel(p.method, db)) return;
      rows.push({
        date: p.date,
        kind: "Pago",
        title: clientLabel(p.client),
        detail: L.cashLabel(p.method) + (p.note ? " · " + p.note : ""),
        amount: p.amount,
        sign: "in",
        bucket: "payments",
        id: p.id,
        legacy: !!p.legacy,
        tone: "in",
        group: "ingreso",
      });
    });
    // Compras consolidadas por factura (igual que Datos → Compra).
    var buySeen = {};
    (db.purchases || []).forEach(function (p) {
      var key = purchaseGroupKey(p);
      if (buySeen[key]) return;
      buySeen[key] = true;
      var group = purchasesGroupedWith(p);
      var amount = 0;
      var legacy = false;
      var productRows = [];
      var shipRows = [];
      group.forEach(function (g) {
        amount += L.costOfPurchase(g);
        if (g.legacy) legacy = true;
        if (g.type === "Envío") shipRows.push(g);
        else productRows.push(g);
      });
      var names = productRows.map(function (g) { return g.product + " · " + g.qty; });
      var paid = L.cashLabel(group[0].paidWith) || "";
      var detail;
      if (group.length === 1) {
        detail = (p.document || "Sin factura") + " · " + (p.product || "") + " · " + p.qty + (paid ? " · " + paid : "");
      } else {
        var preview = names.slice(0, 2).join(", ");
        if (names.length > 2) preview += " +" + (names.length - 2);
        var shipBit = shipRows.length ? " + envío" : "";
        detail = productRows.length + " producto" + (productRows.length === 1 ? "" : "s") + shipBit
          + (preview ? " · " + preview : "")
          + (paid ? " · " + paid : "");
      }
      rows.push({
        date: p.date,
        kind: "Compra",
        title: purchaseListTitle(p.document || (group.length > 1 ? "Factura" : (p.product || "Compra")), group),
        detail: detail,
        amount: amount,
        sign: "out",
        bucket: "purchases",
        id: group[0].id,
        purchaseIds: group.map(function (g) { return g.id; }),
        legacy: legacy,
        tone: "buy",
        group: "compra",
      });
    });
    (db.cashMoves || []).forEach(function (m) {
      if (m.kind === "traslado") {
        rows.push({ date: m.date, kind: "Traslado", title: L.cashLabel(m.from) + " → " + L.cashLabel(m.to), detail: m.note || "Movimiento interno", amount: m.amount, sign: "mute", bucket: "cashMoves", id: m.id, tone: "swap", group: "otros" });
      } else if (m.kind === "ingresar") {
        rows.push({ date: m.date, kind: "Ingreso", title: L.cashLabel(m.to), detail: (m.origin || "Ingreso") + (m.originDetail ? " · " + m.originDetail : "") + (m.note ? " · " + m.note : ""), amount: m.amount, sign: "in", bucket: "cashMoves", id: m.id, tone: "in", group: "ingreso" });
      } else {
        rows.push({
          date: m.date,
          kind: "Sacar",
          title: m.reason === "prestamo" ? "Pago de préstamo" : "Uso personal u otro",
          detail: L.cashLabel(m.from) + (m.note ? " · " + m.note : ""),
          amount: m.amount,
          sign: "out",
          bucket: "cashMoves",
          id: m.id,
          tone: "out",
          group: "sacada",
        });
      }
    });
    rows.sort(function (a, b) {
      var byDate = String(b.date || "").localeCompare(String(a.date || ""));
      if (byDate) return byDate;
      return String(b.id || "").localeCompare(String(a.id || ""));
    });
    return rows;
  }

  function rowHtml(m) {
    var tone = m.tone || moveTone(m.kind, m.bucket);
    return '<button type="button" class="row move-row tone-' + tone + '" data-act="open-move" data-bucket="' + esc(m.bucket) + '" data-id="' + esc(m.id) + '"><span><span class="t">' + esc(m.title) + '</span><span class="d">' + esc(L.formatDay(m.date)) + " · " + esc(m.kind) + " · " + esc(m.detail) + '</span></span><span class="amt ' + m.sign + '">' + money(m.amount) + "</span></button>";
  }

  function capitalSlices() {
    var s = snap();
    var stockVal = 0;
    (s.items || []).forEach(function (it) { stockVal += L.num(it.stockValue); });
    if (stockVal < 0) stockVal = 0;
    var porCobrar = L.num(s.receivable);
    if (porCobrar < 0) porCobrar = 0;
    var enCuentas = L.num(s.cash);
    if (enCuentas < 0) enCuentas = 0;
    var deudas = L.num(s.debtTotal);
    if (deudas < 0) deudas = 0;
    // Utilidad aprox. solo stock + por cobrar (no cuentas): ~33% sobre costo;
    // en por cobrar el valor ya es de venta → utilidad ≈ monto × 0.33/1.33.
    var utilStock = stockVal > 0 ? Math.round(stockVal * 0.33) : 0;
    var utilCobrar = porCobrar > 0 ? Math.round(porCobrar * 0.33 / 1.33) : 0;
    var utilAprox = utilStock + utilCobrar;
    var neto = stockVal + porCobrar + enCuentas - deudas;
    return {
      slices: [
        {
          key: "stock",
          label: "En stock",
          hint: "Valor invertido (comprado, aún no vendido)",
          extra: "",
          value: stockVal,
          color: "#1c6b45",
        },
        {
          key: "cobrar",
          label: "Por cobrar",
          hint: "Vendido fiado o con saldo",
          extra: "",
          value: porCobrar,
          color: "#1d4e89",
        },
        {
          key: "caja",
          label: "En cuentas",
          hint: "Efectivo y bancos (caja)",
          extra: "",
          value: enCuentas,
          color: "#c98412",
        },
        {
          key: "deuda",
          label: "Deudas",
          hint: "Por pagar",
          extra: "",
          value: deudas,
          color: "#8f2d2d",
        },
      ],
      util: {
        total: utilAprox,
        stock: utilStock,
        cobrar: utilCobrar,
      },
      neto: neto,
      assets: stockVal + porCobrar + enCuentas,
    };
  }

  function donutSvg(slices, size, centerValue, centerHint) {
    size = size || 220;
    var total = 0;
    slices.forEach(function (sl) { total += Math.max(0, L.num(sl.value)); });
    var cx = size / 2;
    var cy = size / 2;
    var r = size * 0.38;
    var stroke = size * 0.16;
    var center = centerValue != null ? L.num(centerValue) : total;
    var centerText = money(center);
    if (!(total > 0) && !(Math.abs(center) > 0)) {
      return '<svg class="donut" viewBox="0 0 ' + size + " " + size + '" width="' + size + '" height="' + size + '" aria-hidden="true">'
        + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#e5dccb" stroke-width="' + stroke + '"/>'
        + '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" class="donut-total">0</text>'
        + "</svg>";
    }
    var c = 2 * Math.PI * r;
    var offset = 0;
    var arcs = "";
    var labels = "";
    slices.filter(function (sl) { return L.num(sl.value) > 0; }).forEach(function (sl) {
      var val = L.num(sl.value);
      var len = total > 0 ? (val / total) * c : 0;
      var gap = Math.min(6, len * 0.04);
      var dash = Math.max(0, len - gap);
      arcs += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + sl.color + '" stroke-width="' + stroke + '" stroke-linecap="butt" stroke-dasharray="' + dash.toFixed(2) + " " + (c - dash).toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 ' + cx + " " + cy + ')"/>';
      var pctVal = total > 0 ? Math.round(val / total * 100) : 0;
      if (pctVal >= 6) {
        var mid = -Math.PI / 2 + ((offset + len / 2) / c) * 2 * Math.PI;
        var lx = cx + Math.cos(mid) * r;
        var ly = cy + Math.sin(mid) * r;
        labels += '<text x="' + lx.toFixed(1) + '" y="' + (ly + 4).toFixed(1) + '" text-anchor="middle" class="donut-pct">' + pctVal + "%</text>";
      }
      offset += len;
    });
    var hint = centerHint
      ? '<text x="' + cx + '" y="' + (cy - 12) + '" text-anchor="middle" class="donut-hint">' + esc(centerHint) + "</text>"
      : "";
    var totalY = centerHint ? cy + 10 : cy + 5;
    return '<svg class="donut" viewBox="0 0 ' + size + " " + size + '" width="' + size + '" height="' + size + '" role="img" aria-label="Dónde está el dinero">'
      + arcs
      + labels
      + hint
      + '<text x="' + cx + '" y="' + totalY + '" text-anchor="middle" class="donut-total">' + esc(centerText) + "</text>"
      + "</svg>";
  }

  function viewHistoryChart() {
    var cap = capitalSlices();
    var slices = cap.slices;
    var pieTotal = 0;
    slices.forEach(function (sl) { pieTotal += Math.max(0, L.num(sl.value)); });
    var goMap = {
      stock: { act: "push", to: "inventory" },
      cobrar: { act: "push", to: "caja-cobrar" },
      caja: { act: "hist-mode", mode: "caja" },
      deuda: { act: "push", to: "caja-deudas" },
    };
    var legend = slices.map(function (sl) {
      var pctVal = pieTotal > 0 ? Math.round(L.num(sl.value) / pieTotal * 100) : 0;
      var go = goMap[sl.key] || { act: "push", to: "history" };
      var attrs = go.act === "hist-mode"
        ? 'data-act="hist-mode" data-mode="' + esc(go.mode) + '"'
        : 'data-act="push" data-to="' + esc(go.to) + '"';
      var sub = pctVal + "% · " + (sl.hint || "");
      return '<button type="button" class="cap-row" ' + attrs + '>'
        + '<span class="cap-ico" style="background:' + sl.color + '"></span>'
        + '<span class="cap-text"><b>' + esc(sl.label) + "</b><small>" + esc(sub) + "</small></span>"
        + "<strong>" + money(sl.value) + "</strong>"
        + "</button>";
    }).join("");
    var util = cap.util || { total: 0, stock: 0, cobrar: 0 };
    var utilRow = '<div class="cap-row cap-info" role="note">'
      + '<span class="cap-ico" style="background:#6b5b95"></span>'
      + '<span class="cap-text"><b>Utilidad aprox.</b><small>Estimado en stock (' + money(util.stock) + ") y por cobrar (" + money(util.cobrar) + "). No incluye cuentas · varía con descuentos.</small></span>"
      + "<strong>" + money(util.total) + "</strong>"
      + "</div>";
    return '<article class="card chart-card">'
      + '<div class="donut-wrap">' + donutSvg(slices, 230, cap.neto, "Dinero neto") + "</div>"
      + '<div class="cap-list">' + legend + utilRow + "</div>"
      + '<p class="help chart-note">Reflejo: stock + por cobrar + cuentas − deudas.</p>'
      + "</article>";
  }

  function viewHistoryList() {
    var filter = ui.histFilter || "Todos";
    if (filter === "Todo") filter = "Todos";
    var palettes = [
      { id: "venta", label: "Venta", tone: "sell", ico: "bag" },
      { id: "compra", label: "Compra", tone: "buy", ico: "cart" },
      { id: "ingreso", label: "Ingreso", tone: "in", ico: "deposit" },
      { id: "sacada", label: "Sacada", tone: "out", ico: "withdraw" },
    ];
    var chips = '<div class="move-palettes">'
      + palettes.map(function (p) {
        return '<button type="button" class="move-pal ' + p.tone + (filter === p.id ? " on" : "") + '" data-act="histfilter" data-value="' + p.id + '"><span class="biz-ico ' + p.tone + '">' + icon(p.ico) + "</span><b>" + p.label + "</b></button>";
      }).join("")
      + '<button type="button" class="move-pal all' + (filter === "Todos" ? " on" : "") + '" data-act="histfilter" data-value="Todos"><b>Todos</b></button>'
      + "</div>";
    var rows = movements().filter(function (m) {
      if (m.group === "otros") return false;
      if (filter === "Todos") return true;
      return m.group === filter;
    });
    var limit = Math.max(20, L.num(ui.histLimit) || 20);
    var shown = rows.slice(0, limit);
    var more = rows.length > shown.length
      ? '<button type="button" class="btn ghost" data-act="hist-more">Más</button>'
      : "";
    return chips
      + '<section class="card list-card">' + (shown.map(rowHtml).join("") || '<p class="help">No hay movimientos en esta lista.</p>') + "</section>"
      + more;
  }

  function viewHistory() {
    var mode = ui.histMode === "caja" || ui.histMode === "lista" ? "caja" : "grafica";
    var tabs = '<div class="hist-tabs">'
      + '<button type="button" class="hist-tab' + (mode === "caja" ? " on" : "") + '" data-act="hist-mode" data-mode="caja">Caja</button>'
      + '<button type="button" class="hist-tab' + (mode === "grafica" ? " on" : "") + '" data-act="hist-mode" data-mode="grafica">Gráfica</button>'
      + "</div>";
    var body = mode === "caja" ? viewMoney() : viewHistoryChart();
    return '<section class="screen plain">' + tabs + body + "</section>";
  }

  function saleLinkedAbono(sale) {
    if (!sale) return null;
    var list = (db.payments || []).filter(function (p) {
      if (p.client !== sale.client) return false;
      if (String(p.date || "") !== String(sale.date || "")) return false;
      return /Abono registrado con la venta/i.test(String(p.note || ""));
    });
    return list[0] || null;
  }

  function draftFromMove(m) {
    if (!m) return null;
    if (m.bucket === "sales") {
      var sale = (db.sales || []).filter(function (x) { return x.id === m.id; })[0];
      if (!sale) return null;
      var groupSales = (m.saleIds && m.saleIds.length
        ? (db.sales || []).filter(function (x) { return m.saleIds.indexOf(x.id) >= 0; })
        : salesGroupedWith(sale))
        .slice()
        .sort(function (a, b) { return String(a.id || "").localeCompare(String(b.id || "")); });
      if (!groupSales.length) groupSales = [sale];
      var linkedPay = saleLinkedAbono(groupSales[0]);
      var noteCommon = "";
      if (groupSales.length === 1) noteCommon = groupSales[0].note || "";
      return defaultDraft("venta", {
        editId: groupSales[0].id,
        editSaleIds: groupSales.map(function (g) { return g.id; }),
        editPayId: linkedPay ? linkedPay.id : "",
        date: groupSales[0].date,
        client: groupSales[0].client,
        note: noteCommon,
        abono: linkedPay ? String(Math.round(L.num(linkedPay.amount))) : "",
        payMethod: linkedPay ? (L.cashLabel(linkedPay.method) || "") : "",
        saleLines: groupSales.map(function (g) {
          var unit = L.num(g.qty) > 0 ? Math.round(L.num(g.total) / L.num(g.qty)) : L.num(g.total);
          return createSaleLine({ product: g.product, qty: String(g.qty), unitPrice: String(unit), total: String(g.total), note: g.note || "" });
        }),
      });
    }
    if (m.bucket === "payments") {
      var pay = (db.payments || []).filter(function (x) { return x.id === m.id; })[0];
      if (!pay) return null;
      var payIds = paymentSaleIds(pay);
      return defaultDraft("pago", {
        editId: pay.id,
        date: pay.date,
        client: pay.client,
        amount: String(Math.round(L.num(pay.amount))),
        method: L.cashLabel(pay.method) || "",
        note: pay.note || "",
        payApply: payIds.length ? "products" : "total",
        paySaleIds: payIds.slice(),
      });
    }
    if (m.bucket === "purchases") {
      var buy = (db.purchases || []).filter(function (x) { return x.id === m.id; })[0];
      if (!buy) return null;
      var buyGroup = (m.purchaseIds && m.purchaseIds.length
        ? (db.purchases || []).filter(function (x) { return m.purchaseIds.indexOf(x.id) >= 0; })
        : purchasesGroupedWith(buy))
        .slice()
        .sort(function (a, b) { return String(a.id || "").localeCompare(String(b.id || "")); });
      if (!buyGroup.length) buyGroup = [buy];
      if (buyGroup.length === 1 && buyGroup[0].type === "Envío") {
        var oneShip = buyGroup[0];
        var shipCost = Math.round(L.costOfPurchase(oneShip));
        return defaultDraft("compra", {
          editId: oneShip.id,
          date: oneShip.date,
          product: oneShip.product,
          qty: String(oneShip.qty),
          lineNoTax: String(shipCost),
          amount: String(shipCost),
          ivaPct: "0",
          document: oneShip.document || "",
          buyPoints: formatBuyPoints(oneShip.buyPoints),
          editOldTotal: L.costOfPurchase(oneShip),
          type: "Envío",
          paidWith: L.cashLabel(oneShip.paidWith) || "",
          note: oneShip.note || "",
        });
      }
      var prodLines = buyGroup.filter(function (g) { return g.type !== "Envío"; });
      var shipLine = buyGroup.filter(function (g) { return g.type === "Envío"; })[0];
      if (!prodLines.length && shipLine) prodLines = [];
      return defaultDraft("compra", {
        editId: buyGroup[0].id,
        editPurchaseIds: buyGroup.map(function (g) { return g.id; }),
        editOldTotal: buyGroup.reduce(function (s, g) { return s + L.costOfPurchase(g); }, 0),
        date: buyGroup[0].date,
        document: buyGroup[0].document || "",
        buyPoints: formatBuyPoints(purchaseGroupPoints(buyGroup)),
        paidWith: L.cashLabel(buyGroup[0].paidWith) || "",
        note: buyGroup[0].note || "",
        ivaPct: "0",
        type: "Producto",
        shipApply: shipLine ? "Sí" : "No",
        shipAmount: shipLine ? String(Math.round(L.costOfPurchase(shipLine))) : defaultShipAmount(),
        buyLines: expandFreeKitLines(
          (prodLines.length ? prodLines : buyGroup.filter(function (g) { return g.type !== "Envío"; })).map(function (g) {
            var paid = Math.round(L.costOfPurchase(g));
            var rate = L.num(g.iva);
            var net = L.num(g.lineNoTax);
            if (!(net > 0)) net = rate > 0 ? Math.round(paid / (1 + rate)) : paid;
            return {
              product: g.product,
              qty: String(g.qty),
              amount: String(paid),
              code: g.code || ((findProduct(g.product) || {}).code || ""),
              iva: rate > 0 && rate < 1 ? Math.round(rate * 100) : rate,
              lineNet: String(Math.round(net)),
              ivaAmount: String(Math.max(0, paid - Math.round(net))),
              unitNet: String(g.qty ? Math.round(net / L.num(g.qty)) : Math.round(net)),
            };
          })
        ).map(function (row) {
          return createBuyLine({
            product: row.product,
            qty: row.qty || "1",
            amount: row.amount || "0",
            code: row.code || "",
            iva: row.iva || 0,
            ivaAmount: row.ivaAmount || "0",
            unitNet: row.unitNet || "",
            lineNet: row.lineNet || "",
          });
        }),
      });
    }
    if (m.bucket === "cashMoves") {
      var cm = (db.cashMoves || []).filter(function (x) { return x.id === m.id; })[0];
      if (!cm) return null;
      if (cm.kind === "ingresar") {
        return defaultDraft("ingresar", {
          editId: cm.id,
          date: cm.date,
          amount: String(Math.round(L.num(cm.amount))),
          to: L.cashLabel(cm.to) || "",
          origin: cm.origin || "",
          originDetail: cm.originDetail || "",
          note: cm.note || "",
        });
      }
      if (cm.kind === "sacar") {
        return defaultDraft("sacar", {
          editId: cm.id,
          date: cm.date,
          amount: String(Math.round(L.num(cm.amount))),
          from: L.cashLabel(cm.from) || "",
          sacarReason: cm.reason === "prestamo" ? "prestamo" : "uso",
          debtId: cm.debtId || "",
          note: cm.note || "",
        });
      }
    }
    return null;
  }

  function viewMoney() {
    var s = snap();
    var walletCards = L.walletNames(db).map(walletCardHtml).join("");
    var owing = (s.clients || []).filter(function (c) { return L.num(c.balance) > 0.5; });
    var openDebts = (s.debts || []).length;
    var cobrarHint = owing.length
      ? owing.length + (owing.length === 1 ? " persona" : " personas")
      : "Nadie debe";
    var deudaHint = openDebts
      ? openDebts + (openDebts === 1 ? " deuda" : " deudas")
      : "Sin deudas abiertas";
    return '<article class="cash-hero">'
      + '<span>Caja del negocio</span><b>' + money(s.cash) + "</b>"
      + '<div class="cash-split">' + walletCards + "</div>"
      + '<button type="button" class="btn ghost cash-add" data-act="form" data-kind="caja-fuente">' + icon("plus") + " Añadir otra fuente</button>"
      + '<div class="cash-actions cash-actions-2">'
      + '<button type="button" class="btn ghost" data-act="push" data-to="caja-movimientos"><img class="reg-mark" src="img/reg-movimientos.png?v=184" width="28" height="28" alt=""> Movimientos</button>'
      + '<button type="button" class="btn ghost" data-act="form" data-kind="traslado"><img class="reg-mark" src="img/reg-trasladar.png?v=184" width="28" height="28" alt=""> Trasladar</button>'
      + "</div>"
      + "</article>"
      + '<div class="move-palettes cash-reg-pals">'
      + '<button type="button" class="move-pal cobrar" data-act="push" data-to="caja-cobrar"><img class="reg-tile-ico" src="img/reg-cobrar.png?v=184" width="48" height="48" alt=""><span><b>Por cobrar</b><small>' + esc(money(s.receivable)) + " · " + esc(cobrarHint) + "</small></span></button>"
      + '<button type="button" class="move-pal deudas" data-act="push" data-to="caja-deudas"><img class="reg-tile-ico" src="img/reg-deudas.png?v=184" width="48" height="48" alt=""><span><b>Deudas</b><small>' + esc(money(s.debtTotal)) + " · " + esc(deudaHint) + "</small></span></button>"
      + [
        { id: "venta", label: "Venta", tone: "sell", ico: "bag" },
        { id: "compra", label: "Compra", tone: "buy", ico: "cart" },
        { id: "ingreso", label: "Ingreso", tone: "in", ico: "deposit" },
        { id: "sacada", label: "Sacada", tone: "out", ico: "withdraw" },
      ].map(function (p) {
        return '<button type="button" class="move-pal ' + p.tone + '" data-act="caja-registro" data-value="' + p.id + '"><span class="biz-ico ' + p.tone + '">' + icon(p.ico) + "</span><b>" + p.label + "</b></button>";
      }).join("")
      + "</div>";
  }

  function viewCajaRegistros() {
    var filter = ui.cajaRegFilter || "venta";
    var titles = { venta: "Ventas", compra: "Compras", ingreso: "Ingresos", sacada: "Sacadas" };
    var rows = movements().filter(function (m) { return m.group === filter; });
    var limit = Math.max(20, L.num(ui.cajaRegLimit) || 20);
    var shown = rows.slice(0, limit);
    var more = rows.length > shown.length
      ? '<button type="button" class="btn ghost" data-act="caja-reg-more">Más</button>'
      : "";
    return '<section class="screen plain">'
      + '<article class="hero-card"><p class="kicker">Caja</p><h2>' + esc(titles[filter] || "Caja") + '</h2><p class="help">Toca uno para verlo o ajustarlo. Con la flecha vuelves a Caja.</p></article>'
      + '<section class="card list-card">' + (shown.map(rowHtml).join("") || '<p class="help">No hay registros en esta lista.</p>') + "</section>"
      + more
      + "</section>";
  }

  function viewCajaMovimientos() {
    var limit = Math.max(30, L.num(ui.cashMovesLimit) || 30);
    var all = cashLedger();
    var shown = all.slice(0, limit);
    var rows = shown.map(rowHtml).join("");
    var more = all.length > shown.length
      ? '<button type="button" class="btn ghost" data-act="cash-moves-more">Más</button>'
      : "";
    return '<section class="screen plain">'
      + '<article class="hero-card"><p class="kicker">Caja</p><h2>Movimientos</h2><p class="help">Entradas y salidas de dinero (pagos, compras, ingresos, sacadas y traslados). Toca uno para verlo o ajustarlo.</p></article>'
      + '<section class="card list-card">' + (rows || '<p class="help">Todavía no hay movimientos de caja.</p>') + "</section>"
      + more
      + "</section>";
  }

  function viewCajaCobrar() {
    var s = snap();
    var q = (ui.q || "").toLowerCase();
    var list = (s.clients || []).filter(function (c) {
      if (!(L.num(c.balance) > 0.5)) return false;
      if (!q) return true;
      var blob = (c.name + " " + (c.phone || "") + " " + (c.email || "") + " " + (c.address || "")).toLowerCase();
      return blob.indexOf(q) >= 0;
    }).sort(function (a, b) { return L.num(b.balance) - L.num(a.balance); });
    var rows = list.map(function (c) {
      var bits = [];
      if (c.priority) bits.push(c.priority);
      if (c.phone) bits.push(c.phone);
      return '<div class="row person owing-row">'
        + '<button type="button" class="owing-cobro" data-act="share-statement" data-client="' + esc(c.name) + '" aria-label="Generar cobro de ' + esc(clientLabel(c.name)) + '">'
        + '<img src="img/invoice-icon.png?v=95" width="40" height="40" alt="" decoding="async">'
        + "</button>"
        + '<span class="owing-who"><span class="t">' + esc(clientLabel(c.name)) + "</span>"
        + (bits.length ? '<span class="d">' + esc(bits.join(" · ")) + "</span>" : "")
        + "</span>"
        + '<span class="amt out">' + money(c.balance) + "</span>"
        + "</div>";
    }).join("");
    return '<section class="screen plain">'
      + '<article class="hero-card"><p class="kicker">Por cobrar</p><h2>' + money(s.receivable) + '</h2><p class="help">Toca el icono para generar y enviar la imagen de lo que debe cada persona.</p></article>'
      + '<label class="field"><span>Buscar</span><input class="search" id="q" value="' + esc(ui.q || "") + '" placeholder="Nombre o celular"></label>'
      + '<section class="card list-card">' + (rows || '<p class="help">Nadie debe en este momento.</p>') + "</section>"
      + '<button class="btn primary" data-act="form" data-kind="pago">Registrar un pago</button>'
      + "</section>";
  }

  function viewCajaDeudas() {
    var s = snap();
    var debts = (db.debts || []).slice().sort(function (a, b) {
      if (!!a.paid !== !!b.paid) return a.paid ? 1 : -1;
      return String(a.name || "").localeCompare(String(b.name || ""), "es");
    });
    var openSum = 0;
    debts.forEach(function (d) { if (!d.paid) openSum += L.num(d.amount); });
    var rows = debts.map(function (d) {
      return '<div class="row"><span><span class="t">' + esc(d.name) + '</span><span class="d">' + esc(d.note || (d.paid ? "Pagada" : "Por pagar")) + '</span></span><span class="debt-actions"><span class="amt">' + money(d.amount) + "</span>"
        + (d.paid ? "" : ' <button type="button" class="chip" data-act="paid-debt" data-id="' + esc(d.id) + '">Ya pagué</button>')
        + "</span></div>";
    }).join("");
    return '<section class="screen plain">'
      + '<article class="hero-card"><p class="kicker">Deudas</p><h2>' + money(openSum) + '</h2><p class="help">A quién le debe el negocio. Cobertura con caja + por cobrar: ' + pct(s.coverage) + ".</p></article>"
      + '<section class="card list-card">' + (rows || '<p class="help">No hay deudas anotadas.</p>') + "</section>"
      + '<button class="btn primary" data-act="form" data-kind="deuda">Agregar deuda</button>'
      + "</section>";
  }

  function viewInventory() {
    var s = snap();
    var q = ui.q || "";
    var items = s.items.filter(function (it) {
      if (it.status === "Sin compras") return false;
      if (!foldSearch(q)) return true;
      var prod = findProduct(it.name) || {};
      return textMatch(it.name + " " + (it.category || "") + " " + (prod.code || "") + " " + (prod.item || ""), q);
    });
    items.sort(function (a, b) {
      var d = L.num(b.soldQty) - L.num(a.soldQty);
      if (d) return d;
      return a.name.localeCompare(b.name, "es");
    });
    var rows = items.map(function (it) {
      var prod = findProduct(it.name) || {};
      var letter = String(it.name || "?").trim().charAt(0).toUpperCase();
      var tone = it.stock <= 0 ? "out" : (it.stock <= 2 ? "low" : "ok");
      var detail = prod.code || "Sin código";
      if (prod.item) detail += " · " + prod.item;
      else if (it.category) detail += " · " + it.category;
      if (prod.durationDays) detail += " · " + prod.durationDays + " días";
      if (prod.suggestedPrice) detail += " · Te sale " + money(entrepreneurPrice(prod.suggestedPrice)) + " · Público " + money(prod.suggestedPrice);
      return '<button type="button" class="row person" data-act="product" data-name="' + esc(it.name) + '" data-from="stock">' + shot(prod.code, letter, false, prod.photo) + '<span><span class="t">' + esc(it.name) + '</span><span class="d">' + esc(detail) + '</span></span><span class="qty ' + tone + '">' + trimNum(it.stock) + "</span></button>";
    }).join("");
    return '<section class="screen"><label class="field"><span>Buscar</span><input class="search" id="q" value="' + esc(ui.q || "") + '" placeholder="Nombre"></label><section class="card list-card">' + (rows || '<p class="help">Todavía no hay productos comprados.</p>') + "</section></section>";
  }

  function trimNum(n) {
    var v = Math.round(L.num(n) * 100) / 100;
    return String(v).replace(".", ",");
  }

  function shot(code, letter, big, photo) {
    var mark = esc(letter || "?");
    var src = "";
    if (photo && String(photo).indexOf("data:image/jpeg;base64,") === 0) src = photo;
    else if (code) src = "img/p/" + esc(code) + ".png?v=web";
    if (!src) return '<span class="ava">' + mark + "</span>";
    return '<span class="shot' + (big ? " big" : "") + '"><img src="' + src + '" alt="" onerror="this.parentNode.classList.add(\'empty\');this.remove()"><span class="ava">' + mark + "</span></span>";
  }
  function photoActions(hasPhoto) {
    return '<h3>Foto</h3><div class="photo-actions"><label class="btn ghost">Tomar foto<input type="file" accept="image/*" capture="environment" data-photo="pick"></label><label class="btn ghost">Cargar imagen<input type="file" accept="image/*" data-photo="pick"></label>'
      + (hasPhoto ? '<button type="button" class="buy-trash" data-act="clear-photo" aria-label="Quitar foto">' + icon("trash") + "</button>" : "")
      + '</div><p class="help">Toma la foto del empaque o elige una que ya tengas. Se guarda con el producto.</p>';
  }
  function rememberEdits() {
    var nameEl = document.getElementById("productName");
    var codeEl = document.getElementById("productCode");
    var daysEl = document.getElementById("durationDays");
    var stockEl = document.getElementById("stockQty");
    var videoEl = document.getElementById("productVideoUrl");
    if (!nameEl && !daysEl && !stockEl && !videoEl) return;
    ui.editBuffer = {
      name: nameEl ? nameEl.value : "",
      code: codeEl ? codeEl.value : "",
      days: daysEl ? daysEl.value : "",
      stock: stockEl ? stockEl.value : null,
      videoUrl: videoEl ? videoEl.value : "",
    };
  }
  function squeezePhoto(file, opts) {
    opts = opts || {};
    var max = opts.max || 480;
    var maxChars = opts.maxChars || 80000;
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("lectura")); };
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var scale = Math.min(max / img.width, max / img.height, 1);
          var w = Math.max(1, Math.round(img.width * scale));
          var h = Math.max(1, Math.round(img.height * scale));
          var canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          var q = 0.78;
          var url = canvas.toDataURL("image/jpeg", q);
          while (url.length > maxChars && q > 0.4) {
            q -= 0.08;
            url = canvas.toDataURL("image/jpeg", q);
          }
          while (url.length > maxChars && canvas.width > 360) {
            var nextW = Math.max(360, Math.round(canvas.width * 0.82));
            var nextH = Math.max(1, Math.round(canvas.height * (nextW / canvas.width)));
            var smaller = document.createElement("canvas");
            smaller.width = nextW;
            smaller.height = nextH;
            var sctx = smaller.getContext("2d");
            sctx.fillStyle = "#ffffff";
            sctx.fillRect(0, 0, nextW, nextH);
            sctx.drawImage(canvas, 0, 0, nextW, nextH);
            canvas = smaller;
            url = canvas.toDataURL("image/jpeg", 0.62);
          }
          resolve(url);
        };
        img.onerror = function () { reject(new Error("imagen")); };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  function statusLabel(status) {
    if (status === "agotado") return "Agotado";
    if (status === "descontinuado") return "Descontinuado";
    return "";
  }

  function memberRate() {
    var discount = L.num(db.settings && db.settings.distributorDiscount);
    if (!(discount > 0 && discount < 1)) discount = 0.25;
    return discount;
  }

  function entrepreneurPrice(publicPrice) {
    return Math.round(L.num(publicPrice) * (1 - memberRate()));
  }

  function productRows(list) {
    return list.sort(function (a, b) { return a.name.localeCompare(b.name, "es"); }).map(function (p) {
      var detail = p.code || "Sin código";
      if (!ui.catalogItem && p.item) detail += " · " + p.item;
      if (p.durationDays) detail += " · " + p.durationDays + " días";
      var vids = productVideos(p).length;
      if (vids) detail += " · " + vids + (vids === 1 ? " video" : " videos");
      if (p.suggestedPrice) detail += " · Te sale " + money(entrepreneurPrice(p.suggestedPrice)) + " · Público " + money(p.suggestedPrice);
      var mark = statusLabel(p.status);
      var letter = String(p.name || "?").trim().charAt(0).toUpperCase();
      return '<button type="button" class="row person" data-act="product" data-name="' + esc(p.name) + '">' + shot(p.code, letter, false, p.photo) + '<span><span class="t">' + esc(p.name) + '</span><span class="d">' + esc(detail) + "</span></span>" + (mark ? pill(mark) : "") + "</button>";
    }).join("");
  }

  function viewProduct() {
    var name = route().product;
    var fromStock = route().from === "stock";
    var prod = db.products.filter(function (p) { return p.name === name; })[0];
    if (!prod) return '<section class="screen plain"><p>No encuentro ese producto.</p></section>';
    if (ui.editFor !== name) {
      ui.editFor = name;
      ui.editLine = prod.line || "";
      ui.editItem = prod.item || "";
      ui.editStatus = prod.status || "activo";
      ui.pendingPhoto = undefined;
      ui.editBuffer = null;
    }
    var lines = CATALOG.map(function (group) {
      return '<button type="button" class="chip' + (ui.editLine === group.line ? " on" : "") + '" data-act="set-line" data-line="' + esc(group.line) + '">' + esc(group.line) + "</button>";
    }).join("");
    var group = CATALOG.filter(function (g) { return g.line === ui.editLine; })[0];
    var items = group ? group.items.map(function (item) {
      return '<button type="button" class="chip' + (ui.editItem === item ? " on" : "") + '" data-act="set-item" data-item="' + esc(item) + '">' + esc(item) + "</button>";
    }).join("") : "";
    var daysNow = prod.durationDays || "";
    var editName = ui.editBuffer ? ui.editBuffer.name : (prod.name || name);
    var editCode = ui.editBuffer ? ui.editBuffer.code : (prod.code || "");
    var editDays = ui.editBuffer ? ui.editBuffer.days : daysNow;
    var suggest = prod.suggestedPrice
      ? '<p class="help">Te sale: ' + money(entrepreneurPrice(prod.suggestedPrice)) + " · Precio público: " + money(prod.suggestedPrice) + "</p>"
      : "";
    var face = shot(prod.code, String(name || "?").trim().charAt(0).toUpperCase(), true, prod.photo);
    var stockNow = productStock(name);
    var stockShown = ui.editBuffer && ui.editBuffer.stock != null ? ui.editBuffer.stock : String(Math.round(L.num(stockNow) * 100) / 100);
    var stockBlock = fromStock
      ? '<h3>Stock</h3><label class="field"><span>Cantidad en bodega</span><input class="input" id="stockQty" inputmode="decimal" value="' + esc(stockShown) + '" placeholder="0"></label><p class="help">Si la cuenta no cuadra, ajústalo aquí. Las ventas y compras siguen igual.</p>'
      : "";
    var categoryBlock = fromStock
      ? ""
      : '<h3>Categoría</h3><div class="filters">' + lines + "</div>" + (items ? '<div class="filters">' + items + "</div>" : "");
    var videos = productVideos(prod);
    var videoRows = videos.map(function (v) {
      var msg = productVideoMessage(prod.name || name, v.url);
      var wa = waUrl("", msg);
      return '<div class="video-row"><a class="video-link" href="' + esc(v.url) + '" target="_blank" rel="noopener">' + esc(shortVideoLabel(v.url)) + '</a><div class="rebuy-actions">'
        + '<button type="button" class="icon-btn wa" data-act="whatsapp" data-url="' + esc(wa) + '" data-text="' + esc(msg) + '" aria-label="Compartir video por WhatsApp">' + icon("whatsapp") + "</button>"
        + '<button type="button" class="buy-trash" data-act="remove-product-video" data-id="' + esc(v.id) + '" aria-label="Quitar video">' + icon("trash") + "</button>"
        + "</div></div>";
    }).join("");
    var videosBlock = '<h3>Añadir videos</h3>'
      + (videoRows || '<p class="help">Todavía no hay videos en este producto.</p>')
      + '<label class="field"><span>Link del video</span><input class="input" id="productVideoUrl" inputmode="url" placeholder="https://youtube.com/..." value="' + esc((ui.editBuffer && ui.editBuffer.videoUrl) || "") + '"></label>'
      + '<button type="button" class="btn ghost" data-act="add-product-video">Añadir video</button>'
      + '<p class="help">Pega el link (YouTube, Drive u otro) y compártelo a un cliente con el icono de WhatsApp.</p>';
    return '<section class="screen plain">' + face + '<section class="card">' + suggest
      + '<h3>Nombre y código</h3><label class="field"><span>Nombre</span><input class="input" id="productName" value="' + esc(editName) + '"></label><label class="field"><span>Código</span><input class="input" id="productCode" value="' + esc(editCode) + '" placeholder="Código del producto"></label>'
      + stockBlock
      + '<label class="field"><span>Tiempo de uso</span><input class="input" id="durationDays" inputmode="numeric" value="' + esc(editDays) + '" placeholder="Ej. 60"></label>'
      + videosBlock
      + categoryBlock
      + '<button class="btn primary" data-act="save-product">Guardar producto</button></section></section>';
  }

  function viewCatalog() {
    var q = ui.q || "";
    var search = (ui.catalogSearch || q) ? '<label class="field"><span>Buscar producto</span><input class="search" id="q" value="' + esc(ui.q || "") + '" placeholder="Nombre o código"></label>' : "";
    if (ui.catalogSearch || q) {
      var found = db.products.filter(function (p) {
        return textMatch(p.name + " " + (p.code || "") + " " + (p.item || "") + " " + (p.line || ""), q);
      });
      return '<section class="screen">' + search + '<section class="card list-card">' + (productRows(found) || '<p class="help">Nada con esa búsqueda.</p>') + "</section></section>";
    }
    if (ui.catalogItem) {
      var inItem = db.products.filter(function (p) { return p.line === ui.catalogLine && p.item === ui.catalogItem; });
      return '<section class="screen">' + search + '<section class="card list-card">' + (productRows(inItem) || '<p class="help">Todavía no hay productos en este ítem. Usa el + de arriba: solo nombre y código.</p>') + "</section></section>";
    }
    if (ui.catalogLine) {
      var inLine = db.products.filter(function (p) { return p.line === ui.catalogLine; });
      var group = CATALOG.filter(function (g) { return g.line === ui.catalogLine; })[0];
      var jumps = group ? '<div class="cat-grid">' + group.items.map(function (item) {
        var n = db.products.filter(function (p) { return p.line === group.line && p.item === item; }).length;
        return '<button type="button" class="cat-card" data-act="catalog-item" data-line="' + esc(group.line) + '" data-item="' + esc(item) + '"><span class="cat-ico">' + icon("box") + "</span><b>" + esc(item) + "</b><small>" + n + "</small></button>";
      }).join("") + "</div>" : "";
      return '<section class="screen shop">' + jumps + search + '<section class="card list-card">' + (productRows(inLine) || '<p class="help">Todavía no hay productos en esta categoría.</p>') + "</section></section>";
    }
    var loose = db.products.filter(function (p) { return !p.item; });
    var lineIcon = { "Nutrición": "leaf", "Cuidado de la Piel": "drop", "Maquillaje": "spark", "Cuidado Personal": "people", "Hogar": "home", "Otros": "box", "Promociones": "bag" };
    var menu = '<div class="cat-grid">' + CATALOG.map(function (group) {
      var n = db.products.filter(function (p) { return p.line === group.line; }).length;
      return '<button type="button" class="cat-card" data-act="catalog-line" data-line="' + esc(group.line) + '"><span class="cat-ico">' + icon(lineIcon[group.line] || "box") + "</span><b>" + esc(group.line) + "</b><small>" + n + (n === 1 ? " producto" : " productos") + "</small></button>";
    }).join("") + "</div>";
    var looseHtml = loose.length ? '<section class="card list-card"><h3>Sin ubicar</h3>' + productRows(loose) + "</section>" : "";
    var refreshLabel = ui.marketBusy
      ? '<span class="spin" aria-hidden="true"></span>Actualizando precios…'
      : "Actualizar precios de Amway";
    var refresh = '<div class="market-refresh"><button type="button" class="btn ghost market-btn" data-act="refresh-market"' + (ui.marketBusy ? " disabled" : "") + ">" + refreshLabel + "</button>"
      + (ui.marketNote ? '<p class="help market-note">' + esc(ui.marketNote) + "</p>" : "")
      + '<p class="help">Precios y moneda: ' + esc(currentCountry().name) + " (" + esc(currentCountry().currency) + ").</p></div>";
    return '<section class="screen shop"><p class="cat-intro">¿Qué categoría quieres ver?</p>' + menu + refresh + looseHtml + "</section>";
  }

  function viewClients() {
    var s = snap();
    var q = (ui.q || "").toLowerCase();
    var list = s.clients.filter(function (c) {
      if (!q) return true;
      var blob = (c.name + " " + (c.phone || "") + " " + (c.email || "") + " " + (c.address || "")).toLowerCase();
      return blob.indexOf(q) >= 0;
    });
    var rows = list.map(function (c) {
      var bits = [];
      if (c.phone) bits.push(c.phone);
      if (c.email) bits.push(c.email);
      if (c.address) bits.push(c.address);
      var due = c.balance > 0.5;
      return '<button type="button" class="row person" data-act="client" data-name="' + esc(c.name) + '"><span><span class="t">' + esc(c.name) + '</span>' + (bits.length ? '<span class="d">' + esc(bits.join(" · ")) + "</span>" : "") + '</span><span class="amt ' + (due ? "out" : "in") + '">' + (due ? money(c.balance) : "Al día") + "</span></button>";
    }).join("");
    if (!s.clients.length) {
      return '<section class="screen"><article class="hero-card"><p class="kicker">Base de clientes</p><h2>Todavía no hay clientes</h2><p class="help">Guarda el nombre, el correo, la dirección y el celular. Al vender, eliges a la persona de esta lista.</p></article><button class="btn primary" data-act="form" data-kind="cliente">Agregar cliente</button></section>';
    }
    return '<section class="screen"><label class="field"><span>Buscar cliente</span><input class="search" id="q" value="' + esc(ui.q || "") + '" placeholder="Nombre, celular o correo"></label><section class="card list-card">' + (rows || '<p class="help">Nada con esa búsqueda.</p>') + '</section><button class="btn primary" data-act="form" data-kind="cliente">Agregar cliente</button></section>';
  }

  function resetClientMoves() {
    ui.clientMoves = { salesLimit: 20, paysLimit: 20, rangeOpen: false, from: "", to: "", active: false };
  }
  function clientMoveDateOk(iso, from, to) {
    var d = String(iso || "");
    if (!d) return false;
    if (from && d < from) return false;
    if (to && d > to) return false;
    return true;
  }
  function viewClient() {
    var name = route().client;
    var s = snap();
    var c = s.clients.filter(function (x) { return x.name === name; })[0];
    if (!c) return '<section class="screen plain"><p>No encuentro ese cliente.</p></section>';
    var raw = db.clients.filter(function (x) { return x.name === name; })[0];
    var usedClient = db.sales.some(function (s) { return s.client === name; }) || db.payments.some(function (p) { return p.client === name; });
    var removeClient = usedClient ? "" : '<button type="button" class="buy-trash" data-act="delete-client" data-name="' + esc(name) + '" aria-label="Quitar de la lista" title="Quitar de la lista">' + icon("trash") + "</button>";
    if (!ui.clientMoves) resetClientMoves();
    var moves = ui.clientMoves;
    var sixMonthsAgo = L.addDays(L.todayISO(), -182);
    var allSales = db.sales.filter(function (x) { return x.client === name; }).slice().sort(function (a, b) {
      return String(b.date || "").localeCompare(String(a.date || ""));
    });
    var allPays = db.payments.filter(function (x) { return x.client === name; }).slice().sort(function (a, b) {
      return String(b.date || "").localeCompare(String(a.date || ""));
    });
    var rangeOn = !!moves.active;
    var salesPool = rangeOn
      ? allSales.filter(function (x) { return clientMoveDateOk(x.date, moves.from, moves.to); })
      : allSales;
    var paysPool = rangeOn
      ? allPays.filter(function (x) { return clientMoveDateOk(x.date, moves.from, moves.to); })
      : allPays;
    var salesLimit = salesPool.length <= 20 ? salesPool.length : Math.min(L.num(moves.salesLimit) || 20, salesPool.length);
    var paysLimit = paysPool.length <= 20 ? paysPool.length : Math.min(L.num(moves.paysLimit) || 20, paysPool.length);
    if (!rangeOn && salesPool.length <= 20) salesLimit = salesPool.length;
    if (!rangeOn && paysPool.length <= 20) paysLimit = paysPool.length;
    var shownSales = salesPool.slice(0, salesLimit);
    var shownPays = paysPool.slice(0, paysLimit);
    var salesHtml = shownSales.map(function (x) {
      return '<button type="button" class="kv kv-btn" data-act="open-move" data-bucket="sales" data-id="' + esc(x.id) + '"><span>' + esc(L.formatDay(x.date)) + " · " + esc(x.product) + '</span><strong>' + money(x.total) + "</strong></button>";
    }).join("") || '<p class="help">' + (rangeOn ? "Sin ventas en ese rango." : "Sin ventas.") + "</p>";
    var paysHtml = shownPays.map(function (x) {
      return '<button type="button" class="kv kv-btn" data-act="open-move" data-bucket="payments" data-id="' + esc(x.id) + '"><span>' + esc(L.formatDay(x.date)) + " · " + esc(L.cashLabel(x.method)) + '</span><strong>' + money(x.amount) + "</strong></button>";
    }).join("") || '<p class="help">' + (rangeOn ? "Sin pagos en ese rango." : "Sin pagos.") + "</p>";
    var salesMore = salesPool.length > salesLimit
      ? '<button type="button" class="btn ghost tiny" data-act="client-moves-more" data-which="sales">Cargar más</button>'
      : "";
    var paysMore = paysPool.length > paysLimit
      ? '<button type="button" class="btn ghost tiny" data-act="client-moves-more" data-which="pays">Cargar más</button>'
      : "";
    var hasOld = allSales.some(function (x) { return String(x.date || "") < sixMonthsAgo; })
      || allPays.some(function (x) { return String(x.date || "") < sixMonthsAgo; });
    var canDateSearch = (allSales.length > 20 || allPays.length > 20) && hasOld;
    var dateTools = "";
    if (canDateSearch || rangeOn || moves.rangeOpen) {
      if (moves.rangeOpen || rangeOn) {
        dateTools = '<div class="client-range">'
          + '<label class="field"><span>Desde</span><input class="input" type="date" data-client-range="from" value="' + esc(moves.from || "") + '"></label>'
          + '<label class="field"><span>Hasta</span><input class="input" type="date" data-client-range="to" value="' + esc(moves.to || "") + '"></label>'
          + '<div class="client-range-actions">'
          + '<button type="button" class="btn primary tiny" data-act="client-moves-range-apply">Buscar</button>'
          + '<button type="button" class="btn ghost tiny" data-act="client-moves-range-clear">Ver recientes</button>'
          + "</div></div>";
      } else if (canDateSearch) {
        dateTools = '<button type="button" class="btn ghost tiny" data-act="client-moves-range-open">Buscar por fechas</button>';
      }
    }
    var open = ui.clientOpen || {};
    var datos = '<details class="fold card" data-fold="datos"' + (open.datos ? " open" : "") + '><summary>Datos del cliente</summary><div class="fold-body">'
      + contactPickButton("edit")
      + '<label class="field"><span>Nombre</span><input class="input" id="clientName" value="' + esc(name) + '"></label>'
      + '<label class="field"><span>Correo</span><input class="input" id="clientEmail" type="email" inputmode="email" autocomplete="email" value="' + esc((raw && raw.email) || "") + '" placeholder="correo@ejemplo.com"></label>'
      + '<label class="field"><span>Dirección</span><input class="input" id="clientAddress" value="' + esc((raw && raw.address) || "") + '"></label>'
      + '<label class="field"><span>Celular</span><input class="input" id="clientPhone" inputmode="tel" value="' + esc((raw && raw.phone) || "") + '" placeholder="300 000 0000"></label>'
      + '<label class="field"><span>Nombre corto para los mensajes</span><input class="input" id="shortName" value="' + esc((raw && raw.shortName) || c.shortName) + '"></label>'
      + '<button class="btn ghost" data-act="save-client">Guardar datos</button>'
      + "</div></details>";
    var movimientos = '<details class="fold card" data-fold="ventas"' + (open.ventas ? " open" : "") + '><summary>Ventas / Pagos</summary><div class="fold-body">'
      + (rangeOn ? '<p class="help">Mostrando del ' + esc(L.formatDay(moves.from || "")) + " al " + esc(L.formatDay(moves.to || "")) + ".</p>" : "")
      + dateTools
      + '<p class="help">Toca una venta o un pago para verlo y ajustarlo.</p>'
      + "<h3>Ventas</h3>" + salesHtml + salesMore
      + "<h3>Pagos</h3>" + paysHtml + paysMore
      + '<div class="kv client-balance-foot"><span>Saldo pendiente</span><strong class="' + (L.num(c.balance) > 0.5 ? "out" : "") + '">' + money(c.balance) + "</strong></div>"
      + "</div></details>";
    return '<section class="screen plain"><article class="hero-card"><p class="kicker">' + esc(c.priority) + "</p><h2>" + money(c.balance) + '</h2><p class="help">Vendido ' + money(c.sold) + " · Pagado " + money(c.paid) + "</p></article>"
      + datos + movimientos + removeClient + "</section>";
  }

  function viewQuote() {
    if (!isQuoteDraft()) {
      return '<section class="screen plain"><p class="help">No hay cotización en curso.</p></section>';
    }
    var lines = saleLines();
    for (var i = 0; i < lines.length; i++) syncSaleLine(lines[i], i);
    var total = 0;
    for (var t = 0; t < lines.length; t++) total += parseMoney(lines[t].total);
    var cards = lines.map(function (line, idx) { return saleLineCard(line, idx); }).join("");
    return '<section class="screen plain">'
      + '<p class="help">Cotización para <strong>' + esc(clientLabel(draft.client)) + "</strong>. Elige productos, ajusta precio al público y cantidad.</p>"
      + cards
      + '<button type="button" class="btn ghost" data-act="sale-line-add">Agregar producto</button>'
      + '<div class="preview"><div class="kv"><span>Total cotización</span><strong>' + money(total) + "</strong></div></div>"
      + '<button type="button" class="btn primary" data-act="quote-generate">Generar cotización</button>'
      + "</section>";
  }

  function dateFromISO(iso) {
    var p = String(iso || "").split("-");
    if (p.length < 3) return new Date();
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function mondayOfWeek(iso) {
    var d = dateFromISO(iso || L.todayISO());
    var day = d.getDay();
    var diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return L.todayISO(d);
  }
  function weekDayLetter(iso) {
    var letters = ["D", "L", "M", "X", "J", "V", "S"];
    return letters[dateFromISO(iso).getDay()] || "";
  }
  function weekRangeLabel(startIso) {
    var end = L.addDays(startIso, 6);
    var a = dateFromISO(startIso);
    var b = dateFromISO(end);
    var months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    if (a.getMonth() === b.getMonth()) {
      return a.getDate() + "–" + b.getDate() + " " + months[a.getMonth()];
    }
    return a.getDate() + " " + months[a.getMonth()] + " – " + b.getDate() + " " + months[b.getMonth()];
  }
  function monthKeyOf(iso) {
    return String(iso || L.todayISO()).slice(0, 7);
  }
  function monthTitle(ym) {
    var months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    var p = String(ym || "").split("-");
    if (p.length < 2) return "";
    return months[Number(p[1]) - 1] + " " + p[0];
  }
  function shiftMonthKey(ym, dir) {
    var p = String(ym || monthKeyOf(L.todayISO())).split("-");
    var d = new Date(Number(p[0]), Number(p[1]) - 1 + (Number(dir) || 0), 1);
    return L.todayISO(d).slice(0, 7);
  }
  function monthBounds(ym) {
    var first = ym + "-01";
    var d = dateFromISO(first);
    var last = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    return { first: first, last: L.todayISO(last) };
  }
  function monthGridDays(ym) {
    var bounds = monthBounds(ym);
    var start = mondayOfWeek(bounds.first);
    var end = L.addDays(mondayOfWeek(bounds.last), 6);
    var out = [];
    var cursor = start;
    while (cursor <= end) {
      out.push(cursor);
      cursor = L.addDays(cursor, 1);
      if (out.length > 42) break;
    }
    return out;
  }
  function ensureLoyaltyCrono() {
    var today = L.todayISO();
    if (ui.loyaltyCronoMode !== "mes") ui.loyaltyCronoMode = "semana";
    if (!ui.loyaltyDay) ui.loyaltyDay = today;
    if (!ui.loyaltyWeekStart) ui.loyaltyWeekStart = mondayOfWeek(ui.loyaltyDay || today);
    if (!ui.loyaltyMonth) ui.loyaltyMonth = monthKeyOf(ui.loyaltyDay || today);
    if (ui.loyaltyCronoMode === "semana") {
      var start = ui.loyaltyWeekStart;
      var end = L.addDays(start, 6);
      if (ui.loyaltyDay < start || ui.loyaltyDay > end) {
        ui.loyaltyDay = (today >= start && today <= end) ? today : start;
      }
      ui.loyaltyMonth = monthKeyOf(ui.loyaltyDay);
    } else {
      var bounds = monthBounds(ui.loyaltyMonth);
      if (ui.loyaltyDay < bounds.first || ui.loyaltyDay > bounds.last) {
        ui.loyaltyDay = (today >= bounds.first && today <= bounds.last) ? today : bounds.first;
      }
      ui.loyaltyWeekStart = mondayOfWeek(ui.loyaltyDay);
    }
  }
  function loyaltyScheduleItems() {
    var s = snap();
    var items = [];
    pendingFollowUps(s.followUps).forEach(function (a) {
      items.push({ type: "seguimiento", row: a, when: a.followOn || a.writeOn, rank: loyaltyRank(a) });
    });
    pendingRepurchases(s.agenda).forEach(function (a) {
      items.push({ type: "recompra", row: a, when: a.writeOn, rank: loyaltyRank(a) });
    });
    items.sort(function (a, b) {
      var wa = String(a.when || "");
      var wb = String(b.when || "");
      if (wa !== wb) return wa < wb ? -1 : 1;
      if (a.rank !== b.rank) return a.rank - b.rank;
      return String(a.row.shortName || "").localeCompare(String(b.row.shortName || ""));
    });
    return items;
  }
  function loyaltyDayBucketItems(items, dayIso, today) {
    return items.filter(function (m) {
      var when = String(m.when || "");
      if (!when) return false;
      if (when === dayIso) return true;
      return dayIso === today && when < today;
    });
  }
  function cronoDayCell(day, selected, today, items, opts) {
    opts = opts || {};
    var dayItems = loyaltyDayBucketItems(items, day, today);
    var hasFollow = dayItems.some(function (m) { return m.type === "seguimiento"; });
    var hasRebuy = dayItems.some(function (m) { return m.type === "recompra"; });
    var dots = "";
    if (hasFollow) dots += '<i class="crono-dot follow"></i>';
    if (hasRebuy) dots += '<i class="crono-dot rebuy"></i>';
    if (!dots) dots = '<i class="crono-dot empty"></i>';
    var cls = "crono-day" + (opts.month ? " month" : "");
    if (day === selected) cls += " on";
    if (day === today) cls += " today";
    if (opts.outside) cls += " outside";
    var num = Number(String(day).slice(8, 10));
    var label = opts.month
      ? ("<b>" + num + '</b><span class="crono-dots">' + dots + "</span>")
      : ("<small>" + weekDayLetter(day) + "</small><b>" + num + '</b><span class="crono-dots">' + dots + "</span>");
    return '<button type="button" class="' + cls + '" data-act="loyalty-day" data-day="' + esc(day) + '">' + label + "</button>";
  }
  function cronoAgendaBlocks(days, items, selected, today, skipEmpty) {
    return days.map(function (day) {
      var dayItems = loyaltyDayBucketItems(items, day, today);
      if (skipEmpty && !dayItems.length && day !== selected) return "";
      var isOn = day === selected;
      var headCls = "crono-agenda-day" + (isOn ? " on" : "") + (day === today ? " today" : "");
      var head = '<button type="button" class="' + headCls + '" data-act="loyalty-day" data-day="' + esc(day) + '">'
        + "<b>" + weekDayLetter(day) + " " + esc(L.formatDay(day)) + "</b>"
        + "<small>" + (dayItems.length ? (dayItems.length + (dayItems.length === 1 ? " aviso" : " avisos")) : "Libre") + "</small>"
        + "</button>";
      if (!isOn) {
        var chips = dayItems.slice(0, 5).map(function (m) {
          return '<span class="crono-chip ' + (m.type === "seguimiento" ? "follow" : "rebuy") + '">' + esc(m.row.shortName || m.row.client) + "</span>";
        }).join("");
        if (dayItems.length > 5) chips += '<span class="crono-chip more">+' + (dayItems.length - 5) + "</span>";
        return '<div class="crono-agenda-block">' + head + (chips ? '<div class="crono-chip-row">' + chips + "</div>" : "") + "</div>";
      }
      var body = dayItems.map(function (m) {
        return m.type === "seguimiento" ? followCard(m.row) : rebuyCard(m.row);
      }).join("");
      if (!body) body = '<p class="help">No hay mensajes para este día.</p>';
      return '<div class="crono-agenda-block open">' + head + '<div class="loyalty-list crono-day-list">' + body + "</div></div>";
    }).join("");
  }
  function viewLoyaltyCronograma() {
    ensureLoyaltyCrono();
    var today = L.todayISO();
    var mode = ui.loyaltyCronoMode === "mes" ? "mes" : "semana";
    var selected = ui.loyaltyDay || today;
    var items = loyaltyScheduleItems();
    var modeTabs = '<div class="crono-mode">'
      + '<button type="button" class="crono-mode-btn' + (mode === "semana" ? " on" : "") + '" data-act="loyalty-crono-mode" data-mode="semana">Semana</button>'
      + '<button type="button" class="crono-mode-btn' + (mode === "mes" ? " on" : "") + '" data-act="loyalty-crono-mode" data-mode="mes">Mes</button>'
      + "</div>";
    var nav;
    var grid;
    var agendaDays;
    var agenda;
    if (mode === "mes") {
      var ym = ui.loyaltyMonth || monthKeyOf(selected);
      var gridDays = monthGridDays(ym);
      nav = '<div class="crono-nav">'
        + '<button type="button" class="crono-nav-btn" data-act="loyalty-crono-nav" data-dir="-1" aria-label="Mes anterior">‹</button>'
        + "<div><b>" + esc(monthTitle(ym)) + "</b><small>Todo el mes</small></div>"
        + '<button type="button" class="crono-nav-btn" data-act="loyalty-crono-nav" data-dir="1" aria-label="Mes siguiente">›</button>'
        + "</div>";
      var head = '<div class="crono-month-head"><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span></div>';
      grid = head + '<div class="crono-month">' + gridDays.map(function (day) {
        return cronoDayCell(day, selected, today, items, { month: true, outside: monthKeyOf(day) !== ym });
      }).join("") + "</div>";
      agendaDays = [];
      var bounds = monthBounds(ym);
      var cursor = bounds.first;
      while (cursor <= bounds.last) {
        agendaDays.push(cursor);
        cursor = L.addDays(cursor, 1);
      }
      agenda = cronoAgendaBlocks(agendaDays, items, selected, today, true);
      if (!agenda) agenda = '<p class="help">No hay avisos programados en este mes.</p>';
    } else {
      var start = ui.loyaltyWeekStart;
      agendaDays = [];
      var d;
      for (d = 0; d < 7; d++) agendaDays.push(L.addDays(start, d));
      nav = '<div class="crono-nav">'
        + '<button type="button" class="crono-nav-btn" data-act="loyalty-crono-nav" data-dir="-1" aria-label="Semana anterior">‹</button>'
        + "<div><b>" + esc(weekRangeLabel(start)) + "</b><small>Agenda de la semana</small></div>"
        + '<button type="button" class="crono-nav-btn" data-act="loyalty-crono-nav" data-dir="1" aria-label="Semana siguiente">›</button>'
        + "</div>";
      grid = '<div class="crono-strip">' + agendaDays.map(function (day) {
        return cronoDayCell(day, selected, today, items, {});
      }).join("") + "</div>";
      agenda = cronoAgendaBlocks(agendaDays, items, selected, today, false);
    }
    return '<section class="crono-wrap">' + modeTabs + nav + grid
      + '<div class="crono-legend"><span><i class="crono-dot follow"></i> Seguimiento</span><span><i class="crono-dot rebuy"></i> Recompra</span></div>'
      + '<div class="crono-agenda">' + agenda + "</div></section>";
  }
  function viewAgenda() {
    var s = snap();
    var filter = ui.loyaltyFilter || "Todos";
    var followOn = loyaltyNotifyFollowOn();
    var rebuyOn = loyaltyNotifyRebuyOn();
    var chips = '<div class="loyalty-palettes">'
      + '<div class="loyalty-pal-card follow' + (filter === "seguimiento" ? " on" : "") + '">'
      + '<button type="button" class="loyalty-pal-main" data-act="loyalty-filter" data-value="seguimiento"><span class="biz-ico follow">' + icon("chat") + "</span><span><b>Seguimiento</b><small>Avisos a mitad de uso</small></span></button>"
      + '<button type="button" class="ios-switch' + (followOn ? " on" : "") + '" data-act="loyalty-notify-toggle" data-kind="seguimiento" role="switch" aria-checked="' + (followOn ? "true" : "false") + '" aria-label="Notificaciones de seguimiento"><i></i></button>'
      + "</div>"
      + '<div class="loyalty-pal-card rebuy' + (filter === "recompra" ? " on" : "") + '">'
      + '<button type="button" class="loyalty-pal-main" data-act="loyalty-filter" data-value="recompra"><span class="biz-ico rebuy">' + icon("bag") + "</span><span><b>Recompra</b><small>Avisos antes de que se acabe</small></span></button>"
      + '<button type="button" class="ios-switch' + (rebuyOn ? " on" : "") + '" data-act="loyalty-notify-toggle" data-kind="recompra" role="switch" aria-checked="' + (rebuyOn ? "true" : "false") + '" aria-label="Notificaciones de recompra"><i></i></button>'
      + "</div>"
      + '<button type="button" class="loyalty-pal-card crono' + (filter === "cronograma" ? " on" : "") + '" data-act="loyalty-filter" data-value="cronograma"><span class="biz-ico crono">' + icon("calendar") + "</span><span><b>Cronograma</b><small>Semana o mes</small></span></button>"
      + '<button type="button" class="move-pal all' + (filter === "Todos" ? " on" : "") + '" data-act="loyalty-filter" data-value="Todos"><b>Todos</b></button>'
      + "</div>";
    if (filter === "cronograma") {
      return '<section class="screen plain">' + chips + viewLoyaltyCronograma() + "</section>";
    }
    var follows = pendingFollowUps(s.followUps);
    var open = pendingRepurchases(s.agenda);
    if (!ui.showLater) {
      follows = follows.filter(function (a) { return a.status !== "Programado"; });
      open = open.filter(function (a) { return a.status !== "Programado"; });
    }
    var mixed = [];
    follows.forEach(function (a) { mixed.push({ type: "seguimiento", row: a, when: a.followOn || a.writeOn, rank: loyaltyRank(a) }); });
    open.forEach(function (a) { mixed.push({ type: "recompra", row: a, when: a.writeOn, rank: loyaltyRank(a) }); });
    mixed.sort(function (a, b) {
      if (a.rank !== b.rank) return a.rank - b.rank;
      return String(a.when || "").localeCompare(String(b.when || ""));
    });
    var shown = mixed.filter(function (m) {
      if (filter === "seguimiento") return m.type === "seguimiento";
      if (filter === "recompra") return m.type === "recompra";
      return true;
    });
    var laterFollow = pendingFollowUps(s.followUps).filter(function (a) { return a.status === "Programado"; }).length;
    var laterBuy = pendingRepurchases(s.agenda).filter(function (a) { return a.status === "Programado"; }).length;
    var laterN = laterFollow + laterBuy;
    var list = shown.map(function (m) {
      return m.type === "seguimiento" ? followCard(m.row) : rebuyCard(m.row);
    }).join("");
    if (!shown.length) {
      list = '<p class="help">No hay mensajes en esta lista. Cuando vendas un producto con días de uso, aquí aparecen.</p>';
    }
    if (!ui.showLater && laterN > 0) {
      list += '<button class="btn ghost" data-act="show-later">Ver ' + laterN + " programados</button>";
    }
    return '<section class="screen plain">' + chips + '<section class="loyalty-list">' + list + "</section></section>";
  }

  function loadDayDraft(opts) {
    var forceToday = !!(opts && opts.forceToday);
    var t = L.todayISO();
    var date = forceToday || !dayDraft || !dayDraft.date ? t : dayDraft.date;
    if (date > t) date = t;
    var prog = eduProgress(date);
    dayDraft = {
      date: date,
      quoteSeen: prog.quoteSeen,
      passageDone: prog.passageDone,
      audioDone: prog.audioDone,
    };
    if (date === t && !prog.quoteSeen && ui.eduAutoQuote !== t) {
      ui.eduAutoQuote = t;
      ui.eduOverlay = "quote";
    }
  }

  function weekLetter(iso) {
    var p = String(iso || "").split("-");
    var dt = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return "DLMMJVS".charAt(dt.getDay());
  }

  function eduShortDate(iso) {
    var p = String(iso || "").split("-");
    if (p.length < 3) return iso || "";
    var months = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
    return Number(p[2]) + " " + months[Number(p[1]) - 1] + " " + p[0];
  }

  function eduCheckHtml(on) {
    return on
      ? '<span class="edu-check on" aria-label="Hecho">✓</span>'
      : '<span class="edu-check" aria-hidden="true"></span>';
  }

  function eduHadDevotion() {
    var days = db.checkins || {};
    return Object.keys(days).some(function (iso) { return eduDayDone(iso); });
  }

  function eduCoachCopy(today, streak) {
    var titles = [
      "Haz hoy tu devocional empresarial.",
      "Un rato de enfoque ordena el día del negocio.",
      "Cita, lectura y audio: el día empieza por dentro.",
      "Constancia pequeña, negocio más firme.",
      "Antes de atender a otros, alinea tu mente.",
      "El crecimiento diario sostiene tu liderazgo."
    ];
    var title = titles[L.lessonIndex(today, titles.length)] || titles[0];
    var todayDone = eduDayDone(today);
    var note;
    if (streak >= 21 && todayDone) {
      note = "Llevas " + streak + " días seguidos. El hábito ya está en marcha: mañana sigue igual.";
    } else if (streak >= 21) {
      note = "Llevas " + streak + " días. Hoy cierra el día y no sueltes el hábito.";
    } else if (streak > 0 && todayDone) {
      note = "Vas " + streak + " de 21 días. Mañana suma otro: así se forma el hábito.";
    } else if (streak > 0) {
      note = "Llevas " + streak + (streak === 1 ? " día" : " días") + ". Hoy suma uno más hacia los 21: en ese punto el hábito se asienta.";
    } else if (eduHadDevotion()) {
      note = "La racha se cortó. Hoy puedes retomarla y volver a contar hacia los 21 días.";
    } else {
      note = "Empieza hoy. Con 21 días seguidos se forma el hábito del devocional empresarial.";
    }
    return { title: title, note: note };
  }

  function viewDay() {
    if (!dayDraft) loadDayDraft({ forceToday: true });
    else loadDayDraft();
    var today = L.todayISO();
    var plan = eduDayPlan(dayDraft.date);
    var prog = eduProgress(dayDraft.date);
    var streak = eduStreak(today);
    var coach = eduCoachCopy(today, streak);
    var days = L.recentDays(today, 7);
    var week = days.map(function (d) {
      var on = eduDayDone(d);
      var selected = d === dayDraft.date ? " selected" : "";
      var isToday = d === today ? " is-today" : "";
      return '<button type="button" class="wday' + (on ? " on" : "") + selected + isToday + '" data-act="edu-pick-day" data-date="' + esc(d) + '" aria-label="' + esc(eduShortDate(d)) + '"><b>' + weekLetter(d) + "</b>" + (on ? '<span class="wday-fire" aria-hidden="true">🔥</span>' : "<i></i>") + "</button>";
    }).join("");
    var clubMeets = eduClubMeetingsOn(dayDraft.date);
    var clubSteps = clubMeets.filter(function (m) { return eduClubMeetingDone(dayDraft.date, m.key); }).length;
    var steps = (prog.quoteSeen ? 1 : 0) + (prog.passageDone ? 1 : 0) + (prog.audioDone ? 1 : 0) + clubSteps;
    var fill = Math.round(steps / (3 + clubMeets.length) * 100);
    if (ui.edu === "eventos") ui.edu = "hoy";
    var quoteOpen = ui.eduExpand === "quote";
    var passOpen = ui.eduExpand === "passage";
    var audioOpen = ui.eduExpand === "audio";
    var quoteCard = '<article class="edu-card' + (quoteOpen ? " open" : "") + (prog.quoteSeen ? " done-able" : "") + '">'
      + '<button type="button" class="edu-card-head" data-act="edu-expand" data-which="quote">'
      + '<span class="edu-ico ico-cita">' + icon("quoteMarks") + "</span><b>Cita diaria</b>" + eduCheckHtml(prog.quoteSeen)
      + "</button>"
      + (quoteOpen
        ? '<div class="edu-card-body"><button type="button" class="btn edu-action" data-act="edu-quote-open">Leer</button></div>'
        : "")
      + "</article>";
    var passBody = "";
    if (passOpen) {
      passBody = '<div class="edu-card-body">'
        + (plan.page
          ? '<button type="button" class="btn edu-action" data-act="edu-passage-open">Leer</button>'
          : '<p class="help">Sin lectura programada.</p>')
        + "</div>";
    }
    var passCard = '<article class="edu-card' + (passOpen ? " open" : "") + (prog.passageDone ? " done-able" : "") + '">'
      + '<button type="button" class="edu-card-head" data-act="edu-expand" data-which="passage">'
      + '<span class="edu-ico ico-lectura">' + icon("bookOpen") + "</span><b>Lectura</b>" + eduCheckHtml(prog.passageDone)
      + "</button>" + passBody + "</article>";
    var audioBody = "";
    if (audioOpen) {
      audioBody = '<div class="edu-card-body">'
        + (safeUrl(plan.audioUrl)
          ? '<p class="edu-meta">' + esc(plan.audioLabel) + '</p><button type="button" class="btn edu-action" data-act="edu-audio-open">Escuchar</button>'
          : '<p class="help">Sin audio programado.</p>')
        + "</div>";
    }
    var audioCard = '<article class="edu-card' + (audioOpen ? " open" : "") + (prog.audioDone ? " done-able" : "") + '">'
      + '<button type="button" class="edu-card-head" data-act="edu-expand" data-which="audio">'
      + '<span class="edu-ico ico-audio">' + icon("headphones") + "</span><b>Audio</b>" + eduCheckHtml(prog.audioDone)
      + "</button>" + audioBody + "</article>";
    var clubCards = clubMeets.map(function (meet) {
      var which = "club:" + meet.key;
      var open = ui.eduExpand === which;
      var done = eduClubMeetingDone(dayDraft.date, meet.key);
      var zoomOk = safeUrl(meet.zoomUrl);
      var ytOk = safeUrl(meet.youtubeUrl);
      var body = "";
      if (open) {
        body = '<div class="edu-card-body edu-club-body">'
          + (meet.image ? '<img class="edu-club-image" src="' + esc(meet.image) + '" alt="Club de Crecimiento">' : "")
          + '<p class="edu-meta">' + esc(meet.date === L.todayISO() ? "Hoy" : eduShortDate(meet.date)) + (meet.time ? " · " + esc(meet.time) : "") + "</p>"
          + '<div class="edu-club-links">'
          + (zoomOk
            ? '<button type="button" class="btn edu-club-link" data-act="edu-club-join" data-key="' + esc(meet.key) + '" data-url="' + esc(zoomOk) + '"><span class="edu-club-link-ico">' + icon("zoom") + "</span>Zoom</button>"
            : "")
          + (ytOk
            ? '<button type="button" class="btn edu-club-link youtube" data-act="edu-club-join" data-key="' + esc(meet.key) + '" data-url="' + esc(ytOk) + '"><span class="edu-club-link-ico">' + icon("youtube") + "</span>YouTube</button>"
            : "")
          + "</div>"
          + (done ? "" : '<button type="button" class="btn edu-action" data-act="edu-club-done" data-key="' + esc(meet.key) + '">Ya participé</button>')
          + "</div>";
      }
      return '<article class="edu-card' + (open ? " open" : "") + (done ? " done-able" : "") + '">'
        + '<button type="button" class="edu-card-head" data-act="edu-expand" data-which="' + esc(which) + '">'
        + '<span class="edu-ico ico-club">' + icon("people") + "</span><b>Club de Crecimiento</b>" + eduCheckHtml(done)
        + "</button>" + body + "</article>";
    }).join("");
    var events = eduEventsVisible();
    var eventPals = events.map(function (ev) {
      var thumbs = eduEventImages(ev);
      var thumb = thumbs[0]
        ? '<img class="edu-event-thumb" src="' + esc(thumbs[0]) + '" alt="">'
        : '<span class="edu-event-thumb empty">' + icon("calendar") + "</span>";
      var eventSub = ev.club
        ? (eduClubWeekdayName(eduIsoWeekday(ev.date || "")) + " · " + eduShortDate(ev.date || "") + (ev.time ? " · " + ev.time : ""))
        : ((ev.type || "Evento") + " · " + eduShortDate(ev.date || "") + (ev.time ? " · " + ev.time : "") + (ev.place ? " · " + ev.place : ""));
      return '<button type="button" class="edu-event-pal" data-act="edu-event-open" data-id="' + esc(ev.id) + '">'
        + thumb
        + '<span class="edu-event-copy"><b>' + esc(ev.title || ev.type || "Evento") + "</b>"
        + "<small>" + esc(eventSub) + "</small></span>"
        + "</button>";
    }).join("");
    var eventsBlock = '<section class="edu-events">'
      + '<div class="edu-event-rule" aria-hidden="true"></div>'
      + '<div class="edu-event-stage">'
      + '<div class="edu-event-watermark" aria-hidden="true">'
      + '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'
      + '<rect x="18" y="24" width="84" height="78" rx="10"/>'
      + '<path d="M18 46h84"/>'
      + '<path d="M38 16v16M82 16v16"/>'
      + '<path d="M34 62h12M54 62h12M74 62h12M34 78h12M54 78h12M74 78h12"/>'
      + "</svg>"
      + "</div>"
      + (eventPals ? '<div class="edu-event-pals">' + eventPals + "</div>" : "")
      + "</div>"
      + "</section>";
    return '<section class="screen flat edu-day">'
      + '<div class="edu-top">'
      + '<div class="week">' + week + "</div>"
      + '<div class="daybar" aria-label="Avance del día"><i style="width:' + fill + '%"></i></div>'
      + '<p class="streak-note">' + esc(coach.note) + "</p>"
      + "</div>"
      + '<header class="edu-hero">'
      + '<h2 class="edu-day-title">' + esc(coach.title) + "</h2>"
      + "</header>"
      + '<div class="edu-stack">' + quoteCard + passCard + audioCard + clubCards + "</div>"
      + eventsBlock
      + "</section>";
  }

  function eduOverlayHtml() {
    if (ui.eduOverlay !== "quote") return "";
    var card = ui.eduQuoteCard || {};
    var imgBit = card.dataUrl
      ? '<img class="edu-quote-img" src="' + esc(card.dataUrl) + '" alt="Cita del día">'
      : '<div class="edu-quote-loading"><span>Preparando la imagen…</span></div>';
    return '<div class="edu-overlay" role="dialog" aria-label="Cita diaria">'
      + '<div class="edu-overlay-stage">' + imgBit + "</div>"
      + '<div class="edu-overlay-actions">'
      + '<button type="button" class="edu-fab" data-act="edu-quote-close" aria-label="Completado">' + icon("check") + "</button>"
      + '<button type="button" class="edu-fab" data-act="edu-quote-share" aria-label="Compartir">' + icon("share") + "</button>"
      + "</div>"
      + '<button type="button" class="edu-overlay-x" data-act="edu-quote-close" aria-label="Cerrar">' + icon("x") + "</button>"
      + "</div>";
  }

  function eduReaderHtml() {
    if (!ui.eduReader) return "";
    var plan = eduDayPlan(eduViewDate());
    var book = eduBookForDate(eduViewDate());
    var page = plan.page || { text: "Sin texto.", title: "" };
    var slides = eduSlidesFromText(page.text || "");
    var segCount = Math.max(2, Math.min(16, slides.length));
    var segs = "";
    for (var i = 0; i < segCount; i++) segs += "<i></i>";
    var slidesHtml = slides.map(function (s, si) {
      return '<article class="edu-slide" data-slide="' + si + '"><p class="edu-reader-text">' + esc(s) + "</p></article>";
    }).join("");
    var chapter = plan.pageChapter || (page.title || "");
    return '<div class="edu-reader" role="dialog" aria-label="Lectura del día">'
      + '<div class="edu-reader-top"><strong>' + esc(plan.pageLabel) + '</strong>'
      + '<button type="button" class="icon-btn" data-act="edu-passage-close" aria-label="Cerrar">' + icon("x") + "</button></div>"
      + '<div class="edu-reader-segs" aria-hidden="true">' + segs + "</div>"
      + '<div class="edu-reader-body" id="edu-reader-scroll">'
      + '<p class="edu-reader-ref">' + esc(book.title || "Libro") + (book.author ? " — " + esc(book.author) : "") + "</p>"
      + (chapter ? '<p class="edu-slide-title">' + esc(chapter) + "</p>" : "")
      + slidesHtml
      + '<div class="edu-reader-end-space" aria-hidden="true"></div>'
      + "</div>"
      + '<div class="edu-reader-actions" id="edu-reader-actions">'
      + '<button type="button" class="edu-fab edu-fab-check" data-act="edu-passage-done" aria-label="Marcar como leído">' + icon("check") + "</button>"
      + '<button type="button" class="edu-fab edu-fab-share" data-act="edu-passage-share" aria-label="Compartir">' + icon("share") + "</button>"
      + "</div></div>";
  }

  function bindEduReaderScroll() {
    var body = document.getElementById("edu-reader-scroll");
    if (!body) return;
    function update() {
      var segs = document.querySelectorAll(".edu-reader-segs i");
      var max = Math.max(1, body.scrollHeight - body.clientHeight);
      var p = body.scrollTop / max;
      var n = segs.length || 1;
      var filled = p >= 0.97 ? n : Math.max(0, Math.min(n, Math.floor(p * n + 0.001) + (body.scrollTop > 4 ? 1 : 0)));
      if (body.scrollHeight <= body.clientHeight + 24) filled = n;
      for (var i = 0; i < segs.length; i++) segs[i].classList.toggle("on", i < filled);
    }
    body.onscroll = update;
    update();
  }

  function paintEduAudioPlaying(on) {
    ui.eduAudioPlaying = !!on;
    var player = document.querySelector(".edu-audio-player");
    var hint = document.querySelector(".edu-audio-hint");
    var btn = document.querySelector(".edu-audio-toggle");
    if (player) player.classList.toggle("on", !!on);
    if (hint) hint.textContent = on ? "Reproduciendo…" : "Listo para escuchar";
    if (btn) {
      btn.setAttribute("aria-label", on ? "Parar" : "Reproducir");
      btn.innerHTML = (on ? icon("pause") : icon("play")) + "<span>" + (on ? "Parar" : "Reproducir") + "</span>";
    }
    if (on) startEduWaveBars();
    else stopEduWaveBars();
  }

  function stopEduWaveBars() {
    if (eduWaveRaf) {
      cancelAnimationFrame(eduWaveRaf);
      eduWaveRaf = 0;
    }
    var bars = document.querySelectorAll(".edu-audio-wave i");
    for (var i = 0; i < bars.length; i++) bars[i].style.transform = "";
  }

  function startEduWaveBars() {
    stopEduWaveBars();
    var bars = document.querySelectorAll(".edu-audio-wave i");
    if (!bars.length) return;
    var aud = document.getElementById("edu-audio-el");
    var data = null;
    if (aud && eduAnalyser) {
      data = new Uint8Array(eduAnalyser.frequencyBinCount);
    }
    function tick() {
      if (!ui.eduAudioPlaying) return;
      if (eduAnalyser && data) {
        eduAnalyser.getByteFrequencyData(data);
        for (var i = 0; i < bars.length; i++) {
          var v = data[Math.floor((i + 1) * data.length / (bars.length + 2))] / 255;
          var h = 0.35 + v * 0.9;
          bars[i].style.transform = "scaleY(" + h.toFixed(2) + ")";
        }
      } else {
        var t = Date.now() / 220;
        for (var j = 0; j < bars.length; j++) {
          var h2 = 0.4 + 0.55 * Math.abs(Math.sin(t + j * 0.9));
          bars[j].style.transform = "scaleY(" + h2.toFixed(2) + ")";
        }
      }
      eduWaveRaf = requestAnimationFrame(tick);
    }
    eduWaveRaf = requestAnimationFrame(tick);
  }

  function hookEduAudioAnalyser(aud) {
    if (!aud || !window.AudioContext && !window.webkitAudioContext) return;
    try {
      if (!eduAudioCtx) eduAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (eduAudioCtx.state === "suspended") eduAudioCtx.resume();
      if (!aud._eduWired) {
        var src = eduAudioCtx.createMediaElementSource(aud);
        eduAnalyser = eduAudioCtx.createAnalyser();
        eduAnalyser.fftSize = 64;
        src.connect(eduAnalyser);
        eduAnalyser.connect(eduAudioCtx.destination);
        aud._eduWired = true;
      }
    } catch (eWire) {}
  }

  function mountEduSpotify(uri) {
    var host = document.getElementById("edu-spotify-host");
    if (!host || !uri) return;
    ensureSpotifyApi(function (API) {
      if (eduSpotifyCtrl && eduSpotifyUri === uri) return;
      eduSpotifyUri = uri;
      eduSpotifyCtrl = null;
      host.innerHTML = "";
      API.createController(host, { uri: uri, height: 152, theme: "dark" }, function (ctrl) {
        eduSpotifyCtrl = ctrl;
      });
    });
  }

  function eduEventHtml() {
    if (!ui.eduEventId) return "";
    var ev = eduEventById(ui.eduEventId);
    if (!ev || eduEventIsPast(ev)) return "";
    var zoomOk = safeUrl(ev.zoomUrl);
    var youtubeOk = safeUrl(ev.youtubeUrl);
    var otherOk = safeUrl(ev.otherUrl);
    var imgs = eduEventImages(ev);
    var gallery = imgs.length
      ? '<div class="edu-event-gallery">' + imgs.map(function (src, i) {
          return '<img class="edu-event-hero" src="' + esc(src) + '" alt="' + esc((ev.title || "Evento") + " " + (i + 1)) + '">';
        }).join("") + "</div>"
      : "";
    var links = "";
    if (zoomOk) {
      links += '<a class="btn primary edu-event-link" href="' + esc(zoomOk) + '" target="_blank" rel="noopener"><span class="edu-club-link-ico">' + icon("zoom") + "</span>Entrar por Zoom</a>";
      if (ev.zoomCode) {
        links += '<div class="edu-event-code"><span>Código de acceso</span><strong>' + esc(ev.zoomCode) + "</strong>"
          + '<button type="button" class="text-link" data-act="edu-event-copy-code" data-code="' + esc(ev.zoomCode) + '">Copiar</button></div>';
      }
    }
    if (youtubeOk) {
      links += '<a class="btn ghost edu-event-link" href="' + esc(youtubeOk) + '" target="_blank" rel="noopener"><span class="edu-club-link-ico">' + icon("youtube") + "</span>Ver en YouTube</a>";
    }
    if (otherOk) {
      links += '<a class="btn ghost edu-event-link" href="' + esc(otherOk) + '" target="_blank" rel="noopener">Otro enlace de ingreso</a>';
    }
    return '<div class="edu-audio-modal edu-event-modal" role="dialog" aria-label="Evento">'
      + '<div class="edu-audio-card edu-event-card">'
      + '<div class="row-between edu-event-head"><strong>' + esc(ev.type || "Evento") + "</strong>"
      + '<div class="edu-event-tools">'
      + '<button type="button" class="icon-btn" data-act="edu-event-share" aria-label="Compartir invitación">' + icon("share") + "</button>"
      + '<button type="button" class="icon-btn" data-act="edu-event-close" aria-label="Cerrar">' + icon("x") + "</button>"
      + "</div></div>"
      + gallery
      + '<h3 class="edu-event-title">' + esc(ev.title || "Evento") + "</h3>"
      + '<p class="edu-event-meta">' + esc(eduShortDate(ev.date || "")) + (ev.time ? " · " + esc(ev.time) : "") + (ev.place ? " · " + esc(ev.place) : "") + "</p>"
      + (ev.note ? '<p class="help">' + esc(ev.note) + "</p>" : "")
      + (links ? '<div class="edu-event-links">' + links + "</div>" : "")
      + "</div></div>";
  }

  function eduAudioHtml() {
    if (!ui.eduAudio) return "";
    var plan = eduDayPlan(eduViewDate());
    var direct = safeUrl(plan.audioUrl);
    var fileUrl = audioIsDirectFile(plan.audioUrl) ? direct : "";
    var spotify = !fileUrl && isSpotifyAudioUrl(plan.audioUrl);
    var embed = fileUrl ? "" : audioEmbedUrl(plan.audioUrl);
    var player = "";
    if (fileUrl) {
      player = '<audio class="edu-audio-native" controls playsinline preload="metadata" src="' + esc(fileUrl) + '"></audio>';
    } else if (spotify && embed) {
      player = '<iframe class="edu-audio-embed spotify" src="' + esc(embed) + '" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" title="Spotify"></iframe>';
    } else if (embed) {
      player = '<iframe class="edu-audio-embed youtube" src="' + esc(embed) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen title="YouTube"></iframe>';
    } else if (direct) {
      player = '<a class="btn primary" href="' + esc(direct) + '" target="_blank" rel="noopener">Abrir audio</a>';
    } else {
      player = '<p class="help">No hay audio disponible.</p>';
    }
    return '<div class="edu-audio-modal" role="dialog" aria-label="Audio">'
      + '<div class="edu-audio-card">'
      + '<div class="edu-reader-top"><strong>' + esc(plan.audioLabel || "Audio") + '</strong>'
      + '<button type="button" class="icon-btn" data-act="edu-audio-close" aria-label="Cerrar">' + icon("x") + "</button></div>"
      + '<div class="edu-audio-player' + (spotify ? " spotify" : "") + (embed && !spotify ? " youtube" : "") + '">'
      + player
      + "</div>"
      + '<button type="button" class="btn primary" data-act="edu-audio-done">Marcar como escuchado</button>'
      + "</div></div>";
  }

  function loadEduImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error("img")); };
      img.src = src;
    });
  }

  function eduQuoteBgName(plan) {
    var line = String((plan.quote && plan.quote.line) || "").toLowerCase();
    try { line = line.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    if (/luna|estrella|cielo|suen|destino|fe\b/.test(line)) return "moon";
    if (/cima|montana|camino|lider|causa|equipo|gente/.test(line)) return "summit";
    if (/negocio|exito|decisi|valiente|dinero|riqueza|libertad|oportunidad/.test(line)) return "sunrise";
    if (/habito|disciplina|constancia|meta|hoy|accion|empieza/.test(line)) return "desk";
    if (/escuch|confianza|amigo|persona|leccion|pierd/.test(line)) return "calm";
    var names = ["moon", "summit", "sunrise", "desk", "calm"];
    return names[L.lessonIndex(plan.date || L.todayISO(), names.length)];
  }

  function wrapCanvasLines(ctx, text, maxWidth) {
    var words = String(text || "").split(/\s+/).filter(Boolean);
    var lines = [];
    var line = "";
    words.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  function n21WhiteWatermark(logoImg) {
    var c = document.createElement("canvas");
    var w = logoImg.naturalWidth || logoImg.width || 256;
    var h = logoImg.naturalHeight || logoImg.height || 256;
    c.width = w;
    c.height = h;
    var x = c.getContext("2d");
    x.drawImage(logoImg, 0, 0, w, h);
    var data = x.getImageData(0, 0, w, h);
    var d = data.data;
    for (var i = 0; i < d.length; i += 4) {
      var r = d[i];
      var g = d[i + 1];
      var b = d[i + 2];
      var a = d[i + 3];
      var lum = (r + g + b) / 3;
      if (a < 8 || lum < 28) {
        d[i] = 255;
        d[i + 1] = 255;
        d[i + 2] = 255;
        d[i + 3] = 0;
      } else {
        d[i] = 255;
        d[i + 1] = 255;
        d[i + 2] = 255;
        d[i + 3] = Math.min(255, Math.round((lum / 255) * a));
      }
    }
    x.putImageData(data, 0, 0);
    return c;
  }

  function buildEduQuoteCard(plan) {
    plan = plan || eduDayPlan(eduViewDate());
    var q = plan.quote || {};
    var bgName = eduQuoteBgName(plan);
    var key = (plan.date || "") + "|" + plan.quoteIndex + "|" + bgName + "|wm3";
    var W = 1080;
    var H = 1350;
    return Promise.all([
      loadEduImage("img/quotes/" + bgName + ".jpg"),
      loadEduImage("img/n21-mark.png"),
    ]).then(function (pair) {
      var bg = pair[0];
      var logo = pair[1];
      var markCanvas = n21WhiteWatermark(logo);
      var canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      var ctx = canvas.getContext("2d");
      // Cover-fit background
      var scale = Math.max(W / bg.width, H / bg.height);
      var dw = bg.width * scale;
      var dh = bg.height * scale;
      ctx.drawImage(bg, (W - dw) / 2, (H - dh) / 2, dw, dh);
      // Soft vignette for readable text
      var veil = ctx.createLinearGradient(0, 0, 0, H);
      veil.addColorStop(0, "rgba(10,14,24,0.55)");
      veil.addColorStop(0.35, "rgba(10,14,24,0.28)");
      veil.addColorStop(0.55, "rgba(10,14,24,0.42)");
      veil.addColorStop(1, "rgba(10,14,24,0.72)");
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, W, H);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      var quote = String(q.line || "").trim();
      var fontSize = quote.length > 110 ? 52 : (quote.length > 70 ? 60 : 68);
      ctx.font = "700 " + fontSize + "px Georgia, 'Times New Roman', serif";
      var maxW = 860;
      var lines = wrapCanvasLines(ctx, quote, maxW);
      while (lines.length > 7 && fontSize > 44) {
        fontSize -= 4;
        ctx.font = "700 " + fontSize + "px Georgia, 'Times New Roman', serif";
        lines = wrapCanvasLines(ctx, quote, maxW);
      }
      var lineH = fontSize * 1.28;
      var blockH = lines.length * lineH;
      var startY = H * 0.38 - blockH / 2;
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 2;
      lines.forEach(function (ln, i) {
        ctx.fillText(ln, W / 2, startY + i * lineH + lineH / 2);
      });
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      var author = String(q.author || "").trim();
      var credit = author;
      if (credit) {
        ctx.font = "700 26px 'Segoe UI', Helvetica, sans-serif";
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        var creditLines = wrapCanvasLines(ctx, credit, 860);
        creditLines.forEach(function (ln, i) {
          ctx.fillText(ln, W / 2, startY + blockH + 52 + i * 34);
        });
      }

      // Marca de agua N21 blanca semitransparente
      var mark = 150;
      ctx.globalAlpha = 0.38;
      ctx.drawImage(markCanvas, W - mark - 40, H - mark - 40, mark, mark);
      ctx.globalAlpha = 1;

      var dataUrl = canvas.toDataURL("image/jpeg", 0.92);
      return new Promise(function (resolve) {
        canvas.toBlob(function (blob) {
          resolve({
            key: key,
            dataUrl: dataUrl,
            blob: blob,
            client: q.author || "Cita",
            text: (q.line || "") + (q.author ? "\n" + q.author : ""),
          });
        }, "image/jpeg", 0.92);
      });
    }).catch(function () {
      // Fallback sin foto
      var canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      var ctx = canvas.getContext("2d");
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#0b1a33");
      g.addColorStop(1, "#1a2332");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.font = "700 58px Georgia, serif";
      var lines = wrapCanvasLines(ctx, q.line || "", 860);
      var y = 520;
      lines.forEach(function (ln, i) { ctx.fillText(ln, W / 2, y + i * 72); });
      ctx.font = "700 28px Segoe UI, sans-serif";
      ctx.fillText(String(q.author || "").trim(), W / 2, y + lines.length * 72 + 60);
      var dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      return new Promise(function (resolve) {
        canvas.toBlob(function (blob) {
          resolve({ key: key, dataUrl: dataUrl, blob: blob, client: q.author || "Cita", text: (q.line || "") + (q.author ? "\n" + q.author : "") });
        }, "image/jpeg", 0.9);
      });
    });
  }

  function ensureEduQuoteImage(force) {
    var plan = eduDayPlan(eduViewDate());
    var bgName = eduQuoteBgName(plan);
    var key = (plan.date || "") + "|" + plan.quoteIndex + "|" + bgName + "|wm3";
    if (!force && ui.eduQuoteCard && ui.eduQuoteCard.key === key && ui.eduQuoteCard.dataUrl) {
      return Promise.resolve(ui.eduQuoteCard);
    }
    ui.eduQuoteCard = { key: key, loading: true, dataUrl: "", blob: null };
    return buildEduQuoteCard(plan).then(function (card) {
      ui.eduQuoteCard = card;
      return card;
    });
  }

  function shareEduQuoteCard() {
    ensureEduQuoteImage().then(function (card) {
      var fileName = "cita-n21-" + L.todayISO() + ".jpg";
      var file = null;
      try {
        if (card.blob) file = new File([card.blob], fileName, { type: "image/jpeg" });
      } catch (e) {}
      if (file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ title: "Cita del día", text: card.text || "", files: [file] }).catch(function () {});
        return;
      }
      statementPreview = {
        kind: "edu-quote",
        client: card.client || "Cita",
        text: card.text || "",
        dataUrl: card.dataUrl,
        blob: card.blob,
      };
      render();
    });
  }

  function adminCalHtml() {
    var ym = adminMonthKey();
    ui.adminMonth = ym;
    var y = Number(ym.slice(0, 4));
    var m = Number(ym.slice(5, 7));
    var selected = ui.adminDay || L.todayISO();
    var today = L.todayISO();
    var startPad = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    var daysInMonth = new Date(y, m, 0).getDate();
    var prevLast = new Date(y, m - 1, 0).getDate();
    var heads = ["L", "M", "X", "J", "V", "S", "D"].map(function (h) {
      return "<span>" + h + "</span>";
    }).join("");
    var cells = "";
    var i;
    for (i = 0; i < startPad; i++) {
      cells += '<span class="admin-cal-day mute"><b>' + (prevLast - startPad + 1 + i) + "</b></span>";
    }
    for (var d = 1; d <= daysInMonth; d++) {
      var iso = ym + "-" + String(d).padStart(2, "0");
      var plan = eduDayPlan(iso);
      var sch = db.edu.schedule[iso] || {};
      var cls = "admin-cal-day"
        + (iso === selected ? " on" : "")
        + (iso === today ? " today" : "")
        + (plan.page ? " has-read" : "")
        + (plan.audioUrl ? " has-audio" : "")
        + (sch.quoteIndex != null ? " has-quote" : "");
      cells += '<button type="button" class="' + cls + '" data-act="admin-day" data-day="' + iso + '"><b>' + d + '</b><span class="admin-cal-dots">'
        + (plan.page ? '<i class="read"></i>' : "")
        + (plan.audioUrl ? '<i class="audio"></i>' : "")
        + (sch.quoteIndex != null ? '<i class="quote"></i>' : "")
        + "</span></button>";
    }
    var trail = (7 - ((startPad + daysInMonth) % 7)) % 7;
    for (i = 1; i <= trail; i++) cells += '<span class="admin-cal-day mute"><b>' + i + "</b></span>";
    return '<article class="admin-cal">'
      + '<div class="admin-cal-nav">'
      + '<button type="button" class="admin-cal-navbtn" data-act="admin-month" data-dir="-1" aria-label="Mes anterior">‹</button>'
      + "<div><small>Así lo verá el grupo</small><strong>" + esc(adminMonthLabel(ym)) + "</strong></div>"
      + '<button type="button" class="admin-cal-navbtn" data-act="admin-month" data-dir="1" aria-label="Mes siguiente">›</button>'
      + "</div>"
      + '<div class="admin-cal-week">' + heads + "</div>"
      + '<div class="admin-cal-grid">' + cells + "</div>"
      + '<p class="help">Hay ' + eduQuotePool().length + ' frases automáticas, una por día. Cuando se acaban, vuelve a la primera. En cada día puedes ajustar la frase.</p>'
      + '<p class="admin-cal-legend"><i class="read"></i>Lectura <i class="audio"></i>Audio <i class="quote"></i>Frase ajustada</p>'
      + "</article>";
  }
  function adminDayDetailHtml(day) {
    var plan = eduDayPlan(day);
    var sch = db.edu.schedule[day] || {};
    var edit = ui.adminDayEdit || "";
    var pool = eduQuotePool();
    var qOpts = pool.map(function (q, i) {
      return '<option value="' + i + '"' + (Number(plan.quoteIndex) === i ? " selected" : "") + ">" + (i + 1) + ". " + esc((q.author || "Autor") + ": " + String(q.line || "").slice(0, 42)) + "</option>";
    }).join("");
    var quoteEdit = edit === "quote"
      ? '<label class="field"><span>Ajustar frase de este día</span><select class="input" id="ad-quote">' + qOpts + "</select></label>"
        + '<button type="button" class="btn primary" data-act="admin-day-save">Guardar frase</button>'
      : "";
    return '<section class="admin-day-detail">'
      + '<p class="admin-day-kicker">Así lo verá el grupo</p>'
      + '<h3 class="admin-day-title">' + esc(eduLongDate(day)) + "</h3>"
      + '<article class="admin-preview-card cita"><span>Frase del día</span><b>' + esc(plan.quote.author || "Autor") + "</b><p>" + esc(plan.quote.line || "") + "</p>"
      + '<button type="button" class="text-link" data-act="admin-day-edit" data-which="quote">' + (edit === "quote" ? "Cerrar" : "Ajustar") + "</button>"
      + quoteEdit + "</article>"
      + '<article class="admin-preview-card lectura"><span>Lectura</span><b>' + esc(plan.bookTitle || "Libro") + "</b><p>" + esc(plan.pageLabel) + "</p>"
      + (plan.page ? '<p class="reading">' + esc(plan.page.text || "") + "</p>" : "")
      + "</article>"
      + '<article class="admin-preview-card audio"><span>Audio</span><b>' + esc(plan.audioLabel || "Audio del día") + "</b><p>" + esc(plan.audioUrl || "Sin audio en la lista") + "</p></article>"
      + (sch.quoteIndex != null ? '<button type="button" class="btn ghost" data-act="admin-day-clear">Volver a la frase automática</button>' : "")
      + "</section>";
  }
  function adminBookSearchHtml() {
    var hits = ui.adminBookHits || [];
    var list = hits.map(function (h, i) {
      return '<button type="button" class="admin-book-hit" data-act="admin-book-pick" data-i="' + i + '">'
        + "<b>" + esc(h.title || "Libro") + "</b>"
        + "<small>" + esc(h.author || "Autor desconocido") + (h.free ? " · texto libre" : " · ficha") + "</small></button>";
    }).join("");
    return '<article class="card admin-book-search">'
      + "<h3>Siguiente libro</h3>"
      + '<label class="field"><span>Buscar por nombre</span><input class="input" id="admin-book-q" value="' + esc(ui.adminBookQuery || "") + '" placeholder="Ej. El hombre más rico de Babilonia" autocomplete="off"></label>'
      + '<button type="button" class="btn ghost" data-act="admin-book-search">Buscar libro</button>'
      + (ui.adminBookBusy ? '<p class="help">Buscando y armando lecturas…</p>' : "")
      + (ui.adminBookNote ? '<p class="help">' + esc(ui.adminBookNote) + "</p>" : "")
      + (ui.adminPickedTitle ? '<p class="help">Elegido: <strong>' + esc(ui.adminPickedTitle) + "</strong>" + (ui.adminPickedAuthor ? " · " + esc(ui.adminPickedAuthor) : "") + "</p>" : "")
      + (list ? '<div class="admin-book-hits">' + list + "</div>" : "")
      + '<p class="help">Si hay texto libre, la app lo toma y arma sola todas las lecturas diarias, los días que haga falta. Si no, pega el texto o carga un archivo.</p>'
      + '<label class="field"><span>O pega el texto</span><textarea class="input" id="nb-paste" rows="5" placeholder="Pega aquí el libro si no se pudo descargar.">' + esc(ui.adminNextPaste || "") + "</textarea></label>"
      + '<label class="btn ghost">Cargar archivo de texto<input type="file" accept=".txt,text/plain" data-book-file="proximo" hidden></label>'
      + '<button type="button" class="btn dark" data-act="admin-next-book">Armar lecturas con el texto pegado</button>'
      + (db.edu.nextBook ? '<button type="button" class="btn ghost" data-act="admin-next-clear">Quitar próximo libro</button>' : "")
      + "</article>";
  }
  function adminAudioPaneHtml() {
    var list = db.edu.audios || [];
    var todayAud = eduPlaylistAudio(L.todayISO());
    var rows = list.map(function (a, i) {
      var on = todayAud.index === i;
      return '<article class="card edu-admin-row' + (on ? " admin-audio-on" : "") + '"><div class="row-between"><strong>' + (i + 1) + ". " + esc(a.label || "Audio") + (on ? " · hoy" : "") + "</strong>"
        + '<button type="button" class="text-link" data-act="admin-audio-del" data-i="' + i + '">Quitar</button></div>'
        + '<p class="help">' + esc(a.url || "") + "</p>"
        + '<div class="edu-admin-event-acts">'
        + (i > 0 ? '<button type="button" class="text-link" data-act="admin-audio-move" data-i="' + i + '" data-dir="-1">Subir</button>' : "")
        + (i < list.length - 1 ? '<button type="button" class="text-link" data-act="admin-audio-move" data-i="' + i + '" data-dir="1">Bajar</button>' : "")
        + "</div></article>";
    }).join("") || '<p class="help">Aún no hay audios. Agrega el primero.</p>';
    return '<article class="card"><h3>Lista de audios</h3>'
      + '<p class="help">Cada día suena el siguiente de la lista. Al terminar, vuelve al primero y sigue día a día.</p>'
      + (todayAud.url ? '<p class="help">Hoy suena: <strong>' + esc(todayAud.label) + "</strong></p>" : "")
      + '<label class="field"><span>Nombre</span><input class="input" id="aa-label" placeholder="Audio de liderazgo"></label>'
      + '<label class="field"><span>Enlace Spotify / YouTube Music</span><input class="input" id="aa-url" placeholder="https://"></label>'
      + '<button type="button" class="btn primary" data-act="admin-audio-add">Agregar a la lista</button></article>'
      + '<h3 class="shop-label">Audios (' + list.length + ")</h3>" + rows;
  }
  function adminBookReadingsHtml(book, canEdit) {
    var pages = (book && book.pages) || [];
    return pages.map(function (p, i) {
      var open = canEdit && ui.adminPageEdit === i;
      return '<article class="card edu-admin-row"><div class="row-between"><strong>Día ' + (i + 1) + (p.title ? " · " + esc(p.title) : "") + "</strong>"
        + (canEdit ? '<button type="button" class="text-link" data-act="admin-page-edit" data-i="' + i + '">' + (open ? "Cerrar" : "Editar") + "</button>" : "")
        + "</div>"
        + (open
          ? '<textarea class="input" id="admin-page-text" rows="10">' + esc(p.text || "") + '</textarea>'
            + '<button type="button" class="btn primary" data-act="admin-page-save" data-i="' + i + '">Guardar día</button>'
          : '<p class="reading">' + esc(p.text || "") + "</p>")
        + "</article>";
    }).join("") || '<p class="help">Aún no hay lecturas.</p>';
  }
  function bookCoverTone(id) {
    var tones = ["#0f3d4c", "#1a6a78", "#1c6b45", "#b86a12", "#6b4ea0", "#8a3b3b", "#2f5570", "#3d5c3a"];
    var n = 0;
    String(id || "").split("").forEach(function (ch) { n += ch.charCodeAt(0); });
    return tones[n % tones.length];
  }
  function bookCoverSrc(id) {
    return "img/covers/" + encodeURIComponent(String(id || "")) + ".jpg?v=168";
  }
  function bookCoverHtml(b, read) {
    b = b || {};
    return '<span class="lib-cover" style="background:' + bookCoverTone(b.id) + '">'
      + '<img src="' + esc(bookCoverSrc(b.id)) + '" alt="" draggable="false" loading="lazy">'
      + (read ? '<span class="lib-check" aria-label="Leído">' + icon("check") + "</span>" : "")
      + "</span>";
  }
  function bookQueueLabel(i, read) {
    var label = i === 0 ? "Leyendo ahora" : (i === 1 ? "Siguiente" : ("Puesto " + (i + 1)));
    return read ? label + " · leído" : label;
  }
  function adminBookLibraryHtml() {
    var catalog = eduSeedCatalog();
    var currentId = ((db.edu.bookQueue || [])[0]) || ((db.edu.book || {}).id);
    var nextId = (db.edu.nextBook || {}).id || "";
    var cards = catalog.map(function (b) {
      var read = bookIsRead(b.id);
      var now = b.id === currentId;
      var next = b.id === nextId;
      var label = now ? "Leyendo ahora" : (next ? "Siguiente" : (read ? "Leído · poner como siguiente" : "Poner como siguiente"));
      return '<button type="button" class="lib-book' + (now ? " now" : "") + (next ? " next" : "") + (read ? " read" : "") + '" data-act="admin-book-pick-next" data-id="' + esc(b.id) + '">'
        + bookCoverHtml(b, read)
        + '<span class="lib-meta"><strong>' + esc(b.title) + "</strong><em>" + esc(label) + "</em></span></button>";
    }).join("");
    return '<article class="card"><h3>Biblioteca</h3>'
      + '<p class="help">Hay ' + catalog.length + " libros. Toca uno para dejarlo como siguiente lectura. El primero de la cola es el que se está leyendo.</p>"
      + '<div class="lib-grid">' + cards + "</div></article>";
  }
  function adminBookQueueHtml() {
    var queue = db.edu.bookQueue || [];
    var cards = queue.map(function (id, i) {
      var b = catalogBookById(id) || { id: id, title: id, author: "" };
      var read = bookIsRead(id);
      return '<article class="lib-book lib-queue-book' + (i === 0 ? " now" : "") + (i === 1 ? " next" : "") + (read ? " read" : "") + '" data-queue-id="' + esc(id) + '" data-queue-i="' + i + '" data-title="' + esc(b.title || "Libro") + '">'
        + bookCoverHtml(b, read)
        + '<span class="lib-meta"><strong>' + (i + 1) + ". " + esc(b.title || "Libro") + "</strong><em>" + esc(bookQueueLabel(i, read)) + "</em></span></article>";
    }).join("") || '<p class="help">Aún no hay libros en la cola.</p>';
    return '<article class="card"><h3>Orden de lectura (' + queue.length + ")</h3>"
      + '<p class="help">Coge un libro y arrástralo para cambiar el orden, como si movieras imágenes. En el celular, mantén el dedo un momento y luego muévelo. El primero es el que se está leyendo. Al terminar, pasa al último puesto con un chulo y sigue el siguiente.</p>'
      + '<div class="lib-grid lib-queue" id="book-queue-grid">' + cards + "</div></article>";
  }
  function adminBookPaneHtml() {
    var book = db.edu.book || {};
    var pages = book.pages || [];
    var dayNow = 1;
    if (book.startDate) {
      var elapsed = L.daysBetween(book.startDate, L.todayISO());
      if (elapsed != null && elapsed >= 0) dayNow = Math.min(pages.length || 1, elapsed + 1);
    }
    var next = db.edu.nextBook || {};
    var nextPages = next.pages || [];
    return '<article class="admin-book-now"><p class="help">Leyendo ahora</p><h3>' + esc(book.title || "Sin libro") + "</h3>"
      + '<p class="help">' + esc(book.author || "") + (pages.length ? " · día " + dayNow + " de " + pages.length + " · lectura de 8 minutos" : "") + "</p></article>"
      + adminBookLibraryHtml()
      + adminBookQueueHtml()
      + '<h3 class="shop-label">Lecturas del libro actual (' + pages.length + ")</h3>"
      + adminBookReadingsHtml(book, true)
      + '<article class="admin-book-now admin-book-next"><p class="help">Siguiente libro</p><h3>' + esc(next.title || "Preparando el siguiente") + "</h3>"
      + '<p class="help">' + esc(next.author || "") + (nextPages.length ? " · " + nextPages.length + " lecturas" : "") + (next.startDate ? " · empieza " + esc(eduShortDate(next.startDate)) : "") + "</p>"
      + '<p class="help">Cuando termine el actual, sigue este. Organiza la cola o elige otro en la biblioteca.</p></article>'
      + '<h3 class="shop-label">Lecturas del siguiente libro (' + nextPages.length + ")</h3>"
      + adminBookReadingsHtml(next, false);
  }
  function eduClubRuleLabel(rule) {
    if (!rule) return "";
    if (rule.mode === "weekday") {
      var names = (rule.weekdays || []).slice().sort(function (a, b) {
        return ((a + 6) % 7) - ((b + 6) % 7);
      }).map(eduClubWeekdayName).filter(Boolean);
      return (names.length ? names.join(", ") : "Sin día") + (rule.time ? " · " + rule.time : "");
    }
    return eduShortDate(rule.date || "") + (rule.time ? " · " + rule.time : "");
  }
  function adminClubPaneHtml() {
    ensureEdu();
    var editRule = ui.adminClubId ? eduClubRules().filter(function (r) { return r.id === ui.adminClubId; })[0] : null;
    var showForm = !!(editRule || ui.adminClubForm);
    var draft = ui.adminClubDraft || (editRule ? {
      mode: editRule.mode === "weekday" ? "weekday" : "date",
      date: editRule.date || "",
      weekdays: Array.isArray(editRule.weekdays) ? editRule.weekdays.slice() : [],
      time: editRule.time || "",
      zoomUrl: editRule.zoomUrl || "",
      youtubeUrl: editRule.youtubeUrl || "",
      activeFrom: editRule.activeFrom || "",
    } : {
      mode: "date",
      date: L.todayISO(),
      weekdays: [],
      time: "19:00",
      zoomUrl: "",
      youtubeUrl: "",
      activeFrom: "",
    });
    var image = ui.adminClubImage || "";
    var dayBtns = [1, 2, 3, 4, 5, 6, 0].map(function (n) {
      var on = (draft.weekdays || []).indexOf(n) >= 0;
      return '<button type="button" class="club-day' + (on ? " on" : "") + '" data-act="admin-club-weekday" data-day="' + n + '">' + esc(eduClubWeekdayName(n).slice(0, 3)) + "</button>";
    }).join("");
    var rows = eduClubRules().map(function (rule) {
      var thumb = rule.image
        ? '<img class="edu-event-thumb" src="' + esc(rule.image) + '" alt="">'
        : '<span class="edu-event-thumb empty">' + icon("people") + "</span>";
      return '<article class="card edu-admin-row club-admin-row">' + thumb
        + "<div><strong>Club de Crecimiento</strong>"
        + '<p class="help">' + esc(eduClubRuleLabel(rule)) + "</p>"
        + '<div class="edu-admin-event-acts">'
        + '<button type="button" class="text-link" data-act="admin-club-edit" data-id="' + esc(rule.id) + '">Editar</button>'
        + '<button type="button" class="text-link" data-act="admin-club-del" data-id="' + esc(rule.id) + '">Quitar</button>'
        + "</div></div></article>";
    }).join("") || '<p class="help">Aún no hay encuentros. Agenda el primero.</p>';
    var form = showForm
      ? ('<article class="card"><h3>' + (editRule ? "Editar encuentro" : "Nuevo encuentro") + "</h3>"
        + '<p class="help">El día del encuentro entra en la racha. Si es futuro, aparece en eventos.</p>'
        + '<div class="club-mode">'
        + '<button type="button" class="club-mode-btn' + (draft.mode !== "weekday" ? " on" : "") + '" data-act="admin-club-mode" data-mode="date">Fecha</button>'
        + '<button type="button" class="club-mode-btn' + (draft.mode === "weekday" ? " on" : "") + '" data-act="admin-club-mode" data-mode="weekday">Día de la semana</button>'
        + "</div>"
        + (draft.mode === "weekday"
          ? '<div class="field"><span>Días</span><div class="club-days">' + dayBtns + "</div></div>"
          : '<label class="field"><span>Fecha</span><input class="input" id="club-date" type="date" value="' + esc(draft.date || "") + '"></label>')
        + '<label class="field"><span>Hora</span><input class="input" id="club-time" type="time" value="' + esc(draft.time || "") + '"></label>'
        + '<label class="field club-link-field"><span><span class="edu-club-link-ico">' + icon("zoom") + '</span>Zoom</span><input class="input" id="club-zoom" value="' + esc(draft.zoomUrl || "") + '" placeholder="https://zoom.us/j/..."></label>'
        + '<label class="field club-link-field"><span><span class="edu-club-link-ico">' + icon("youtube") + '</span>YouTube</span><input class="input" id="club-youtube" value="' + esc(draft.youtubeUrl || "") + '" placeholder="https://youtube.com/..."></label>'
        + '<div class="edu-admin-event-photo">'
        + (image
          ? '<div class="edu-admin-event-shot"><img src="' + esc(image) + '" alt="Imagen del encuentro"><button type="button" class="text-link" data-act="admin-club-photo-del">Quitar esta imagen</button></div>'
          : '<p class="help">Sin imagen todavía. Puedes cargar una.</p>')
        + (image ? "" : '<label class="btn ghost">Cargar imagen<input type="file" accept="image/*" data-club-photo="pick" hidden></label>')
        + "</div>"
        + '<button type="button" class="btn primary" data-act="admin-club-save">' + (editRule ? "Guardar cambios" : "Publicar encuentro") + "</button>"
        + '<button type="button" class="btn ghost" data-act="admin-club-cancel">Cancelar</button>'
        + "</article>")
      : '<button type="button" class="btn primary admin-new-event" data-act="admin-club-new">+ Nuevo encuentro</button>';
    return form + '<h3 class="shop-label">Club de Crecimiento (' + eduClubRules().length + ")</h3>" + rows;
  }
  function viewAdmin() {
    if (!isAdmin()) {
      return '<section class="screen flat"><article class="hero-card"><h2>Admin</h2><p class="help">Solo el administrador puede entrar aquí.</p></article></section>';
    }
    ensureEdu();
    if (ui.adminTab === "mes" || ui.adminTab === "audios") ui.adminTab = "edu";
    if (ui.adminTab === "libro") { ui.adminTab = "edu"; ui.adminEduPane = "libro"; }
    if (ui.adminTab === "frases") { ui.adminTab = "edu"; ui.adminEduPane = "cal"; }
    if (!ui.adminTab) ui.adminTab = "home";
    var body = "";
    if (ui.adminTab === "home") {
      var bookNow = db.edu.book || {};
      body = '<p class="help">Elige qué quieres administrar.</p>'
        + '<div class="admin-home-pals">'
        + '<button type="button" class="admin-home-pal" data-act="admin-tab" data-to="edu"><span class="edu-ico ico-lectura">' + icon("bookOpen") + "</span><span><b>Educación</b><small>" + esc(bookNow.title || "Libro, citas, lecturas y audios") + "</small></span></button>"
        + '<button type="button" class="admin-home-pal" data-act="admin-tab" data-to="eventos"><span class="edu-ico ico-audio">' + icon("calendar") + "</span><span><b>Eventos</b><small>Seminarios, juntas y convenciones</small></span></button>"
        + '<button type="button" class="admin-home-pal" data-act="admin-tab" data-to="cuentas"><span class="edu-ico ico-club">' + icon("people") + "</span><span><b>Cuentas</b><small>Red, rachas, puntos, usuario y contraseña</small></span></button>"
        + '<button type="button" class="admin-home-pal" data-act="admin-tab" data-to="ingresos"><span class="edu-ico ico-club">' + icon("people") + "</span><span><b>Ingresos</b><small>Habilitar el código Amway para que puedan crear la cuenta</small></span>" + countBadge(adminPendingCount(), "admin-pal-badge") + "</button>"
        + "</div>";
      return '<section class="screen flat edu-admin">' + body + "</section>";
    }
    var backBar = '<button type="button" class="text-link admin-back" data-act="admin-tab" data-to="' + (ui.adminEduPane && ui.adminTab === "edu" ? "edu" : "home") + '">← ' + (ui.adminEduPane && ui.adminTab === "edu" ? "Educación" : "Admin") + "</button>";
    if (ui.adminTab === "edu" && !ui.adminEduPane) {
      body = backBar + '<p class="help">Arma lo que el grupo verá cada día.</p><div class="admin-home-pals">'
        + '<button type="button" class="admin-home-pal" data-act="admin-edu-pane" data-to="cal"><span class="edu-ico ico-lectura">' + icon("calendar") + "</span><span><b>Calendario</b><small>Mira cada día que se va a reflejar</small></span></button>"
        + '<button type="button" class="admin-home-pal" data-act="admin-edu-pane" data-to="audio"><span class="edu-ico ico-audio">' + icon("headphones") + "</span><span><b>Audio</b><small>Lista que se reproduce y se repite</small></span></button>"
        + '<button type="button" class="admin-home-pal" data-act="admin-edu-pane" data-to="libro"><span class="edu-ico ico-lectura">' + icon("bookOpen") + "</span><span><b>Libros</b><small>Biblioteca, cola de lectura y lecturas</small></span></button>"
        + '<button type="button" class="admin-home-pal" data-act="admin-edu-pane" data-to="club"><span class="edu-ico ico-club">' + icon("people") + "</span><span><b>Club de Crecimiento</b><small>Encuentros virtuales del devocional</small></span></button>"
        + "</div>";
    } else if (ui.adminTab === "edu" && ui.adminEduPane === "frases") {
      ui.adminEduPane = "cal";
      var dayFrase = ui.adminDay || L.todayISO();
      ui.adminDay = dayFrase;
      if (!ui.adminMonth) ui.adminMonth = dayFrase.slice(0, 7);
      body = backBar + adminCalHtml() + adminDayDetailHtml(dayFrase);
    } else if (ui.adminTab === "edu" && ui.adminEduPane === "audio") {
      body = backBar + adminAudioPaneHtml();
    } else if (ui.adminTab === "edu" && (ui.adminEduPane === "libro" || ui.adminEduPane === "proximo")) {
      body = backBar + adminBookPaneHtml();
    } else if (ui.adminTab === "edu" && ui.adminEduPane === "club") {
      body = backBar + adminClubPaneHtml();
    } else if (ui.adminTab === "edu" && ui.adminEduPane === "cal") {
      var day = ui.adminDay || L.todayISO();
      ui.adminDay = day;
      if (!ui.adminMonth) ui.adminMonth = day.slice(0, 7);
      body = backBar + adminCalHtml() + adminDayDetailHtml(day);
    } else if (ui.adminTab === "eventos") {
      var editEv = ui.adminEventId ? eduEventById(ui.adminEventId) : null;
      var showForm = !!(editEv || ui.adminEventForm);
      var evForm = ui.adminEventDraft || editEv || {};
      var imgPreviews = Array.isArray(ui.adminEventImages) ? ui.adminEventImages : eduEventImages(editEv);
      var typeOpts = eduEventTypes().map(function (tp) {
        var sel = evForm.type === tp ? " selected" : "";
        return '<option value="' + esc(tp) + '"' + sel + ">" + esc(tp) + "</option>";
      }).join("");
      var eventRows = eduEventsSorted().map(function (ev) {
        return '<article class="card edu-admin-row"><div class="row-between"><strong>' + esc(ev.title || ev.type || "Evento") + "</strong>"
          + '<span class="help">' + esc(eduShortDate(ev.date || "")) + "</span></div>"
          + '<p class="help">' + esc(ev.type || "") + (ev.place ? " · " + esc(ev.place) : "") + "</p>"
          + '<div class="edu-admin-event-acts">'
          + '<button type="button" class="text-link" data-act="admin-event-edit" data-id="' + esc(ev.id) + '">Editar</button>'
          + '<button type="button" class="text-link" data-act="admin-event-del" data-id="' + esc(ev.id) + '">Quitar</button>'
          + "</div></article>";
      }).join("") || '<p class="help">Aún no hay eventos. Carga el primero.</p>';
      var eventForm = showForm
        ? ('<article class="card"><h3>' + (editEv ? "Editar evento" : "Nuevo evento") + "</h3>"
          + '<label class="field"><span>Tipo</span><select class="input" id="ae-type">' + typeOpts + "</select></label>"
          + '<label class="field"><span>Título</span><input class="input" id="ae-title" value="' + esc(evForm.title || "") + '" placeholder="Ej. Junta de líderes"></label>'
          + '<label class="field"><span>Fecha</span><input class="input" id="ae-date" type="date" value="' + esc(evForm.date || "") + '"></label>'
          + '<label class="field"><span>Lugar</span><input class="input" id="ae-place" value="' + esc(evForm.place || "") + '" placeholder="Salón, ciudad o dirección"></label>'
          + '<label class="field"><span>Enlace Zoom</span><input class="input" id="ae-zoom" value="' + esc(evForm.zoomUrl || "") + '" placeholder="https://zoom.us/..."></label>'
          + '<label class="field"><span>Código de acceso Zoom</span><input class="input" id="ae-zoom-code" value="' + esc(evForm.zoomCode || "") + '" placeholder="123456"></label>'
          + '<label class="field"><span>Otro enlace (opcional)</span><input class="input" id="ae-other" value="' + esc(evForm.otherUrl || "") + '" placeholder="https://"></label>'
          + '<label class="field"><span>Nota</span><textarea class="input" id="ae-note" rows="2" placeholder="Indicaciones para asistir">' + esc(evForm.note || "") + "</textarea></label>"
          + '<div class="edu-admin-event-photo">'
          + (imgPreviews.length
            ? imgPreviews.map(function (src, i) {
                return '<div class="edu-admin-event-shot"><img src="' + esc(src) + '" alt="Flyer ' + (i + 1) + '">'
                  + '<button type="button" class="text-link" data-act="admin-event-photo-del" data-i="' + i + '">Quitar esta imagen</button></div>';
              }).join("")
            : '<p class="help">Sin imágenes todavía. Puedes cargar una o varias.</p>')
          + (imgPreviews.length < 5
            ? '<label class="btn ghost">Cargar imagen o imágenes<input type="file" accept="image/*" multiple data-event-photo="pick" hidden></label>'
            : '<p class="help">Máximo 5 imágenes por evento.</p>')
          + "</div>"
          + '<button type="button" class="btn primary" data-act="admin-event-save">' + (editEv ? "Guardar cambios" : "Publicar evento") + "</button>"
          + '<button type="button" class="btn ghost" data-act="admin-event-cancel">Cancelar</button>'
          + "</article>")
        : '<button type="button" class="btn primary admin-new-event" data-act="admin-event-new">+ Nuevo evento</button>';
      body = backBar + eventForm
        + '<h3 class="shop-label">Eventos (' + (db.edu.events || []).length + ")</h3>" + eventRows;
    } else if (ui.adminTab === "edu") {
      body = backBar + '<p class="help">Elige una opción de Educación.</p>';
    } else if (ui.adminTab === "cuentas") {
      body = backBar + viewAdminCuentas();
    } else if (ui.adminTab === "ingresos") {
      body = backBar + viewAdminIngresos();
    } else {
      body = backBar;
    }
    return '<section class="screen flat edu-admin">' + body + "</section>";
  }

  function marketWhen() {
    var raw = (window.TRIBU_MARKET && window.TRIBU_MARKET.updated) || (db.settings && db.settings.marketUpdated) || "";
    var m = String(raw).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return db.settings.marketMonth ? "Mes " + db.settings.marketMonth : "";
    var months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    return Number(m[3]) + " de " + months[Number(m[2]) - 1] + " de " + m[1];
  }

  function marketCard() {
    var when = marketWhen();
    var country = currentCountry();
    var busyLabel = '<span class="spin" aria-hidden="true"></span>Actualizando precios…';
    return '<section class="card"><h3>Precio sugerido</h3><p class="help">Se toma de la página Amway del país seleccionado. Te sale es el precio al público menos el descuento de distribuidor. No cambia el precio que tú cobras.</p>'
      + '<p class="help">País activo: ' + esc(country.name) + " · Moneda " + esc(country.currency) + ".</p>"
      + (when ? '<p class="help">Última lista: ' + esc(when) + ".</p>" : "")
      + (ui.marketNote ? '<p class="help market-note">' + esc(ui.marketNote) + "</p>" : "")
      + '<button class="btn ghost market-btn" data-act="refresh-market"' + (ui.marketBusy ? " disabled" : "") + ">" + (ui.marketBusy ? busyLabel : "Actualizar precios") + "</button></section>";
  }

  function pullMarket() {
    if (ui.marketBusy) return;
    var country = currentCountry();
    var source = marketSourceFor(country.id);
    if (!source || !source.ready) {
      ui.marketNote = "Todavía no hay lista Amway lista para " + country.name + ". Hoy solo Colombia (COP) está activa.";
      toast(ui.marketNote);
      render();
      return;
    }
    ui.marketBusy = true;
    ui.marketNote = "Actualizando precios de " + country.name + "…";
    render();
    var before = db.products.length;
    fetch(source.file + "?v=" + Date.now(), { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("status");
        return res.text();
      })
      .then(function (text) {
        var start = text.indexOf("{");
        var end = text.lastIndexOf("}");
        if (start < 0 || end <= start) throw new Error("forma");
        var data = JSON.parse(text.slice(start, end + 1));
        if (!data.items || !data.items.length) throw new Error("vacia");
        window.TRIBU_MARKET = data;
        applyMarket();
        if (catalogPending) persist();
        var added = db.products.length - before;
        ui.marketNote = added > 0
          ? "Precios actualizados. Entré " + added + (added === 1 ? " producto nuevo." : " productos nuevos.")
          : "Precios actualizados.";
        toast("Precios actualizados");
      })
      .catch(function () {
        ui.marketNote = "No pude traer la lista. Revisa la conexión y vuelve a intentar.";
        toast(ui.marketNote);
      })
      .then(function () {
        ui.marketBusy = false;
        render();
      });
  }

  function phoneAccountUser() {
    return !!(cloudUser && cloudUser.email && String(cloudUser.email).indexOf("@phone.latribu365.app") >= 0);
  }

  function ownerCard() {
    var st = db.settings;
    var country = currentCountry();
    var face = st.photo && String(st.photo).indexOf("data:image") === 0
      ? '<img src="' + esc(st.photo) + '" alt="">'
      : genderIcon(st.gender);
    return '<section class="card settings-card">'
      + '<label class="settings-photo">' + face + '<input type="file" accept="image/*" data-profile-photo="pick" hidden></label>'
      + '<label class="field"><span>Nombre</span><input class="input" id="ownerName" value="' + esc(st.owner || "") + '"></label>'
      + '<label class="field"><span>Nombre del negocio</span><input class="input" id="businessName" value="' + esc(st.businessName || "") + '"></label>'
      + '<label class="field"><span>Celular</span><input class="input" id="ownerPhone" inputmode="tel" value="' + esc((currentNetPerson() && (currentNetPerson().authPhone || currentNetPerson().phone)) || st.ownerPhone || "") + '" placeholder="300 000 0000"></label>'
      + '<label class="field"><span>Contraseña del celular</span><input class="input" id="ownerPass" type="password" autocomplete="new-password"></label>'
      + payoutPickerHtml()
      + '<div class="field"><span>País</span><div class="settings-country">' + flagMark(country.id) + "<b>" + esc(country.name) + "</b></div></div>"
      + '<button class="btn primary" data-act="save-settings">Guardar</button>'
      + '<button class="btn danger" data-act="close-session">Cerrar sesión</button>'
      + "</section>";
  }

  function viewSettings() {
    return '<section class="screen plain">' + ownerCard() + "</section>";
  }

  function genderGateHtml() {
    if (!db || !sessionEntered() || (db.settings && db.settings.gender) || ui.accountOpen) return "";
    var genderPick = [
      { id: "hombre", label: "Hombre" },
      { id: "mujer", label: "Mujer" },
      { id: "nd", label: "Prefiero no decir" },
    ].map(function (g) {
      return '<button type="button" class="account-gender" data-act="gender-pick" data-id="' + g.id + '">' + genderIcon(g.id === "nd" ? "" : g.id) + "<span>" + g.label + "</span></button>";
    }).join("");
    return '<div class="pin-sheet" id="gender-sheet"><div class="pin-card" role="dialog" aria-label="Tu perfil">'
      + '<div class="account-genders">' + genderPick + "</div></div></div>";
  }

  function defaultDraft(kind, preset) {
    var d = {
      kind: kind,
      date: L.todayISO(),
      qty: "1",
      abono: "",
      payMethod: "",
      method: "",
      type: "Producto",
      arrival: "Recibida",
      paidWith: "",
      from: "Efectivo",
      to: "Cuenta bancaria",
      origin: "",
      originDetail: "",
      sacarReason: "uso",
      debtId: "",
      cashKind: "sacar",
      editOriginId: "",
      editWallet: "",
      bankId: "",
      ivaPct: "19",
      who: L.HOUSE,
      personalKind: "Gasto",
      payApply: "total",
      paySaleIds: [],
      totalTouched: false,
      ivaTouched: false,
      name: "",
      category: "",
      salePrice: "",
      publicPrice: "",
      minStock: "1",
      durationDays: "",
      photo: "",
      email: "",
      address: "",
      phone: "",
      code: "",
    };
    if (preset) Object.assign(d, preset);
    if (kind === "personal" && !d.category) d.category = "Mercado";
    if (kind === "personal" && !d.method) d.method = "Efectivo";
    if (kind === "sacar" && !d.from) d.from = "Efectivo";
    if (kind === "ingresar") {
      if (!d.to) d.to = "Cuenta bancaria";
      ensureIncomeOrigins();
      if (!d.origin) d.origin = (db.incomeOrigins[0] && db.incomeOrigins[0].name) || "Préstamo";
    }
    if (kind === "sacar" && !d.sacarReason) d.sacarReason = "uso";
    if (kind === "origen-ingreso" && d.editOriginId) {
      var ed = (db.incomeOrigins || []).filter(function (o) { return o.id === d.editOriginId; })[0];
      if (ed && !d.name) d.name = ed.name;
    }
    if (kind === "traslado") {
      if (!d.from) d.from = "Efectivo";
      if (!d.to) d.to = "Cuenta bancaria";
    }
    if (kind === "venta" && !d.editId) {
      d.payMethod = "";
    }
    if (kind === "pago" && !d.editId) {
      d.method = "";
    }
    if (kind === "compra" && !d.editId) {
      d.paidWith = "";
      d.type = "Producto";
      d.ivaPct = "0";
      if (!Array.isArray(d.buyLines) || !d.buyLines.length) d.buyLines = [createBuyLine()];
      if (!d.shipApply) d.shipApply = "No";
      if (!d.shipAmount) d.shipAmount = defaultShipAmount();
      if (d.buyPoints == null) d.buyPoints = "";
    }
    if (kind === "compra" && d.editId) {
      d.ivaPct = "0";
      if (!d.amount && d.lineNoTax) d.amount = d.lineNoTax;
      if (d.editPurchaseIds && d.editPurchaseIds.length) {
        if (!Array.isArray(d.buyLines) || !d.buyLines.length) d.buyLines = [createBuyLine()];
        if (!d.shipApply) d.shipApply = "No";
        if (!d.shipAmount) d.shipAmount = defaultShipAmount();
      }
    }
    if (kind === "venta" && !Array.isArray(d.saleLines)) d.saleLines = [createSaleLine()];
    if (kind === "venta" && d.product && !d.totalTouched) {
      var prod0 = findProduct(d.product);
      var unit0 = unitCharge(prod0, d.client);
      if (unit0 > 0) d.total = String(Math.round(unit0 * (L.num(d.qty) || 1)));
    }
    return d;
  }

  function findProduct(name) {
    return db.products.filter(function (p) { return p.name === name; })[0];
  }

  function pickButton(label, field, placeholder) {
    var value = draft[field];
    return '<button type="button" class="field pick" data-act="picker" data-which="' + field + '"><span>' + esc(label) + '</span><strong class="' + (value ? "" : "ph") + '">' + esc(value || placeholder) + "</strong></button>";
  }

  function choices(name, options, extraClass) {
    return '<div class="choices' + (extraClass ? " " + extraClass : "") + '">' + options.map(function (o) {
      return '<button type="button" class="chip ' + (draft[name] === o ? "on" : "") + '" data-act="choice" data-name="' + esc(name) + '" data-value="' + esc(o) + '">' + esc(o) + "</button>";
    }).join("") + "</div>";
  }

  function field(label, name, mode, placeholder) {
    var type = name === "date" ? "date" : (mode === "email" ? "email" : "text");
    var extra = type === "date" ? "" : ' inputmode="' + esc(mode || "text") + '"';
    return '<label class="field"><span>' + esc(label) + '</span><input class="input" data-field="' + esc(name) + '" type="' + type + '"' + extra + ' value="' + esc(draft[name] ?? "") + '" placeholder="' + esc(placeholder || "") + '"></label>';
  }

  function viewForm() {
    var kind = draft.kind;
    var body = "";
    if (kind === "producto") {
      var preview = draft.photo ? shot("", String(draft.name || "?").trim().charAt(0).toUpperCase() || "?", true, draft.photo) : "";
      body = preview + photoActions(!!draft.photo) + field("Nombre", "name", "text", "Ej. Crema dental 200 g") + field("Código", "code", "text", "Código del producto") + field("Tiempo de uso", "durationDays", "numeric", "Ej. 60");
    } else if (kind === "cliente") {
      body = contactPickButton("draft")
        + '<p class="help">Puedes elegir un contacto del celular para llenar nombre, celular y dirección.</p>'
        + field("Nombre", "name", "text", "Nombre y apellido")
        + field("Correo", "email", "email", "correo@ejemplo.com")
        + field("Dirección", "address", "text", "Barrio, calle o referencia")
        + field("Celular", "phone", "tel", "300 000 0000")
        + '<p class="help">Estos datos se usan al vender. El celular es para escribirle y el correo para enviarle información.</p>';
    } else if (kind === "venta") {
      var lines = saleLines();
      for (var li = 0; li < lines.length; li++) syncSaleLine(lines[li], li);
      var sums = saleTotals();
      var lineCards = lines.map(function (line, idx) { return saleLineCard(line, idx); }).join("");
      body = field("Fecha", "date", "text")
        + pickButton("Cliente", "client", "Elegir cliente")
        + lineCards
        + '<button type="button" class="btn ghost" data-act="sale-line-add">Agregar producto</button>'
        + moneyField("Abono o pago recibido ahora", "abono")
        + '<span class="field"><span>A qué fuente de caja llega</span></span>' + cashSourceChoices("payMethod")
        + field("Nota general de la venta", "note", "text", "Ej. parte fiada o acuerdo")
        + '<div class="preview"><div class="kv"><span>Total venta</span><strong>' + money(sums.subtotal) + '</strong></div>'
        + '<div class="kv"><span>Abono</span><strong>' + money(sums.abono) + '</strong></div><div class="kv"><span>Saldo pendiente</span><strong>' + money(sums.saldo) + '</strong></div>'
        + "</div>";
    } else if (kind === "pago") {
      var client = snap().clients.filter(function (c) { return c.name === draft.client; })[0];
      var openPays = draft.client ? openClientCharges(draft.client) : [];
      if (draft.editId) {
        var editPay0 = (db.payments || []).filter(function (p) { return p.id === draft.editId; })[0];
        var editIds0 = paymentSaleIds(editPay0);
        if (editIds0.length) {
          allocateClientPayments(draft.client).forEach(function (r) {
            if (editIds0.indexOf(r.id) >= 0 && !openPays.some(function (o) { return o.id === r.id; })) {
              openPays.push(r);
            }
          });
        }
      }
      if (!Array.isArray(draft.paySaleIds)) draft.paySaleIds = [];
      if (!draft.payApply) draft.payApply = "total";
      var selectedDue = 0;
      draft.paySaleIds.forEach(function (id) {
        var hit = openPays.filter(function (r) { return r.id === id; })[0];
        if (hit) selectedDue += hit.due;
      });
      var applyBox = '<span class="field"><span>El pago aplica a</span></span>'
        + '<div class="choices compact">'
        + '<button type="button" class="chip ' + (draft.payApply === "total" ? "on" : "") + '" data-act="choice" data-name="payApply" data-value="total">Total de la deuda</button>'
        + '<button type="button" class="chip ' + (draft.payApply === "products" ? "on" : "") + '" data-act="choice" data-name="payApply" data-value="products">Productos</button>'
        + "</div>";
      var productPick = "";
      if (draft.payApply === "products") {
        if (!draft.client) {
          productPick = '<p class="help">Primero elige el cliente.</p>';
        } else if (!openPays.length) {
          productPick = '<p class="help">No hay productos pendientes por cobrar.</p>';
        } else {
          productPick = '<div class="pay-sale-list">'
            + openPays.map(function (r) {
              var on = draft.paySaleIds.indexOf(r.id) >= 0;
              return '<button type="button" class="pay-sale-item' + (on ? " on" : "") + '" data-act="toggle-pay-sale" data-id="' + esc(r.id) + '">'
                + '<span class="pay-sale-check" aria-hidden="true"></span>'
                + '<span class="pay-sale-copy"><b>' + esc(r.product) + "</b><small>" + esc(L.formatDay(r.date)) + " · debe " + money(r.due) + "</small></span>"
                + "</button>";
            }).join("")
            + "</div>"
            + (selectedDue > 0
              ? '<p class="help">Selección: ' + money(selectedDue) + ". Puedes pagar menos como abono sobre esos productos.</p>"
              : '<p class="help">Marca los productos que está pagando o abonando.</p>');
        }
      }
      var hint = client
        ? ("Saldo actual " + money(client.balance) + "." + (draft.payApply === "total" ? " El abono se aplica a lo más antiguo primero." : ""))
        : "Elige a quién le estás recibiendo el abono o el pago.";
      body = field("Fecha", "date", "text")
        + pickButton("Cliente", "client", "Seleccionar cliente")
        + applyBox
        + productPick
        + moneyField("Monto", "amount")
        + '<span class="field"><span>A qué fuente de caja llega</span></span>' + cashSourceChoices("method")
        + field("Nota", "note", "text", "Ej. abono parcial o pago del producto")
        + '<p class="help">' + esc(hint) + "</p>";
    } else if (kind === "compra") {
      var editInvoice = !!(draft.editId && draft.editPurchaseIds && draft.editPurchaseIds.length);
      if (draft.editId && !editInvoice) {
        var editCost = parseMoney(draft.amount || draft.lineNoTax);
        var editHint = draft.type === "Envío"
          ? '<p class="help">Este registro es un flete/envío de factura. Ajusta el valor si la factura dice otro monto.</p>'
          : '<p class="help">Ajusta el valor total pagado por esta línea. Entra a bodega según la cantidad.</p>';
        var shortBuyEdit = cashShortMessage();
        body = field("Fecha", "date", "text")
          + field("No. de factura", "document", "text", "WN…")
          + pickButton("Producto", "product", "Elegir producto")
          + editHint
          + field("Cantidad", "qty", "decimal")
          + moneyField("Valor de compra", "amount")
          + '<span class="field"><span>Tipo</span></span>' + choices("type", ["Producto", "Envío", "Kit inicio", "Regalo"])
          + '<span class="field"><span>Pagado con</span></span>' + cashSourceChoices("paidWith")
          + field("Nota", "note", "text")
          + '<div class="preview"><span class="help">Total de esta línea</span><b>' + money(editCost) + "</b></div>"
          + buyPointsField()
          + '<p class="help">En el ajuste solo se pide caja si la factura aumenta. Los puntos se pueden guardar con el saldo actual de caja.</p>'
          + '<p class="err" id="cash-short"' + (shortBuyEdit ? "" : " hidden") + ">" + esc(shortBuyEdit) + "</p>";
      } else {
        var linesBuy = buyLines();
        for (var bi = 0; bi < linesBuy.length; bi++) syncBuyLine(linesBuy[bi]);
        var buySum = buyTotals();
        var shortBuy = cashShortMessage();
        var shipBlock = '<span class="field"><span>¿Cargo de envío Amway?</span></span>'
          + choices("shipApply", ["No", "Sí"])
          + (buySum.shipOn ? moneyField("Valor del envío", "shipAmount") : "");
        var buyCards = linesBuy.map(function (line, idx) { return buyLineCard(line, idx); }).join("");
        body = buyDateScanRow()
          + buyCards
          + '<button type="button" class="btn ghost" data-act="buy-line-add">Agregar producto</button>'
          + shipBlock
          + '<span class="field"><span>Pagado con</span></span>' + cashSourceChoices("paidWith")
          + field("Nota", "note", "text", "Ej. pedido web o ajuste")
          + '<div class="preview">'
          + '<div class="kv"><span>Productos sin IVA</span><strong>' + money(buySum.net) + "</strong></div>"
          + '<div class="kv"><span>IVA</span><strong>' + money(buySum.iva) + "</strong></div>"
          + '<div class="kv"><span>Productos</span><strong>' + money(buySum.products) + "</strong></div>"
          + (buySum.shipOn ? '<div class="kv"><span>Envío</span><strong>' + money(buySum.ship) + "</strong></div>" : "")
          + '<div class="kv"><span>Total factura</span><strong>' + money(buySum.total) + "</strong></div>"
          + "</div>"
          + buyPointsField()
          + (draft.editId ? '<p class="help">En el ajuste solo se pide caja si la factura aumenta. Quitar un producto se puede guardar. Agregar uno pide que alguna fuente tenga ese valor. Los puntos se pueden guardar con el saldo actual de caja.</p>' : "")
          + '<p class="err" id="cash-short"' + (shortBuy ? "" : " hidden") + ">" + esc(shortBuy) + "</p>";
      }
    } else if (kind === "consumo") {
      var rec = draft.product ? L.receivedCost(db, draft.product) : { unit: 0 };
      var prod = findProduct(draft.product) || {};
      var dealer = unitCharge(prod, L.HOUSE) || L.dealerUnit({ publicPrice: prod.publicPrice || prod.suggestedPrice, avgCost: rec.unit }, db.settings);
      var owe = dealer * (parseMoney(draft.qty) || 0);
      var stockCasa = draft.product ? productStock(draft.product) : null;
      var stockCasaNote = draft.product
        ? (stockCasa <= 0 ? '<p class="err">Sin stock para consumir.</p>' : '<p class="help">En bodega: ' + trimNum(stockCasa) + ".</p>")
        : "";
      body = field("Fecha", "date", "text") + pickButton("Producto", "product", "Elegir producto con stock") + field("Cantidad", "qty", "decimal") + field("Nota", "note", "text") + stockCasaNote + '<div class="preview"><span class="help">Autoconsumo quedará debiendo</span><b>' + money(owe) + "</b></div>";
    } else if (kind === "personal") {
      body = field("Fecha", "date", "text") + '<span class="field"><span>Es un</span></span>' + choices("personalKind", ["Gasto", "Ingreso"]) + field("Valor", "amount", "decimal") + '<span class="field"><span>De dónde</span></span>' + choices("method", ["Efectivo", "Cuenta bancaria"], "compact") + '<span class="field"><span>Categoría</span></span>' + choices("category", ["Mercado", "Transporte", "Servicios", "Casa", "Salud", "Ahorro", "Otro"]) + field("Nota", "note", "text");
    } else if (kind === "sacar") {
      var shortSacar = cashShortMessage();
      var openDebts = (db.debts || []).filter(function (d) { return !d.paid && L.num(d.amount) > 0; });
      var debtPick = "";
      if (draft.sacarReason === "prestamo") {
        if (!openDebts.length) {
          debtPick = '<p class="help">No hay préstamos pendientes anotados. Primero registra un ingreso por préstamo.</p>';
        } else {
          debtPick = '<span class="field"><span>Préstamo a pagar</span></span><div class="choices compact">'
            + openDebts.map(function (d) {
              return '<button type="button" class="chip ' + (draft.debtId === d.id ? "on" : "") + '" data-act="choice" data-name="debtId" data-value="' + esc(d.id) + '">' + esc(d.name) + " · " + money(d.amount) + "</button>";
            }).join("") + "</div>";
        }
      }
      body = field("Fecha", "date", "text")
        + moneyField("Valor a sacar", "amount")
        + '<span class="field"><span>De qué fuente</span></span>' + cashSourceChoices("from")
        + '<span class="field"><span>Para qué sale</span></span>'
        + '<div class="choices compact">'
        + '<button type="button" class="chip ' + (draft.sacarReason === "uso" ? "on" : "") + '" data-act="choice" data-name="sacarReason" data-value="uso">Uso personal u otro</button>'
        + '<button type="button" class="chip ' + (draft.sacarReason === "prestamo" ? "on" : "") + '" data-act="choice" data-name="sacarReason" data-value="prestamo">Pagar préstamo</button>'
        + "</div>"
        + debtPick
        + field("Nota", "note", "text", "Ej. mercado, transporte o cuota del préstamo")
        + '<p class="err" id="cash-short"' + (shortSacar ? "" : " hidden") + ">" + esc(shortSacar) + "</p>";
    } else if (kind === "traslado") {
      if (draft.from === draft.to) {
        var altTo = L.walletNames(db).filter(function (n) { return n !== draft.from; })[0] || "Cuenta bancaria";
        draft.to = altTo;
      }
      var shortMove = cashShortMessage();
      body = field("Fecha", "date", "text")
        + moneyField("Valor a trasladar", "amount")
        + '<span class="field"><span>Desde</span></span>' + cashSourceChoices("from")
        + '<span class="field"><span>Hacia</span></span>' + cashSourceChoices("to")
        + field("Nota", "note", "text", "Ej. consigné efectivo o retiré del banco")
        + '<p class="err" id="cash-short"' + (shortMove ? "" : " hidden") + ">" + esc(shortMove) + "</p>";
    } else if (kind === "ingresar") {
      body = field("Fecha", "date", "text")
        + moneyField("Valor a ingresar", "amount")
        + '<span class="field"><span>A qué fuente de caja llega</span></span>' + cashSourceChoices("to")
        + '<span class="field"><span>De dónde proviene el dinero</span></span>' + incomeOriginChoices()
        + (originIsLoan(draft.origin) ? field("¿A quién le pediste prestado?", "originDetail", "text", "Ej. banco, familiar o socio") : "")
        + field("Nota", "note", "text", "Ej. para reponer stock o capital de trabajo");
    } else if (kind === "caja-fuente") {
      body = bankPickerHtml()
        + (draft.editWallet
          ? '<p class="help">Saldo actual en caja: ' + money(walletBalance(draft.editWallet)) + ". El nombre queda igual al banco o billetera que elijas.</p>"
          : '<p class="help">Se suma a la caja del negocio con saldo en cero. Elige el banco o billetera.</p>');
    } else if (kind === "origen-ingreso") {
      var editing = draft.editOriginId
        ? (db.incomeOrigins || []).filter(function (o) { return o.id === draft.editOriginId; })[0]
        : null;
      body = field(editing ? "Nuevo nombre" : "Nombre del origen", "name", "text", "Ej. Trabajo, premio, socio")
        + (editing ? '<p class="help">Así se verá al ingresar dinero. Puedes poner Trabajo, Premio, Socio, etc.</p>' : '<p class="help">Quedará disponible al ingresar dinero a la caja.</p>');
    } else if (kind === "deuda") {
      body = field("A quién le debes", "name", "text") + field("Valor que falta", "amount", "decimal") + field("Plazo o cuota", "note", "text", "Ej. cuota de 200.000");
    } else if (kind === "fuente") {
      body = field("De dónde salió", "name", "text") + field("Valor", "amount", "decimal");
    }
    var shortBlock = !!cashShortMessage() && (kind === "compra" || ((kind === "sacar" || kind === "traslado") && !draft.editId));
    var saveLabel = (draft.editId || draft.editWallet || draft.editOriginId) ? "Guardar ajuste" : "Guardar";
    return '<section class="screen plain"><form id="entry">' + body + '<p class="err" id="form-error">' + esc(ui.error || "") + '</p><button class="btn primary" type="submit"' + (shortBlock ? " disabled" : "") + ">" + saveLabel + "</button></form></section>";
  }

  function viewPicker() {
    var which = route().which;
    var linePick = /^lineProduct:(\d+)$/.exec(String(which || ""));
    var buyPick = /^buyProduct:(\d+)$/.exec(String(which || ""));
    var lineIdx = linePick ? Number(linePick[1]) : -1;
    var productPick = which === "product" || !!linePick || !!buyPick;
    var q = (ui.q || "").toLowerCase();
    var rows = "";
    if (which === "client") {
      var onlyOwing = !!(draft && draft.kind === "pago");
      var forQuote = !!(draft && draft.kind === "cotizar");
      var snapClients = snap().clients || [];
      var names = (db.clients || []).map(function (c) { return c.name; }).filter(function (n) {
        if (!onlyOwing) return true;
        var owing = snapClients.filter(function (x) { return x.name === n; })[0];
        return !!(owing && owing.balance > 0.5);
      });
      rows = names.filter(function (n) {
        var label = clientLabel(n).toLowerCase();
        return !q || n.toLowerCase().indexOf(q) >= 0 || label.indexOf(q) >= 0;
      }).map(function (n) {
        var c = snapClients.filter(function (x) { return x.name === n; })[0];
        var extra = [c && c.phone, c && c.balance > 0.5 ? "Debe " + money(c.balance) : "Al día"].filter(Boolean).join(" · ");
        return '<button type="button" class="row" data-act="pick" data-value="' + esc(n) + '"><span><span class="t">' + esc(clientLabel(n)) + '</span><span class="d">' + esc(extra) + "</span></span></button>";
      }).join("");
      if (!names.length) {
        rows = onlyOwing
          ? '<p class="help">Nadie debe ahora. Cuando un cliente tenga saldo, aparece aquí.</p>'
          : '<p class="help">Todavía no hay clientes. Crea el primero con nombre, correo, dirección y celular.</p>';
      } else if (onlyOwing) {
        rows = '<p class="help">Solo clientes que deben.</p>' + rows;
      } else if (forQuote) {
        rows = '<p class="help">Elige el cliente de la cotización.</p>' + rows;
      }
      if (!onlyOwing) {
        rows += '<button type="button" class="btn ghost" data-act="create-base" data-kind="cliente">Crear cliente</button>';
      }
    } else {
      var s = snap();
      var selling = draft && (draft.kind === "venta" || draft.kind === "consumo");
      var buying = draft && draft.kind === "compra";
      var quoting = isQuoteDraft();
      var list = sortBySold(s.items).filter(function (it) {
        if (selling && productPick && !buyPick) {
          var left = lineIdx >= 0 ? lineStockRemaining(it.name, lineIdx) : L.num(it.stock);
          if (!(left > 0)) return false;
        }
        var prod = findProduct(it.name) || {};
        var blob = it.name + " " + (prod.code || "") + " " + (it.category || "") + " " + (prod.item || "");
        return !q || textMatch(blob, q);
      });
      rows = list.map(function (it) {
        var prod = findProduct(it.name) || {};
        var leftQty = lineIdx >= 0 ? lineStockRemaining(it.name, lineIdx) : L.num(it.stock);
        var stockBit = quoting
          ? (prod.suggestedPrice
            ? ("Te sale " + money(entrepreneurPrice(prod.suggestedPrice)) + " · Público " + money(prod.suggestedPrice))
            : "Sin precio público")
          : (buying
            ? (it.status === "Sin compras" ? "Sin stock aún" : trimNum(it.stock) + " en bodega")
            : trimNum(leftQty) + " disponibles");
        var priceBit = "";
        if (!quoting && prod.suggestedPrice) priceBit = "Te sale " + money(entrepreneurPrice(prod.suggestedPrice)) + " · Público " + money(prod.suggestedPrice);
        var detail = quoting
          ? [prod.code, it.category, stockBit].filter(Boolean).join(" · ")
          : [prod.code, it.category, stockBit, priceBit].filter(Boolean).join(" · ");
        var letter = String(it.name || "?").trim().charAt(0).toUpperCase();
        var tag = !quoting && (it.status === "Agotado" || it.status === "Por acabarse") ? pill(it.status) : "";
        return '<button type="button" class="row person" data-act="pick" data-value="' + esc(it.name) + '">' + shot(prod.code, letter, false, prod.photo) + '<span><span class="t">' + esc(it.name) + '</span><span class="d">' + esc(detail) + "</span></span>" + tag + "</button>";
      }).join("");
      if (!list.length) {
        rows = selling
          ? '<p class="help">No hay productos con stock. Registra una compra primero.</p>'
          : '<p class="help">Todavía no hay productos creados. Créalo en Productos y después elígelo aquí.</p>';
      } else if (quoting) {
        rows = '<p class="help">Elige productos para la cotización. Puedes ajustar el precio al público.</p>' + rows;
      } else if (selling) {
        rows = '<p class="help">Solo con stock, primero los más vendidos.</p>' + rows;
      } else if (buying) {
        rows = '<p class="help">Productos creados. Al guardar la compra, suman al stock.</p>' + rows;
      }
      rows += '<button type="button" class="btn ghost" data-act="create-base" data-kind="producto">Crear producto</button>';
    }
    return '<section class="screen plain"><label class="field"><span>Buscar</span><input class="search" id="q" value="' + esc(ui.q || "") + '" placeholder="Escribe para filtrar"></label><section class="card list-card">' + rows + "</section></section>";
  }

  function viewMove() {
    var r = route();
    var m = movements().filter(function (x) { return x.bucket === r.bucket && x.id === r.id; })[0]
      || cashLedger().filter(function (x) { return x.bucket === r.bucket && x.id === r.id; })[0];
    if (!m) return '<section class="screen plain"><p>Ese registro ya no está.</p></section>';
    var tone = m.tone || moveTone(m.kind, m.bucket);
    var canAdjust = !!draftFromMove(m);
    var warn = m.legacy ? "Este movimiento vino del Excel. Si lo ajustas o lo quitas, cambian los saldos y el inventario." : "Al ajustar se actualizan las cuentas y el stock. Si lo eliminas, se quita del historial.";
    return '<section class="screen plain"><article class="hero-card move-hero tone-' + tone + '"><p class="kicker">' + esc(m.kind) + '</p><h2>' + money(m.amount) + '</h2><p>' + esc(m.title) + '</p><p class="help">' + esc(L.formatLong(m.date)) + " · " + esc(m.detail) + '</p></article><section class="card"><p class="help">' + esc(warn) + "</p>"
      + (canAdjust ? '<button class="btn primary" data-act="adjust-move" data-bucket="' + esc(m.bucket) + '" data-id="' + esc(m.id) + '">Ajustar</button>' : "")
      + '<button class="btn danger" data-act="delete" data-bucket="' + esc(m.bucket) + '" data-id="' + esc(m.id) + '">Eliminar registro</button></section></section>';
  }

  var LEAD_GOAL_PLANES = [
    {
      id: "short",
      title: "Corto plazo",
      sub: "Meta del próximo mes",
      items: [
        { key: "plans", label: "Cuántos planes darás", kind: "num" },
        { key: "auspPers", label: "Auspicios personales", kind: "num" },
        { key: "auspGroup", label: "Auspicios grupales", kind: "num" },
        { key: "linesSem", label: "Líneas en el próximo Seminario", kind: "num" },
        { key: "totalSem", label: "Total del grupo en el próximo Seminario", kind: "num" },
        { key: "pvPers", label: "PVs personales", kind: "num" },
        { key: "pvGroup", label: "PVs grupales", kind: "num" },
        { key: "people815", label: "Personas dando 8 o 15 planes", kind: "num" },
      ],
      notes: [
        { key: "reward", label: "Recompensa por alcanzar la meta del mes" },
      ],
    },
    {
      id: "mid",
      title: "Mediano plazo",
      sub: "Para la próxima Convención",
      items: [
        { key: "pin", label: "Cuál pin tendrás: BI 10+, BC 20+ o BC 3x10", kind: "text" },
        { key: "linesConv", label: "Líneas en la próxima Convención", kind: "num" },
        { key: "totalConv", label: "Total del grupo en la próxima Convención", kind: "num" },
        { key: "front3", label: "Frontales facturando más del 3%", kind: "num" },
        { key: "people815", label: "Personas dando 8 o 15 planes", kind: "num" },
      ],
      notes: [
        { key: "needToDo", label: "Qué necesitas hacer para que esto suceda" },
      ],
    },
    {
      id: "long",
      title: "Largo plazo",
      sub: "Aproximadamente en 12 meses",
      items: [
        { key: "pin", label: "Nivel o Pin que deseas alcanzar", kind: "text" },
        { key: "income", label: "Ingresos mensuales que deseas tener", kind: "num" },
      ],
      notes: [
        { key: "meaning", label: "Qué significaría para ti alcanzar este logro" },
        { key: "reward", label: "Recompensa por alcanzar esta meta" },
      ],
    },
  ];

  function emptyLeadItem() {
    return { goal: "", now: "", due: "", done: false };
  }

  function ensureLeadItem(row, key) {
    if (!row[key] || typeof row[key] !== "object") row[key] = emptyLeadItem();
    if (row[key].goal == null) row[key].goal = "";
    if (row[key].now == null) row[key].now = "";
    if (row[key].due == null) row[key].due = "";
    row[key].done = !!row[key].done;
    return row[key];
  }

  function addMonthsISO(iso, months) {
    var p = String(iso || L.todayISO()).split("-");
    var y = Number(p[0]);
    var m = Number(p[1]) + Number(months || 0);
    var day = Number(p[2]);
    while (m > 12) { m -= 12; y += 1; }
    var last = new Date(y, m, 0).getDate();
    if (day > last) day = last;
    return y + "-" + String(m).padStart(2, "0") + "-" + String(day).padStart(2, "0");
  }

  function leadDueMonths(planId) {
    if (planId === "short") return 1;
    if (planId === "mid") return 4;
    return 12;
  }

  function leadDueMax(planId) {
    return addMonthsISO(L.todayISO(), leadDueMonths(planId));
  }

  function clampLeadDue(planId, due) {
    var value = String(due || "").trim();
    if (!value) return "";
    var today = L.todayISO();
    var max = leadDueMax(planId);
    if (value < today) return today;
    if (value > max) return max;
    return value;
  }

  function leadDueHint(planId) {
    if (planId === "short") return "Máximo un mes.";
    if (planId === "mid") return "Máximo 4 meses.";
    return "Máximo 12 meses.";
  }

  function ensureLeadGoals() {
    db.leadGoals = db.leadGoals && typeof db.leadGoals === "object" ? db.leadGoals : {};
    LEAD_GOAL_PLANES.forEach(function (plan) {
      var row = db.leadGoals[plan.id];
      if (!row || typeof row !== "object") row = {};
      db.leadGoals[plan.id] = row;
      if (row.due == null) row.due = "";
      if (row.lastReview == null) row.lastReview = "";
      plan.items.forEach(function (it) { ensureLeadItem(row, it.key); });
      (plan.notes || []).forEach(function (note) {
        if (row[note.key] == null) row[note.key] = "";
      });
    });
    LEAD_GOAL_PLANES.forEach(function (plan) {
      db.leadGoals[plan.id].due = clampLeadDue(plan.id, db.leadGoals[plan.id].due);
    });
    return db.leadGoals;
  }

  function parseLeadNum(raw) {
    var t = String(raw ?? "").trim().replace(/\s/g, "");
    if (!t) return null;
    if (t.indexOf(",") >= 0) t = t.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
    var n = Number(t);
    return Number.isFinite(n) ? n : null;
  }

  function persistLeadSoon() {
    clearTimeout(leadSaveTimer);
    leadSaveTimer = setTimeout(function () { persist(); }, 450);
  }

  function leadItemHasGoal(item, kind) {
    if (!item) return false;
    if (kind === "text") return !!String(item.goal || "").trim();
    return parseLeadNum(item.goal) != null;
  }

  function leadItemReached(item, kind) {
    if (!item) return false;
    if (item.done) return true;
    if (!leadItemHasGoal(item, kind)) return false;
    if (kind === "text") {
      var goal = foldSearch(item.goal);
      var now = foldSearch(item.now);
      return !!(goal && now && goal === now);
    }
    var target = parseLeadNum(item.goal);
    var current = parseLeadNum(item.now);
    if (target == null || current == null) return false;
    return current >= target;
  }

  function leadItemDue(item, planDue) {
    return planDue || "";
  }

  function leadItemPct(item, kind) {
    if (!leadItemHasGoal(item, kind)) return null;
    if (kind === "text") return leadItemReached(item, kind) ? 100 : 0;
    var target = parseLeadNum(item.goal);
    var current = parseLeadNum(item.now);
    if (target == null) return null;
    if (target <= 0) return current && current > 0 ? 100 : 0;
    if (current == null) return 0;
    return Math.max(0, Math.min(100, Math.round((current / target) * 100)));
  }

  function leadItemStatus(item, kind, planDue, today) {
    if (!leadItemHasGoal(item, kind)) return { id: "empty", label: "Sin meta", tone: "mute" };
    if (leadItemReached(item, kind)) return { id: "done", label: "Alcanzada", tone: "good" };
    var due = leadItemDue(item, planDue);
    if (due && today > due) return { id: "miss", label: "No alcanzada a la fecha", tone: "bad" };
    if (due && today === due) return { id: "due", label: "Vence hoy", tone: "warn" };
    return { id: "track", label: "En seguimiento", tone: "warn" };
  }

  function leadPlanSummary(plan, today) {
    ensureLeadGoals();
    var row = db.leadGoals[plan.id];
    var set = 0;
    var done = 0;
    var miss = 0;
    var pctSum = 0;
    plan.items.forEach(function (it) {
      var item = row[it.key];
      if (!leadItemHasGoal(item, it.kind)) return;
      set += 1;
      var pct = leadItemPct(item, it.kind);
      pctSum += pct == null ? 0 : pct;
      var st = leadItemStatus(item, it.kind, row.due, today);
      if (st.id === "done") done += 1;
      if (st.id === "miss") miss += 1;
    });
    var pct = set ? Math.round(pctSum / set) : 0;
    var status = { id: "empty", label: "Sin metas", tone: "mute" };
    if (set && pct >= 100) status = { id: "done", label: "Alcanzada", tone: "good" };
    else if (miss) status = { id: "miss", label: "No alcanzada a la fecha", tone: "bad" };
    else if (set && row.due && today === row.due) status = { id: "due", label: "Vence hoy", tone: "warn" };
    else if (set) status = { id: "track", label: "En seguimiento", tone: "warn" };
    return { set: set, done: done, miss: miss, pct: pct, status: status, row: row };
  }

  function leadPctBar(pct, label) {
    var n = Math.max(0, Math.min(100, Number(pct) || 0));
    return '<div class="lead-pct"><div class="lead-pct-top"><span>' + esc(label) + "</span><b>" + n + "%</b></div>"
      + '<div class="lead-pct-bar" aria-hidden="true"><i style="width:' + n + '%"></i></div></div>';
  }

  function leadGoalField(planId, item, field, label, type) {
    var row = db.leadGoals[planId][item.key] || emptyLeadItem();
    var extra = type === "date" ? "" : (item.kind === "num" ? ' inputmode="decimal"' : "");
    return '<label class="field lead-goal-field"><span>' + esc(label) + '</span><input class="input" data-lead-goal="' + esc(planId + "." + item.key + "." + field) + '" type="' + (type || "text") + '"' + extra + ' value="' + esc(row[field] || "") + '"></label>';
  }

  function monthKey(iso) {
    return String(iso || L.todayISO()).slice(0, 7);
  }

  function monthLabel(ym) {
    var p = String(ym || "").split("-");
    var months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    if (p.length < 2) return ym || "";
    return months[Number(p[1]) - 1] + " " + p[0];
  }

  function normalizeAmwayCode(value) {
    return String(value || "").trim().replace(/\s+/g, "").toUpperCase();
  }

  function netCodeTaken(code, exceptId) {
    var want = normalizeAmwayCode(code);
    if (!want) return false;
    return netPeople().some(function (p) {
      if (!p || p.id === exceptId) return false;
      return normalizeAmwayCode(p.amwayCode || p.invite) === want;
    });
  }

  function netRootPersonId() {
    return (db.network && (db.network.rootId || db.network.diamondId)) || "admin";
  }

  function readNetId() {
    try { return localStorage.getItem(NET_KEY) || ""; }
    catch (e) { return ""; }
  }

  function writeNetId(id) {
    try { localStorage.setItem(NET_KEY, id || ""); }
    catch (e) {}
  }

  function netPeople() {
    return (db && db.network && Array.isArray(db.network.people)) ? db.network.people : [];
  }

  function netPerson(id) {
    return netPeople().filter(function (p) { return p && p.id === id; })[0] || null;
  }

  function netChildren(id) {
    return netPeople().filter(function (p) { return p && p.sponsorId === id; });
  }

  function netDescendants(id) {
    var out = [];
    netChildren(id).forEach(function (child) {
      out.push(child);
      netDescendants(child.id).forEach(function (row) { out.push(row); });
    });
    return out;
  }

  function currentNetPerson() {
    var id = portalPassed ? viewerPersonId() : readNetId();
    if (!id || id === "admin") return isNetAdmin() ? netPerson(netRootPersonId()) : null;
    return netPerson(id);
  }

  function isNetAdmin() {
    return isAdmin() && (!readNetId() || readNetId() === "admin");
  }

  function purchaseMonthPoints(ym) {
    var seen = {};
    var total = 0;
    (db.purchases || []).forEach(function (p) {
      if (!p || monthKey(p.date) !== ym) return;
      var key = purchaseGroupKey(p);
      if (seen[key]) return;
      seen[key] = true;
      var pts = purchaseGroupPoints(purchasesGroupedWith(p));
      var n = parseLeadNum(pts);
      if (n) total += n;
    });
    return Math.round(total * 100) / 100;
  }

  function purchaseHistoryMonths() {
    var have = {};
    (db.purchases || []).forEach(function (p) {
      if (p && p.date) have[monthKey(p.date)] = true;
    });
    return Object.keys(have).sort().reverse();
  }

  function bonusForPv(pv) {
    var n = Number(pv) || 0;
    for (var i = 0; i < BONUS_PV.length; i++) {
      if (n >= BONUS_PV[i].pv) return BONUS_PV[i];
    }
    return { pv: 0, pct: 0 };
  }

  function nextBonus(pv) {
    var n = Number(pv) || 0;
    for (var i = BONUS_PV.length - 1; i >= 0; i--) {
      if (n < BONUS_PV[i].pv) return BONUS_PV[i];
    }
    return null;
  }

  function ensureAdminRoot() {
    ensureNetworkSoft();
    var root = netPerson("admin");
    if (!root) {
      root = {
        id: "admin",
        name: (db.settings && db.settings.owner) || "Administrador",
        phone: (db.settings && db.settings.ownerPhone) || "",
        amwayCode: normalizeAmwayCode(db.settings && db.settings.amwayCode),
        invite: "",
        sponsorId: "",
        status: "active",
        root: true,
        diamond: false,
        monthPoints: {},
        leadGoals: {},
        streak: 0,
      };
      db.network.people.unshift(root);
    }
    root.root = true;
    root.status = "active";
    root.sponsorId = "";
    root.diamond = false;
    if (db.settings) {
      if (db.settings.owner) root.name = db.settings.owner;
      if (db.settings.ownerPhone) root.phone = db.settings.ownerPhone;
      if (db.settings.amwayCode) root.amwayCode = normalizeAmwayCode(db.settings.amwayCode);
    }
    db.network.people.forEach(function (p) {
      if (!p || p.id === "admin") return;
      if (!p.sponsorId) p.sponsorId = "admin";
      p.root = false;
      p.diamond = false;
    });
    db.network.rootId = "admin";
    db.network.diamondId = "admin";
    return root;
  }

  function ensureNetwork() {
    db.network = db.network && typeof db.network === "object" ? db.network : {};
    if (!Array.isArray(db.network.people)) db.network.people = [];
    if (db.network.diamondId == null) db.network.diamondId = "";
    if (db.network.rootId == null) db.network.rootId = "";
    ensureAdminRoot();
    db.network.people.forEach(function (p) {
      if (!p) return;
      p.name = p.name || "";
      p.phone = p.phone || "";
      p.amwayCode = normalizeAmwayCode(p.amwayCode);
      p.sponsorId = p.id === "admin" ? "" : (p.sponsorId || "admin");
      p.invite = p.amwayCode || p.invite || "";
      p.authUid = p.authUid || "";
      p.authEmail = p.authEmail || "";
      p.authPhone = p.authPhone || "";
      p.authLoginEmail = p.authLoginEmail || "";
      p.authPhoneAt = Number(p.authPhoneAt) || 0;
      p.authUids = mergeIdList(p.authUids, p.authUid);
      p.authEmails = mergeIdList(p.authEmails, p.authEmail);
      if (!p.authLoginEmail && p.authPhone && window.AvanzaCloud && window.AvanzaCloud.phoneEmail) {
        p.authLoginEmail = window.AvanzaCloud.phoneEmail(p.authPhone);
      }
      p.gender = p.gender || "";
      p.photo = p.photo || "";
      p.status = p.id === "admin" || p.status !== "invited" ? "active" : "invited";
      p.monthPoints = p.monthPoints && typeof p.monthPoints === "object" ? p.monthPoints : {};
      p.leadGoals = p.leadGoals && typeof p.leadGoals === "object" ? p.leadGoals : {};
      p.streak = Number(p.streak) || 0;
    });
    syncNetworkStats();
    return db.network;
  }

  function booksOwnerId() {
    ensureNetworkSoft();
    return db.network.rootId || db.network.diamondId || "admin";
  }

  function ensureNetworkSoft() {
    db.network = db.network && typeof db.network === "object" ? db.network : {};
    if (!Array.isArray(db.network.people)) db.network.people = [];
    if (db.network.diamondId == null) db.network.diamondId = "";
    if (db.network.rootId == null) db.network.rootId = "";
  }

  function syncNetworkStats() {
    if (!db || !db.network) return;
    guardMemberIdentity();
    var owner = currentNetPerson();
    var targetId = owner ? owner.id : (isNetAdmin() ? netRootPersonId() : "");
    var personRow = targetId ? netPerson(targetId) : null;
    if (!personRow) return;
    repairKnownMemberIdentity(personRow);
    var nextGoals = clone(db.leadGoals || {});
    if (leadGoalCount({ leadGoals: nextGoals }) || !leadGoalCount({ leadGoals: personRow.leadGoals || {} })) {
      personRow.leadGoals = nextGoals;
    }
    var nextStreak = eduStreak(L.todayISO());
    if (Object.keys(db.checkins || {}).length || !(Number(personRow.streak) > 0)) personRow.streak = nextStreak;
    if (db.settings.gender) personRow.gender = db.settings.gender;
    isolateAccountPhoto();
    if (db.settings.photo) personRow.photo = db.settings.photo;
    else if (personRow.id !== "admin") personRow.photo = personRow.photo && personRow.photo !== ((netPerson("admin") || {}).photo || "") ? personRow.photo : "";
    var admin = adminIdentity();
    var leakedName = personRow.id !== "admin" && admin.owner && db.settings.owner === admin.owner && (personRow.profileName || personRow.name) && (personRow.profileName || personRow.name) !== admin.owner;
    var leakedBiz = personRow.id !== "admin" && admin.businessName && db.settings.businessName === admin.businessName && personRow.businessName && personRow.businessName !== admin.businessName;
    if (db.settings.owner && !leakedName) {
      personRow.profileName = db.settings.owner;
      personRow.name = db.settings.owner;
    }
    if (db.settings.businessName && !leakedBiz) personRow.businessName = db.settings.businessName;
    if (db.settings.country) personRow.country = db.settings.country;
    if (personRow.checkins) delete personRow.checkins;
    var months = purchaseHistoryMonths();
    months.push(monthKey(L.todayISO()));
    months.forEach(function (ym) {
      personRow.monthPoints[ym] = purchaseMonthPoints(ym);
    });
  }

  function personMonthPoints(person, ym) {
    if (!person) return 0;
    var booksId = booksOwnerId();
    var me = currentNetPerson();
    if (person.id === booksId && (isNetAdmin() || (me && me.id === person.id))) return purchaseMonthPoints(ym);
    if (me && me.id === person.id) return purchaseMonthPoints(ym);
    return Number(person.monthPoints && person.monthPoints[ym]) || 0;
  }

  function personGroupPoints(person, ym) {
    if (!person) return 0;
    var total = personMonthPoints(person, ym);
    netDescendants(person.id).forEach(function (row) {
      total += personMonthPoints(row, ym);
    });
    return Math.round(total * 100) / 100;
  }

  function personGoalPct(person) {
    if (!person) return 0;
    var goals = person.leadGoals;
    var me = currentNetPerson();
    if ((isNetAdmin() && person.id === netRootPersonId()) || (me && me.id === person.id)) goals = db.leadGoals;
    if (!goals || typeof goals !== "object") return 0;
    var sum = 0;
    var n = 0;
    LEAD_GOAL_PLANES.forEach(function (plan) {
      var row = goals[plan.id] || {};
      var set = 0;
      var pctSum = 0;
      plan.items.forEach(function (it) {
        var item = row[it.key];
        if (!leadItemHasGoal(item, it.kind)) return;
        set += 1;
        var pct = leadItemPct(item, it.kind);
        pctSum += pct == null ? 0 : pct;
      });
      if (set) {
        sum += Math.round(pctSum / set);
        n += 1;
      }
    });
    return n ? Math.round(sum / n) : 0;
  }

  function personStreak(person) {
    if (!person) return 0;
    var me = currentNetPerson();
    if ((isNetAdmin() && person.id === netRootPersonId()) || (me && me.id === person.id)) return eduStreak(L.todayISO());
    if (person.checkins && typeof person.checkins === "object") {
      return L.streakCount(person.checkins, L.todayISO(), function (iso) {
        var c = person.checkins[iso] || {};
        return !!(c.quoteSeen && c.passageDone && c.audioDone);
      });
    }
    return Number(person.streak) || 0;
  }

  function netRootId() {
    var me = currentNetPerson();
    if (me) return me.id;
    if (isNetAdmin()) return netRootPersonId();
    return "";
  }

  function canLinkEntrepreneur(sponsorId) {
    var sponsor = netPerson(sponsorId);
    if (!sponsor || sponsor.status !== "active") return false;
    var me = currentNetPerson();
    return !!(me && me.id === sponsorId && me.status === "active");
  }

  function netNeedsInvite() {
    return false;
  }

  function viewNetInvite() {
    return '<div class="shell"><header class="topband"><div class="brand"><div class="mark" aria-hidden="true"></div><div><strong>Network TwentyOne (N21)</strong><small>Acceso a la red</small></div></div></header>'
      + '<section class="screen"><article class="hero-card"><p class="kicker">Acceso</p><h2>Entra con tu código de empresario Amway</h2>'
      + '<p class="help">Ese código lo registra quien te vinculó. La sesión por correo queda para más adelante.</p>'
      + '<label class="field"><span>Código de empresario Amway</span><input class="input" id="net-invite" value="" placeholder="Código" autocapitalize="characters"></label>'
      + '<p class="err">' + esc(ui.leadInviteNote || "") + "</p>"
      + '<button type="button" class="btn primary" data-act="net-invite-ok">Entrar a la red</button>'
      + '<button type="button" class="btn ghost" data-act="net-admin-enter">Soy el administrador</button>'
      + "</article></section></div>";
  }

  function netPersonCard(person, gen) {
    var ym = monthKey(L.todayISO());
    var streak = personStreak(person);
    var goals = personGoalPct(person);
    var personal = personMonthPoints(person, ym);
    var group = personGroupPoints(person, ym);
    var kids = netChildren(person.id);
    var open = ui.leadNetOpen === person.id;
    var bits = [];
    if (streak > 0) bits.push('<span class="net-chip fire" aria-label="' + streak + (streak === 1 ? " día de racha" : " días de racha") + '"><span class="net-fire" aria-hidden="true">🔥</span>' + streak + "</span>");
    if (goals > 0) bits.push('<span class="net-chip">Metas ' + goals + "%</span>");
    bits.push('<span class="net-chip">PV ' + formatBuyPoints(personal) + "</span>");
    bits.push('<span class="net-chip group">Grupo ' + formatBuyPoints(group) + "</span>");
    var add = "";
    if (open) {
      var codeLine = person.amwayCode
        ? '<p class="help">Código de empresario: <b>' + esc(person.amwayCode) + "</b></p>"
        : (person.invite ? '<p class="help">Código para entrar: <b>' + esc(person.invite) + "</b></p>" : "");
      add = '<div class="net-add">' + codeLine + "</div>";
    }
    var kidsHtml = kids.map(function (child) { return netPersonCard(child, gen + 1); }).join("");
    var role = (person.root || person.id === "admin") ? "Principal" : (gen <= 0 ? "Tú" : ("Generación " + gen));
    return '<article class="net-node gen-' + Math.min(gen, 6) + '">'
      + '<button type="button" class="net-person" data-act="net-open" data-id="' + esc(person.id) + '">'
      + personAvatarHtml(person)
      + '<span class="net-copy"><b>' + esc(person.name || "Sin nombre") + "</b>"
      + "<small>" + role + (person.status === "invited" ? " · espera registro" : "") + "</small>"
      + '<span class="net-chips">' + bits.join("") + "</span></span>"
      + "</button>"
      + add
      + (kidsHtml ? '<div class="net-kids">' + kidsHtml + "</div>" : "")
      + "</article>";
  }

  function viewLead() {
    ensureLeadGoals();
    ensureNetwork();
    var today = L.todayISO();
    var ym = monthKey(today);
    var root = netPerson(netRootId());
    var groupPv = root ? personGroupPoints(root, ym) : purchaseMonthPoints(ym);
    var bonus = bonusForPv(groupPv);
    var netNote = root
      ? ((root.name || "Tu red") + " · " + netDescendants(root.id).length + " debajo de ti")
      : "Aún no hay red";
    var cards = LEAD_GOAL_PLANES.map(function (plan) {
      var sum = leadPlanSummary(plan, today);
      var note = sum.set
        ? (sum.pct + "% de la meta · " + sum.done + " de " + sum.set + " submetas")
        : "Aún no hay metas escritas";
      if (sum.row.due) note += " · " + eduShortDate(sum.row.due);
      return '<span class="lead-goal-mini"><b>' + esc(plan.title) + "</b><small>" + esc(note) + "</small>" + (sum.set ? leadPctBar(sum.pct, "Avance") : "") + "</span>";
    }).join("");
    return '<section class="screen flat lead-day">'
      + '<h2 class="day-title">Liderazgo</h2>'
      + '<p class="help lead-intro">Primero estableces tus metas. Ese es el ejemplo para el grupo.</p>'
      + '<div class="lead-stack">'
      + '<article class="lead-card">'
      + '<button type="button" class="lead-card-head" data-act="push" data-to="lead-goals">'
      + '<span class="lead-ico ico-metas">' + icon("target") + "</span>"
      + "<b>Metas</b>"
      + '<span class="lead-card-go" aria-hidden="true">›</span>'
      + "</button>"
      + '<div class="lead-card-preview">' + cards + "</div>"
      + "</article>"
      + '<article class="lead-card">'
      + '<button type="button" class="lead-card-head" data-act="push" data-to="lead-net">'
      + '<span class="lead-ico ico-red">' + icon("tree") + "</span>"
      + "<b>Red</b>"
      + '<span class="lead-card-go" aria-hidden="true">›</span>'
      + "</button>"
      + '<div class="lead-card-preview"><span class="lead-goal-mini"><b>Tu organización</b><small>' + esc(netNote) + "</small></span></div>"
      + "</article>"
      + '<article class="lead-card">'
      + '<button type="button" class="lead-card-head" data-act="push" data-to="lead-points">'
      + '<span class="lead-ico ico-puntos">' + icon("coin") + "</span>"
      + "<b>Puntos</b>"
      + '<span class="lead-card-go" aria-hidden="true">›</span>'
      + "</button>"
      + '<div class="lead-card-preview"><span class="lead-goal-mini"><b>' + esc(monthLabel(ym)) + "</b><small>Grupo " + esc(formatBuyPoints(groupPv)) + " PV · " + bonus.pct + "%</small>" + leadPctBar(bonus.pct ? Math.min(100, Math.round(groupPv / 10000 * 100)) : Math.min(100, Math.round(groupPv / 300 * 100)), "Camino al 21%") + "</span></div>"
      + "</article>"
      + "</div>"
      + "</section>";
  }

  function stampAuthPhone(person) {
    if (!person) return;
    person.authPhoneAt = Date.now();
  }

  function rememberLoginSecret(password, person) {
    var pass = String(password || "");
    if (pass.length < 6 || !cloudUser || cloudUser.isAnonymous) return Promise.resolve();
    if (!window.AvanzaCloud || !window.AvanzaCloud.saveLoginSecret) return Promise.resolve();
    return window.AvanzaCloud.saveLoginSecret(cloudUser.uid, {
      password: pass,
      personId: (person && person.id) || readNetId() || "",
      email: cloudUser.email || "",
    }).catch(function () {});
  }

  function phonePassDefault(phone) {
    var digits = String(phoneE164(phone) || phone || "").replace(/\D+/g, "");
    if (digits.indexOf("57") === 0 && digits.length >= 12) return digits.slice(-10);
    return digits;
  }

  function isGmailAddress(email) {
    var value = String(email || "").trim().toLowerCase();
    return value.indexOf("@gmail.com") > 0 || value.indexOf("@googlemail.com") > 0;
  }

  function rememberAuth(person, user) {
    if (!person || !user) return;
    person.authUids = mergeIdList(person.authUids, person.authUid, user.uid);
    if (!person.authUid) person.authUid = user.uid;
    if (user.email && String(user.email).indexOf("@phone.latribu365.app") < 0) {
      person.authEmail = person.authEmail || user.email;
      person.authEmails = mergeIdList(person.authEmails, person.authEmail, user.email);
    }
    if (user.email && String(user.email).indexOf("@phone.latribu365.app") >= 0) {
      person.authLoginEmail = user.email;
    }
  }

  function personHasUid(person, uid) {
    if (!person || !uid) return false;
    if (person.authUid === uid) return true;
    return Array.isArray(person.authUids) && person.authUids.indexOf(uid) >= 0;
  }

  function accountUsuario(person) {
    if (!person) return "";
    if (person.id === "admin") return person.authPhone || ADMIN_PHONE;
    if (person.authPhone) return person.authPhone;
    if (person.phone) return phoneE164(person.phone) || person.phone;
    if (person.authEmail && String(person.authEmail).indexOf("@phone.latribu365.app") < 0) return person.authEmail;
    return "";
  }

  function accountIsGmail(person) {
    var email = person && person.authEmail ? String(person.authEmail) : "";
    return !!(email && email.indexOf("@phone.latribu365.app") < 0);
  }

  function accountHasPhoneLogin(person) {
    if (!person) return false;
    if (person.id === "admin") return true;
    return !!(person.authUid && (person.authPhone || person.phone || person.authLoginEmail));
  }

  function savedAccountPass(personId) {
    var row = ui.adminCuentas && ui.adminCuentas[personId];
    return row && row.password ? String(row.password) : "";
  }

  function loadAdminCuentas() {
    if (!window.AvanzaCloud || !window.AvanzaCloud.loadAdminCuentas) return Promise.resolve();
    ui.adminCuentasBusy = true;
    var secretsJob = window.AvanzaCloud.loadLoginSecrets
      ? window.AvanzaCloud.loadLoginSecrets().catch(function () { return {}; })
      : Promise.resolve({});
    return Promise.all([window.AvanzaCloud.loadAdminCuentas(), secretsJob]).then(function (pack) {
      ui.adminCuentas = pack[0] || {};
      var secrets = pack[1] || {};
      netPeople().forEach(function (person) {
        if (!person) return;
        var current = ui.adminCuentas[person.id] || {};
        if (current.password) return;
        var ids = mergeIdList(person.authUids, person.authUid);
        for (var i = 0; i < ids.length; i++) {
          var secret = secrets[ids[i]];
          if (secret && secret.password) {
            ui.adminCuentas[person.id] = { usuario: current.usuario || accountUsuario(person), password: String(secret.password) };
            break;
          }
        }
      });
      ui.adminCuentasBusy = false;
    }).catch(function () {
      ui.adminCuentasBusy = false;
    });
  }

  function adminAccountCard(person, gen) {
    var ym = monthKey(L.todayISO());
    var streak = personStreak(person);
    var personal = personMonthPoints(person, ym);
    var group = personGroupPoints(person, ym);
    var kids = netChildren(person.id);
    var open = ui.adminAccountId === person.id;
      var usuario = accountUsuario(person);
      var userValue = open && ui.adminCuentaUserDraft != null ? ui.adminCuentaUserDraft : (usuario || "");
      var passDraft = open && ui.adminCuentaPassDraft != null ? ui.adminCuentaPassDraft : "";
      var bits = [];
    if (streak > 0) bits.push('<span class="net-chip fire" aria-label="' + streak + (streak === 1 ? " día de racha" : " días de racha") + '"><span class="net-fire" aria-hidden="true">🔥</span>' + streak + "</span>");
    bits.push('<span class="net-chip">PV ' + formatBuyPoints(personal) + "</span>");
    bits.push('<span class="net-chip group">Grupo ' + formatBuyPoints(group) + "</span>");
    var detail = "";
    if (open) {
      var passNow = savedAccountPass(person.id);
      var gmail = accountIsGmail(person);
      var phoneLogin = accountHasPhoneLogin(person);
      detail = '<div class="admin-cuenta">'
        + '<label class="field"><span>Usuario</span><input class="input" id="admin-cuenta-user" value="' + esc(userValue) + '" placeholder="Celular"></label>'
        + '<button type="button" class="btn primary" data-act="admin-cuenta-user" data-id="' + esc(person.id) + '">Guardar usuario</button>'
        + (gmail ? '<p class="help">Gmail: ' + esc(person.authEmail) + "</p>" : "")
        + (phoneLogin
          ? ('<label class="field"><span>Contraseña</span><input class="input admin-cuenta-pass" value="' + esc(passNow || "") + '" placeholder="' + (passNow ? "" : "Aún no hay una clave guardada aquí") + '" readonly></label>'
            + '<label class="field"><span>Nueva contraseña</span><input class="input" id="admin-cuenta-pass" type="text" autocomplete="off" placeholder="Mínimo 6 caracteres" value="' + esc(passDraft) + '"></label>'
            + '<button type="button" class="btn primary" data-act="admin-cuenta-save" data-id="' + esc(person.id) + '">Ajustar contraseña</button>'
            + '<button type="button" class="btn primary" data-act="admin-cuenta-restore" data-id="' + esc(person.id) + '">Restaurar acceso</button>'
            + '<p class="help">Si olvidó el usuario o la contraseña, restaura el acceso. El usuario de arriba es el celular con el que entra.</p>')
          : '<p class="help">Todavía no creó la cuenta. Restaura el acceso con el celular.</p>'
            + '<button type="button" class="btn primary" data-act="admin-cuenta-restore" data-id="' + esc(person.id) + '">Restaurar acceso</button>')
        + (ui.adminCuentaNote ? '<p class="help">' + esc(ui.adminCuentaNote) + "</p>" : "")
        + "</div>";
    }
    var kidsHtml = kids.map(function (child) { return adminAccountCard(child, gen + 1); }).join("");
    var role = (person.root || person.id === "admin") ? "Principal" : ("Generación " + gen);
    return '<article class="net-node gen-' + Math.min(gen, 6) + '">'
      + '<button type="button" class="net-person" data-act="admin-cuenta-open" data-id="' + esc(person.id) + '">'
      + personAvatarHtml(person)
      + '<span class="net-copy"><b>' + esc(person.name || "Sin nombre") + "</b>"
      + "<small>" + role + (person.status === "invited" ? " · espera registro" : "") + (usuario ? " · " + esc(usuario) : "") + "</small>"
      + '<span class="net-chips">' + bits.join("") + "</span></span>"
      + "</button>"
      + detail
      + (kidsHtml ? '<div class="net-kids">' + kidsHtml + "</div>" : "")
      + "</article>";
  }

  function viewAdminCuentas() {
    ensureNetwork();
    var root = netPerson("admin") || netPerson(netRootPersonId());
    var tree = root
      ? '<div class="net-tree">' + adminAccountCard(root, 0) + "</div>"
      : '<p class="help">Aún no hay cuentas en la red.</p>';
    return '<p class="help">La misma red, con racha, puntos, usuario y contraseña.</p>' + tree;
  }

  function viewAdminIngresos() {
    ensureNetwork();
    var waiting = netPeople().filter(function (person) {
      return person && person.id !== "admin" && person.status === "invited" && !person.authUid;
    });
    var waitingHtml = waiting.map(function (person) {
      var sponsor = netPerson(person.sponsorId);
      return '<article class="card admin-solicitud">'
        + "<b>" + esc(person.name || "Sin nombre") + "</b>"
        + "<small>Código " + esc(person.amwayCode || "") + "</small>"
        + "<small>Debajo de " + esc((sponsor && (sponsor.name || sponsor.profileName)) || "la red") + " · espera crear la cuenta</small>"
        + "</article>";
    }).join("") || '<p class="help">Nadie está esperando crear la cuenta.</p>';
    return '<p class="help">Quien invita te avisa por WhatsApp. Aquí habilitas el código Amway y dejas a la persona debajo de quien la invitó. Después ella crea la cuenta solo con su código.</p>'
      + '<article class="card">'
      + '<h3>Habilitar acceso</h3>'
      + '<label class="field"><span>Nombre</span><input class="input" id="admin-ingreso-name" placeholder="Nombre de la empresaria"></label>'
      + '<label class="field"><span>Código Amway</span><input class="input" id="admin-ingreso-code" placeholder="Código" autocapitalize="characters"></label>'
      + '<label class="field"><span>Código de quien invita</span><input class="input" id="admin-ingreso-sponsor" placeholder="Código" autocapitalize="characters"></label>'
      + '<label class="field"><span>Celular</span><input class="input" id="admin-ingreso-phone" inputmode="tel" placeholder="300 000 0000"></label>'
      + (ui.adminSolicitudNote ? '<p class="err">' + esc(ui.adminSolicitudNote) + "</p>" : "")
      + '<button type="button" class="btn primary" data-act="admin-ingreso-ok">Habilitar acceso</button>'
      + "</article>"
      + '<h3 class="shop-label">Esperan crear la cuenta (' + waiting.length + ")</h3>"
      + waitingHtml;
  }

  function viewLeadNet() {
    var missingRoot = !netPerson("admin");
    ensureNetwork();
    if (missingRoot && isNetAdmin()) persist();
    var root = netPerson(netRootId());
    var tree = root
      ? '<div class="net-tree">' + netPersonCard(root, 0) + "</div>"
      : '<p class="help">Aquí ves solo lo que está debajo de ti.</p>';
    return '<section class="screen plain lead-net">'
      + '<p class="help">Ves tu red hacia abajo. Para ingresar a alguien nuevo, avísale al administrador por WhatsApp. Cuando habilite el código Amway, esa persona ya puede crear la cuenta.</p>'
      + tree
      + "</section>";
  }

  function viewLeadPoints() {
    ensureNetwork();
    var ym = monthKey(L.todayISO());
    var root = netPerson(netRootId());
    var personal = root ? personMonthPoints(root, ym) : purchaseMonthPoints(ym);
    var group = root ? personGroupPoints(root, ym) : personal;
    var bonus = bonusForPv(group);
    var next = nextBonus(group);
    var months = {};
    purchaseHistoryMonths().forEach(function (key) { months[key] = true; });
    netPeople().forEach(function (p) {
      Object.keys(p.monthPoints || {}).forEach(function (key) { months[key] = true; });
    });
    months[ym] = true;
    var history = Object.keys(months).sort().reverse().map(function (key) {
      var g = root ? personGroupPoints(root, key) : purchaseMonthPoints(key);
      var b = bonusForPv(g);
      var p = root ? personMonthPoints(root, key) : purchaseMonthPoints(key);
      return '<div class="kv"><span>' + esc(monthLabel(key)) + "</span><strong>" + esc(formatBuyPoints(g)) + " PV · " + b.pct + "%</strong></div>"
        + '<p class="help">Personales ' + esc(formatBuyPoints(p)) + " · grupales " + esc(formatBuyPoints(g)) + "</p>";
    }).join("");
    var table = BONUS_PV.slice().reverse().map(function (row) {
      var on = bonus.pct === row.pct ? " on" : "";
      return '<div class="bonus-row' + on + '"><span>' + row.pv.toLocaleString("es-CO") + " PV grupales</span><b>" + row.pct + "%</b></div>";
    }).join("");
    return '<section class="screen plain lead-points">'
      + '<article class="hero-card"><p class="kicker">' + esc(monthLabel(ym)) + "</p>"
      + "<h2>" + bonus.pct + "%</h2>"
      + "<p>Según los puntos grupales de este mes.</p>"
      + '<p class="help">Los puntos van del 1 al último día del mes. El mes nuevo empieza en cero.</p></article>'
      + '<section class="card"><div class="kv"><span>Puntos personales</span><strong>' + esc(formatBuyPoints(personal)) + " PV</strong></div>"
      + '<div class="kv"><span>Puntos grupales</span><strong>' + esc(formatBuyPoints(group)) + " PV</strong></div>"
      + (next ? leadPctBar(Math.min(100, Math.round(group / next.pv * 100)), "Hacia " + next.pct + "% · " + next.pv.toLocaleString("es-CO") + " PV") : leadPctBar(100, "Nivel 21%"))
      + "</section>"
      + '<section class="card"><h3>Tabla de bonificación</h3>' + table + "</section>"
      + '<section class="card"><h3>Histórico de meses</h3>' + history + "</section>"
      + "</section>";
  }

  function viewLeadGoals() {
    ensureLeadGoals();
    var today = L.todayISO();
    var blocks = LEAD_GOAL_PLANES.map(function (plan) {
      var sum = leadPlanSummary(plan, today);
      var open = ui.leadExpand === plan.id;
      var body = "";
      if (open) {
        var itemsHtml = plan.items.map(function (it) {
          var item = sum.row[it.key];
          var st = leadItemStatus(item, it.kind, sum.row.due, today);
          var pct = leadItemPct(item, it.kind);
          var mark = it.kind === "text"
            ? '<button type="button" class="lead-goal-mark' + (item.done || st.id === "done" ? " on" : "") + '" data-act="lead-goal-done" data-plan="' + esc(plan.id) + '" data-key="' + esc(it.key) + '">' + (item.done || st.id === "done" ? "Alcanzada" : "Marcar alcanzada") + "</button>"
            : "";
          return '<article class="lead-goal-item">'
            + '<div class="lead-goal-item-top"><b>' + esc(it.label) + '</b><span class="pill ' + st.tone + '">' + esc(st.label) + "</span></div>"
            + '<div class="lead-goal-grid">'
            + leadGoalField(plan.id, it, "goal", "Meta")
            + leadGoalField(plan.id, it, "now", "Avance")
            + "</div>"
            + (pct == null ? "" : leadPctBar(pct, "Avance de esta submeta"))
            + mark
            + "</article>";
        }).join("");
        var notes = (plan.notes || []).map(function (note) {
          return '<label class="field"><span>' + esc(note.label) + '</span><textarea class="input" data-lead-note="' + esc(plan.id + "." + note.key) + '">' + esc(sum.row[note.key] || "") + "</textarea></label>";
        }).join("");
        var review = sum.row.lastReview
          ? "Última revisión: " + L.formatLong(sum.row.lastReview)
          : "Todavía no hay una revisión guardada.";
        var dueField = '<label class="field"><span>Fecha prevista de este plazo</span><input class="input" type="date" data-lead-due="' + esc(plan.id) + '" min="' + esc(today) + '" max="' + esc(leadDueMax(plan.id)) + '" value="' + esc(sum.row.due || "") + '"></label><p class="help lead-due-hint">' + esc(leadDueHint(plan.id)) + "</p>";
        body = '<div class="lead-card-body">'
          + dueField
          + leadPctBar(sum.pct, "Avance hacia la meta de " + plan.title.toLowerCase())
          + itemsHtml
          + notes
          + '<p class="help">' + esc(review) + "</p>"
          + '<button type="button" class="btn primary" data-act="lead-review" data-plan="' + esc(plan.id) + '">Guardar revisión</button>'
          + "</div>";
      }
      var meta = sum.set ? (sum.pct + "% · " + sum.status.label) : sum.status.label;
      if (sum.row.due) meta += " · " + eduShortDate(sum.row.due);
      return '<article class="lead-card' + (open ? " open" : "") + '">'
        + '<button type="button" class="lead-card-head" data-act="lead-expand" data-which="' + esc(plan.id) + '">'
        + '<span class="lead-ico ico-' + esc(plan.id) + '">' + icon(plan.id === "long" ? "gem" : plan.id === "mid" ? "calendar" : "target") + "</span>"
        + "<span class=\"lead-card-copy\"><b>" + esc(plan.title) + "</b><small>" + esc(plan.sub + " · " + meta) + "</small></span>"
        + '<span class="pill ' + sum.status.tone + '">' + esc(sum.status.label) + "</span>"
        + "</button>"
        + body
        + "</article>";
    }).join("");
    var totals = LEAD_GOAL_PLANES.map(function (plan) {
      var sum = leadPlanSummary(plan, today);
      return leadPctBar(sum.pct, "Meta alcanzada · " + plan.title);
    }).join("");
    return '<section class="screen plain lead-goals">'
      + '<p class="help">Cada plazo tiene una fecha general y submetas. El avance de cada submeta suma al porcentaje de la meta de corto, mediano y largo plazo.</p>'
      + '<div class="lead-stack">' + blocks + "</div>"
      + '<section class="lead-totals"><h3>Porcentaje de meta alcanzada</h3>' + totals + "</section>"
      + "</section>";
  }

  function pullLeadField(el) {
    if (!el || !el.dataset) return false;
    ensureLeadGoals();
    if (el.dataset.leadGoal) {
      var parts = String(el.dataset.leadGoal).split(".");
      if (parts.length !== 3 || !db.leadGoals[parts[0]]) return false;
      var item = ensureLeadItem(db.leadGoals[parts[0]], parts[1]);
      item[parts[2]] = el.value;
      return true;
    }
    if (el.dataset.leadNote) {
      var note = String(el.dataset.leadNote).split(".");
      if (note.length !== 2 || !db.leadGoals[note[0]]) return false;
      db.leadGoals[note[0]][note[1]] = el.value;
      return true;
    }
    if (el.dataset.leadDue) {
      if (!db.leadGoals[el.dataset.leadDue]) return false;
      var nextDue = clampLeadDue(el.dataset.leadDue, el.value);
      if (el.value && nextDue !== el.value) {
        el.value = nextDue;
        toast(leadDueHint(el.dataset.leadDue));
      }
      db.leadGoals[el.dataset.leadDue].due = nextDue;
      return true;
    }
    return false;
  }

  function view() {
    var r = route();
    if (r.name === "home") {
      stack[stack.length - 1] = { name: "history" };
      return viewHistory();
    }
    if (r.name === "register") return viewRegister();
    if (r.name === "money") {
      ui.histMode = "caja";
      stack[stack.length - 1] = { name: "history" };
      return viewHistory();
    }
    if (r.name === "caja-cobrar") return viewCajaCobrar();
    if (r.name === "caja-deudas") return viewCajaDeudas();
    if (r.name === "caja-movimientos") return viewCajaMovimientos();
    if (r.name === "caja-registros") return viewCajaRegistros();
    if (r.name === "inventory") return viewInventory();
    if (r.name === "catalog") return viewCatalog();
    if (r.name === "product") return viewProduct();
    if (r.name === "clients") return viewClients();
    if (r.name === "client") return viewClient();
    if (r.name === "quote") return viewQuote();
    if (r.name === "agenda") return viewAgenda();
    if (r.name === "day") return viewDay();
    if (r.name === "lead") return viewLead();
    if (r.name === "lead-goals") return viewLeadGoals();
    if (r.name === "lead-net") return viewLeadNet();
    if (r.name === "lead-points") return viewLeadPoints();
    if (r.name === "admin") return viewAdmin();
    if (r.name === "settings") return viewSettings();
    if (r.name === "history") return viewHistory();
    if (r.name === "form") return viewForm();
    if (r.name === "ingreso-pick") return viewIngresoPick();
    if (r.name === "picker") return viewPicker();
    if (r.name === "move") return viewMove();
    return viewHome();
  }

  function currentCountry() {
    var id = (db && db.settings && db.settings.country) || "CO";
    for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].id === id) return COUNTRIES[i];
    return COUNTRIES[0];
  }

  function sessionEntered() {
    return portalPassed;
  }

  var SESSION_KEY = "n21-session";
  var SESSION_IDLE_MS = 60 * 60 * 1000;
  var sessionResumeBusy = false;
  var sessionWriteAt = 0;
  var sessionWatchOn = false;

  function readSessionMark() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); }
    catch (e) { return null; }
  }
  function writeSessionMark(entered) {
    var prev = readSessionMark() || {};
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        at: Date.now(),
        entered: entered == null ? !!prev.entered : !!entered,
      }));
    } catch (e) {}
  }
  function clearSessionMark() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  }
  function sessionAgeMs() {
    var mark = readSessionMark();
    if (!mark || !mark.at) return Infinity;
    return Date.now() - Number(mark.at);
  }
  function sessionFresh() {
    var mark = readSessionMark();
    return !!(mark && mark.entered && sessionAgeMs() < SESSION_IDLE_MS);
  }
  function sessionExpired() {
    var mark = readSessionMark();
    return !!(mark && mark.at && sessionAgeMs() >= SESSION_IDLE_MS);
  }
  function noteSessionActivity() {
    if (!portalPassed) return;
    var now = Date.now();
    if (now - sessionWriteAt < 10000) return;
    sessionWriteAt = now;
    writeSessionMark(true);
  }
  function closeUserSession() {
    portalPassed = false;
    clearSessionMark();
    writeNetId("");
    window.__n21BoundPersonId = "";
    window.__n21PersonalBook = null;
    window.__n21BookLoadFailed = false;
    window.__n21BookNeedsReplace = false;
    writePendingAmway("");
    ui.accountOpen = false;
    ui.accountBusy = false;
    ui.accountNote = "";
    resetPayoutUi();
    loginError = "";
    stack = [{ name: "day" }];
    var finish = function () {
      cloudUser = null;
      render();
    };
    if (window.AvanzaCloud && window.AvanzaCloud.signOut) {
      window.AvanzaCloud.signOut().then(finish).catch(finish);
      return;
    }
    finish();
  }
  function closeIdleSession() {
    portalPassed = false;
    clearSessionMark();
    writeNetId("");
    window.__n21BoundPersonId = "";
    window.__n21PersonalBook = null;
    window.__n21BookLoadFailed = false;
    window.__n21BookNeedsReplace = false;
    resetPayoutUi();
    cloudUser = null;
    loginError = "La sesión se cerró por inactividad.";
    if (window.AvanzaCloud && window.AvanzaCloud.signOut) {
      window.AvanzaCloud.signOut().catch(function () {});
    }
    render();
  }
  function resumeFreshSession() {
    if (!sessionFresh()) return Promise.resolve(false);
    if (cloudUser && !cloudUser.isAnonymous && isPhoneAuthUser(cloudUser)) {
      portalPassed = true;
      return Promise.resolve(true);
    }
    clearSessionMark();
    portalPassed = false;
    return Promise.resolve(false);
  }
  function startSessionWatch() {
    if (sessionWatchOn) return;
    sessionWatchOn = true;
    ["pointerdown", "pointermove", "keydown", "touchstart", "scroll", "wheel"].forEach(function (name) {
      window.addEventListener(name, noteSessionActivity, { passive: true });
    });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") checkIdleSession();
      if (document.visibilityState === "visible") retryPendingCloudSave();
    });
    setInterval(checkIdleSession, 30000);
  }
  function checkIdleSession() {
    if (!portalPassed && !sessionFresh()) return;
    if (sessionExpired() || (portalPassed && !sessionFresh() && readSessionMark())) closeIdleSession();
  }

  function flagMark(id) {
    var art = {
      AR: '<rect width="32" height="32" fill="#74ACDF"/><rect y="10.6" width="32" height="10.8" fill="#fff"/><circle cx="16" cy="16" r="3.1" fill="#F6B40E"/>',
      BO: '<rect width="32" height="10.7" fill="#D52B1E"/><rect y="10.7" width="32" height="10.6" fill="#F9E300"/><rect y="21.3" width="32" height="10.7" fill="#007934"/>',
      BR: '<rect width="32" height="32" fill="#009C3B"/><polygon points="16,4 29,16 16,28 3,16" fill="#FFDF00"/><circle cx="16" cy="16" r="5.4" fill="#002776"/>',
      CL: '<rect width="32" height="16" fill="#fff"/><rect y="16" width="32" height="16" fill="#D52B1E"/><rect width="12" height="16" fill="#0039A6"/><polygon fill="#fff" points="6,3.2 7.1,6.2 10.3,6.2 7.7,8 8.7,11 6,9.2 3.3,11 4.3,8 1.7,6.2 4.9,6.2"/>',
      CO: '<rect width="32" height="16" fill="#FCD116"/><rect y="16" width="32" height="8" fill="#003893"/><rect y="24" width="32" height="8" fill="#CE1126"/>',
      CR: '<rect width="32" height="32" fill="#002B7F"/><rect y="6.4" width="32" height="19.2" fill="#fff"/><rect y="11.2" width="32" height="9.6" fill="#CE1126"/>',
      EC: '<rect width="32" height="16" fill="#FFD100"/><rect y="16" width="32" height="8" fill="#034EA2"/><rect y="24" width="32" height="8" fill="#ED1C24"/><circle cx="16" cy="17" r="3.2" fill="#fff"/>',
      SV: '<rect width="32" height="32" fill="#0F47AF"/><rect y="10" width="32" height="12" fill="#fff"/><circle cx="16" cy="16" r="3" fill="#F9C31A"/>',
      GT: '<rect width="10.7" height="32" fill="#4997D0"/><rect x="10.7" width="10.6" height="32" fill="#fff"/><rect x="21.3" width="10.7" height="32" fill="#4997D0"/>',
      HN: '<rect width="32" height="32" fill="#0073CF"/><rect y="10" width="32" height="12" fill="#fff"/><circle cx="12" cy="16" r="1.15" fill="#0073CF"/><circle cx="16" cy="16" r="1.15" fill="#0073CF"/><circle cx="20" cy="16" r="1.15" fill="#0073CF"/>',
      MX: '<rect width="10.7" height="32" fill="#006847"/><rect x="10.7" width="10.6" height="32" fill="#fff"/><rect x="21.3" width="10.7" height="32" fill="#CE1126"/><circle cx="16" cy="16" r="2.3" fill="#C4A35A"/>',
      NI: '<rect width="32" height="32" fill="#0067C6"/><rect y="10" width="32" height="12" fill="#fff"/><circle cx="16" cy="16" r="3" fill="#0067C6"/>',
      PA: '<rect width="16" height="16" fill="#fff"/><rect x="16" width="16" height="16" fill="#DA121A"/><rect y="16" width="16" height="16" fill="#072357"/><rect x="16" y="16" width="16" height="16" fill="#fff"/><circle cx="8" cy="8" r="2.2" fill="#072357"/><circle cx="24" cy="24" r="2.2" fill="#DA121A"/>',
      PY: '<rect width="32" height="10.7" fill="#D52B1E"/><rect y="10.7" width="32" height="10.6" fill="#fff"/><rect y="21.3" width="32" height="10.7" fill="#0038A8"/><circle cx="16" cy="16" r="2.5" fill="#FCD116"/>',
      PE: '<rect width="10.7" height="32" fill="#D91023"/><rect x="10.7" width="10.6" height="32" fill="#fff"/><rect x="21.3" width="10.7" height="32" fill="#D91023"/>',
      DO: '<rect width="14" height="14" fill="#002D62"/><rect x="18" width="14" height="14" fill="#CE1126"/><rect y="18" width="14" height="14" fill="#CE1126"/><rect x="18" y="18" width="14" height="14" fill="#002D62"/><rect x="13" width="6" height="32" fill="#fff"/><rect y="13" width="32" height="6" fill="#fff"/>',
      UY: '<rect width="32" height="32" fill="#fff"/><rect y="4" width="32" height="3.2" fill="#0038A8"/><rect y="10.4" width="32" height="3.2" fill="#0038A8"/><rect y="16.8" width="32" height="3.2" fill="#0038A8"/><rect y="23.2" width="32" height="3.2" fill="#0038A8"/><rect width="14" height="14" fill="#fff"/><circle cx="7" cy="7" r="3.1" fill="#F5C518"/>',
    };
    return '<svg class="flag" viewBox="0 0 32 32" aria-hidden="true">' + (art[id] || art.CO) + "</svg>";
  }

  function tribeArt(name) {
    var art = {
      flame: '<path fill="#FF6A00" d="M17 1.5c1.2 6.2 8.2 8.4 8.2 15.2 0 6.2-4.2 11.3-9.2 11.3S6.6 22.9 6.6 16.7c0-3.4 1.8-5.6 3.4-7.6.1 3.2 1.8 4.8 3.4 4.6C12.4 8.2 13.6 4.2 17 1.5z"/><path fill="#FFE082" d="M16.2 13.5c1.1 3.1 4.2 4.2 4 7.2-.2 2.6-2.4 4.6-5 4.2-2.2-.3-3.8-2.2-3.6-4.4.2-1.6 1-2.6 1.8-3.4-.1 1.4.7 2.2 1.4 2 .1-2 .4-3.4 1.4-5.6z"/>',
      pie: '<circle cx="16" cy="16" r="13" fill="#3B82F6"/><path fill="#FFD23A" d="M16 16 L16 3 A13 13 0 0 1 28.2 20.2 Z"/><path fill="#FF5D73" d="M16 16 L28.2 20.2 A13 13 0 0 1 8 26.2 Z"/>',
      cash: '<rect x="4" y="14" width="24" height="11" rx="2" fill="#9AE6B8"/><rect x="4" y="10" width="24" height="11" rx="2" fill="#4ADE80"/><rect x="4" y="6" width="24" height="11" rx="2" fill="#16A34A"/><circle cx="16" cy="11.5" r="3.2" fill="#FDE68A"/><rect x="8" y="9.8" width="4" height="1.4" rx=".7" fill="#fff" opacity=".7"/>',
      wallet: '<rect x="3" y="11" width="26" height="15" rx="3.5" fill="#FF8A3D"/><path fill="#FFC46B" d="M3 15c3-3.2 8-5 13-5h8c2.2 0 4 1.2 5 3v2H3z"/><rect x="19" y="16" width="9" height="7" rx="2" fill="#FFF7ED"/><circle cx="23.5" cy="19.5" r="1.4" fill="#FF8A3D"/>',
      box: '<path fill="#F6C453" d="M4 13 16 6 28 13 16 20 Z"/><path fill="#E08A10" d="M4 13 V24 L16 31 V20 Z"/><path fill="#FFE08A" d="M28 13 V24 L16 31 V20 Z"/><path fill="#C2410C" d="M16 20 V31" stroke="#C2410C" stroke-width="1.2"/>',
      hand: '<rect x="8" y="3" width="17" height="11" rx="1.8" fill="#22C55E" transform="rotate(-16 16.5 8.5)"/><circle cx="13" cy="8" r="1.3" fill="#DCFCE7"/><path fill="#F4C3A4" d="M5 18.2c.4-3 2.8-5 5.4-5h9.2c3 0 5.4 2.2 5.6 5.2.3 3.4-1.8 6.6-5.8 7.8-2.8 1-6.8 1-9.4-.6-3.2-1.8-5.4-4.6-5-7.4z"/><path fill="#E7B090" d="M10 16.5v6M14.5 15.8v7M19 16.2v6"/>',
    };
    return '<svg class="art' + (name === "flame" ? " live-flame" : "") + '" viewBox="0 0 32 32" aria-hidden="true">' + art[name] + "</svg>";
  }

  function moteField() {
    var bits = "";
    var i;
    for (i = 0; i < 10; i++) {
      var x = (i * 37 + 11) % 100;
      var delay = (i * 1.8).toFixed(2);
      var dur = (24 + (i % 4) * 6).toFixed(2);
      var drift = (i % 2 ? 1 : -1) * (8 + (i % 3) * 5);
      var size = i % 4 === 0 ? 3 : 2;
      bits += '<i class="mote" style="--x:' + x + '%;--d:-' + delay + 's;--dur:' + dur + 's;--drift:' + drift + 'px;--s:' + size + 'px"></i>';
    }
    return '<div class="motes" aria-hidden="true">' + bits + "</div>";
  }

  function stopNet() {
    if (netFrame) cancelAnimationFrame(netFrame);
    netFrame = 0;
  }

  function stopRim() {
    if (rimFrame) cancelAnimationFrame(rimFrame);
    rimFrame = 0;
  }

  function stopPortalFx() {
    stopNet();
    stopRim();
  }

  function startRim() {
    if (rimFrame) cancelAnimationFrame(rimFrame);
    rimFrame = 0;
    var canvas = document.getElementById("rim");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var particles = [];
    var bursts = [];
    var sizedW = 0;
    var sizedH = 0;
    var viewW = 320;
    var viewH = 240;
    var hitCanvas = document.createElement("canvas");
    var hitCtx = hitCanvas.getContext("2d", { willReadFrequently: true });
    var hitReady = false;
    var hitBox = { x: 0, y: 0, w: 1, h: 1, cx: 0, cy: 0 };

    function logoEl() {
      return document.querySelector(".gate-n21");
    }

    function refreshHitMask(w, h) {
      hitReady = false;
      var logo = logoEl();
      var parent = canvas.parentElement;
      if (!logo || !parent) return;
      var pr = parent.getBoundingClientRect();
      var lr = logo.getBoundingClientRect();
      var pad = 14; // incluye el anillo neón/fumante
      var x = Math.max(0, Math.floor(lr.left - pr.left) - pad);
      var y = Math.max(0, Math.floor(lr.top - pr.top) - pad);
      var lw = Math.max(1, Math.ceil(lr.width) + pad * 2);
      var lh = Math.max(1, Math.ceil(lr.height) + pad * 2);
      hitBox = { x: x, y: y, w: lw, h: lh, cx: x + lw * 0.5, cy: y + lh * 0.5 };
      hitCanvas.width = lw;
      hitCanvas.height = lh;
      hitCtx.clearRect(0, 0, lw, lh);
      // Círculo del logo: destellos explotan al tocar el borde neón.
      var rcx = lw * 0.5;
      var rcy = lh * 0.5;
      var rr = Math.min(lw, lh) * 0.5 - 2;
      hitCtx.fillStyle = "#fff";
      hitCtx.strokeStyle = "#fff";
      hitCtx.lineWidth = Math.max(14, pad + 4);
      hitCtx.beginPath();
      hitCtx.arc(rcx, rcy, rr, 0, Math.PI * 2);
      hitCtx.fill();
      hitCtx.beginPath();
      hitCtx.arc(rcx, rcy, rr + 1, 0, Math.PI * 2);
      hitCtx.stroke();
      hitReady = true;
    }

    function sampleHit(ox, oy) {
      if (!hitReady) return 0;
      var lx = Math.floor(ox - hitBox.x);
      var ly = Math.floor(oy - hitBox.y);
      if (lx < 1 || ly < 1 || lx >= hitBox.w - 1 || ly >= hitBox.h - 1) return 0;
      var data = hitCtx.getImageData(lx - 1, ly - 1, 3, 3).data;
      var solid = 0;
      var edge = false;
      var i;
      for (i = 0; i < 9; i++) {
        var a = data[i * 4 + 3];
        if (a > 40) solid += 1;
        else edge = true;
      }
      if (solid <= 0) return 0;
      if (solid < 9 || edge) return 1;
      return 2;
    }

    function makeParticle(w, h, startPull) {
      var jitter = 10 + Math.random() * 22;
      var side = Math.random();
      var x0;
      var y0;
      if (side < 0.25) { x0 = Math.random() * w; y0 = Math.random() * jitter; }
      else if (side < 0.5) { x0 = Math.random() * w; y0 = h - Math.random() * jitter; }
      else if (side < 0.75) { x0 = Math.random() * jitter; y0 = Math.random() * h; }
      else { x0 = w - Math.random() * jitter; y0 = Math.random() * h; }
      return {
        x0: x0,
        y0: y0,
        pull: startPull == null ? Math.random() * 0.65 : startPull,
        speed: 0.003 + Math.random() * 0.005,
        size: 1.3 + Math.random() * 3.2,
        bright: 0.5 + Math.random() * 0.5,
        wobble: (Math.random() - 0.5) * 26,
        hit: false
      };
    }

    function spawnBurst(x, y) {
      var n = 8 + Math.floor(Math.random() * 6);
      var i;
      for (i = 0; i < n; i++) {
        var ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
        var spd = 1.3 + Math.random() * 2.8;
        bursts.push({
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          fade: 0.05 + Math.random() * 0.03,
          size: 1.4 + Math.random() * 2.5,
          bright: 0.75 + Math.random() * 0.25
        });
      }
      bursts.push({
        x: x,
        y: y,
        vx: 0,
        vy: 0,
        life: 1,
        fade: 0.085,
        size: 9 + Math.random() * 8,
        bright: 0.55,
        ring: true
      });
    }

    function seed() {
      particles = [];
      bursts = [];
      var count = Math.min(52, Math.max(32, Math.floor((viewW + viewH) / 30)));
      var i;
      for (i = 0; i < count; i++) particles.push(makeParticle(viewW, viewH, Math.random()));
    }

    function tick() {
      if (!document.getElementById("rim")) { rimFrame = 0; return; }
      var parentBox = canvas.parentElement.getBoundingClientRect();
      var w = Math.max(280, Math.floor(parentBox.width));
      var h = Math.max(220, Math.floor(parentBox.height));
      viewW = w;
      viewH = h;
      if (sizedW !== w || sizedH !== h) {
        sizedW = w;
        sizedH = h;
        canvas.width = w;
        canvas.height = h;
        seed();
        refreshHitMask(w, h);
      } else if (!hitReady) {
        refreshHitMask(w, h);
      }

      var cx = hitBox.cx || w * 0.5;
      var cy = hitBox.cy || h * 0.32;
      var i;
      var p;
      var b;
      var ease;
      var drift;
      var ox;
      var oy;

      if (!reduce) {
        for (i = 0; i < particles.length; i++) {
          p = particles[i];
          p.pull += p.speed;
          ease = p.pull * p.pull;
          drift = Math.sin(p.pull * 6.2 + p.wobble) * p.wobble * (1 - p.pull);
          ox = p.x0 + (cx - p.x0) * ease + drift * 0.15;
          oy = p.y0 + (cy - p.y0) * ease;
          var hit = sampleHit(ox, oy);
          // Al tocar el borde solo desaparece la bolita (sin explosión).
          if (!p.hit && hit > 0) {
            p.hit = true;
            particles[i] = makeParticle(w, h, 0);
            continue;
          }
          if (p.pull >= 1) particles[i] = makeParticle(w, h, 0);
        }
        for (i = bursts.length - 1; i >= 0; i--) {
          b = bursts[i];
          b.life -= b.fade;
          if (!b.ring) {
            b.x += b.vx;
            b.y += b.vy;
            b.vx *= 0.94;
            b.vy *= 0.94;
          } else {
            b.size += 1.8;
          }
          if (b.life <= 0) bursts.splice(i, 1);
        }
      }

      ctx.clearRect(0, 0, w, h);
      for (i = 0; i < particles.length; i++) {
        p = particles[i];
        ease = p.pull * p.pull;
        drift = Math.sin(p.pull * 6.2 + p.wobble) * p.wobble * (1 - p.pull);
        ox = p.x0 + (cx - p.x0) * ease + drift * 0.15;
        oy = p.y0 + (cy - p.y0) * ease;
        if (sampleHit(ox, oy) > 0) continue;
        var fade = Math.pow(1 - p.pull, 1.2);
        var alpha = p.bright * fade;
        if (alpha < 0.04) continue;
        var radius = p.size * (0.75 + fade * 0.7);
        ctx.fillStyle = fade > 0.5
          ? ("rgba(255, 245, 210, " + alpha + ")")
          : ("rgba(255, 195, 80, " + alpha + ")");
        ctx.beginPath();
        ctx.arc(ox, oy, radius, 0, 6.2832);
        ctx.fill();
      }
      for (i = 0; i < bursts.length; i++) {
        b = bursts[i];
        var ba = b.bright * b.life;
        if (ba < 0.03) continue;
        if (b.ring) {
          ctx.strokeStyle = "rgba(255, 230, 150, " + (ba * 0.65) + ")";
          ctx.lineWidth = 1.5 + (1 - b.life) * 2;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.size, 0, 6.2832);
          ctx.stroke();
        } else {
          ctx.fillStyle = b.life > 0.55
            ? ("rgba(255, 250, 230, " + ba + ")")
            : ("rgba(255, 180, 60, " + ba + ")");
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.size * (0.6 + b.life * 0.6), 0, 6.2832);
          ctx.fill();
        }
      }
      if (!reduce) rimFrame = requestAnimationFrame(tick);
    }
    tick();
  }

  function startNet() {
    stopNet();
  }

  var audioCtx = null;
  var clickBuf = null;
  function typeClick() {}

  function typePhrase() {
    if (typeTimer) { clearInterval(typeTimer); typeTimer = 0; }
    var el = document.getElementById("type-line");
    if (!el || !ui.phrase) return;
    var text = ui.phrase.line;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (ui.phraseTyped || reduce) {
      el.textContent = text;
      el.classList.add("done");
      ui.phraseTyped = true;
      return;
    }
    var i = 0;
    el.textContent = "";
    typeTimer = setInterval(function () {
      var node = document.getElementById("type-line");
      if (!node) { clearInterval(typeTimer); typeTimer = 0; return; }
      i += 1;
      node.textContent = text.slice(0, i);
      typeClick();
      if (i >= text.length) {
        clearInterval(typeTimer);
        typeTimer = 0;
        ui.phraseTyped = true;
        node.classList.add("done");
      }
    }, 34);
  }

  var ADMIN_PHONE = "+573212007484";
  var ADMIN_START_PASS = "000000";

  function phoneDigits(raw) {
    return String(raw || "").replace(/\D+/g, "");
  }
  function isAdminPhone(raw) {
    var digits = phoneDigits(phoneE164(raw) || raw);
    return digits === "573212007484" || digits === "3212007484";
  }
  function enterAdminSession(user) {
    ensureNetwork();
    var root = netPerson("admin");
    if (root && user) {
      root.authUid = user.uid;
      root.authPhone = ADMIN_PHONE;
      root.status = "active";
    }
    writeNetId("admin");
    window.__n21PersonalBook = null;
    window.__n21BookLoadFailed = false;
    writePendingAmway("");
    ui.accountOpen = false;
    ui.accountBusy = false;
    ui.accountNote = "";
    portalPassed = true;
    if (db && db.settings) db.settings.seenWelcome = true;
    writeSessionMark(true);
    cloudUser = user || cloudUser;
    return hydrateCloudNetwork(db).then(function () {
      isolateAccountPhoto();
      rememberDeviceAccount(netPerson("admin") || root, user);
      watchAdminSolicitudes();
      persist();
      render();
    });
  }
  function signInAdminPhone(pass) {
    if (!window.AvanzaCloud || !window.AvanzaCloud.signInPhone) return Promise.reject(new Error("cloud"));
    return window.AvanzaCloud.signInPhone(ADMIN_PHONE, pass).catch(function (err) {
      var code = err && err.code;
      var missing = code === "auth/user-not-found" || code === "auth/invalid-credential" || code === "auth/invalid-login-credentials";
      if (!missing || pass !== ADMIN_START_PASS || !window.AvanzaCloud.registerPhone) throw err;
      return window.AvanzaCloud.registerPhone(ADMIN_PHONE, ADMIN_START_PASS).catch(function (err2) {
        if (err2 && err2.code === "auth/email-already-in-use") return window.AvanzaCloud.signInPhone(ADMIN_PHONE, pass);
        throw err2;
      });
    });
  }

  var PENDING_AMWAY_KEY = "n21-pending-amway";

  function readPendingAmway() {
    try { return sessionStorage.getItem(PENDING_AMWAY_KEY) || ""; }
    catch (e) { return ""; }
  }
  function writePendingAmway(code) {
    try {
      if (code) sessionStorage.setItem(PENDING_AMWAY_KEY, code);
      else sessionStorage.removeItem(PENDING_AMWAY_KEY);
    } catch (e) {}
  }

  function netPersonByCode(code) {
    var want = normalizeAmwayCode(code);
    if (!want) return null;
    return netPeople().filter(function (p) {
      return p && (normalizeAmwayCode(p.amwayCode) === want || normalizeAmwayCode(p.invite) === want);
    })[0] || null;
  }

  function netPersonByUid(uid) {
    if (!uid) return null;
    return netPeople().filter(function (p) { return personHasUid(p, uid); })[0] || null;
  }

  function netPersonByEmail(email) {
    var want = String(email || "").trim().toLowerCase();
    if (!want) return null;
    return netPeople().filter(function (p) {
      if (!p) return false;
      if (String(p.authEmail || "").trim().toLowerCase() === want) return true;
      return Array.isArray(p.authEmails) && p.authEmails.some(function (item) { return String(item || "").trim().toLowerCase() === want; });
    })[0] || null;
  }

  function recoveryChannel(phone) {
    return { channel: "phone" };
  }
  function isPhoneAuthUser(user) {
    return !!(user && user.email && String(user.email).indexOf("@phone.latribu365.app") >= 0);
  }

  function netPersonByPhone(phone) {
    var want = phoneE164(phone) || String(phone || "");
    if (!want) return null;
    return netPeople().filter(function (p) {
      if (!p) return false;
      return p.authPhone === want || phoneE164(p.authPhone) === want || p.phone === want || phoneE164(p.phone) === want;
    })[0] || null;
  }

  function accountErrorText(err) {
    var code = err && err.code;
    if (code === "auth/operation-not-allowed") return "Falta activar Gmail o correo y contraseña en Firebase.";
    if (code === "auth/unauthorized-domain") return "Este sitio todavía no está autorizado en Firebase.";
    if (code === "auth/invalid-phone-number") return "Revisa el número de celular.";
    if (code === "auth/too-many-requests") return "Hubo muchos intentos. Espera un momento.";
    if (code === "auth/popup-closed-by-user") return "Cerraste la ventana de Gmail.";
    if (code === "auth/network-request-failed") return "Sin conexión. Inténtalo de nuevo.";
    if (code === "auth/email-already-in-use") return "Ese celular ya tiene una cuenta. Ingresa con tu contraseña.";
    if (code === "auth/weak-password") return "La contraseña debe tener al menos 6 caracteres.";
    if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found" || code === "auth/invalid-email") {
      return "Celular o contraseña incorrectos.";
    }
    return "No pude completar el ingreso. Inténtalo de nuevo.";
  }

  function phoneE164(raw) {
    var digits = String(raw || "").replace(/\D+/g, "");
    if (digits.indexOf("57") === 0 && digits.length >= 12) return "+" + digits;
    if (digits.length === 10) return "+57" + digits;
    if (String(raw || "").trim().charAt(0) === "+" && digits.length >= 10) return "+" + digits;
    return "";
  }

  function accountSheetHtml() {
    if (!ui.accountOpen) return "";
    var body = "";
    var title = "Ingresar con cuenta";
    if (ui.accountStep === "saved-profiles") {
      title = "Elige tu cuenta";
      var saved = readDeviceAccounts();
      body = '<p class="pin-help">Toca tu foto y escribe solo la contraseña.</p>'
        + '<div class="account-saved">' + saved.map(function (row) {
          var face = row.photo && String(row.photo).indexOf("data:image") === 0
            ? '<img src="' + esc(row.photo) + '" alt="">'
            : genderIcon(row.gender);
          return '<button type="button" class="account-saved-row" data-act="account-pick-profile" data-id="' + esc(row.id) + '"><span class="account-saved-photo">' + face + "</span><span><b>" + esc(row.name || "Cuenta") + "</b><small>" + esc(row.admin ? "Administrador" : (row.phone || row.email || "")) + "</small></span></button>";
        }).join("") + "</div>"
        + '<button type="button" class="btn enter alt" data-act="account-other">Usar otra cuenta</button>';
    } else if (ui.accountStep === "saved-pass") {
      title = ui.accountSavedName || "Entrar";
      var savedFace = ui.accountSavedPhoto && String(ui.accountSavedPhoto).indexOf("data:image") === 0
        ? '<img src="' + esc(ui.accountSavedPhoto) + '" alt="">'
        : genderIcon(ui.accountSavedGender);
      body = '<div class="account-saved-hero"><span class="account-saved-photo big">' + savedFace + "</span><b>" + esc(ui.accountSavedName || "") + "</b></div>"
        + (ui.accountPhone
          ? '<input type="hidden" id="account-phone" value="' + esc(ui.accountPhone) + '"><input class="account-input" id="account-pass" type="password" placeholder="Contraseña" autocomplete="current-password" value="' + esc(ui.accountPass || "") + '"><button type="button" class="btn enter" data-act="account-phone-login">Entrar</button>'
          : '<p class="pin-help">Esta cuenta entra con el celular. Pide al administrador que restaure el usuario.</p>')
        + '<button type="button" class="btn enter alt" data-act="account-saved-back">Elegir otra cuenta</button>';
    } else if (ui.accountStep === "login-phone") {
      body = '<p class="pin-help">Escribe tu celular y tu contraseña.</p>'
        + '<input class="account-input" id="account-phone" inputmode="tel" autocomplete="tel" value="' + esc(ui.accountPhone) + '" placeholder="300 000 0000">'
        + '<input class="account-input" id="account-pass" type="password" placeholder="Contraseña" autocomplete="current-password" value="' + esc(ui.accountPass || "") + '">'
        + '<button type="button" class="btn enter" data-act="account-phone-login">Entrar</button>'
        + (ui.accountForgot
          ? '<p class="pin-help">¿Olvidaste la contraseña?</p><button type="button" class="btn enter" data-act="account-forgot-yes">Sí, enviar nueva</button><button type="button" class="btn enter alt" data-act="account-forgot-no">No</button>'
          : "")
        + '<button type="button" class="btn enter alt" data-act="account-login">Volver</button>';
    } else if (ui.accountStep === "recover-ask") {
      title = "Recuperar contraseña";
      body = '<p class="pin-help">¿Olvidaste la contraseña?</p>'
        + '<input class="account-input" id="account-phone" inputmode="tel" value="' + esc(ui.accountPhone) + '" placeholder="300 000 0000">'
        + '<button type="button" class="btn enter" data-act="account-forgot-yes">Sí, enviar nueva</button>'
        + '<button type="button" class="btn enter alt" data-act="account-forgot-no">No</button>';
    } else if (ui.accountStep === "recover-code") {
      title = "Recuperar contraseña";
      body = '<p class="pin-help">Escribe el código que llegó al celular. Después te mostramos la nueva contraseña para ingresar.</p>'
        + '<input class="account-input" id="account-code-sms" inputmode="numeric" placeholder="Código">'
        + '<div id="recover-captcha"></div>'
        + '<button type="button" class="btn enter" data-act="account-recover-code">Continuar</button>'
        + '<button type="button" class="btn enter alt" data-act="account-phone">Volver</button>';
    } else if (ui.accountStep === "recover-done") {
      title = "Recuperar contraseña";
      body = '<p class="pin-help">Confirmamos tu celular. Tu nueva contraseña para ingresar es <b>' + esc(ui.accountRecoverPass) + "</b></p>"
        + '<button type="button" class="btn enter" data-act="account-recover-enter">Entrar</button>';
    } else if (ui.accountStep === "recover-email") {
      title = "Recuperar contraseña";
      body = '<p class="pin-help">Te enviamos al correo un enlace para crear una nueva contraseña e ingresar.</p>'
        + '<button type="button" class="btn enter" data-act="account-login">Volver</button>';
    } else if (ui.accountStep === "register-code") {
      title = "Crear cuenta";
      body = '<p class="pin-help">Escribe tu código de empresario Amway. Si el administrador ya lo habilitó, puedes crear la cuenta.</p>'
        + '<input class="account-input" id="account-code" value="' + esc(ui.accountCode) + '" placeholder="Código" autocapitalize="characters">'
        + '<button type="button" class="btn enter" data-act="account-code-ok">Continuar</button>'
        + '<button type="button" class="btn enter alt" data-act="account-login">Ya tengo cuenta</button>';
    } else if (ui.accountStep === "register-profile" || ui.accountStep === "profile-complete") {
      title = ui.accountStep === "profile-complete" ? "Tus datos" : "Crear cuenta";
      var countryPick = COUNTRIES.map(function (c) {
        return '<button type="button" class="account-country' + (ui.accountCountry === c.id ? " on" : "") + '" data-act="account-country" data-id="' + c.id + '">' + flagMark(c.id) + "<span>" + esc(c.name) + "</span></button>";
      }).join("");
      var genderPick = [
        { id: "hombre", label: "Hombre" },
        { id: "mujer", label: "Mujer" },
        { id: "nd", label: "Prefiero no decir" },
      ].map(function (g) {
        return '<button type="button" class="account-gender' + (ui.accountGender === g.id ? " on" : "") + '" data-act="account-gender" data-id="' + g.id + '">' + genderIcon(g.id === "nd" ? "" : g.id) + "<span>" + g.label + "</span></button>";
      }).join("");
      var lockedCountry = null;
      if (ui.accountStep === "profile-complete" && ui.accountCountry) {
        for (var ci = 0; ci < COUNTRIES.length; ci++) if (COUNTRIES[ci].id === ui.accountCountry) lockedCountry = COUNTRIES[ci];
      }
      body = '<input class="account-input" id="account-owner" value="' + esc(ui.accountOwner || "") + '" placeholder="Tu nombre">'
        + '<input class="account-input" id="account-business" value="' + esc(ui.accountBusiness || "") + '" placeholder="Nombre del negocio">'
        + '<div class="account-genders">' + genderPick + "</div>"
        + (lockedCountry
          ? '<div class="account-country on">' + flagMark(lockedCountry.id) + "<span>" + esc(lockedCountry.name) + "</span></div>"
          : '<div class="account-countries">' + countryPick + "</div>")
        + '<button type="button" class="btn enter" data-act="account-profile-ok">Continuar</button>';
    } else if (ui.accountStep === "register-choose" || ui.accountStep === "register-phone") {
      title = "Crear cuenta";
      body = '<p class="pin-help">Escribe tu celular y crea una contraseña.</p>'
        + '<input class="account-input" id="account-phone" inputmode="tel" autocomplete="tel" value="' + esc(ui.accountPhone) + '" placeholder="300 000 0000">'
        + '<input class="account-input" id="account-pass" type="password" placeholder="Contraseña" autocomplete="new-password" value="' + esc(ui.accountPass || "") + '">'
        + '<button type="button" class="btn enter" data-act="account-phone-register">Crear cuenta</button>';
    } else if (ui.accountStep === "register-gmail-phone" || ui.accountStep === "link-phone") {
      title = "Celular";
      body = '<p class="pin-help">Escribe tu celular. Después podrás entrar con ese número y la contraseña será el mismo celular.</p>'
        + '<input class="account-input" id="account-phone" inputmode="tel" value="' + esc(ui.accountPhone) + '" placeholder="300 000 0000">'
        + '<button type="button" class="btn enter" data-act="account-link-phone">Guardar celular</button>';
    } else {
      title = "Ingresar con celular";
      body = '<p class="pin-help">Escribe tu celular y tu contraseña. El código de empresario solo se pide al crear la cuenta.</p>'
        + '<input class="account-input" id="account-phone" inputmode="tel" autocomplete="tel" value="' + esc(ui.accountPhone) + '" placeholder="300 000 0000">'
        + '<input class="account-input" id="account-pass" type="password" placeholder="Contraseña" autocomplete="current-password" value="' + esc(ui.accountPass || "") + '">'
        + '<button type="button" class="btn enter" data-act="account-phone-login">Entrar</button>'
        + (ui.accountForgot
          ? '<p class="pin-help">¿Olvidaste la contraseña?</p><button type="button" class="btn enter" data-act="account-forgot-yes">Sí, enviar nueva</button><button type="button" class="btn enter alt" data-act="account-forgot-no">No</button>'
          : "")
        + '<button type="button" class="btn enter alt" data-act="account-register">Crear cuenta</button>';
    }
    return '<div class="pin-sheet" id="account-sheet">'
      + '<div class="pin-card" role="dialog" aria-label="' + esc(title) + '">'
      + '<p class="pin-title">' + esc(title) + "</p>"
      + body
      + '<p class="pin-err"' + (ui.accountNote ? "" : " hidden") + ">" + esc(ui.accountNote || "") + "</p>"
      + '<button type="button" class="btn pin-cancel" data-act="account-cancel">Cancelar</button>'
      + "</div></div>";
  }

  function finishAccountEnter(person, user) {
    rememberAuth(person, user);
    var phoneLogin = !!(user && user.email && String(user.email).indexOf("@phone.latribu365.app") >= 0);
    if (phoneLogin && ui.accountPhone) {
      var typedPhone = phoneE164(ui.accountPhone) || "";
      if (typedPhone && typedPhone !== person.authPhone) {
        if (!person.authLoginEmail && person.authPhone && window.AvanzaCloud && window.AvanzaCloud.phoneEmail) {
          person.authLoginEmail = window.AvanzaCloud.phoneEmail(person.authPhone);
        }
        person.authPhone = typedPhone;
        person.phone = typedPhone;
        stampAuthPhone(person);
      } else if (typedPhone) {
        person.authPhone = typedPhone;
        person.phone = typedPhone;
        if (!person.authPhoneAt) stampAuthPhone(person);
      }
      if (!person.authLoginEmail && person.authPhone && window.AvanzaCloud && window.AvanzaCloud.phoneEmail) {
        person.authLoginEmail = window.AvanzaCloud.phoneEmail(person.authPhone);
      }
    }
    person.status = "active";
    if (ui.accountOwner) {
      person.profileName = ui.accountOwner;
      person.name = ui.accountOwner;
    }
    if (ui.accountBusiness) person.businessName = ui.accountBusiness;
    if (ui.accountCountry) person.country = ui.accountCountry;
    if (ui.accountGender) person.gender = ui.accountGender;
    writeNetId(person.id === "admin" ? "admin" : person.id);
    writePendingAmway("");
    ui.accountOpen = false;
    ui.accountBusy = false;
    ui.accountNote = "";
    portalPassed = true;
    writeSessionMark(true);
    cloudUser = user;
    var shared = db;
    var enterReady = function () {
      if (db && db.settings) {
        db.settings.seenWelcome = true;
        if (person.gender) db.settings.gender = person.gender;
        if (person.profileName || person.name) db.settings.owner = person.profileName || person.name;
        if (person.businessName) db.settings.businessName = person.businessName;
        if (person.country) db.settings.country = person.country;
        db.settings.photo = person.photo && String(person.photo).indexOf("data:image") === 0 ? person.photo : "";
      }
      isolateAccountPhoto();
      rememberDeviceAccount(person, user);
      persist();
      render();
    };
    if (person.id === "admin") {
      enterReady();
      return Promise.resolve();
    }
    repairKnownMemberIdentity(person);
    return hydrateCloudNetwork(shared).then(function (state) {
      db = state;
      shared = state;
      repairKnownMemberIdentity(person);
      return persistRepairedIdentity(person).then(function () {
        return loadMemberBook(person.id, shared, person);
      });
    }).then(function (book) {
      window.__n21PersonalBook = lockMemberProfile(book, person);
      db = applyEntrepreneurState(shared, window.__n21PersonalBook);
      ensureShape();
      enterReady();
    });
  }

  function rejectAccount(note) {
    ui.accountBusy = true;
    ui.accountNote = note;
    var resume = function () {
      if (!window.AvanzaCloud || !window.AvanzaCloud.enter) {
        ui.accountBusy = false;
        render();
        return;
      }
      return window.AvanzaCloud.enter().then(function (user) {
        cloudUser = user || null;
        ui.accountBusy = false;
        render();
      }).catch(function () {
        ui.accountBusy = false;
        render();
      });
    };
    if (window.AvanzaCloud && window.AvanzaCloud.signOut) {
      return window.AvanzaCloud.signOut().then(resume).catch(resume);
    }
    return Promise.resolve(resume());
  }

  function enterWithAccount(user) {
    if (!user || user.isAnonymous) {
      ui.accountBusy = false;
      ui.accountNote = "No pude abrir esa cuenta.";
      render();
      return Promise.resolve();
    }
    ensureNetwork();
    var gmailUser = !!(user.email && String(user.email).indexOf("@phone.latribu365.app") < 0);
    if (gmailUser) {
      return rejectAccount("Entra con tu celular y tu contraseña.");
    }
    var registering = !!normalizeAmwayCode(ui.accountCode || readPendingAmway());
    if (registering) return registerWithAccount(user);
    if (isAdminPhone(ui.accountPhone) || (user.email && String(user.email).indexOf("573212007484@phone.") === 0)) {
      return enterAdminSession(user);
    }
    return cloudLookupPerson({ uid: user.uid, email: user.email, phone: ui.accountPhone }).then(function (found) {
      return enterWithAccountReady(user, found);
    });
  }

  function enterWithAccountReady(user, foundPerson) {
    var gmailUser = !!(user.email && String(user.email).indexOf("@phone.latribu365.app") < 0);
    var person = foundPerson || netPersonByUid(user.uid) || netPersonByEmail(user.email) || netPersonByPhone(ui.accountPhone);
    if (person && person.id === "admin") return enterAdminSession(user);
    if (!person || !person.authUid) {
      return rejectAccount("Esta cuenta todavía no está creada. Usa Crear cuenta con tu código de empresario.");
    }
    var emailWant = String(user.email || "").trim().toLowerCase();
    var emailOk = !!(emailWant && (
      String(person.authEmail || "").trim().toLowerCase() === emailWant
      || (Array.isArray(person.authEmails) && person.authEmails.some(function (item) { return String(item || "").trim().toLowerCase() === emailWant; }))
    ));
    if (!personHasUid(person, user.uid) && !emailOk) {
      return rejectAccount("Esa cuenta no coincide con el registro.");
    }
    rememberAuth(person, user);
    repairKnownMemberIdentity(person);
    var profile = profileFromPerson(person);
    var localPack = readLocalBook(person.id);
    if (localPack && localPack.state) profile = mergeProfile(profile, profileFromBookSafe(localPack.state, person));
    var bookJob = window.AvanzaCloud && window.AvanzaCloud.loadBook
      ? window.AvanzaCloud.loadBook(person.id).catch(function () { return null; })
      : Promise.resolve(null);
    return bookJob.then(function (row) {
      if (row && row.state) profile = mergeProfile(profile, profileFromBookSafe(row.state, person));
      if (profileReady(profile)) applyProfileToPerson(person, profile);
      repairKnownMemberIdentity(person);
      if (!profileReady(profile)) {
        ui.accountBusy = false;
        ui.accountOpen = true;
        ui.accountStep = "profile-complete";
        ui.accountOwner = profile && profile.owner || "";
        ui.accountBusiness = profile && profile.businessName || "";
        ui.accountCountry = profile && profile.country || "";
        ui.accountGender = profile && profile.gender || "";
        ui.accountNote = "";
        cloudUser = user;
        rememberPerson(person);
        render();
        return Promise.resolve();
      }
      return continueAccountEnter(person, user, gmailUser);
    });
  }

  function continueAccountEnter(person, user, gmailUser) {
    if (gmailUser && !person.authPhone) {
      ui.accountBusy = false;
      ui.accountOpen = true;
      ui.accountStep = "link-phone";
      ui.accountNote = "";
      cloudUser = user;
      writeNetId(person.id);
      render();
      return Promise.resolve();
    }
    return finishAccountEnter(person, user);
  }

  function registerWithAccount(user) {
    var code = normalizeAmwayCode(ui.accountCode || readPendingAmway());
    return cloudLookupPerson({ code: code, uid: user.uid }).then(function () {
      return registerWithAccountReady(user, code);
    });
  }

  function registerWithAccountReady(user, code) {
    var person = netPersonByCode(code);
    if (!person) return rejectAccount("El administrador todavía no habilitó ese código de empresario.");
    if (person.authUid && person.authUid !== user.uid) return rejectAccount("Ese código ya tiene una cuenta. Ingresa con tu celular.");
    var linked = netPersonByUid(user.uid);
    if (linked && linked.id !== person.id) return rejectAccount("Esta cuenta ya está unida a otro código de empresario.");
    if (!profileReady({ owner: ui.accountOwner, businessName: ui.accountBusiness, country: ui.accountCountry, gender: ui.accountGender })) {
      ui.accountBusy = false;
      ui.accountStep = "register-profile";
      ui.accountNote = "Completa tu nombre, el negocio, el país y si eres hombre o mujer.";
      render();
      return Promise.resolve();
    }
    person.profileName = ui.accountOwner;
    person.name = ui.accountOwner || person.name;
    person.businessName = ui.accountBusiness;
    person.country = ui.accountCountry;
    person.gender = ui.accountGender;
    rememberAuth(person, user);
    var gmailUser = !!(user.email && String(user.email).indexOf("@phone.latribu365.app") < 0);
    if (gmailUser && !phoneE164(ui.accountPhone) && !person.authPhone) {
      ui.accountBusy = false;
      ui.accountOpen = true;
      ui.accountStep = "register-gmail-phone";
      ui.accountNote = "";
      cloudUser = user;
      render();
      return Promise.resolve();
    }
    return finishAccountEnter(person, user);
  }

  function welcomeScreen() {
    var country = currentCountry();
    var chev = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var globe = '<svg class="globe" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M4 12h16M12 4c2.2 2.4 3.2 5 3.2 8s-1 5.6-3.2 8c-2.2-2.4-3.2-5-3.2-8s1-5.6 3.2-8z" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
    var list = "";
    if (ui.countryOpen) {
      list = '<div class="country-list">' + COUNTRIES.map(function (c) {
        return '<button type="button" data-act="country-pick" data-id="' + c.id + '"' + (c.id === country.id ? ' class="on"' : "") + ">" + flagMark(c.id) + "<span>" + esc(c.name) + "</span></button>";
      }).join("") + "</div>";
    }
    return '<div class="gate fire-gate">'
      + '<canvas id="rim" class="gate-rim" aria-hidden="true"></canvas>'
      + moteField()
      + '<div class="gate-tools"><button type="button" class="country-chip' + (ui.countryOpen ? " open" : "") + '" data-act="country-menu" aria-label="' + esc(country.name) + '">' + flagMark(country.id) + chev + '</button><span class="lang-chip">' + globe + "ES" + chev + "</span>" + list + "</div>"
      + '<div class="gate-hero">'
      + '<div class="gate-n21" aria-label="Network TwentyOne"><span class="gate-n21-glow" aria-hidden="true"></span><img class="gate-n21-img" src="img/n21-circle.png" alt="" width="512" height="512" decoding="async"></div>'
      + '<h1>El futuro que sueñas se construye aquí cada día.</h1>'
      + '<div class="gate-actions">'
      + '<button type="button" class="btn enter" data-act="welcome-account">Ingresar</button>'
      + "</div>"
      + "</div>"
      + accountSheetHtml()
      + "</div>";
  }

  function modalHtml() {
    if (!modal) return "";
    var body = "";
    if (modal.dateField) {
      body = '<p class="help">' + esc(modal.text || "") + '</p>'
        + '<label class="field"><span>Fecha del recordatorio</span><input class="input" type="date" id="reschedule-date" value="' + esc(modal.dateValue || "") + '"></label>'
        + '<div class="choices reschedule-presets">'
        + '<button type="button" class="chip" data-act="reschedule-preset" data-days="7">En 7 días</button>'
        + '<button type="button" class="chip" data-act="reschedule-preset" data-days="15">En 15 días</button>'
        + '<button type="button" class="chip" data-act="reschedule-preset" data-days="30">En 30 días</button>'
        + "</div>";
    } else {
      body = "<p>" + esc(modal.text || "") + "</p>";
    }
    return '<div class="modal-back"><div class="modal" role="dialog"><h3>' + esc(modal.title) + "</h3>" + body + '<div class="stack"><button class="btn primary" data-act="modal-yes">' + esc(modal.yes || "Sí") + '</button><button class="btn ghost" data-act="modal-no">Cancelar</button></div></div></div>';
  }

  var cloudGateBusy = false;

  function viewGate() {
    return '<div class="shell"><header class="topband"><div class="brand"><div class="mark" aria-hidden="true"></div><div><strong>Network TwentyOne (N21)</strong><small>Tu negocio</small></div></div></header><section class="screen"><article class="hero-card"><p class="kicker">Acceso</p><h2>No pude abrir las cuentas</h2><p class="err">' + esc(loginError) + '</p><button type="button" class="btn primary" data-act="cloud-retry">Reintentar</button></article></section></div>';
  }

  function openCloudGate() {
    if (cloudGateBusy || cloudUser) return;
    if (!window.AvanzaCloud || !window.AvanzaCloud.enter) {
      loginError = "No pude abrir las cuentas. Recarga la página.";
      render();
      return;
    }
    cloudGateBusy = true;
    loginError = "";
    window.AvanzaCloud.enter().then(function (user) {
      cloudUser = user;
      cloudGateBusy = false;
      return startCloudSession();
    }).catch(function (err) {
      cloudGateBusy = false;
      loginError = err && err.code === "auth/operation-not-allowed"
        ? "Falta activar el acceso en Firebase."
        : "No pude abrir las cuentas. Inténtalo de nuevo.";
      render();
    });
  }

  function rememberAccountDraft() {
    var phoneEl = document.getElementById("account-phone");
    var passEl = document.getElementById("account-pass");
    var ownerEl = document.getElementById("account-owner");
    var bizEl = document.getElementById("account-business");
    var codeEl = document.getElementById("account-code");
    if (phoneEl && phoneEl.type !== "hidden") ui.accountPhone = phoneEl.value;
    if (passEl) ui.accountPass = passEl.value;
    if (ownerEl) ui.accountOwner = ownerEl.value;
    if (bizEl) ui.accountBusiness = bizEl.value;
    if (codeEl) ui.accountCode = codeEl.value;
  }
  function restoreAccountFocus() {
    if (!ui.accountOpen || !ui._accountFocusId) return;
    var el = document.getElementById(ui._accountFocusId);
    if (!el) return;
    el.focus();
    try { el.setSelectionRange(ui._accountFocusPos || 0, ui._accountFocusPos || 0); } catch (e) {}
  }
  function render() {
    var active = document.activeElement;
    if (ui.accountOpen && active && active.id && String(active.id).indexOf("account-") === 0) {
      rememberAccountDraft();
      ui._accountFocusId = active.id;
      ui._accountFocusPos = active.selectionStart || 0;
    } else {
      ui._accountFocusId = "";
      ui._accountFocusPos = 0;
    }
    stopPortalFx();
    if (!authReady) {
      app.innerHTML = '<div class="shell"><p style="padding:24px">Cargando tus cuentas…</p></div>';
      return;
    }
    if (window.AvanzaCloud && window.AvanzaCloud.enabled && !cloudUser) {
      if (sessionFresh() && !sessionResumeBusy) {
        app.innerHTML = '<div class="shell"><p style="padding:24px">Cargando tus cuentas…</p></div>';
        resumeFreshSession().then(function (ok) {
          if (ok) startCloudSession();
          else {
            clearSessionMark();
            render();
          }
        });
        return;
      }
      if (loginError) {
        app.innerHTML = viewGate();
        return;
      }
      app.innerHTML = '<div class="shell"><p style="padding:24px">Cargando tus cuentas…</p></div>';
      openCloudGate();
      return;
    }
    if (!db) {
      app.innerHTML = '<div class="shell"><p style="padding:24px">Cargando tus cuentas…</p></div>';
      return;
    }
    if (sessionExpired()) {
      closeIdleSession();
      return;
    }
    if (!sessionEntered() && sessionFresh() && cloudUser && !cloudUser.isAnonymous && isPhoneAuthUser(cloudUser)) portalPassed = true;
    if (!sessionEntered()) {
      app.innerHTML = welcomeScreen();
      startRim();
      restoreAccountFocus();
      return;
    }
    if (netNeedsInvite()) {
      app.innerHTML = viewNetInvite();
      return;
    }
    var r = route();
    var prevScroll = document.querySelector(".shell-scroll");
    var keepY = prevScroll ? prevScroll.scrollTop : 0;
    var sameScreen = ui._scrollRoute === r.name;
    app.innerHTML = '<div class="shell"><div class="shell-scroll">' + header() + view() + '</div>' + shopFabHtml() + nav() + shopDrawer() + '<div id="toast" class="toast" ' + (toastText ? "" : "hidden") + ">" + esc(toastText) + "</div>" + modalHtml() + statementPreviewHtml() + eduOverlayHtml() + eduReaderHtml() + eduAudioHtml() + eduEventHtml() + genderGateHtml() + "</div>";
    ui._scrollRoute = r.name;
    var nextScroll = document.querySelector(".shell-scroll");
    if (nextScroll) nextScroll.scrollTop = sameScreen ? keepY : 0;
    var q = document.getElementById("q");
    if (q) {
      q.addEventListener("input", function () {
        ui.q = q.value;
        var start = q.selectionStart;
        render();
        var again = document.getElementById("q");
        if (again) { again.focus(); try { again.setSelectionRange(start, start); } catch (e) {} }
      });
    }
    var bookQ = document.getElementById("admin-book-q");
    if (bookQ) {
      bookQ.addEventListener("input", function () {
        ui.adminBookQuery = bookQ.value;
        ui.adminBookFocus = true;
        ui.adminBookCaret = bookQ.selectionStart;
        clearTimeout(ui._bookSearchTimer);
        ui._bookSearchTimer = setTimeout(function () { searchAdminBooks(ui.adminBookQuery); }, 480);
      });
      if (ui.adminBookFocus) {
        bookQ.focus();
        try { bookQ.setSelectionRange(ui.adminBookCaret || 0, ui.adminBookCaret || 0); } catch (e2) {}
      }
    }
    scheduleLoyaltyNotifications();
    if (ui.eduOverlay === "quote") {
      ensureEduQuoteImage().then(function (card) {
        if (ui.eduOverlay !== "quote") return;
        var img = document.querySelector(".edu-quote-img");
        if (img && card && card.dataUrl) {
          img.src = card.dataUrl;
        } else if (card && card.dataUrl) {
          render();
        }
      });
    }
    if (ui.eduReader) bindEduReaderScroll();
    if (!ui.eduAudio) stopEduWaveBars();
  }
  var bookQueueDrag = null;
  function refreshBookQueueCards(grid) {
    if (!grid) return;
    var cards = grid.querySelectorAll(".lib-queue-book");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var read = card.classList.contains("read");
      card.classList.toggle("now", i === 0);
      card.classList.toggle("next", i === 1);
      card.dataset.queueI = String(i);
      var strong = card.querySelector(".lib-meta strong");
      var em = card.querySelector(".lib-meta em");
      if (strong) strong.textContent = (i + 1) + ". " + (card.getAttribute("data-title") || "Libro");
      if (em) em.textContent = bookQueueLabel(i, read);
    }
  }
  function bookQueueCardFromPoint(x, y) {
    var ghost = bookQueueDrag && bookQueueDrag.ghost;
    if (ghost) ghost.style.visibility = "hidden";
    var el = document.elementFromPoint(x, y);
    if (ghost) ghost.style.visibility = "";
    while (el && el !== document.body) {
      if (el.classList && el.classList.contains("lib-queue-book")) return el;
      el = el.parentNode;
    }
    return null;
  }
  function moveBookQueueGhost(x, y) {
    if (!bookQueueDrag || !bookQueueDrag.ghost) return;
    bookQueueDrag.ghost.style.transform = "translate(" + (x - bookQueueDrag.offsetX) + "px," + (y - bookQueueDrag.offsetY) + "px)";
  }
  function startBookQueueDrag(x, y) {
    if (!bookQueueDrag || bookQueueDrag.active) return;
    var card = bookQueueDrag.card;
    var rect = card.getBoundingClientRect();
    bookQueueDrag.active = true;
    bookQueueDrag.offsetX = x - rect.left;
    bookQueueDrag.offsetY = y - rect.top;
    var ghost = card.cloneNode(true);
    ghost.classList.add("lib-drag-ghost");
    ghost.style.width = rect.width + "px";
    ghost.style.height = rect.height + "px";
    document.body.appendChild(ghost);
    bookQueueDrag.ghost = ghost;
    card.classList.add("lib-dragging");
    document.body.classList.add("lib-dragging-books");
    moveBookQueueGhost(x, y);
    try { card.setPointerCapture(bookQueueDrag.pointerId); } catch (eCap) {}
    if (navigator.vibrate) try { navigator.vibrate(12); } catch (eVib) {}
  }
  function stopBookQueueDragLoop() {
    if (bookQueueDrag && bookQueueDrag.raf) {
      cancelAnimationFrame(bookQueueDrag.raf);
      bookQueueDrag.raf = 0;
    }
  }
  function tickBookQueueDrag() {
    if (!bookQueueDrag || !bookQueueDrag.active) return;
    var sc = document.querySelector(".shell-scroll");
    if (sc) {
      var box = sc.getBoundingClientRect();
      if (bookQueueDrag.y < box.top + 56) sc.scrollTop -= 16;
      else if (bookQueueDrag.y > box.bottom - 72) sc.scrollTop += 16;
    }
    bookQueueDrag.raf = requestAnimationFrame(tickBookQueueDrag);
  }
  function placeBookQueueCard(x, y) {
    if (!bookQueueDrag || !bookQueueDrag.active) return;
    var grid = document.getElementById("book-queue-grid");
    var over = bookQueueCardFromPoint(x, y);
    if (!grid || !over || over === bookQueueDrag.card || !grid.contains(over)) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".lib-queue-book"));
    var from = cards.indexOf(bookQueueDrag.card);
    var to = cards.indexOf(over);
    if (from < 0 || to < 0 || from === to) return;
    if (from < to) grid.insertBefore(bookQueueDrag.card, over.nextSibling);
    else grid.insertBefore(bookQueueDrag.card, over);
    bookQueueDrag.orderChanged = true;
    refreshBookQueueCards(grid);
  }
  function endBookQueueDrag(commit) {
    if (!bookQueueDrag) return;
    var drag = bookQueueDrag;
    bookQueueDrag = null;
    if (drag.timer) clearTimeout(drag.timer);
    if (drag.raf) cancelAnimationFrame(drag.raf);
    if (drag.ghost && drag.ghost.parentNode) drag.ghost.parentNode.removeChild(drag.ghost);
    if (drag.card) drag.card.classList.remove("lib-dragging");
    document.body.classList.remove("lib-dragging-books");
    if (!commit || !drag.active || !drag.orderChanged) return;
    var grid = document.getElementById("book-queue-grid");
    if (!grid || !isAdmin()) return;
    var ids = Array.prototype.map.call(grid.querySelectorAll(".lib-queue-book"), function (card) { return card.dataset.queueId; });
    if (!ids.length) return;
    var prev = (db.edu.bookQueue || []).slice();
    if (ids.join("|") === prev.join("|")) return;
    ensureEdu();
    db.edu.bookQueue = ids;
    applyQueueHeadAsCurrent();
    persist();
    if (ids[0] !== prev[0]) syncQueueCurrentBook();
    ensureNextEduBook();
    toast("Orden de lectura actualizado.");
    render();
  }
  function onBookQueuePointerDown(e) {
    if (!isAdmin() || (e.button != null && e.button !== 0)) return;
    var card = e.target && e.target.closest ? e.target.closest(".lib-queue-book") : null;
    if (!card || !document.getElementById("book-queue-grid")) return;
    endBookQueueDrag(false);
    bookQueueDrag = {
      card: card,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      touch: e.pointerType === "touch",
      active: false,
      orderChanged: false,
      timer: 0,
      raf: 0,
      ghost: null,
      offsetX: 0,
      offsetY: 0
    };
    if (bookQueueDrag.touch) {
      bookQueueDrag.timer = setTimeout(function () {
        if (!bookQueueDrag || bookQueueDrag.active) return;
        startBookQueueDrag(bookQueueDrag.x, bookQueueDrag.y);
        bookQueueDrag.raf = requestAnimationFrame(tickBookQueueDrag);
      }, 180);
    }
  }
  function onBookQueuePointerMove(e) {
    if (!bookQueueDrag || e.pointerId !== bookQueueDrag.pointerId) return;
    bookQueueDrag.x = e.clientX;
    bookQueueDrag.y = e.clientY;
    var dx = e.clientX - bookQueueDrag.startX;
    var dy = e.clientY - bookQueueDrag.startY;
    if (!bookQueueDrag.active) {
      if (bookQueueDrag.touch) {
        if (Math.abs(dx) > 12 || Math.abs(dy) > 12) endBookQueueDrag(false);
        return;
      }
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      startBookQueueDrag(e.clientX, e.clientY);
      bookQueueDrag.raf = requestAnimationFrame(tickBookQueueDrag);
    }
    if (e.cancelable) e.preventDefault();
    moveBookQueueGhost(e.clientX, e.clientY);
    placeBookQueueCard(e.clientX, e.clientY);
  }
  function onBookQueuePointerUp(e) {
    if (!bookQueueDrag || (e && e.pointerId !== bookQueueDrag.pointerId)) return;
    endBookQueueDrag(true);
  }

  function pullDraft() {
    if (!draft) return;
    document.querySelectorAll("[data-field]").forEach(function (el) {
      var moneyKindsPull = { sacar: 1, traslado: 1, ingresar: 1, "caja-fuente": 1, pago: 1, compra: 1 };
      var moneyFieldName = el.dataset.field === "abono"
        || el.dataset.field === "shipAmount"
        || (el.dataset.field === "amount" && moneyKindsPull[draft.kind]);
      if (moneyFieldName) {
        var digits = String(el.value || "").replace(/\D/g, "");
        draft[el.dataset.field] = digits ? String(Number(digits)) : "";
      } else {
        draft[el.dataset.field] = el.value;
      }
    });
    if (compraUsesBuyLines()) {
      document.querySelectorAll("[data-buy-line]").forEach(function (el) {
        var idx = Number(el.dataset.buyLine);
        var lines = buyLines();
        if (!lines[idx]) return;
        var fieldName = el.dataset.lineField;
        if (fieldName === "amount") {
          var dig = String(el.value || "").replace(/\D/g, "");
          lines[idx].amount = dig ? String(Number(dig)) : "";
        } else if (fieldName === "qty") {
          var qd = String(el.value || "").replace(/\D/g, "");
          lines[idx].qty = qd ? String(Math.max(1, Number(qd))) : "1";
        } else if (fieldName) {
          lines[idx][fieldName] = el.value;
        }
      });
    }
  }
  function pullDay() {
    if (!dayDraft) return;
    document.querySelectorAll("[data-day]").forEach(function (el) {
      if (el.type === "checkbox") dayDraft[el.dataset.day] = el.checked;
      else dayDraft[el.dataset.day] = el.value;
    });
  }

  function blankNum(el) {
    var v = el.value.trim();
    if (!v) return null;
    var n = parseMoney(v);
    return Number.isFinite(n) ? n : null;
  }
  function parseMoney(s) {
    var t = String(s ?? "").trim();
    if (!t) return 0;
    if (t.indexOf(",") >= 0) t = t.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
    var n = Number(t);
    return Number.isFinite(n) ? n : NaN;
  }

  function ensureClient(name) {
    if (!name) return;
    if (L.isHouseName(name)) {
      if (db.clients.some(function (c) { return L.isHouseName(c.name); })) return;
      name = L.HOUSE;
    }
    if (db.clients.some(function (c) { return c.name === name; })) return;
    var short = L.isHouseName(name) ? "Autoconsumo" : name.split(" ")[0];
    db.clients.push({ id: L.uid("c"), name: name, shortName: short, promise: "", legacy: false });
  }
  function ensureProduct(name) {
    if (!name) return;
    var existing = db.products.filter(function (p) { return p.name === name; })[0];
    var catalog = (window.TRIBU_CATALOG || []).filter(function (p) { return p && p.name === name; })[0];
    if (existing) {
      if (!existing.code && catalog && catalog.code) existing.code = catalog.code;
      return;
    }
    db.products.push({ id: L.uid("p"), name: name, code: (catalog && catalog.code) || "", line: (catalog && catalog.line) || "", item: (catalog && catalog.item) || "", category: (catalog && catalog.item) || "Sin ubicar", publicPrice: null, salePrice: null, minStock: 1, durationDays: null, legacy: false, filed: true });
  }

  function optionalMoney(s) {
    if (!String(s ?? "").trim()) return null;
    var n = parseMoney(s);
    return Number.isFinite(n) ? n : null;
  }

  function renameProduct(from, to) {
    ["sales", "purchases", "consumption"].forEach(function (bucket) {
      (db[bucket] || []).forEach(function (row) {
        if (row.product === from) row.product = to;
      });
    });
  }

  function renameClient(from, to) {
    ["sales", "payments"].forEach(function (bucket) {
      (db[bucket] || []).forEach(function (row) {
        if (row.client === from) row.client = to;
      });
    });
  }

  function saveForm() {
    pullDraft();
    ui.error = "";
    var d = draft;
    if (d.kind === "producto") {
      var pname = String(d.name || "").trim();
      if (!pname) return fail("Escribe el nombre del producto.");
      if (db.products.some(function (p) { return p.name.toLowerCase() === pname.toLowerCase(); })) return fail("Ese producto ya está en la lista.");
      var rawDays = String(d.durationDays || "").trim();
      var days = null;
      if (rawDays) {
        days = Math.round(parseMoney(rawDays));
        if (!(days > 0)) return fail("Los días de uso tienen que ser un número mayor que cero, o déjalo vacío.");
      }
      var item = ui.catalogItem || "";
      var line = item ? ui.catalogLine : "";
      db.products.push({
        id: L.uid("p"),
        name: pname,
        code: String(d.code || "").trim(),
        line: line,
        item: item,
        category: item || "Sin ubicar",
        publicPrice: null,
        salePrice: null,
        minStock: 1,
        durationDays: days,
        durationCustom: !!rawDays,
        photo: d.photo || "",
        legacy: false,
        filed: true,
        custom: true,
        status: "activo",
      });
      d._savedName = pname;
      afterSave("Producto guardado. Ya puedes elegirlo al vender o comprar.");
    } else if (d.kind === "cliente") {
      var cname = String(d.name || "").trim();
      if (!cname) return fail("Escribe el nombre.");
      if (L.isHouseName(cname)) cname = L.HOUSE;
      if (db.clients.some(function (c) { return c.name.toLowerCase() === cname.toLowerCase() || (L.isHouseName(cname) && L.isHouseName(c.name)); })) return fail("Ese cliente ya está en la lista.");
      db.clients.push({
        id: L.uid("c"),
        name: cname,
        shortName: cname.split(" ")[0],
        email: String(d.email || "").trim(),
        address: String(d.address || "").trim(),
        phone: String(d.phone || "").trim(),
        promise: "",
        legacy: false,
      });
      d._savedName = cname;
      afterSave("Cliente guardado. Ya puedes elegirlo en una venta.");
    } else if (d.kind === "venta") {
      if (!d.client) return fail("Elige el cliente.");
      var lines = (d.saleLines || []).filter(function (line) { return line && line.product; });
      if (!lines.length) return fail("Agrega al menos un producto.");
      var subtotal = 0;
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        var qty = parseMoney(line.qty);
        var unit = parseMoney(line.unitPrice);
        if (!(qty > 0)) return fail("Revisa la cantidad del producto " + (i + 1) + ".");
        if (!(unit >= 0)) return fail("Revisa el precio del producto " + (i + 1) + ".");
        var left = lineStockRemaining(line.product, i);
        if (left <= 0) return fail("Sin stock para " + line.product + ".");
        if (qty > left) return fail("No hay suficiente stock para " + line.product + ". Solo hay " + trimNum(left) + ".");
        var totalLine = Math.round(unit * qty);
        line.total = String(totalLine);
        subtotal += totalLine;
      }
      if (!(subtotal > 0)) return fail("La venta debe tener valor mayor a cero.");
      ensureClient(d.client);
      var paid = parseMoney(d.abono);
      if (paid < 0) paid = 0;
      if (paid > subtotal) paid = subtotal;
      if (paid > 0 && !L.cashChannel(d.payMethod)) return fail("Elige a qué fuente de caja llega el abono.");
      function writeSaleAbono(keepPayId, saleIds) {
        var existing = keepPayId
          ? (db.payments || []).filter(function (p) { return p.id === keepPayId; })[0]
          : null;
        var ids = Array.isArray(saleIds) ? saleIds.slice() : [];
        if (paid > 0) {
          if (existing) {
            existing.date = d.date;
            existing.client = d.client;
            existing.amount = paid;
            existing.method = L.cashLabel(d.payMethod);
            existing.note = existing.note || "Abono registrado con la venta";
            existing.saleIds = ids;
            existing.legacy = false;
          } else {
            db.payments.push({
              id: L.uid("g"),
              date: d.date,
              client: d.client,
              amount: paid,
              method: L.cashLabel(d.payMethod),
              note: "Abono registrado con la venta",
              saleIds: ids,
              by: person(),
              legacy: false,
            });
          }
        } else if (existing) {
          db.payments = (db.payments || []).filter(function (p) { return p.id !== existing.id; });
        }
      }
      if (d.editId) {
        var editSale = (db.sales || []).filter(function (s) { return s.id === d.editId; })[0];
        if (!editSale) return fail("No encuentro esa venta.");
        var oldGroup = (d.editSaleIds && d.editSaleIds.length
          ? (db.sales || []).filter(function (s) { return d.editSaleIds.indexOf(s.id) >= 0; })
          : salesGroupedWith(editSale));
        var dropIds = {};
        oldGroup.forEach(function (s) { dropIds[s.id] = true; });
        dropIds[editSale.id] = true;
        var keepGroup = editSale.saleGroup || (oldGroup[0] && oldGroup[0].saleGroup) || L.uid("vg");
        db.sales = (db.sales || []).filter(function (s) { return !dropIds[s.id]; });
        var linkedIds = [];
        lines.forEach(function (line) {
          var createdEdit = {
            id: L.uid("v"),
            date: d.date,
            client: d.client,
            product: line.product,
            qty: parseMoney(line.qty),
            total: parseMoney(line.total),
            costUnit: L.receivedCost(db, line.product).unit,
            note: [d.note, line.note].filter(Boolean).join(" · "),
            by: person(),
            saleGroup: keepGroup,
            legacy: false,
          };
          db.sales.push(createdEdit);
          linkedIds.push(saleKey(createdEdit));
        });
        writeSaleAbono(d.editPayId || "", linkedIds);
        var dueEdit = subtotal - paid;
        afterSave("Venta ajustada. Total " + money(subtotal) + (dueEdit > 0 ? " · saldo " + money(dueEdit) + "." : " · pagada completa."));
      } else {
        var newGroup = L.uid("vg");
        var createdIds = [];
        lines.forEach(function (line) {
          var qty = parseMoney(line.qty);
          var totalLine = parseMoney(line.total);
          var cost = L.receivedCost(db, line.product).unit;
          var created = {
            id: L.uid("v"),
            date: d.date,
            client: d.client,
            product: line.product,
            qty: qty,
            total: totalLine,
            costUnit: cost,
            note: [d.note, line.note].filter(Boolean).join(" · "),
            by: person(),
            saleGroup: newGroup,
            legacy: false,
          };
          db.sales.push(created);
          createdIds.push(saleKey(created));
        });
        writeSaleAbono("", createdIds);
        var due = subtotal - paid;
        afterSave("Venta guardada. Total " + money(subtotal) + (due > 0 ? " · saldo " + money(due) + "." : " · pagada completa."));
      }
    } else if (d.kind === "pago") {
      if (!d.client) return fail("Elige el cliente.");
      var amount = parseMoney(d.amount);
      if (!(amount > 0)) return fail("Escribe el monto.");
      if (!L.cashChannel(d.method)) return fail("Elige a qué fuente de caja llega el pago.");
      ensureClient(d.client);
      var applyMode = d.payApply === "products" ? "products" : "total";
      var saleIdsPay = [];
      if (applyMode === "products") {
        saleIdsPay = (Array.isArray(d.paySaleIds) ? d.paySaleIds : []).map(String).filter(Boolean);
        if (!saleIdsPay.length) return fail("Marca los productos que está pagando, o elige Total de la deuda.");
      }
      if (d.editId) {
        var editPay = (db.payments || []).filter(function (p) { return p.id === d.editId; })[0];
        if (!editPay) return fail("No encuentro ese pago.");
        editPay.date = d.date;
        editPay.client = d.client;
        editPay.amount = amount;
        editPay.method = L.cashLabel(d.method);
        editPay.note = d.note || "";
        editPay.saleIds = saleIdsPay.slice();
        editPay.legacy = false;
        afterSave("Pago ajustado.");
      } else {
        db.payments.push({
          id: L.uid("g"),
          date: d.date,
          client: d.client,
          amount: amount,
          method: L.cashLabel(d.method),
          note: d.note || "",
          saleIds: saleIdsPay.slice(),
          by: person(),
          legacy: false,
        });
        afterSave(applyMode === "products" ? "Pago guardado sobre los productos elegidos." : "Pago guardado.");
      }
    } else if (d.kind === "compra") {
      if (!L.cashChannel(d.paidWith)) return fail("Elige con qué fuente de caja se pagó.");
      var shortBuySave = cashShortMessage();
      if (shortBuySave) return fail(shortBuySave);
      var editPlan = d.editId ? purchaseEditCashPlan() : null;
      if (editPlan && !editPlan.ok) return fail(purchaseEditShortMessage() || "El ajuste no se puede pagar con la caja.");
      var paidWith = L.cashLabel((editPlan && editPlan.paidWith) || d.paidWith);
      var buyPointsSave = readBuyPointsOrFail(d.buyPoints);
      if (buyPointsSave === null) return fail("Revisa los puntos de la compra.");
      var editInvoice = !!(d.editId && d.editPurchaseIds && d.editPurchaseIds.length);
      if (d.editId && !editInvoice) {
        if (!d.product) return fail("Elige o escribe el producto.");
        var qEdit = parseMoney(d.qty);
        var amtEdit = parseMoney(d.amount || d.lineNoTax);
        if (!(qEdit > 0) || !(amtEdit >= 0) || !Number.isFinite(amtEdit)) return fail("Revisa cantidad y valor de compra.");
        var editBuy = (db.purchases || []).filter(function (p) { return purchaseIdKey(p.id) === purchaseIdKey(d.editId); })[0];
        if (!editBuy) return fail("No encuentro esa compra.");
        if (editBuy.type !== "Envío") ensureProduct(d.product);
        editBuy.date = d.date;
        editBuy.document = d.document || "";
        editBuy.product = d.product;
        editBuy.type = d.type || "Producto";
        editBuy.qty = qEdit;
        editBuy.lineNoTax = amtEdit;
        editBuy.iva = 0;
        editBuy.cost = amtEdit;
        editBuy.note = d.note || "";
        editBuy.paidWith = paidWith;
        editBuy.arrival = "Recibida";
        editBuy.legacy = !!(editPlan && editPlan.legacy);
        if (buyPointsSave === "") delete editBuy.buyPoints;
        else editBuy.buyPoints = buyPointsSave;
        var pointGroup = purchasesGroupedWith(editBuy);
        pointGroup.forEach(function (row) {
          if (buyPointsSave === "") delete row.buyPoints;
          else row.buyPoints = buyPointsSave;
        });
        applyPurchaseAdjustCash(editPlan, d);
        afterSave("Compra ajustada.");
      } else {
        var linesSave = Array.isArray(d.buyLines) ? d.buyLines : [];
        var ready = [];
        for (var bi = 0; bi < linesSave.length; bi++) {
          var bl = linesSave[bi] || {};
          if (!bl.product) continue;
          var qBuy = parseMoney(bl.qty);
          var aBuy = parseMoney(bl.amount);
          // Valor 0 permitido: premios/regalos de factura que sí entran a stock.
          if (!(qBuy > 0) || !Number.isFinite(aBuy) || aBuy < 0) {
            return fail("Revisa cantidad y valor de compra de " + bl.product + ".");
          }
          var rateBuy = Number(bl.iva) || 0;
          var netBuy = parseMoney(bl.lineNet);
          if (!(netBuy > 0) && aBuy > 0) netBuy = rateBuy > 0 ? Math.round(aBuy / (1 + rateBuy / 100)) : aBuy;
          ready.push({ product: bl.product, qty: qBuy, amount: aBuy, lineNet: netBuy, iva: rateBuy > 0 ? rateBuy / 100 : 0, code: bl.code || "" });
        }
        if (!ready.length) return fail("Agrega al menos un producto de la factura.");
        if (!String(d.document || "").trim()) return fail("Escribe el No. de factura.");
        var shipOn = d.shipApply === "Sí" || d.shipApply === "si";
        var shipAmt = shipOn ? parseMoney(d.shipAmount) : 0;
        if (shipOn && !(shipAmt > 0)) return fail("Escribe el valor del envío o marca que no aplica.");
        var keepBuyGroup = L.uid("kg");
        if (editInvoice) {
          var oldBuys = purchaseEditRows();
          var seedBuy = oldBuys[0] || (db.purchases || []).filter(function (p) { return purchaseIdKey(p.id) === purchaseIdKey(d.editId); })[0];
          if (!oldBuys.length && seedBuy) oldBuys = purchasesGroupedWith(seedBuy);
          var dropBuy = {};
          oldBuys.forEach(function (p) { dropBuy[purchaseIdKey(p.id)] = true; });
          if (seedBuy) dropBuy[purchaseIdKey(seedBuy.id)] = true;
          keepBuyGroup = (seedBuy && seedBuy.purchaseGroup)
            || (oldBuys[0] && oldBuys[0].purchaseGroup)
            || keepBuyGroup;
          db.purchases = (db.purchases || []).filter(function (p) { return !dropBuy[purchaseIdKey(p.id)]; });
        }
        var saveLegacy = !!(editInvoice && editPlan && editPlan.legacy);
        ready.forEach(function (row) {
          ensureProduct(row.product);
          db.purchases.push({
            id: L.uid("k"),
            date: d.date,
            document: d.document || "",
            product: row.product,
            type: "Producto",
            qty: row.qty,
            lineNoTax: row.lineNet,
            iva: row.iva || 0,
            cost: row.amount,
            code: row.code || "",
            note: d.note || "",
            paidWith: paidWith,
            arrival: "Recibida",
            by: person(),
            purchaseGroup: keepBuyGroup,
            legacy: saveLegacy,
          });
          if (buyPointsSave !== "") db.purchases[db.purchases.length - 1].buyPoints = buyPointsSave;
        });
        if (shipOn) {
          db.purchases.push({
            id: L.uid("k"),
            date: d.date,
            document: d.document || "",
            product: "Envío Amway",
            type: "Envío",
            qty: 1,
            lineNoTax: shipAmt,
            iva: 0,
            cost: shipAmt,
            note: d.note || "Flete de factura",
            paidWith: paidWith,
            arrival: "Recibida",
            by: person(),
            purchaseGroup: keepBuyGroup,
            legacy: saveLegacy,
          });
          if (buyPointsSave !== "") db.purchases[db.purchases.length - 1].buyPoints = buyPointsSave;
        }
        if (editInvoice) applyPurchaseAdjustCash(editPlan, d);
        afterSave(editInvoice
          ? (shipOn
            ? ("Factura ajustada: " + ready.length + " producto(s) + envío " + money(shipAmt) + ".")
            : ("Factura ajustada: " + ready.length + " producto(s)."))
          : (shipOn
            ? ("Factura guardada: " + ready.length + " producto(s) + envío " + money(shipAmt) + ".")
            : ("Factura guardada: " + ready.length + " producto(s).")));
      }
    } else if (d.kind === "consumo") {
      if (!d.product) return fail("Elige el producto.");
      var q3 = parseMoney(d.qty);
      if (!(q3 > 0)) return fail("Escribe la cantidad.");
      var stockCasa = productStock(d.product);
      if (stockCasa <= 0) return fail("Sin stock. Registra una compra antes de consumir.");
      if (q3 > stockCasa) return fail("No hay suficiente stock. Solo hay " + trimNum(stockCasa) + " en bodega.");
      var rec = L.receivedCost(db, d.product);
      var prod = findProduct(d.product) || {};
      var dealer = unitCharge(prod, L.HOUSE) || L.dealerUnit({ publicPrice: prod.publicPrice || prod.suggestedPrice, avgCost: rec.unit }, db.settings);
      db.consumption.push({
        id: L.uid("u"), date: d.date, who: d.who || L.HOUSE, product: d.product, qty: q3,
        costUnit: rec.unit, dealerUnit: dealer,
        note: d.note || "", by: person(), legacy: false,
      });
      afterSave("Consumo guardado. Autoconsumo quedó debiendo.");
    } else if (d.kind === "personal") {
      var amt = parseMoney(d.amount);
      if (!(amt > 0)) return fail("Escribe el valor.");
      db.personal.movements.push({ id: L.uid("m"), date: d.date, kind: d.personalKind === "Ingreso" ? "ingreso" : "gasto", amount: amt, method: L.cashLabel(d.method) || "Efectivo", category: d.category || "Otro", note: d.note || "", by: person() });
      afterSave("Listo. Quedó en el dinero de la casa.");
    } else if (d.kind === "sacar") {
      var outAmt = parseMoney(d.amount);
      if (!(outAmt > 0)) return fail("Escribe el valor a sacar.");
      var shortOut = cashShortMessage();
      if (shortOut) return fail(shortOut);
      var fromCh = L.cashChannel(d.from) || "Efectivo";
      var reason = d.sacarReason === "prestamo" ? "prestamo" : "uso";
      var debtId = "";
      if (d.editId) {
        var editOut = (db.cashMoves || []).filter(function (m) { return m.id === d.editId; })[0];
        if (!editOut) return fail("No encuentro esa sacada.");
        editOut.date = d.date;
        editOut.amount = outAmt;
        editOut.from = fromCh;
        editOut.note = d.note || "";
        editOut.reason = reason;
        editOut.debtId = d.debtId || editOut.debtId || "";
        afterSave("Sacada ajustada.");
      } else {
        if (reason === "prestamo") {
          if (!d.debtId) return fail("Elige el préstamo que vas a pagar.");
          var debtPay = (db.debts || []).filter(function (x) { return x.id === d.debtId; })[0];
          if (!debtPay || debtPay.paid) return fail("Ese préstamo ya no está pendiente.");
          debtId = debtPay.id;
          debtPay.amount = Math.max(0, L.num(debtPay.amount) - outAmt);
          if (debtPay.amount <= 0.5) { debtPay.amount = 0; debtPay.paid = true; }
        }
        db.cashMoves.push({
          id: L.uid("x"), date: d.date, kind: "sacar", amount: outAmt, from: fromCh, to: "",
          note: d.note || "", by: person(), legacy: false, reason: reason, debtId: debtId,
        });
        afterSave(reason === "prestamo" ? "Salida anotada y préstamo actualizado." : "Salida de caja anotada.");
      }
    } else if (d.kind === "traslado") {
      var moveAmt = parseMoney(d.amount);
      if (!(moveAmt > 0)) return fail("Escribe el valor a trasladar.");
      var fromMove = L.cashChannel(d.from) || "Efectivo";
      var toMove = L.cashChannel(d.to) || "Cuenta bancaria";
      if (fromMove === toMove) return fail("Elige dos fuentes distintas.");
      var shortMoveSave = cashShortMessage();
      if (shortMoveSave) return fail(shortMoveSave);
      db.cashMoves.push({ id: L.uid("x"), date: d.date, kind: "traslado", amount: moveAmt, from: fromMove, to: toMove, note: d.note || "", by: person(), legacy: false });
      afterSave("Traslado guardado.");
    } else if (d.kind === "ingresar") {
      var inAmt = parseMoney(d.amount);
      if (!(inAmt > 0)) return fail("Escribe el valor a ingresar.");
      var toIn = L.cashChannel(d.to) || "Cuenta bancaria";
      if (!toIn) return fail("Elige a qué fuente de caja llega.");
      ensureIncomeOrigins();
      var origin = String(d.origin || "").trim() || ((db.incomeOrigins[0] && db.incomeOrigins[0].name) || "Préstamo");
      var originDetail = String(d.originDetail || "").trim();
      if (originIsLoan(origin) && !originDetail) return fail("Escribe a quién le pediste prestado.");
      if (d.editId) {
        var editIn = (db.cashMoves || []).filter(function (m) { return m.id === d.editId; })[0];
        if (!editIn) return fail("No encuentro ese ingreso.");
        editIn.date = d.date;
        editIn.amount = inAmt;
        editIn.to = toIn;
        editIn.origin = origin;
        editIn.originDetail = originDetail;
        editIn.note = d.note || "";
        afterSave("Ingreso ajustado.");
      } else {
        db.cashMoves.push({
          id: L.uid("x"), date: d.date, kind: "ingresar", amount: inAmt, from: "", to: toIn,
          origin: origin, originDetail: originDetail, note: d.note || "", by: person(), legacy: false,
        });
        if (originIsLoan(origin)) {
          db.debts.push({ id: L.uid("d"), name: originDetail, amount: inAmt, note: "Ingreso a " + toIn + (d.note ? " · " + d.note : ""), paid: false, legacy: false });
        } else {
          db.sources.push({ id: L.uid("f"), name: origin + (originDetail ? " · " + originDetail : ""), amount: inAmt, legacy: false });
        }
        afterSave("Ingreso a caja guardado.");
      }
    } else if (d.kind === "caja-fuente") {
      var bankId = String(d.bankId || "").trim();
      var pickedBank = bankById(bankId);
      var walletName = cashWalletName(pickedBank);
      if (!pickedBank) return fail("Elige un banco o billetera de la lista.");
      if (!walletName) return fail("Elige un banco o billetera de la lista.");
      d.name = walletName;
      d.amount = d.editWallet ? String(Math.round(walletOpeningValue(d.editWallet)) || 0) : "0";
      if (d.editWallet) {
        var prevName = d.editWallet;
        var wasEfectivo = isEfectivoWallet(prevName);
        var wasBanco = isBancoWallet(prevName);
        var clashCore = (!wasEfectivo && walletName === L.efectivoName(db)) || (!wasBanco && walletName === L.bancoName(db));
        if (clashCore) return fail("Ya tienes una fuente con ese nombre.");
        var clash = (db.cashWallets || []).some(function (w) {
          return String(w.name || "") !== prevName && String(w.name || "").toLowerCase() === walletName.toLowerCase();
        });
        if (clash) return fail("Ya tienes una fuente con ese nombre.");
        if (wasEfectivo || wasBanco) {
          if (walletName !== prevName) {
            renameWalletRefs(prevName, walletName);
            if (wasEfectivo) db.settings.walletNameEfectivo = walletName;
            if (wasBanco) db.settings.walletNameBanco = walletName;
          }
          setWalletOpening(walletName, parseMoney(d.amount) || 0);
          setWalletBank(walletName, bankId || (wasEfectivo ? "efectivo" : "otro"));
        } else {
          var rowEdit = walletRecord(prevName);
          if (!rowEdit) return fail("No encuentro esa fuente.");
          if (walletName !== prevName) {
            renameWalletRefs(prevName, walletName);
            rowEdit.name = walletName;
          }
          setWalletOpening(walletName, parseMoney(d.amount) || 0);
          setWalletBank(walletName, bankId || "otro");
        }
        draft._savedName = walletName;
        afterSave("Fuente de caja actualizada.");
      } else {
        if (walletName === L.efectivoName(db) || walletName === L.bancoName(db) || walletName === "Efectivo" || walletName === "Cuenta bancaria") {
          return fail("Esa fuente ya existe. Elige otro banco o billetera.");
        }
        if ((db.cashWallets || []).some(function (w) { return String(w.name || "").toLowerCase() === walletName.toLowerCase(); })) {
          return fail("Ya tienes una fuente con ese nombre.");
        }
        db.cashWallets.push({ id: L.uid("w"), name: walletName, opening: 0, bankId: bankId });
        draft._savedName = walletName;
        afterSave("Fuente de caja creada.");
      }
    } else if (d.kind === "origen-ingreso") {
      var originName = String(d.name || "").trim();
      if (!originName) return fail("Escribe el nombre del origen.");
      ensureIncomeOrigins();
      if (d.editOriginId) {
        var editRow = db.incomeOrigins.filter(function (o) { return o.id === d.editOriginId; })[0];
        if (!editRow) return fail("No encuentro esa fuente.");
        var clashEdit = db.incomeOrigins.some(function (o) {
          return o.id !== d.editOriginId && String(o.name || "").toLowerCase() === originName.toLowerCase();
        });
        if (clashEdit) return fail("Ya tienes una fuente con ese nombre.");
        editRow.name = originName;
        draft._savedName = originName;
        afterSave("Nombre actualizado.");
      } else {
        if (db.incomeOrigins.some(function (o) { return String(o.name || "").toLowerCase() === originName.toLowerCase(); })) {
          return fail("Ya tienes esa fuente de ingreso.");
        }
        db.incomeOrigins.push({ id: L.uid("o"), name: originName });
        draft._savedName = originName;
        afterSave("Fuente de ingreso agregada.");
      }
    } else if (d.kind === "deuda") {
      if (!d.name) return fail("Escribe a quién le debes.");
      var debtAmt = parseMoney(d.amount);
      if (!(debtAmt > 0)) return fail("Escribe el valor.");
      db.debts.push({ id: L.uid("d"), name: d.name, amount: debtAmt, note: d.note || "", paid: false, legacy: false });
      afterSave("Deuda anotada.");
    } else if (d.kind === "fuente") {
      if (!d.name) return fail("Escribe de dónde salió.");
      db.sources.push({ id: L.uid("f"), name: d.name, amount: parseMoney(d.amount), legacy: false });
      afterSave("Fuente anotada.");
    }
  }

  function fail(msg) {
    ui.error = msg;
    render();
    return false;
  }
  function afterSave(msg) {
    var kind = draft.kind;
    var savedName = draft._savedName || "";
    if (resume && (kind === "producto" || kind === "cliente" || kind === "origen-ingreso" || kind === "caja-fuente")) {
      var backDraft = resume.draft;
      var backStack = resume.stack.slice();
      var cashField = resume.cashField || "";
      resume = null;
      draft = backDraft;
      if (kind === "producto") draft.product = savedName;
      if (kind === "cliente") draft.client = savedName;
      if (kind === "origen-ingreso") draft.origin = savedName;
      if (kind === "caja-fuente" && savedName) {
        if (cashField) draft[cashField] = savedName;
        else if (draft.kind === "compra") draft.paidWith = savedName;
        else if (draft.kind === "venta") draft.payMethod = savedName;
        else if (draft.kind === "pago") draft.method = savedName;
        else if (draft.kind === "ingresar") draft.to = savedName;
        else if (draft.kind === "sacar") draft.from = savedName;
        else if (draft.kind === "traslado") draft.to = savedName;
      }
      if (draft.kind === "venta") fillSaleTotal(false);
      if (backStack.length && backStack[backStack.length - 1].name === "picker") backStack.pop();
      ui.q = "";
      persist();
      stack = backStack;
      toast(msg);
      render();
      return;
    }
    var wasEdit = !!(draft && draft.editId);
    var wasWalletEdit = !!(draft && draft.editWallet);
    resume = null;
    draft = null;
    ui.q = "";
    ui.bankOpen = false;
    persist();
    if (wasEdit) {
      if (ui.cajaRegReturn) {
        ui.histMode = "caja";
        stack = [{ name: "history" }, { name: "caja-registros" }];
      } else {
        stack = [{ name: "history" }];
      }
    }
    else if (kind === "producto") stack = [{ name: "history" }, { name: "catalog" }];
    else if (kind === "cliente") stack = [{ name: "history" }, { name: "clients" }];
    else if (kind === "caja-fuente" || kind === "ingresar" || kind === "sacar" || kind === "traslado" || kind === "fuente" || kind === "personal" || wasWalletEdit) {
      ui.histMode = "caja";
      stack = [{ name: "history" }];
    }
    else if (kind === "deuda") {
      ui.histMode = "caja";
      stack = [{ name: "history" }, { name: "caja-deudas" }];
    }
    else stack = [{ name: "history" }];
    toast(msg);
    render();
  }

  function safeUrl(u) {
    try {
      var x = new URL(u);
      if (x.protocol === "https:" || x.protocol === "http:") return x.href;
    } catch (e) {}
    return "";
  }

  function onClick(e) {
    var t = e.target.closest("[data-act]");
    if (!t) return;
    var act = t.dataset.act;
    if (act === "tab") { ui.q = ""; ui.menu = false; goTab(t.dataset.to); return; }
    if (act === "menu") { ui.menu = !ui.menu; render(); return; }
    if (act === "menu-close") { ui.menu = false; render(); return; }
    if (act === "menu-go") {
      ui.menu = false;
      ui.q = "";
      var to = t.dataset.to;
      if (t.dataset.how === "tab") goTab(to);
      else {
        if (to === "catalog") { ui.catalogLine = ""; ui.catalogItem = ""; }
        if (stack[0] && (stack[0].name === "money" || stack[0].name === "history" || stack[0].name === "inventory" || stack[0].name === "home" || stack[0].name === "day" || stack[0].name === "lead")) {
          stack = [{ name: "history" }];
        }
        if (to === "money") {
          ui.histMode = "caja";
          to = "history";
        }
        if (to === "history") {
          stack = [{ name: "history" }];
          render();
          return;
        }
        if (to === "cotizar") {
          ui.fabOpen = false;
          draft = { kind: "cotizar", client: "", saleLines: [createSaleLine()] };
          push({ name: "picker", which: "client" });
          return;
        }
        push({ name: to });
      }
      return;
    }
    if (act === "shop-tab") {
      ui.shopTab = t.dataset.tab === "compra" ? "compra" : (t.dataset.tab === "pago" ? "pago" : "venta");
      ui.fabOpen = false;
      render();
      return;
    }
    if (act === "fab-toggle") {
      ui.fabOpen = !ui.fabOpen;
      render();
      return;
    }
    if (act === "edu") { ui.edu = t.dataset.to; render(); return; }
    if (act === "edu-expand") {
      var which = t.dataset.which || "";
      ui.eduExpand = ui.eduExpand === which ? "" : which;
      render();
      return;
    }
    if (act === "edu-quote-open") {
      ui.eduOverlay = "quote";
      render();
      return;
    }
    if (act === "edu-quote-close") {
      ui.eduOverlay = null;
      ui.eduExpand = "";
      setEduFlag("quoteSeen", true);
      if (dayDraft) dayDraft.quoteSeen = true;
      toast("Cita marcada como vista.");
      render();
      return;
    }
    if (act === "edu-quote-share") {
      shareEduQuoteCard();
      return;
    }
    if (act === "edu-pick-day") {
      var pick = t.dataset.date || "";
      var maxDay = L.todayISO();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(pick) || pick > maxDay) return;
      var weekOk = L.recentDays(maxDay, 7);
      if (weekOk.indexOf(pick) < 0) return;
      dayDraft = dayDraft || {};
      dayDraft.date = pick;
      ui.eduExpand = "";
      ui.eduReader = false;
      ui.eduAudio = false;
      ui.eduAudioPlaying = false;
      ui.eduEventId = "";
      loadDayDraft();
      render();
      return;
    }
    if (act === "edu-passage-open") {
      var planPass = eduDayPlan(eduViewDate());
      if (!planPass.page) { toast("No hay página programada para ese día."); return; }
      ui.eduReader = true;
      render();
      return;
    }
    if (act === "edu-passage-close") {
      ui.eduReader = false;
      render();
      return;
    }
    if (act === "edu-passage-done") {
      ui.eduReader = false;
      setEduFlag("passageDone", true);
      if (dayDraft) dayDraft.passageDone = true;
      toast("Lectura completada.");
      render();
      return;
    }
    if (act === "edu-passage-share") {
      var planShare = eduDayPlan(eduViewDate());
      var txt = (planShare.page && planShare.page.text) || "";
      var shareBody = planShare.pageLabel + "\n\n" + txt;
      if (navigator.share) {
        navigator.share({ title: planShare.pageLabel, text: shareBody }).catch(function () {});
      } else {
        try {
          navigator.clipboard.writeText(shareBody);
          toast("Texto copiado.");
        } catch (eShare) {
          toast("No se pudo compartir.");
        }
      }
      return;
    }
    if (act === "edu-audio-open") {
      var planAud = eduDayPlan(eduViewDate());
      if (!safeUrl(planAud.audioUrl)) { toast("No hay audio para ese día."); return; }
      ui.eduAudio = true;
      ui.eduAudioPlaying = false;
      eduSpotifyCtrl = null;
      eduSpotifyUri = "";
      stopEduWaveBars();
      render();
      return;
    }
    if (act === "edu-audio-toggle") {
      var planToggle = eduDayPlan(eduViewDate());
      var rawAud = planToggle.audioUrl;
      if (!safeUrl(rawAud)) { toast("No hay audio para ese día."); return; }
      if (isSpotifyAudioUrl(rawAud)) {
        var uriSp = spotifyUriFromUrl(rawAud);
        if (!uriSp) { toast("No pude leer ese enlace de Spotify."); return; }
        if (ui.eduAudioPlaying) {
          try {
            if (eduSpotifyCtrl) {
              if (eduSpotifyCtrl.togglePlay) eduSpotifyCtrl.togglePlay();
              else if (eduSpotifyCtrl.pause) eduSpotifyCtrl.pause();
            }
          } catch (ePause) {}
          paintEduAudioPlaying(false);
          return;
        }
        function playSp(ctrl) {
          try {
            if (ctrl.play) ctrl.play();
            else if (ctrl.togglePlay) ctrl.togglePlay();
            paintEduAudioPlaying(true);
          } catch (ePlay) {
            toast("No se pudo iniciar Spotify. Intenta de nuevo.");
          }
        }
        if (eduSpotifyCtrl && eduSpotifyUri === uriSp) {
          playSp(eduSpotifyCtrl);
          return;
        }
        // El controller aún no cargó: montarlo y pedir un segundo toque con gesto válido.
        mountEduSpotify(uriSp);
        toast("Cargando audio… toca Reproducir otra vez.");
        return;
      }
      if (ui.eduAudioPlaying) {
        ui.eduAudioPlaying = false;
        var stopFrame = document.getElementById("edu-audio-frame");
        if (stopFrame) stopFrame.removeAttribute("src");
        var stopAud = document.getElementById("edu-audio-el");
        if (stopAud) try { stopAud.pause(); } catch (eSa) {}
        stopEduWaveBars();
        render();
        return;
      }
      var embedNow = audioEmbedUrl(rawAud);
      if (audioIsDirectFile(rawAud) || embedNow) {
        ui.eduAudioPlaying = true;
        render();
        return;
      }
      try { window.open(safeUrl(rawAud), "_blank", "noopener"); } catch (eOpen) {}
      toast("Audio abierto.");
      return;
    }
    if (act === "edu-audio-close") {
      ui.eduAudio = false;
      ui.eduAudioPlaying = false;
      try { if (eduSpotifyCtrl && eduSpotifyCtrl.pause) eduSpotifyCtrl.pause(); } catch (eCl) {}
      eduSpotifyCtrl = null;
      eduSpotifyUri = "";
      stopEduWaveBars();
      render();
      return;
    }
    if (act === "edu-audio-done" || act === "edu-audio-mark") {
      setEduFlag("audioDone", true);
      if (dayDraft) dayDraft.audioDone = true;
      if (act === "edu-audio-done") {
        ui.eduAudio = false;
        ui.eduAudioPlaying = false;
        try { if (eduSpotifyCtrl && eduSpotifyCtrl.pause) eduSpotifyCtrl.pause(); } catch (eDn) {}
        eduSpotifyCtrl = null;
        eduSpotifyUri = "";
        stopEduWaveBars();
        toast("Audio marcado.");
        render();
      }
      return;
    }
    if (act === "edu-club-join") {
      var joinUrl = safeUrl(t.dataset.url || "");
      var joinKey = t.dataset.key || "";
      if (!joinUrl) { toast("Revisa el enlace del encuentro."); return; }
      if (joinKey) markEduClubDone(eduViewDate(), joinKey);
      window.open(joinUrl, "_blank", "noopener");
      render();
      return;
    }
    if (act === "edu-club-done") {
      var doneKey = t.dataset.key || "";
      if (!doneKey) return;
      markEduClubDone(eduViewDate(), doneKey);
      toast("Club de Crecimiento marcado.");
      render();
      return;
    }
    if (act === "edu-event-open") {
      var openId = t.dataset.id || "";
      var openEv = eduEventById(openId);
      if (!openEv || eduEventIsPast(openEv)) { toast("Ese evento ya pasó."); return; }
      ui.eduEventId = openId;
      render();
      return;
    }
    if (act === "edu-event-close") {
      ui.eduEventId = "";
      render();
      return;
    }
    if (act === "edu-event-copy-code") {
      var code = t.dataset.code || "";
      if (!code) return;
      try {
        navigator.clipboard.writeText(code);
        toast("Código copiado.");
      } catch (eCode) {
        toast(code);
      }
      return;
    }
    if (act === "edu-event-share") {
      var shareEv = eduEventById(ui.eduEventId);
      if (!shareEv || eduEventIsPast(shareEv)) { toast("Ese evento ya pasó."); return; }
      var invite = eduEventInviteText(shareEv);
      var shareImgs = eduEventImages(shareEv);
      var files = [];
      shareImgs.forEach(function (src, i) {
        var blob = dataUrlToBlob(src);
        if (!blob) return;
        try {
          files.push(new File([blob], "invitacion-" + (i + 1) + ".jpg", { type: blob.type || "image/jpeg" }));
        } catch (eFile) {}
      });
      if (files.length && navigator.share && navigator.canShare && navigator.canShare({ files: files })) {
        navigator.share({ title: shareEv.title || "Invitación", text: invite, files: files }).catch(function () {});
        return;
      }
      if (files[0] && navigator.share && navigator.canShare && navigator.canShare({ files: [files[0]] })) {
        navigator.share({ title: shareEv.title || "Invitación", text: invite, files: [files[0]] }).catch(function () {});
        return;
      }
      if (navigator.share) {
        navigator.share({ title: shareEv.title || "Invitación", text: invite }).catch(function () {});
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(invite).then(function () { toast("Invitación copiada. Pégala para compartir."); }, function () { toast("No pude compartir."); });
      } else {
        toast("Copia estos datos para invitar: " + (shareEv.title || ""));
      }
      return;
    }
    if (act === "admin-tab") {
      if (!isAdmin()) return;
      var toTab = t.dataset.to || "home";
      if (toTab === "edu" && ui.adminTab === "edu") ui.adminEduPane = "";
      ui.adminTab = toTab;
      if (toTab === "edu") {
        if (!ui.adminDay) ui.adminDay = L.todayISO();
        if (!ui.adminMonth) ui.adminMonth = ui.adminDay.slice(0, 7);
      }
      if (ui.adminTab !== "edu") ui.adminEduPane = "";
      if (ui.adminTab !== "edu" || !ui.adminEduPane) clearAdminClubForm();
      if (ui.adminTab !== "eventos") {
        ui.adminEventId = "";
        ui.adminEventImages = [];
        ui.adminEventDraft = null;
        ui.adminEventForm = false;
      }
      if (ui.adminTab !== "cuentas") {
        ui.adminAccountId = "";
        ui.adminCuentaNote = "";
      } else {
        var cuentasReady = window.AvanzaCloud && window.AvanzaCloud.loadRedPeople
          ? window.AvanzaCloud.loadRedPeople().then(function (people) {
            (people || []).forEach(rememberPerson);
          }).catch(function () {})
          : Promise.resolve();
        cuentasReady.then(function () { return loadAdminCuentas(); }).then(function () { render(); });
      }
      if (ui.adminTab !== "ingresos") {
        ui.adminSolicitudId = "";
        ui.adminSolicitudNote = "";
      } else {
        watchAdminSolicitudes();
        if (window.AvanzaCloud && window.AvanzaCloud.loadSolicitudes) {
          window.AvanzaCloud.loadSolicitudes().then(function (rows) {
            ui.adminSolicitudes = rows || [];
            render();
          }).catch(function () {});
        }
        if (window.AvanzaCloud && window.AvanzaCloud.loadRedPeople) {
          window.AvanzaCloud.loadRedPeople().then(function (people) {
            (people || []).forEach(rememberPerson);
            render();
          }).catch(function () {});
        }
      }
      render();
      return;
    }
    if (act === "admin-cuenta-open") {
      if (!isAdmin()) return;
      ui.adminAccountId = ui.adminAccountId === t.dataset.id ? "" : (t.dataset.id || "");
      ui.adminCuentaNote = "";
      ui.adminCuentaUserDraft = null;
      ui.adminCuentaPassDraft = null;
      render();
      return;
    }
    if (act === "admin-cuenta-user") {
      if (!isAdmin()) return;
      var userPerson = netPerson(t.dataset.id || ui.adminAccountId);
      var nextUser = ((document.getElementById("admin-cuenta-user") || {}).value || ui.adminCuentaUserDraft || "").trim();
      if (!userPerson) return;
      var nextPhone = phoneE164(nextUser);
      if (!nextPhone) {
        ui.adminCuentaNote = "El usuario debe ser un celular de 10 dígitos.";
        render();
        return;
      }
      var taken = netPersonByPhone(nextPhone);
      if (taken && taken.id !== userPerson.id) {
        ui.adminCuentaNote = "Ese celular ya es de otra cuenta.";
        render();
        return;
      }
      if (!userPerson.authLoginEmail && userPerson.authPhone && window.AvanzaCloud && window.AvanzaCloud.phoneEmail) {
        userPerson.authLoginEmail = window.AvanzaCloud.phoneEmail(userPerson.authPhone);
      }
      userPerson.authPhone = nextPhone;
      userPerson.phone = nextPhone;
      stampAuthPhone(userPerson);
      ui.adminCuentas = ui.adminCuentas || {};
      var prevCuenta = ui.adminCuentas[userPerson.id] || {};
      ui.adminCuentas[userPerson.id] = { usuario: nextPhone, password: prevCuenta.password || "" };
      ui.adminCuentaUserDraft = nextPhone;
      ui.adminCuentaNote = "Guardando usuario…";
      render();
      markPersonDirty(userPerson);
      persist().then(function (ok) {
        if (window.AvanzaCloud && window.AvanzaCloud.saveAdminCuenta) {
          window.AvanzaCloud.saveAdminCuenta(userPerson.id, ui.adminCuentas[userPerson.id]).catch(function () {});
        }
        ui.adminCuentaNote = ok ? "Usuario actualizado." : "No pude guardar el usuario. Inténtalo de nuevo.";
        if (ok) ui.adminCuentaUserDraft = null;
        render();
      });
      return;
    }
    if (act === "admin-cuenta-save" || act === "admin-cuenta-restore") {
      if (!isAdmin()) return;
      var cuenta = netPerson(t.dataset.id || ui.adminAccountId);
      var nextCuentaPass = String(((document.getElementById("admin-cuenta-pass") || {}).value || ui.adminCuentaPassDraft || ""));
      var nextCuentaUser = ((document.getElementById("admin-cuenta-user") || {}).value || ui.adminCuentaUserDraft || "").trim();
      var restoreAccess = act === "admin-cuenta-restore";
      if (!cuenta) return;
      markPersonDirty(cuenta);
      if (!accountHasPhoneLogin(cuenta)) {
        ui.adminCuentaNote = "Todavía no creó la cuenta.";
        render();
        return;
      }
      if (nextCuentaPass.length < 6) {
        ui.adminCuentaNote = "La contraseña debe tener al menos 6 caracteres.";
        render();
        return;
      }
      if (restoreAccess && nextCuentaUser) {
        var restorePhone = phoneE164(nextCuentaUser);
        if (!restorePhone) {
          ui.adminCuentaNote = "El usuario debe ser un celular de 10 dígitos.";
          render();
          return;
        }
        var takenRestore = netPersonByPhone(restorePhone);
        if (takenRestore && takenRestore.id !== cuenta.id) {
          ui.adminCuentaNote = "Ese celular ya es de otra cuenta.";
          render();
          return;
        }
        if (!cuenta.authLoginEmail && cuenta.authPhone && window.AvanzaCloud && window.AvanzaCloud.phoneEmail) {
          cuenta.authLoginEmail = window.AvanzaCloud.phoneEmail(cuenta.authPhone);
        }
        cuenta.authPhone = restorePhone;
        cuenta.phone = restorePhone;
        stampAuthPhone(cuenta);
      }
      ui.adminCuentaPassDraft = nextCuentaPass;
      ui.adminCuentaNote = restoreAccess ? "Restaurando acceso…" : "Guardando…";
      render();
      var userReady = restoreAccess ? persist() : Promise.resolve(true);
      var saveJob;
      var selfAdmin = cuenta.id === "admin" && phoneAccountUser() && window.AvanzaCloud && window.AvanzaCloud.updatePassword;
      var currentGuesses = [];
      var savedPass = savedAccountPass(cuenta.id);
      if (savedPass) currentGuesses.push(savedPass);
      currentGuesses.push(phonePassDefault(cuenta.authPhone || cuenta.phone));
      currentGuesses.push(phonePassDefault(cuenta.authLoginEmail));
      if (selfAdmin) saveJob = window.AvanzaCloud.updatePassword(nextCuentaPass).then(function () { return { restored: false }; });
      else if (window.AvanzaCloud && window.AvanzaCloud.adminSetPassword) {
        saveJob = window.AvanzaCloud.adminSetPassword(cuenta, nextCuentaPass, currentGuesses).then(function () {
          return { restored: false };
        }).catch(function (err) {
          var code = err && err.code;
          if (code === "gmail" || code === "missing" || code === "weak") throw err;
          if (!window.AvanzaCloud.createResetPhoneLogin) throw err;
          return window.AvanzaCloud.createResetPhoneLogin(nextCuentaPass).then(function (created) {
            if (!created || !created.uid || !created.email) throw err;
            cuenta.authUids = mergeIdList(cuenta.authUids, cuenta.authUid, created.uid);
            if (!accountIsGmail(cuenta)) cuenta.authUid = created.uid;
            cuenta.authLoginEmail = created.email;
            if (!cuenta.authPhone) {
              cuenta.authPhone = phoneE164(cuenta.phone) || cuenta.phone || "";
              cuenta.phone = cuenta.authPhone;
            }
            stampAuthPhone(cuenta);
            var linkBook = window.AvanzaCloud.adminLinkBook
              ? window.AvanzaCloud.adminLinkBook(cuenta.id, cuenta.authUid, cuenta.authUids).catch(function () { return null; })
              : Promise.resolve();
            return linkBook.then(function () { return persist(); }).then(function () {
              return { restored: true };
            });
          });
        });
      } else saveJob = Promise.reject(new Error("cloud"));
      saveJob = userReady.then(function () { return saveJob; });
      saveJob.then(function (result) {
        var usuario = accountUsuario(cuenta);
        ui.adminCuentas = ui.adminCuentas || {};
        ui.adminCuentas[cuenta.id] = { usuario: usuario, password: nextCuentaPass };
        var secretIds = mergeIdList(cuenta.authUids, cuenta.authUid);
        var secretJobs = secretIds.map(function (uid) {
          if (!window.AvanzaCloud || !window.AvanzaCloud.saveLoginSecret) return Promise.resolve();
          return window.AvanzaCloud.saveLoginSecret(uid, { password: nextCuentaPass, personId: cuenta.id, email: cuenta.authLoginEmail || "" }).catch(function () {});
        });
        if (window.AvanzaCloud && window.AvanzaCloud.saveAdminCuenta) {
          secretJobs.push(window.AvanzaCloud.saveAdminCuenta(cuenta.id, { usuario: usuario, password: nextCuentaPass }).catch(function () {}));
        }
        return Promise.all(secretJobs).then(function () { return result || { restored: false }; });
      }).then(function (result) {
        ui.adminCuentaPassDraft = null;
        ui.adminCuentaUserDraft = null;
        var usuarioNow = accountUsuario(cuenta);
        ui.adminCuentaNote = result && result.restored
          ? ("Acceso restaurado. Usuario " + usuarioNow + ". Contraseña " + nextCuentaPass + ".")
          : (restoreAccess
            ? ("Acceso listo. Usuario " + usuarioNow + ". Contraseña " + nextCuentaPass + ".")
            : "Contraseña actualizada.");
        render();
      }).catch(function (err) {
        var code = err && err.code;
        ui.adminCuentaNote = code === "gmail"
          ? "Esta cuenta entra con Gmail."
          : (code === "missing"
            ? "Esa cuenta no está en Firebase."
            : (code === "auth/requires-recent-login"
              ? "Cierra sesión, entra de nuevo y vuelve a ajustar la contraseña."
              : "No pude restaurar el acceso. Inténtalo de nuevo."));
        render();
      });
      return;
    }
    if (act === "admin-edu-pane") {
      if (!isAdmin()) return;
      ui.adminTab = "edu";
      ui.adminEduPane = t.dataset.to || "";
      ui.adminPageEdit = -1;
      if (ui.adminEduPane !== "club") clearAdminClubForm();
      render();
      return;
    }
    if (act === "admin-month") {
      if (!isAdmin()) return;
      shiftAdminMonth(Number(t.dataset.dir) || 0);
      render();
      return;
    }
    if (act === "admin-day-edit") {
      if (!isAdmin()) return;
      var whichDay = t.dataset.which || "";
      ui.adminDayEdit = ui.adminDayEdit === whichDay ? "" : whichDay;
      render();
      return;
    }
    if (act === "admin-club-new") {
      if (!isAdmin()) return;
      ui.adminTab = "edu";
      ui.adminEduPane = "club";
      ui.adminClubForm = true;
      ui.adminClubId = "";
      ui.adminClubImage = "";
      ui.adminClubDraft = {
        mode: "date",
        date: L.todayISO(),
        weekdays: [],
        time: "19:00",
        zoomUrl: "",
        youtubeUrl: "",
        activeFrom: "",
      };
      render();
      return;
    }
    if (act === "admin-club-edit") {
      if (!isAdmin()) return;
      ensureEdu();
      var clubEditId = t.dataset.id || "";
      var clubFound = eduClubRules().filter(function (r) { return r.id === clubEditId; })[0];
      if (!clubFound) { toast("Encuentro no encontrado."); return; }
      ui.adminTab = "edu";
      ui.adminEduPane = "club";
      ui.adminClubForm = true;
      ui.adminClubId = clubEditId;
      ui.adminClubImage = clubFound.image || "";
      ui.adminClubDraft = {
        mode: clubFound.mode === "weekday" ? "weekday" : "date",
        date: clubFound.date || "",
        weekdays: Array.isArray(clubFound.weekdays) ? clubFound.weekdays.slice() : [],
        time: clubFound.time || "",
        zoomUrl: clubFound.zoomUrl || "",
        youtubeUrl: clubFound.youtubeUrl || "",
        activeFrom: clubFound.activeFrom || "",
      };
      render();
      return;
    }
    if (act === "admin-club-cancel") {
      if (!isAdmin()) return;
      clearAdminClubForm();
      render();
      return;
    }
    if (act === "admin-club-mode") {
      if (!isAdmin()) return;
      pullAdminClubDraft();
      ui.adminClubDraft = ui.adminClubDraft || {};
      ui.adminClubDraft.mode = t.dataset.mode === "weekday" ? "weekday" : "date";
      ui.adminClubForm = true;
      render();
      return;
    }
    if (act === "admin-club-weekday") {
      if (!isAdmin()) return;
      pullAdminClubDraft();
      ui.adminClubDraft = ui.adminClubDraft || { mode: "weekday", weekdays: [] };
      ui.adminClubDraft.mode = "weekday";
      var dayNum = Number(t.dataset.day);
      var days = Array.isArray(ui.adminClubDraft.weekdays) ? ui.adminClubDraft.weekdays.slice() : [];
      var at = days.indexOf(dayNum);
      if (at >= 0) days.splice(at, 1);
      else if (dayNum >= 0 && dayNum <= 6) days.push(dayNum);
      ui.adminClubDraft.weekdays = days;
      ui.adminClubForm = true;
      render();
      return;
    }
    if (act === "admin-club-photo-del") {
      if (!isAdmin()) return;
      pullAdminClubDraft();
      ui.adminClubImage = "";
      ui.adminClubForm = true;
      render();
      return;
    }
    if (act === "admin-club-del") {
      if (!isAdmin()) return;
      ensureEdu();
      var clubDelId = t.dataset.id || "";
      db.edu.club = (db.edu.club || []).filter(function (r) { return r.id !== clubDelId; });
      if (ui.adminClubId === clubDelId) clearAdminClubForm();
      persist();
      toast("Encuentro quitado.");
      render();
      return;
    }
    if (act === "admin-club-save") {
      if (!isAdmin()) return;
      ensureEdu();
      pullAdminClubDraft();
      var clubDraft = ui.adminClubDraft || {};
      var clubMode = clubDraft.mode === "weekday" ? "weekday" : "date";
      var clubDate = String(clubDraft.date || "").trim();
      var clubDays = Array.isArray(clubDraft.weekdays) ? clubDraft.weekdays.map(Number).filter(function (n) { return n >= 0 && n <= 6; }) : [];
      var clubTime = String(clubDraft.time || "").trim();
      var clubZoom = String(clubDraft.zoomUrl || "").trim();
      var clubYoutube = String(clubDraft.youtubeUrl || "").trim();
      var clubExisting = ui.adminClubId ? eduClubRules().filter(function (r) { return r.id === ui.adminClubId; })[0] : null;
      if (clubMode === "date") {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(clubDate)) { toast("Elige la fecha del encuentro."); return; }
        if (clubDate < L.todayISO() && !(clubExisting && clubExisting.date === clubDate)) {
          toast("Elige hoy o una fecha futura.");
          return;
        }
      } else if (!clubDays.length) {
        toast("Elige al menos un día de la semana.");
        return;
      }
      if (/^\d{2}:\d{2}:\d{2}$/.test(clubTime)) clubTime = clubTime.slice(0, 5);
      if (!/^\d{2}:\d{2}$/.test(clubTime)) { toast("Elige la hora del encuentro."); return; }
      if (clubZoom && !isZoomUrl(clubZoom)) { toast("Revisa el enlace de Zoom."); return; }
      if (clubYoutube && !isYoutubeUrl(clubYoutube)) { toast("Revisa el enlace de YouTube."); return; }
      if (!clubZoom && !clubYoutube) { toast("Pon el enlace de Zoom o de YouTube."); return; }
      var clubImage = ui.adminClubImage && String(ui.adminClubImage).indexOf("data:image") === 0 ? ui.adminClubImage : "";
      if (clubExisting) {
        clubExisting.mode = clubMode;
        clubExisting.date = clubMode === "date" ? clubDate : "";
        clubExisting.weekdays = clubMode === "weekday" ? clubDays : [];
        clubExisting.time = clubTime;
        clubExisting.zoomUrl = clubZoom;
        clubExisting.youtubeUrl = clubYoutube;
        clubExisting.image = clubImage;
        if (!clubExisting.activeFrom) clubExisting.activeFrom = L.todayISO();
      } else {
        db.edu.club.push({
          id: L.uid("club"),
          mode: clubMode,
          date: clubMode === "date" ? clubDate : "",
          weekdays: clubMode === "weekday" ? clubDays : [],
          time: clubTime,
          zoomUrl: clubZoom,
          youtubeUrl: clubYoutube,
          image: clubImage,
          activeFrom: L.todayISO(),
        });
      }
      clearAdminClubForm();
      render();
      persist().then(function (ok) {
        if (ok) toast(clubExisting ? "Encuentro actualizado." : "Encuentro publicado.");
      });
      return;
    }
    if (act === "admin-event-new") {
      if (!isAdmin()) return;
      ui.adminTab = "eventos";
      ui.adminEventForm = true;
      ui.adminEventId = "";
      ui.adminEventImages = [];
      ui.adminEventDraft = null;
      render();
      return;
    }
    if (act === "admin-event-edit") {
      if (!isAdmin()) return;
      var editId = t.dataset.id || "";
      var found = eduEventById(editId);
      if (!found) { toast("Evento no encontrado."); return; }
      ui.adminTab = "eventos";
      ui.adminEventId = editId;
      ui.adminEventImages = eduEventImages(found).slice();
      ui.adminEventDraft = {
        type: found.type || "",
        title: found.title || "",
        date: found.date || "",
        place: found.place || "",
        zoomUrl: found.zoomUrl || "",
        zoomCode: found.zoomCode || "",
        otherUrl: found.otherUrl || "",
        note: found.note || "",
      };
      render();
      return;
    }
    if (act === "admin-event-cancel") {
      if (!isAdmin()) return;
      ui.adminEventId = "";
      ui.adminEventImages = [];
      ui.adminEventDraft = null;
      ui.adminEventForm = false;
      render();
      return;
    }
    if (act === "admin-event-photo-del") {
      if (!isAdmin()) return;
      pullAdminEventDraft();
      var delImg = Number(t.dataset.i);
      if (!Array.isArray(ui.adminEventImages)) ui.adminEventImages = [];
      if (delImg >= 0 && delImg < ui.adminEventImages.length) ui.adminEventImages.splice(delImg, 1);
      render();
      return;
    }
    if (act === "admin-event-del") {
      if (!isAdmin()) return;
      ensureEdu();
      var delId = t.dataset.id || "";
      db.edu.events = (db.edu.events || []).filter(function (e) { return e.id !== delId; });
      if (ui.adminEventId === delId) {
        ui.adminEventId = "";
        ui.adminEventImages = [];
        ui.adminEventDraft = null;
      }
      persist();
      toast("Evento quitado.");
      render();
      return;
    }
    if (act === "admin-event-save") {
      if (!isAdmin()) return;
      ensureEdu();
      var aeType = ((document.getElementById("ae-type") || {}).value || "").trim() || "Junta de negocio";
      var aeTitle = ((document.getElementById("ae-title") || {}).value || "").trim();
      var aeDate = ((document.getElementById("ae-date") || {}).value || "").trim();
      var aePlace = ((document.getElementById("ae-place") || {}).value || "").trim();
      var aeZoom = ((document.getElementById("ae-zoom") || {}).value || "").trim();
      var aeZoomCode = ((document.getElementById("ae-zoom-code") || {}).value || "").trim();
      var aeOther = ((document.getElementById("ae-other") || {}).value || "").trim();
      var aeNote = ((document.getElementById("ae-note") || {}).value || "").trim();
      if (!aeTitle) { toast("Escribe el título del evento."); return; }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(aeDate)) { toast("Elige la fecha del evento."); return; }
      if (aeZoom && !safeUrl(aeZoom)) { toast("Revisa el enlace de Zoom."); return; }
      if (aeOther && !safeUrl(aeOther)) { toast("Revisa el otro enlace."); return; }
      var aeImages = Array.isArray(ui.adminEventImages) ? ui.adminEventImages.slice() : [];
      var aeImage = aeImages[0] || "";
      var existing = ui.adminEventId ? eduEventById(ui.adminEventId) : null;
      if (existing) {
        existing.type = aeType;
        existing.title = aeTitle;
        existing.date = aeDate;
        existing.place = aePlace;
        existing.zoomUrl = aeZoom;
        existing.zoomCode = aeZoomCode;
        existing.otherUrl = aeOther;
        existing.note = aeNote;
        existing.images = aeImages;
        existing.image = aeImage;
      } else {
        db.edu.events.push({
          id: L.uid("ev"),
          type: aeType,
          title: aeTitle,
          date: aeDate,
          place: aePlace,
          zoomUrl: aeZoom,
          zoomCode: aeZoomCode,
          otherUrl: aeOther,
          note: aeNote,
          images: aeImages,
          image: aeImage,
        });
      }
      ui.adminEventId = "";
      ui.adminEventImages = [];
      ui.adminEventDraft = null;
      ui.adminEventForm = false;
      render();
      persist().then(function (ok) {
        if (ok) toast(existing ? "Evento actualizado." : "Evento publicado.");
      });
      return;
    }
    if (act === "admin-day") {
      if (!isAdmin()) return;
      ui.adminTab = "edu";
      ui.adminEduPane = "cal";
      ui.adminDay = t.dataset.day || L.todayISO();
      ui.adminMonth = ui.adminDay.slice(0, 7);
      ui.adminDayEdit = "";
      render();
      return;
    }
    if (act === "admin-day-save") {
      if (!isAdmin()) return;
      ensureEdu();
      var daySave = ui.adminDay || L.todayISO();
      var themeEl = document.getElementById("ad-theme");
      var quoteEl = document.getElementById("ad-quote");
      var pageEl = document.getElementById("ad-page");
      var audioEl = document.getElementById("ad-audio");
      var audioLabEl = document.getElementById("ad-audio-label");
      var entry = db.edu.schedule[daySave] || {};
      if (themeEl) entry.theme = String(themeEl.value || "").trim();
      if (quoteEl) entry.quoteIndex = Number(quoteEl.value);
      if (pageEl) entry.pageIndex = pageEl.value !== "" ? Number(pageEl.value) : null;
      if (audioEl) entry.audioUrl = String(audioEl.value || "").trim();
      if (audioLabEl) entry.audioLabel = String(audioLabEl.value || "").trim();
      if (!entry.theme) delete entry.theme;
      if (entry.pageIndex == null || !Number.isFinite(entry.pageIndex)) delete entry.pageIndex;
      if (!entry.audioUrl) delete entry.audioUrl;
      db.edu.schedule[daySave] = entry;
      persist();
      ui.adminDayEdit = "";
      toast("Frase guardada.");
      render();
      return;
    }
    if (act === "admin-day-clear") {
      if (!isAdmin()) return;
      ensureEdu();
      var dayClear = ui.adminDay || L.todayISO();
      var clearEntry = db.edu.schedule[dayClear] || {};
      delete clearEntry.quoteIndex;
      if (clearEntry.theme || clearEntry.pageIndex != null || clearEntry.audioUrl || clearEntry.audioLabel) db.edu.schedule[dayClear] = clearEntry;
      else delete db.edu.schedule[dayClear];
      persist();
      toast("Volvió la frase automática.");
      render();
      return;
    }
    if (act === "admin-book-meta") {
      if (!isAdmin()) return;
      ensureEdu();
      db.edu.book.title = ((document.getElementById("ab-title") || {}).value || "").trim();
      db.edu.book.author = ((document.getElementById("ab-author") || {}).value || "").trim();
      db.edu.book.startDate = ((document.getElementById("ab-start") || {}).value || L.todayISO()).trim() || L.todayISO();
      persist();
      toast("Libro actualizado.");
      render();
      return;
    }
    if (act === "admin-page-edit") {
      if (!isAdmin()) return;
      var pe = Number(t.dataset.i);
      ui.adminPageEdit = ui.adminPageEdit === pe ? -1 : pe;
      render();
      return;
    }
    if (act === "admin-page-save") {
      if (!isAdmin()) return;
      ensureEdu();
      var psi = Number(t.dataset.i);
      var ptxt = (document.getElementById("admin-page-text") || {}).value || "";
      if (db.edu.book.pages[psi]) {
        db.edu.book.pages[psi].text = String(ptxt).trim();
        persist();
        toast("Página guardada.");
        ui.adminPageEdit = -1;
        render();
      }
      return;
    }
    if (act === "admin-book-search") {
      if (!isAdmin()) return;
      var qBook = ((document.getElementById("admin-book-q") || {}).value || "").trim();
      searchAdminBooks(qBook);
      return;
    }
    if (act === "admin-book-pick") {
      if (!isAdmin()) return;
      ensureEdu();
      pickAdminBook(t.dataset.i);
      return;
    }
    if (act === "admin-audio-add") {
      if (!isAdmin()) return;
      ensureEdu();
      var audioLabel = ((document.getElementById("aa-label") || {}).value || "").trim();
      var audioUrl = safeUrl(((document.getElementById("aa-url") || {}).value || "").trim());
      if (!audioUrl) { toast("Pega un enlace de audio válido."); return; }
      if (!db.edu.audios.length) db.edu.audioStart = L.todayISO();
      db.edu.audios.push({ label: audioLabel || ("Audio " + (db.edu.audios.length + 1)), url: audioUrl });
      persist();
      toast("Audio agregado a la lista.");
      render();
      return;
    }
    if (act === "admin-audio-del") {
      if (!isAdmin()) return;
      ensureEdu();
      var audioDel = Number(t.dataset.i);
      if (audioDel >= 0) db.edu.audios.splice(audioDel, 1);
      persist();
      render();
      return;
    }
    if (act === "admin-audio-move") {
      if (!isAdmin()) return;
      ensureEdu();
      var audioMove = Number(t.dataset.i);
      var audioDir = Number(t.dataset.dir) || 0;
      var audioTo = audioMove + audioDir;
      if (audioMove >= 0 && audioTo >= 0 && audioTo < db.edu.audios.length) {
        var swapped = db.edu.audios[audioMove];
        db.edu.audios[audioMove] = db.edu.audios[audioTo];
        db.edu.audios[audioTo] = swapped;
        persist();
        render();
      }
      return;
    }
    if (act === "admin-book-move") {
      if (!isAdmin()) return;
      ensureEdu();
      var bookMove = Number(t.dataset.i);
      var bookDir = Number(t.dataset.dir) || 0;
      var bookTo = bookMove + bookDir;
      var bookQueue = db.edu.bookQueue || [];
      if (bookMove >= 0 && bookTo >= 0 && bookTo < bookQueue.length) {
        var bookSwap = bookQueue[bookMove];
        bookQueue[bookMove] = bookQueue[bookTo];
        bookQueue[bookTo] = bookSwap;
        db.edu.bookQueue = bookQueue;
        applyQueueHeadAsCurrent();
        persist();
        syncQueueCurrentBook();
        ensureNextEduBook();
        toast("Orden de lectura actualizado.");
        render();
      }
      return;
    }
    if (act === "admin-book-pick-next") {
      if (!isAdmin()) return;
      ensureEdu();
      var pickId = String(t.dataset.id || "");
      var pickQueue = (db.edu.bookQueue || []).slice();
      if (!pickId || pickQueue.indexOf(pickId) < 0) return;
      if (pickQueue[0] === pickId) {
        toast("Ese libro ya se está leyendo.");
        return;
      }
      if (bookIsRead(pickId)) delete db.edu.booksRead[pickId];
      pickQueue = pickQueue.filter(function (id) { return id !== pickId; });
      pickQueue.splice(1, 0, pickId);
      db.edu.bookQueue = pickQueue;
      persist();
      ensureNextEduBook();
      toast("Quedó como siguiente libro.");
      render();
      return;
    }
    if (act === "admin-book-now") {
      if (!isAdmin()) return;
      ensureEdu();
      var nowId = String(t.dataset.id || "");
      var nowQueue = (db.edu.bookQueue || []).slice();
      if (!nowId || nowQueue.indexOf(nowId) < 0) return;
      if (bookIsRead(nowId)) delete db.edu.booksRead[nowId];
      nowQueue = [nowId].concat(nowQueue.filter(function (id) { return id !== nowId; }));
      db.edu.bookQueue = nowQueue;
      persist();
      syncQueueCurrentBook();
      ensureNextEduBook();
      toast("Ahora se lee este libro.");
      render();
      return;
    }
    if (act === "admin-book-paste") {
      if (!isAdmin()) return;
      ensureEdu();
      var paste = ((document.getElementById("ab-paste") || {}).value || "").trim();
      if (!paste) { toast("Pega o escribe el texto primero."); return; }
      var pagesPaste = splitEduTextToPages(paste);
      if (!pagesPaste.length) { toast("No pude partir el texto."); return; }
      db.edu.book.title = ((document.getElementById("ab-title") || {}).value || "").trim() || db.edu.book.title || "Lectura pegada";
      db.edu.book.author = ((document.getElementById("ab-author") || {}).value || "").trim() || db.edu.book.author || "";
      db.edu.book.startDate = ((document.getElementById("ab-start") || {}).value || "").trim() || db.edu.book.startDate || L.todayISO();
      db.edu.book.pages = pagesPaste;
      db.edu.book.id = L.uid("book");
      db.edu.book.guidedVersion = db.edu.book.guidedVersion || 1;
      ui.adminBookPaste = "";
      persist();
      toast(pagesPaste.length + " lecturas diarias listas.");
      render();
      return;
    }
    if (act === "admin-next-book") {
      if (!isAdmin()) return;
      ensureEdu();
      var nextPaste = ((document.getElementById("nb-paste") || {}).value || ui.adminNextPaste || "").trim();
      if (!nextPaste) { toast("Pega o carga el texto del libro."); return; }
      var nextTitle = ui.adminPickedTitle || ui.adminBookQuery || ((db.edu.nextBook || {}).title) || "Lectura";
      var nextAuthor = ui.adminPickedAuthor || ((db.edu.nextBook || {}).author) || "";
      var asNextPaste = currentEduBookActive();
      var nextCount = installEduReadings({ title: nextTitle, author: nextAuthor }, nextPaste, asNextPaste);
      if (!nextCount) { toast("No pude partir el texto."); return; }
      ui.adminNextPaste = "";
      ui.adminBookNote = asNextPaste
        ? ("Siguiente libro listo: " + nextCount + " lecturas diarias.")
        : ("Libro listo: " + nextCount + " lecturas diarias.");
      toast(nextCount + " lecturas diarias armadas.");
      render();
      return;
    }
    if (act === "admin-next-clear") {
      if (!isAdmin()) return;
      ensureEdu();
      db.edu.nextBook = null;
      db.edu.nextBookName = "";
      persist();
      toast("Próximo libro quitado.");
      render();
      return;
    }
    if (act === "admin-book-seed") {
      if (!isAdmin()) return;
      ensureEdu();
      seedEduBookIfNeeded(true);
      db.edu.book.startDate = ((document.getElementById("ab-start") || {}).value || "").trim() || L.todayISO();
      persist();
      toast("Libro de 30 días restaurado.");
      render();
      return;
    }
    if (act === "lead-check") {
      var today = L.todayISO();
      var row = db.checkins[today] || {};
      row.lead = row.lead || {};
      row.lead[t.dataset.key] = !row.lead[t.dataset.key];
      db.checkins[today] = row;
      persist();
      render();
      return;
    }
    if (act === "lead-expand") {
      ui.leadExpand = ui.leadExpand === t.dataset.which ? "" : t.dataset.which;
      render();
      return;
    }
    if (act === "lead-goal-done") {
      ensureLeadGoals();
      var donePlan = db.leadGoals[t.dataset.plan];
      if (!donePlan) return;
      var doneItem = ensureLeadItem(donePlan, t.dataset.key);
      doneItem.done = !doneItem.done;
      persist();
      render();
      return;
    }
    if (act === "net-open") {
      ui.leadNetOpen = ui.leadNetOpen === t.dataset.id ? "" : t.dataset.id;
      render();
      return;
    }
    if (act === "admin-ingreso-ok") {
      if (!isAdmin()) return;
      ensureNetwork();
      var ingresoName = ((document.getElementById("admin-ingreso-name") || {}).value || "").trim();
      var ingresoCode = normalizeAmwayCode((document.getElementById("admin-ingreso-code") || {}).value || "");
      var ingresoSponsor = normalizeAmwayCode((document.getElementById("admin-ingreso-sponsor") || {}).value || "");
      var ingresoPhone = ((document.getElementById("admin-ingreso-phone") || {}).value || "").trim();
      if (!ingresoName) { ui.adminSolicitudNote = "Escribe el nombre."; render(); return; }
      if (!ingresoCode) { ui.adminSolicitudNote = "Escribe el código Amway."; render(); return; }
      if (!ingresoSponsor) { ui.adminSolicitudNote = "Escribe el código de quien invita."; render(); return; }
      if (ingresoSponsor === ingresoCode) { ui.adminSolicitudNote = "El código de quien invita debe ser distinto."; render(); return; }
      resolveSponsorPerson(ingresoSponsor).then(function (sponsor) {
        if (!sponsor || sponsor.status !== "active") {
          ui.adminSolicitudNote = "Ese código de quien invita no está activo en la red.";
          render();
          return;
        }
        return cloudLookupPerson({ code: ingresoCode }).then(function (existing) {
          if (existing && existing.authUid) {
            ui.adminSolicitudNote = "Ese código ya tiene una cuenta.";
            render();
            return;
          }
          var person = existing;
          if (!person) {
            person = {
              id: L.uid("n"),
              name: ingresoName,
              phone: ingresoPhone,
              amwayCode: ingresoCode,
              sponsorId: sponsor.id,
              invite: ingresoCode,
              status: "invited",
              root: false,
              diamond: false,
              monthPoints: {},
              leadGoals: {},
              streak: 0,
            };
            db.network.people.push(person);
          } else {
            person.sponsorId = sponsor.id;
            person.amwayCode = ingresoCode;
            person.invite = ingresoCode;
            person.name = ingresoName || person.name;
            if (ingresoPhone) person.phone = ingresoPhone;
            person.status = "invited";
          }
          markPersonDirty(person);
          var savePersonJob = window.AvanzaCloud.savePerson ? window.AvanzaCloud.savePerson(person) : Promise.resolve();
          return savePersonJob.then(function () {
            persist();
            ui.adminSolicitudNote = "";
            toast("Acceso habilitado. Ya puede crear la cuenta con su código Amway.");
            render();
          });
        });
      }).catch(function () {
        ui.adminSolicitudNote = "No pude habilitar el acceso.";
        render();
      });
      return;
    }
    if (act === "net-invite-ok") {
      ensureNetwork();
      var code = normalizeAmwayCode((document.getElementById("net-invite") || {}).value || "");
      var found = netPeople().filter(function (p) {
        if (!p || p.id === "admin") return false;
        return normalizeAmwayCode(p.amwayCode) === code || normalizeAmwayCode(p.invite) === code;
      })[0];
      if (!found) {
        ui.leadInviteNote = "Ese código de empresario no está vinculado.";
        render();
        return;
      }
      ui.accountOpen = true;
      ui.accountCode = code;
      ui.accountStep = found.authUid ? "login-phone" : "register-profile";
      ui.accountNote = found.authUid
        ? "Entra con tu celular. Cada empresario ve solo sus registros."
        : "Completa tu nombre, el negocio y el país para crear la cuenta.";
      writePendingAmway(found.authUid ? "" : code);
      ui.leadInviteNote = "";
      portalPassed = false;
      clearSessionMark();
      render();
      return;
    }
    if (act === "net-admin-enter") {
      if (cloudUser && !cloudUser.isAnonymous && authUserIsAdmin(cloudUser)) {
        enterAdminSession(cloudUser);
        return;
      }
      ui.leadInviteNote = "El administrador entra con su celular.";
      render();
      return;
    }
    if (act === "lead-review") {
      ensureLeadGoals();
      var reviewPlan = db.leadGoals[t.dataset.plan];
      if (!reviewPlan) return;
      document.querySelectorAll("[data-lead-goal], [data-lead-note], [data-lead-due]").forEach(function (el) {
        pullLeadField(el);
      });
      reviewPlan.lastReview = L.todayISO();
      persist();
      toast("Revisión de metas guardada.");
      render();
      return;
    }
    if (act === "push") {
      ui.q = "";
      ui.fabOpen = false;
      var pushTo = t.dataset.to;
      if (pushTo === "catalog") { ui.catalogLine = ""; ui.catalogItem = ""; }
      if (pushTo === "money") {
        ui.histMode = "caja";
        pushTo = "history";
      }
      if (pushTo === "caja-movimientos") ui.cashMovesLimit = 30;
      push({ name: pushTo });
      return;
    }
    if (act === "catalog-line") {
      ui.catalogLine = t.dataset.line;
      ui.catalogItem = "";
      ui.q = "";
      render();
      return;
    }
    if (act === "catalog-item") {
      ui.catalogLine = t.dataset.line;
      ui.catalogItem = t.dataset.item;
      ui.q = "";
      render();
      return;
    }
    if (act === "set-line") {
      rememberEdits();
      ui.editLine = t.dataset.line;
      ui.editItem = "";
      render();
      return;
    }
    if (act === "set-item") {
      rememberEdits();
      ui.editItem = t.dataset.item;
      render();
      return;
    }
    if (act === "set-status") {
      rememberEdits();
      ui.editStatus = t.dataset.status;
      render();
      return;
    }
    if (act === "catalog-search") {
      ui.catalogSearch = !ui.catalogSearch;
      if (!ui.catalogSearch) ui.q = "";
      render();
      var finder = document.getElementById("q");
      if (finder) finder.focus();
      return;
    }
    if (act === "back") {
      if (route().name === "admin" && ui.adminTab && ui.adminTab !== "home") {
        if (ui.adminTab === "edu" && ui.adminEduPane) {
          if (ui.adminEduPane === "club" && (ui.adminClubForm || ui.adminClubId)) {
            clearAdminClubForm();
            render();
            return;
          }
          ui.adminEduPane = "";
          ui.adminDayEdit = "";
          clearAdminClubForm();
          render();
          return;
        }
        if (ui.adminTab === "eventos" && (ui.adminEventForm || ui.adminEventId)) {
          ui.adminEventForm = false;
          ui.adminEventId = "";
          ui.adminEventImages = [];
          ui.adminEventDraft = null;
          render();
          return;
        }
        if (ui.adminTab === "cuentas" && ui.adminAccountId) {
          ui.adminAccountId = "";
          ui.adminCuentaNote = "";
          render();
          return;
        }
        ui.adminTab = "home";
        ui.adminEduPane = "";
        render();
        return;
      }
      back();
      return;
    }
    if (act === "form") {
      var preset = {};
      if (t.dataset.product) preset.product = t.dataset.product;
      if (t.dataset.client) preset.client = t.dataset.client;
      if (t.dataset.originId) preset.editOriginId = t.dataset.originId;
      draft = defaultDraft(t.dataset.kind, preset);
      ui.q = "";
      ui.fabOpen = false;
      ui.bankOpen = false;
      if (t.dataset.kind === "venta" || t.dataset.kind === "pago" || t.dataset.kind === "compra") ui.shopTab = t.dataset.kind;
      push({ name: "form", kind: t.dataset.kind });
      return;
    }
    if (act === "edit-wallet") {
      var walletName = t.dataset.name || "";
      if (!walletName) return;
      ui.bankOpen = false;
      ui.q = "";
      ui.fabOpen = false;
      draft = defaultDraft("caja-fuente", {
        editWallet: walletName,
        name: walletName,
        amount: String(Math.round(walletOpeningValue(walletName)) || ""),
        bankId: walletBankId(walletName),
      });
      push({ name: "form", kind: "caja-fuente" });
      return;
    }
    if (act === "create-base") {
      pullDraft();
      resume = { draft: clone(draft), stack: stack.slice(), cashField: t.dataset.cashField || "" };
      var basePreset = {};
      if (t.dataset.originId) basePreset.editOriginId = t.dataset.originId;
      draft = defaultDraft(t.dataset.kind, basePreset);
      ui.q = "";
      ui.bankOpen = false;
      push({ name: "form", kind: t.dataset.kind });
      return;
    }
    if (act === "picker") {
      pullDraft();
      ui.q = "";
      push({ name: "picker", which: t.dataset.which });
      return;
    }
    if (act === "pick") {
      applyPick(t.dataset.value);
      return;
    }
    if (act === "sale-line-add") {
      if (!draft || (draft.kind !== "venta" && draft.kind !== "cotizar")) return;
      saleLines().push(createSaleLine());
      render();
      return;
    }
    if (act === "buy-line-add") {
      if (!compraUsesBuyLines()) return;
      buyLines().push(createBuyLine());
      render();
      return;
    }
    if (act === "buy-qty") {
      if (!compraUsesBuyLines()) return;
      var idxBuyQty = Number(t.dataset.line);
      var dirBuy = Number(t.dataset.dir) || 0;
      var linesBuyQty = buyLines();
      var lineBuyQty = linesBuyQty[idxBuyQty];
      if (!lineBuyQty) return;
      lineBuyQty.qty = String(Math.max(1, (parseMoney(lineBuyQty.qty) || 1) + dirBuy));
      syncBuyLine(lineBuyQty);
      render();
      return;
    }
    if (act === "buy-line-remove") {
      if (!compraUsesBuyLines()) return;
      var idxBuyDrop = Number(t.dataset.line);
      var linesBuyDrop = buyLines();
      if (linesBuyDrop.length <= 1) {
        toast("La factura debe tener al menos un producto.");
        return;
      }
      linesBuyDrop.splice(idxBuyDrop, 1);
      render();
      return;
    }
    if (act === "sale-qty") {
      if (!draft || (draft.kind !== "venta" && draft.kind !== "cotizar")) return;
      var idxQty = Number(t.dataset.line);
      var dirQty = Number(t.dataset.dir) || 0;
      var linesQty = saleLines();
      var lineQty = linesQty[idxQty];
      if (!lineQty) return;
      var nextQty = Math.max(1, (parseMoney(lineQty.qty) || 1) + dirQty);
      if (!isQuoteDraft() && lineQty.product) {
        var leftQty = lineStockRemaining(lineQty.product, idxQty);
        if (nextQty > leftQty) {
          nextQty = Math.max(1, leftQty);
          toast("Solo hay " + trimNum(leftQty) + " en stock.");
        }
      }
      lineQty.qty = String(nextQty);
      syncSaleLine(lineQty, idxQty);
      render();
      return;
    }
    if (act === "sale-line-remove") {
      if (!draft || (draft.kind !== "venta" && draft.kind !== "cotizar")) return;
      var idxDrop = Number(t.dataset.line);
      var linesDrop = saleLines();
      if (linesDrop.length <= 1) {
        toast(isQuoteDraft() ? "La cotización debe tener al menos un producto." : "La venta debe tener al menos un producto.");
        return;
      }
      linesDrop.splice(idxDrop, 1);
      render();
      return;
    }
    if (act === "pick-new") {
      var input = document.getElementById("newName");
      var value = input ? input.value.trim() : "";
      if (!value) { toast("Escribe el nombre primero."); return; }
      applyPick(value);
      return;
    }
    if (act === "choice") {
      pullDraft();
      if (draft.kind === "compra" && t.dataset.name === "paidWith" && t.dataset.cashShort === "1" && !draft.editId) {
        var needPick = purchaseCashExtra();
        toast((t.dataset.value || "Esa fuente") + " no alcanza para pagar " + money(needPick) + " adicionales. Elige otra con saldo suficiente.");
        return;
      }
      draft[t.dataset.name] = t.dataset.value;
      if (t.dataset.name === "type" && !draft.ivaTouched) {
        draft.ivaPct = "0";
      }
      if (t.dataset.name === "payApply") {
        if (t.dataset.value === "total") draft.paySaleIds = [];
        else if (!Array.isArray(draft.paySaleIds)) draft.paySaleIds = [];
      }
      if (draft.kind === "compra" && t.dataset.name === "shipApply") {
        if ((t.dataset.value === "Sí" || t.dataset.value === "si") && !parseMoney(draft.shipAmount)) {
          draft.shipAmount = defaultShipAmount();
        }
      }
      if (draft.kind === "traslado" && t.dataset.name === "from") {
        draft.to = t.dataset.value === "Efectivo" ? "Cuenta bancaria" : "Efectivo";
      }
      if (draft.kind === "traslado" && t.dataset.name === "to" && draft.from === t.dataset.value) {
        draft.from = t.dataset.value === "Efectivo" ? "Cuenta bancaria" : "Efectivo";
      }
      render();
      return;
    }
    if (act === "toggle-pay-sale") {
      pullDraft();
      var sid = String(t.dataset.id || "");
      if (!sid) return;
      if (!Array.isArray(draft.paySaleIds)) draft.paySaleIds = [];
      var ix = draft.paySaleIds.indexOf(sid);
      if (ix >= 0) draft.paySaleIds.splice(ix, 1);
      else draft.paySaleIds.push(sid);
      draft.payApply = "products";
      var dueSel = 0;
      openClientCharges(draft.client || "").forEach(function (r) {
        if (draft.paySaleIds.indexOf(r.id) >= 0) dueSel += r.due;
      });
      if (dueSel > 0 && (!String(draft.amount || "").trim() || L.num(draft.amount) === 0)) {
        draft.amount = String(Math.round(dueSel));
      }
      render();
      return;
    }
    if (act === "stock") {
      ui.q = "";
      ui.menu = false;
      stack = [{ name: "history" }, { name: "inventory" }];
      render();
      return;
    }
    if (act === "loyalty-filter") {
      var nextLoy = t.dataset.value || "Todos";
      ui.loyaltyFilter = ui.loyaltyFilter === nextLoy && nextLoy !== "Todos" ? "Todos" : nextLoy;
      if (ui.loyaltyFilter === "cronograma") {
        var todayCrono = L.todayISO();
        ui.loyaltyDay = todayCrono;
        ui.loyaltyWeekStart = mondayOfWeek(todayCrono);
        ui.loyaltyMonth = monthKeyOf(todayCrono);
        if (!ui.loyaltyCronoMode) ui.loyaltyCronoMode = "semana";
      }
      render();
      return;
    }
    if (act === "loyalty-crono-mode") {
      ui.loyaltyCronoMode = t.dataset.mode === "mes" ? "mes" : "semana";
      ui.loyaltyFilter = "cronograma";
      ensureLoyaltyCrono();
      if (ui.loyaltyCronoMode === "mes") ui.loyaltyMonth = monthKeyOf(ui.loyaltyDay || L.todayISO());
      else ui.loyaltyWeekStart = mondayOfWeek(ui.loyaltyDay || L.todayISO());
      render();
      return;
    }
    if (act === "loyalty-crono-nav" || act === "loyalty-week") {
      ensureLoyaltyCrono();
      var dir = Number(t.dataset.dir) || 0;
      var todayNav = L.todayISO();
      if (ui.loyaltyCronoMode === "mes") {
        ui.loyaltyMonth = shiftMonthKey(ui.loyaltyMonth || monthKeyOf(ui.loyaltyDay || todayNav), dir);
        var mb = monthBounds(ui.loyaltyMonth);
        ui.loyaltyDay = (todayNav >= mb.first && todayNav <= mb.last) ? todayNav : mb.first;
        ui.loyaltyWeekStart = mondayOfWeek(ui.loyaltyDay);
      } else {
        ui.loyaltyWeekStart = L.addDays(ui.loyaltyWeekStart || mondayOfWeek(todayNav), dir * 7);
        var endWeek = L.addDays(ui.loyaltyWeekStart, 6);
        ui.loyaltyDay = (todayNav >= ui.loyaltyWeekStart && todayNav <= endWeek) ? todayNav : ui.loyaltyWeekStart;
        ui.loyaltyMonth = monthKeyOf(ui.loyaltyDay);
      }
      ui.loyaltyFilter = "cronograma";
      render();
      return;
    }
    if (act === "loyalty-day") {
      var dayPick = t.dataset.day || L.todayISO();
      ui.loyaltyDay = dayPick;
      ui.loyaltyWeekStart = mondayOfWeek(dayPick);
      ui.loyaltyMonth = monthKeyOf(dayPick);
      ui.loyaltyFilter = "cronograma";
      render();
      return;
    }
    if (act === "loyalty-notify-toggle") {
      var kind = t.dataset.kind === "recompra" ? "recompra" : "seguimiento";
      var field = kind === "recompra" ? "loyaltyNotifyRebuy" : "loyaltyNotifyFollow";
      var turningOn = !loyaltyTypeNotifyOn(kind);
      if (turningOn) {
        requestLoyaltyNotify().then(function (ok) {
          db.settings[field] = true;
          if (!ok) toast("Activé el numerito de " + kind + ". Para avisos del celular, permite notificaciones.");
          else toast("Recorderis de " + kind + " activado.");
          persist();
          scheduleLoyaltyNotifications();
          render();
        });
        return;
      }
      db.settings[field] = false;
      clearLoyaltyNotifyTimers();
      persist();
      toast("Recorderis de " + kind + " desactivado.");
      scheduleLoyaltyNotifications();
      render();
      return;
    }
    if (act === "hist-mode") {
      var nextMode = t.dataset.mode || "grafica";
      ui.histMode = nextMode === "caja" ? "caja" : "grafica";
      ui.histLimit = 20;
      ui.cajaRegReturn = false;
      render();
      return;
    }
    if (act === "caja-registro") {
      ui.cajaRegFilter = t.dataset.value || "venta";
      ui.cajaRegLimit = 20;
      ui.cajaRegReturn = true;
      ui.histMode = "caja";
      push({ name: "caja-registros" });
      return;
    }
    if (act === "caja-reg-more") {
      ui.cajaRegLimit = (L.num(ui.cajaRegLimit) || 20) + 20;
      render();
      return;
    }
    if (act === "histfilter") {
      var nextFilter = t.dataset.value || "Todos";
      ui.histFilter = ui.histFilter === nextFilter && nextFilter !== "Todos" ? "Todos" : nextFilter;
      if (ui.histMode !== "caja") ui.histMode = "lista";
      ui.histLimit = 20;
      ui.cajaRegReturn = false;
      render();
      return;
    }
    if (act === "hist-more") {
      ui.histLimit = (L.num(ui.histLimit) || 20) + 20;
      render();
      return;
    }
    if (act === "cash-moves-more") {
      ui.cashMovesLimit = (L.num(ui.cashMovesLimit) || 30) + 30;
      render();
      return;
    }
    if (act === "adjust-move") {
      var moveRow = movements().filter(function (x) { return x.bucket === t.dataset.bucket && x.id === t.dataset.id; })[0]
        || cashLedger().filter(function (x) { return x.bucket === t.dataset.bucket && x.id === t.dataset.id; })[0];
      var adj = draftFromMove(moveRow);
      if (!adj) { toast("Este movimiento no se puede ajustar."); return; }
      draft = adj;
      ui.q = "";
      ui.error = "";
      push({ name: "form", kind: draft.kind });
      return;
    }
    if (act === "product") {
      push({ name: "product", product: t.dataset.name, from: t.dataset.from || "" });
      return;
    }
    if (act === "client") {
      ui.clientOpen = { datos: false, ventas: false, cobrar: false };
      resetClientMoves();
      push({ name: "client", client: t.dataset.name });
      return;
    }
    if (act === "client-moves-more") {
      if (!ui.clientMoves) resetClientMoves();
      if (t.dataset.which === "pays") ui.clientMoves.paysLimit = (L.num(ui.clientMoves.paysLimit) || 20) + 20;
      else ui.clientMoves.salesLimit = (L.num(ui.clientMoves.salesLimit) || 20) + 20;
      render();
      return;
    }
    if (act === "client-moves-range-open") {
      if (!ui.clientMoves) resetClientMoves();
      ui.clientMoves.rangeOpen = true;
      if (!ui.clientMoves.from) ui.clientMoves.from = L.addDays(L.todayISO(), -182);
      if (!ui.clientMoves.to) ui.clientMoves.to = L.todayISO();
      render();
      return;
    }
    if (act === "client-moves-range-apply") {
      if (!ui.clientMoves) resetClientMoves();
      var fromEl = document.querySelector('[data-client-range="from"]');
      var toEl = document.querySelector('[data-client-range="to"]');
      var fromV = fromEl ? String(fromEl.value || "").trim() : (ui.clientMoves.from || "");
      var toV = toEl ? String(toEl.value || "").trim() : (ui.clientMoves.to || "");
      if (!fromV || !toV) {
        toast("Elige fecha desde y hasta.");
        return;
      }
      if (fromV > toV) {
        toast("La fecha desde no puede ser mayor que hasta.");
        return;
      }
      ui.clientMoves.from = fromV;
      ui.clientMoves.to = toV;
      ui.clientMoves.active = true;
      ui.clientMoves.rangeOpen = true;
      ui.clientMoves.salesLimit = 20;
      ui.clientMoves.paysLimit = 20;
      render();
      return;
    }
    if (act === "client-moves-range-clear") {
      resetClientMoves();
      render();
      return;
    }
    if (act === "open-move") { push({ name: "move", bucket: t.dataset.bucket, id: t.dataset.id }); return; }
    if (act === "share-statement") {
      shareStatement(t.dataset.client);
      return;
    }
    if (act === "quote-start") {
      var quoteClient = t.dataset.client || "";
      if (!quoteClient) return;
      ui.q = "";
      ui.fabOpen = false;
      draft = { kind: "cotizar", client: quoteClient, saleLines: [createSaleLine()] };
      push({ name: "quote", client: quoteClient });
      return;
    }
    if (act === "quote-generate") {
      shareQuote();
      return;
    }
    if (act === "statement-close") {
      statementPreview = null;
      render();
      return;
    }
    if (act === "statement-download") {
      if (!statementPreview) return;
      var aS = document.createElement("a");
      aS.href = statementPreview.dataUrl;
      var dlPrefix = statementPreview.kind === "edu-quote" ? "cita-" : (statementPreview.kind === "quote" ? "cotizacion-" : "estado-cuenta-");
      var dlExt = statementPreview.kind === "edu-quote" ? ".jpg" : ".png";
      aS.download = dlPrefix + String(statementPreview.client || "n21").replace(/\s+/g, "-").toLowerCase() + dlExt;
      aS.click();
      return;
    }
    if (act === "statement-wa") {
      if (!statementPreview) return;
      var waS = waUrl(clientPhone(statementPreview.client), statementPreview.text);
      if (!waS) { toast("Ese cliente no tiene celular."); return; }
      window.open(waS, "_blank", "noopener");
      return;
    }
    if (act === "statement-share") {
      if (!statementPreview) return;
      var fileS = null;
      var sharePrefix = statementPreview.kind === "edu-quote" ? "cita-" : (statementPreview.kind === "quote" ? "cotizacion-" : "estado-cuenta-");
      var shareTitle = statementPreview.kind === "edu-quote" ? "Cita del día" : (statementPreview.kind === "quote" ? "Cotización" : "Estado de cuenta");
      var shareExt = statementPreview.kind === "edu-quote" ? ".jpg" : ".png";
      var shareType = statementPreview.kind === "edu-quote" ? "image/jpeg" : "image/png";
      try {
        if (statementPreview.blob) {
          fileS = new File(
            [statementPreview.blob],
            sharePrefix + String(statementPreview.client || "n21").replace(/\s+/g, "-").toLowerCase() + shareExt,
            { type: shareType }
          );
        }
      } catch (e) {}
      if (fileS && navigator.share && navigator.canShare && navigator.canShare({ files: [fileS] })) {
        navigator.share({ title: shareTitle, text: statementPreview.text, files: [fileS] }).catch(function () {});
        return;
      }
      toast("Tu celular no permite compartir imagen desde aquí.");
      return;
    }
    if (act === "copy") {
      var text = t.dataset.text || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast("Mensaje copiado."); }, function () { toast("No pude copiar. Selecciónalo a mano."); });
      } else toast("Selecciona el mensaje y cópialo.");
      return;
    }
    if (act === "whatsapp") {
      var url = t.dataset.url || "";
      var msgWa = t.dataset.text || "";
      if (!url) url = waUrl("", msgWa);
      try {
        var go = window.open(url, "_blank", "noopener");
        if (!go) location.href = url;
      } catch (e) {
        location.href = url;
      }
      return;
    }
    if (act === "followup-done") {
      var fuKey = t.dataset.key || "";
      if (!fuKey) return;
      db.settings.followUpDone = db.settings.followUpDone || {};
      db.settings.followUpDone[fuKey] = L.todayISO();
      persist();
      toast("Seguimiento listo. Ya no aparecerá esa pregunta.");
      render();
      return;
    }
    if (act === "repurchase-done") {
      var key = t.dataset.key || "";
      if (!key) return;
      db.settings.repurchaseDone = db.settings.repurchaseDone || {};
      db.settings.repurchaseDone[key] = L.todayISO();
      // Si marcó ✓, ya avisó: cierra el ciclo (no dejar recordatorio futuro de esa venta).
      if (db.settings.repurchaseReminders) {
        delete db.settings.repurchaseReminders[key];
        var doneRow = (snap().agenda || []).filter(function (a) { return repurchaseKey(a) === key; })[0];
        if (doneRow) delete db.settings.repurchaseReminders[repurchaseAltKey(doneRow)];
      }
      persist();
      toast("Listo. Ya no aparecerá ese aviso de recompra.");
      render();
      return;
    }
    if (act === "repurchase-reschedule") {
      var reschedKey = t.dataset.key || "";
      if (!reschedKey) return;
      var reschedAlt = [t.dataset.client, t.dataset.product].filter(Boolean).join("|");
      modal = {
        title: "Reagendar recompra",
        text: [t.dataset.client, t.dataset.product].filter(Boolean).join(" · "),
        dateField: true,
        dateValue: L.addDays(L.todayISO(), 7),
        key: reschedKey,
        yes: "Guardar fecha",
        onYes: function (dateVal) {
          if (!dateVal) { toast("Elige una fecha."); return; }
          if (String(dateVal) <= String(L.todayISO())) {
            toast("Elige una fecha posterior a hoy.");
            return;
          }
          db.settings.repurchaseReminders = db.settings.repurchaseReminders || {};
          db.settings.repurchaseReminders[reschedKey] = dateVal;
          clearRepurchaseDoneKeys([reschedKey, reschedAlt]);
          ui.showLater = true;
          persist();
          toast("Reagendada para " + L.formatDay(dateVal) + ". Ya no sale en Escribir ya.");
          render();
        },
      };
      render();
      return;
    }
    if (act === "reschedule-preset") {
      var daysN = Number(t.dataset.days || 7);
      var dateEl = document.getElementById("reschedule-date");
      if (dateEl) dateEl.value = L.addDays(L.todayISO(), daysN);
      return;
    }
    if (act === "pick-blocked") {
      toast(t.dataset.reason || "No disponible.");
      return;
    }
    if (act === "show-later") { ui.showLater = true; render(); return; }
    if (act === "cloud-retry") {
      loginError = "";
      render();
      return;
    }
    if (act === "welcome-account") {
      ui.accountOpen = true;
      ui.accountStep = readDeviceAccounts().length ? "saved-profiles" : "login-phone";
      ui.accountCode = "";
      writePendingAmway("");
      ui.accountNote = "";
      render();
      return;
    }
    if (act === "account-other") {
      ui.accountStep = "login-phone";
      ui.accountPhone = "";
      ui.accountNote = "";
      render();
      setTimeout(function () {
        var phoneEl = document.getElementById("account-phone");
        if (phoneEl) phoneEl.focus();
      }, 0);
      return;
    }
    if (act === "account-saved-back") {
      ui.accountStep = "saved-profiles";
      ui.accountNote = "";
      render();
      return;
    }
    if (act === "account-pick-profile") {
      var picked = readDeviceAccounts().filter(function (row) { return row && row.id === t.dataset.id; })[0];
      if (!picked) { ui.accountStep = "login"; render(); return; }
      ui.accountSavedName = picked.name || "";
      ui.accountSavedPhoto = picked.photo || "";
      ui.accountSavedGender = picked.gender || "";
      ui.accountSavedEmail = picked.email || "";
      ui.accountPhone = picked.phone || "";
      ui.accountStep = "saved-pass";
      ui.accountNote = "";
      ui.accountForgot = false;
      render();
      return;
    }
    if (act === "account-cancel") {
      ui.accountOpen = false;
      ui.accountBusy = false;
      ui.accountNote = "";
      ui.accountForgot = false;
      ui.accountRecoverPass = "";
      writePendingAmway("");
      render();
      return;
    }
    if (act === "account-login") {
      ui.accountStep = readDeviceAccounts().length ? "saved-profiles" : "login-phone";
      ui.accountCode = "";
      ui.accountForgot = false;
      ui.accountRecoverPass = "";
      writePendingAmway("");
      ui.accountNote = "";
      render();
      return;
    }
    if (act === "account-register") {
      ui.accountStep = "register-code";
      ui.accountNote = "";
      render();
      return;
    }
    if (act === "account-country") {
      ui.accountOwner = ((document.getElementById("account-owner") || {}).value || ui.accountOwner || "").trim();
      ui.accountBusiness = ((document.getElementById("account-business") || {}).value || ui.accountBusiness || "").trim();
      ui.accountCountry = t.dataset.id || "CO";
      render();
      return;
    }
    if (act === "account-gender") {
      ui.accountOwner = ((document.getElementById("account-owner") || {}).value || ui.accountOwner || "").trim();
      ui.accountBusiness = ((document.getElementById("account-business") || {}).value || ui.accountBusiness || "").trim();
      ui.accountGender = t.dataset.id || "";
      render();
      return;
    }
    if (act === "gender-pick") {
      db.settings.gender = t.dataset.id || "";
      persist();
      render();
      return;
    }
    if (act === "account-profile-ok") {
      ui.accountOwner = ((document.getElementById("account-owner") || {}).value || "").trim();
      ui.accountBusiness = ((document.getElementById("account-business") || {}).value || "").trim();
      if (!ui.accountOwner) { ui.accountNote = "Escribe tu nombre."; render(); return; }
      if (!ui.accountBusiness) { ui.accountNote = "Escribe el nombre del negocio."; render(); return; }
      if (!ui.accountCountry) { ui.accountNote = "Elige el país."; render(); return; }
      if (!ui.accountGender) { ui.accountNote = "Elige hombre, mujer o prefiero no decir."; render(); return; }
      if (ui.accountStep === "profile-complete") {
        ensureNetwork();
        var meProfile = netPersonByUid(cloudUser && cloudUser.uid) || netPerson(readNetId());
        if (!cloudUser) { ui.accountNote = "No pude guardar tus datos."; render(); return; }
        var finishProfile = function (person) {
          if (!person) { ui.accountNote = "No pude guardar tus datos."; render(); return; }
          person.profileName = ui.accountOwner;
          person.name = ui.accountOwner;
          person.businessName = ui.accountBusiness;
          person.country = ui.accountCountry;
          person.gender = ui.accountGender;
          rememberPerson(person);
          var saveJob = window.AvanzaCloud && window.AvanzaCloud.savePerson
            ? window.AvanzaCloud.savePerson(person).catch(function () { return null; })
            : Promise.resolve();
          ui.accountBusy = true;
          return saveJob.then(function () {
            ui.accountBusy = false;
            return enterWithAccount(cloudUser);
          });
        };
        if (meProfile) { finishProfile(meProfile); return; }
        cloudLookupPerson({ uid: cloudUser.uid, email: cloudUser.email, phone: ui.accountPhone }).then(finishProfile);
        return;
      }
      ui.accountStep = "register-phone";
      ui.accountNote = "";
      render();
      return;
    }
    if (act === "account-code-ok") {
      ensureNetwork();
      var typed = normalizeAmwayCode(((document.getElementById("account-code") || {}).value || ""));
      ui.accountCode = typed;
      if (!typed) { ui.accountNote = "Escribe el código de empresario Amway."; render(); return; }
      ui.accountBusy = true;
      ui.accountNote = "";
      render();
      cloudLookupPerson({ code: typed }).then(function (foundCode) {
        ui.accountBusy = false;
        if (foundCode && foundCode.authUid) {
          ui.accountNote = "Ese código ya tiene una cuenta. Ingresa con tu celular.";
          render();
          return;
        }
        if (foundCode && !foundCode.authUid) {
          writePendingAmway(typed);
          ui.accountStep = "register-profile";
          ui.accountNote = "";
          render();
          return;
        }
        ui.accountNote = "El administrador todavía no habilitó ese código de empresario.";
        render();
      }).catch(function () {
        ui.accountBusy = false;
        ui.accountNote = "No pude revisar ese código. Inténtalo de nuevo.";
        render();
      });
      return;
    }
    if (act === "account-link-phone") {
      var linkRaw = ((document.getElementById("account-phone") || {}).value || "").trim();
      var linkPhone = phoneE164(linkRaw);
      if (!linkPhone) { ui.accountNote = "Escribe un celular de 10 dígitos."; render(); return; }
      if (isAdminPhone(linkPhone)) { ui.accountNote = "Ese celular entra como administrador."; render(); return; }
      ensureNetwork();
      var takenPhone = netPersonByPhone(linkPhone);
      var linkPerson = netPerson(readNetId()) || netPersonByUid(cloudUser && cloudUser.uid) || netPersonByEmail(cloudUser && cloudUser.email) || netPersonByCode(ui.accountCode || readPendingAmway());
      if (takenPhone && linkPerson && takenPhone.id !== linkPerson.id) {
        ui.accountNote = "Ese celular ya tiene una cuenta.";
        render();
        return;
      }
      if (!linkPerson || !cloudUser) { ui.accountNote = "No pude guardar el celular."; render(); return; }
      var defaultPass = phonePassDefault(linkPhone);
      if (defaultPass.length < 6) { ui.accountNote = "Revisa el número de celular."; render(); return; }
      ui.accountBusy = true;
      ui.accountNote = "";
      ui.accountPhone = linkRaw;
      var linkJob = window.AvanzaCloud && window.AvanzaCloud.linkPhonePassword
        ? window.AvanzaCloud.linkPhonePassword(linkPhone, defaultPass)
        : Promise.reject(new Error("cloud"));
      linkJob.then(function (user) {
        linkPerson.authPhone = linkPhone;
        linkPerson.phone = linkPhone;
        linkPerson.authLoginEmail = window.AvanzaCloud.phoneEmail(linkPhone);
        stampAuthPhone(linkPerson);
        rememberAuth(linkPerson, user || cloudUser);
        rememberLoginSecret(defaultPass, linkPerson);
        if (window.AvanzaCloud.saveAdminCuenta) {
          window.AvanzaCloud.saveAdminCuenta(linkPerson.id, { usuario: linkPhone, password: defaultPass }).catch(function () {});
        }
        return finishAccountEnter(linkPerson, user || cloudUser);
      }).catch(function (err) {
        ui.accountBusy = false;
        ui.accountNote = err && err.code === "auth/credential-already-in-use"
          ? "Ese celular ya tiene una cuenta."
          : (err && err.code === "auth/provider-already-linked"
            ? "Esta cuenta ya tiene celular."
            : accountErrorText(err));
        render();
      });
      return;
    }
    if (act === "account-link-gmail") {
      if (!window.AvanzaCloud || !window.AvanzaCloud.linkGoogle) return;
      ui.accountBusy = true;
      ui.accountNote = "";
      window.AvanzaCloud.linkGoogle().then(function (user) {
        if (!user || !isGmailAddress(user.email)) {
          ui.accountBusy = false;
          ui.accountNote = "La cuenta debe ser de Gmail.";
          render();
          return;
        }
        var gPerson = netPerson(readNetId()) || netPersonByUid(user.uid) || netPersonByPhone(ui.accountPhone) || netPersonByCode(ui.accountCode || readPendingAmway());
        if (!gPerson) {
          ui.accountBusy = false;
          ui.accountNote = "No pude unir el Gmail.";
          render();
          return;
        }
        rememberAuth(gPerson, user);
        return finishAccountEnter(gPerson, user);
      }).catch(function (err) {
        ui.accountBusy = false;
        ui.accountNote = accountErrorText(err);
        render();
      });
      return;
    }
    if (act === "account-skip-gmail") {
      var skipPerson = netPerson(readNetId()) || netPersonByUid(cloudUser && cloudUser.uid) || netPersonByPhone(ui.accountPhone) || netPersonByCode(ui.accountCode || readPendingAmway());
      if (!skipPerson || !cloudUser) { ui.accountNote = "No pude continuar."; render(); return; }
      finishAccountEnter(skipPerson, cloudUser);
      return;
    }
    if (act === "account-google") {
      if (!window.AvanzaCloud || !window.AvanzaCloud.signInGoogle) return;
      ui.accountBusy = true;
      ui.accountNote = "";
      window.AvanzaCloud.signInGoogle().then(function (user) {
        if (!user) return;
        return enterWithAccount(user);
      }).catch(function (err) {
        ui.accountBusy = false;
        ui.accountNote = accountErrorText(err);
        render();
      });
      return;
    }
    if (act === "account-phone") {
      ui.accountStep = ui.accountStep === "register-choose" ? "register-phone" : "login-phone";
      ui.accountNote = "";
      render();
      return;
    }
    if (act === "account-phone-login" || act === "account-phone-register") {
      rememberAccountDraft();
      var phoneRaw = String(ui.accountPhone || ((document.getElementById("account-phone") || {}).value || "")).trim();
      var pass = String(ui.accountPass || ((document.getElementById("account-pass") || {}).value || ""));
      ui.accountPhone = phoneRaw;
      var phone = phoneE164(phoneRaw);
      if (!phone) { ui.accountNote = "Escribe un celular de 10 dígitos."; render(); return; }
      if (pass.length < 6) { ui.accountNote = "La contraseña debe tener al menos 6 caracteres."; render(); return; }
      if (act === "account-phone-register" && isAdminPhone(phone)) {
        ui.accountNote = "Ese celular entra como administrador. Usa Ingresar.";
        render();
        return;
      }
      ui.accountBusy = true;
      ui.accountNote = "";
      var lookupPhone = act === "account-phone-login" && !isAdminPhone(phone)
        ? cloudLookupPerson({ phone: phone })
        : Promise.resolve(act === "account-phone-login" ? netPersonByPhone(phone) : null);
      lookupPhone.then(function (phonePerson) {
        var loginEmail = phonePerson && phonePerson.authLoginEmail ? phonePerson.authLoginEmail : "";
        var phoneJob = act === "account-phone-login" && isAdminPhone(phone)
          ? signInAdminPhone(pass)
          : (window.AvanzaCloud && window.AvanzaCloud[act === "account-phone-register" ? "registerPhone" : "signInPhone"]
            ? (act === "account-phone-register"
              ? window.AvanzaCloud.registerPhone(phone, pass)
              : window.AvanzaCloud.signInPhone(phone, pass, loginEmail))
            : Promise.reject(new Error("cloud")));
        return phoneJob.then(function (user) {
          var usedPass = pass;
          pass = "";
          if (isAdminPhone(phone)) return enterAdminSession(user);
          return enterWithAccount(user).then(function () {
            return rememberLoginSecret(usedPass, netPersonByUid(user && user.uid) || phonePerson || netPersonByPhone(phone));
          });
        });
      }).catch(function (err) {
        pass = "";
        ui.accountBusy = false;
        ui.accountNote = accountErrorText(err);
        var badPass = err && (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found" || err.code === "auth/invalid-email");
        ui.accountForgot = !!(act === "account-phone-login" && badPass);
        if (ui.accountForgot) ui.accountNote = "Celular o contraseña incorrectos. ¿Olvidaste la contraseña?";
        render();
      });
      return;
    }
    if (act === "account-forgot-no") {
      ui.accountForgot = false;
      ui.accountStep = "login-phone";
      ui.accountNote = "";
      render();
      return;
    }
    if (act === "account-forgot-yes") {
      var recoverRaw = ((document.getElementById("account-phone") || {}).value || ui.accountPhone || "").trim();
      ui.accountPhone = recoverRaw;
      var recoverPhone = phoneE164(recoverRaw);
      if (!recoverPhone) { ui.accountNote = "Escribe un celular de 10 dígitos."; render(); return; }
      ui.accountBusy = true;
      ui.accountNote = "";
      cloudLookupPerson({ phone: recoverPhone }).then(function () {
      var channel = recoveryChannel(recoverPhone);
      if (channel.channel === "email") {
        if (!window.AvanzaCloud || !window.AvanzaCloud.sendResetEmail) {
          ui.accountBusy = false;
          ui.accountNote = "No pude enviar el correo. Inténtalo de nuevo.";
          render();
          return;
        }
        window.AvanzaCloud.sendResetEmail(channel.email).then(function () {
          ui.accountBusy = false;
          ui.accountForgot = false;
          ui.accountStep = "recover-email";
          render();
        }).catch(function (err) {
          ui.accountBusy = false;
          ui.accountNote = accountErrorText(err);
          render();
        });
        return;
      }
      if (!window.AvanzaCloud || !window.AvanzaCloud.sendPhoneCode) {
        ui.accountBusy = false;
        ui.accountNote = "No pude enviar el código al celular. Inténtalo de nuevo.";
        render();
        return;
      }
      ui.accountStep = "recover-code";
      render();
      window.AvanzaCloud.sendPhoneCode(recoverPhone, "recover-captcha").then(function () {
        ui.accountBusy = false;
        ui.accountNote = "Te enviamos un código al celular para crear la nueva contraseña.";
        render();
      }).catch(function (err) {
        ui.accountBusy = false;
        ui.accountStep = "recover-ask";
        ui.accountNote = err && err.code === "auth/operation-not-allowed"
          ? "Falta activar el envío al celular en Firebase."
          : accountErrorText(err);
        render();
      });
      }).catch(function () {
        ui.accountBusy = false;
        ui.accountNote = "No pude revisar ese celular. Inténtalo de nuevo.";
        render();
      });
      return;
    }
    if (act === "account-recover-code") {
      var sms = String(((document.getElementById("account-code-sms") || {}).value || "")).trim();
      var recoverTo = phoneE164(ui.accountPhone);
      if (!sms) { ui.accountNote = "Escribe el código que llegó al celular."; render(); return; }
      if (!window.AvanzaCloud || !window.AvanzaCloud.confirmPhoneCode || !window.AvanzaCloud.recoverPassword) return;
      ui.accountBusy = true;
      ui.accountNote = "";
      window.AvanzaCloud.confirmPhoneCode(sms).then(function () {
        return window.AvanzaCloud.recoverPassword(recoverTo);
      }).then(function (body) {
        ui.accountRecoverPass = body.password;
        ui.accountStep = "recover-done";
        ui.accountNote = "";
        var finishRecover = function () {
          ui.accountBusy = false;
          render();
        };
        if (!window.AvanzaCloud.signOut) {
          finishRecover();
          return;
        }
        return window.AvanzaCloud.signOut().then(function () {
          return window.AvanzaCloud.enter ? window.AvanzaCloud.enter() : null;
        }).then(finishRecover).catch(finishRecover);
      }).catch(function (err) {
        ui.accountBusy = false;
        var code = err && err.code;
        ui.accountNote = code === "missing"
          ? "Ese celular no tiene una cuenta."
          : (code === "offline"
            ? "La recuperación todavía no está publicada en Firebase."
            : (code === "auth/invalid-verification-code" || code === "auth/code-expired"
              ? "El código no es válido. Pide otro e inténtalo de nuevo."
              : "No pude crear la nueva contraseña. Inténtalo de nuevo."));
        render();
      });
      return;
    }
    if (act === "account-recover-enter") {
      var enterPhone = phoneE164(ui.accountPhone);
      var enterPass = ui.accountRecoverPass;
      if (!enterPhone || !enterPass) { ui.accountStep = "login-phone"; render(); return; }
      ui.accountBusy = true;
      var enterJob = isAdminPhone(enterPhone)
        ? signInAdminPhone(enterPass)
        : window.AvanzaCloud.signInPhone(enterPhone, enterPass);
      enterJob.then(function (user) {
        ui.accountRecoverPass = "";
        if (isAdminPhone(enterPhone)) return enterAdminSession(user);
        return enterWithAccount(user);
      }).catch(function (err) {
        ui.accountBusy = false;
        ui.accountNote = accountErrorText(err);
        render();
      });
      return;
    }
    if (act === "welcome-enter") {
      portalPassed = true;
      db.settings.seenWelcome = true;
      ui.countryOpen = false;
      writeSessionMark(true);
      persist();
      render();
      return;
    }
    if (act === "country-menu") { ui.countryOpen = !ui.countryOpen; render(); return; }
    if (act === "country-pick") {
      if (sessionEntered() && isEntrepreneurView()) {
        ui.countryOpen = false;
        render();
        return;
      }
      db.settings.country = t.dataset.id || "CO";
      db.settings.currency = currentCountry().currency || "COP";
      ui.countryOpen = false;
      persist();
      render();
      return;
    }
    if (act === "bank-menu") {
      if (draft && draft.kind === "caja-fuente") pullDraft();
      ui.bankOpen = !ui.bankOpen;
      render();
      return;
    }
    if (act === "bank-pick") {
      if (!(draft && draft.kind === "caja-fuente")) return;
      pullDraft();
      var picked = t.dataset.id || "";
      draft.bankId = picked;
      var bank = bankById(picked);
      if (bank) draft.name = cashWalletName(bank);
      ui.bankOpen = false;
      render();
      return;
    }
    if (act === "payout-bank-menu") {
      var accOpen = document.getElementById("payoutAccount");
      if (accOpen) ui.payoutAccount = accOpen.value;
      ui.payoutBankOpen = !ui.payoutBankOpen;
      render();
      return;
    }
    if (act === "payout-bank-pick") {
      var accPick = document.getElementById("payoutAccount");
      if (accPick) ui.payoutAccount = accPick.value;
      ui.payoutBankId = t.dataset.id || "";
      ui.payoutBankOpen = false;
      render();
      return;
    }
    if (act === "payout-kind") {
      var accKind = document.getElementById("payoutAccount");
      if (accKind) ui.payoutAccount = accKind.value;
      ui.payoutKind = t.dataset.id || "";
      render();
      return;
    }
    if (act === "welcome") { db.settings.seenWelcome = true; persist(); render(); return; }
    if (act === "receive") {
      var p = db.purchases.filter(function (x) { return x.id === t.dataset.id; })[0];
      if (p) { p.arrival = "Recibida"; persist(); toast("Ya está en bodega."); render(); }
      return;
    }
    if (act === "paid-debt") {
      var debt = db.debts.filter(function (x) { return x.id === t.dataset.id; })[0];
      if (debt) { debt.paid = true; persist(); toast("Deuda marcada como pagada."); render(); }
      return;
    }
    if (act === "delete-client") {
      var dropClientName = t.dataset.name;
      var dropClient = db.clients.filter(function (c) { return c.name === dropClientName; })[0];
      var clientUsed = db.sales.some(function (s) { return s.client === dropClientName; }) || db.payments.some(function (p) { return p.client === dropClientName; });
      if (!dropClient || clientUsed) { toast("Este cliente ya tiene movimientos."); return; }
      db.clients = db.clients.filter(function (c) { return c !== dropClient; });
      persist();
      toast("Cliente quitado de la lista.");
      stack = [{ name: "history" }, { name: "clients" }];
      render();
      return;
    }
    if (act === "delete-product") {
      var dropName = t.dataset.name;
      if (!findProduct(dropName)) return;
      modal = {
        title: "¿Quitar este producto?",
        text: "Sale de la lista. Las ventas que ya anotaste se quedan.",
        yes: "Quitar",
        onYes: function () {
          db.products = db.products.filter(function (p) { return p.name !== dropName; });
          persist();
          toast("Producto quitado de la lista.");
          if (ui.catalogItem) stack = [{ name: "history" }, { name: "catalog" }];
          else stack = [{ name: "history" }, { name: "catalog" }];
          render();
        },
      };
      render();
      return;
    }
    if (act === "clear-photo") {
      if (draft && draft.kind === "producto") {
        pullDraft();
        draft.photo = "";
      } else {
        rememberEdits();
        ui.pendingPhoto = "";
      }
      render();
      return;
    }
    if (act === "add-product-video") {
      var prodAdd = findProduct(route().product);
      if (!prodAdd) return;
      rememberEdits();
      var videoInput = document.getElementById("productVideoUrl");
      var rawUrl = videoInput ? videoInput.value : ((ui.editBuffer && ui.editBuffer.videoUrl) || "");
      var url = normalizeVideoUrl(rawUrl);
      if (!url) { toast("Pega un link válido del video (https://...)."); return; }
      prodAdd.videos = productVideos(prodAdd).slice();
      if (prodAdd.videos.some(function (v) { return v.url === url; })) {
        toast("Ese video ya está en la lista.");
        return;
      }
      prodAdd.videos.push({ id: L.uid("vid"), url: url });
      if (ui.editBuffer) ui.editBuffer.videoUrl = "";
      persist();
      toast("Video guardado. Ya puedes compartirlo por WhatsApp.");
      render();
      return;
    }
    if (act === "remove-product-video") {
      var prodRm = findProduct(route().product);
      if (!prodRm) return;
      rememberEdits();
      var vidId = t.dataset.id || "";
      prodRm.videos = productVideos(prodRm).filter(function (v) { return v.id !== vidId; });
      persist();
      toast("Video quitado.");
      render();
      return;
    }
    if (act === "save-product") {
      var prod = findProduct(route().product);
      if (!prod) return;
      var nextProduct = document.getElementById("productName").value.trim();
      if (!nextProduct) { toast("Escribe el nombre del producto."); return; }
      if (nextProduct !== prod.name && db.products.some(function (p) { return p !== prod && p.name.toLowerCase() === nextProduct.toLowerCase(); })) {
        toast("Ya hay un producto con ese nombre.");
        return;
      }
      if (nextProduct !== prod.name) {
        renameProduct(prod.name, nextProduct);
        prod.name = nextProduct;
        route().product = nextProduct;
      }
      prod.code = document.getElementById("productCode").value.trim();
      var rawDays = document.getElementById("durationDays").value.trim();
      if (!rawDays) {
        prod.durationDays = null;
      } else {
        var days = Math.round(parseMoney(rawDays));
        if (!(days > 0)) { toast("Los días de uso tienen que ser un número mayor que cero, o déjalo vacío."); return; }
        prod.durationDays = days;
      }
      prod.durationCustom = true;
      var stockEl = document.getElementById("stockQty");
      if (stockEl) {
        var wanted = parseMoney(stockEl.value);
        if (!Number.isFinite(wanted) || wanted < 0) { toast("Revisa la cantidad en bodega."); return; }
        var oldAdj = L.num(prod.stockAdj);
        var natural = productStock(prod.name) - oldAdj;
        prod.stockAdj = Math.round((wanted - natural) * 100) / 100;
      }
      if (ui.pendingPhoto !== undefined) {
        prod.photo = ui.pendingPhoto || "";
        ui.pendingPhoto = undefined;
      }
      ui.editBuffer = null;
      if (route().from !== "stock") {
        prod.line = ui.editLine || "";
        prod.item = ui.editItem || "";
        prod.category = prod.item || "Sin ubicar";
      }
      prod.filed = true;
      persist();
      toast("Producto actualizado.");
      render();
      return;
    }
    if (act === "pick-contact") {
      pickDeviceContact(t.dataset.target || "draft");
      return;
    }
    if (act === "save-client") {
      var cname = route().client;
      var client = db.clients.filter(function (x) { return x.name === cname; })[0];
      if (!client) {
        client = { id: L.uid("c"), name: cname, legacy: false };
        db.clients.push(client);
      }
      var nextClient = document.getElementById("clientName").value.trim();
      if (!nextClient) { toast("Escribe el nombre."); return; }
      if (L.isHouseName(nextClient)) nextClient = L.HOUSE;
      if (nextClient !== client.name && db.clients.some(function (c) { return c !== client && (c.name.toLowerCase() === nextClient.toLowerCase() || (L.isHouseName(nextClient) && L.isHouseName(c.name))); })) {
        toast("Ya hay un cliente con ese nombre.");
        return;
      }
      if (nextClient !== client.name) {
        renameClient(client.name, nextClient);
        client.name = nextClient;
        route().client = nextClient;
      }
      var emailEl = document.getElementById("clientEmail");
      client.email = emailEl ? emailEl.value.trim() : "";
      delete client.number;
      client.address = document.getElementById("clientAddress").value.trim();
      client.phone = document.getElementById("clientPhone").value.trim();
      client.shortName = document.getElementById("shortName").value.trim() || nextClient;
      persist();
      toast("Cliente actualizado.");
      render();
      return;
    }
    if (act === "refresh-market") {
      pullMarket();
      return;
    }
    if (act === "close-session") {
      closeUserSession();
      return;
    }
    if (act === "save-settings") {
      var st = db.settings;
      var nameEl = document.getElementById("ownerName");
      var bizEl = document.getElementById("businessName");
      var phoneEl = document.getElementById("ownerPhone");
      st.owner = nameEl ? nameEl.value.trim() || st.owner : st.owner;
      st.businessName = bizEl ? bizEl.value.trim() || st.businessName : st.businessName;
      st.activePerson = st.owner;
      st.people = [st.owner];
      var meSet = currentNetPerson();
      var nextPhone = phoneEl ? phoneE164(phoneEl.value) : "";
      if (phoneEl && phoneEl.value.trim() && !nextPhone) { toast("Escribe un celular de 10 dígitos."); return; }
      if (nextPhone && meSet) {
        var otherPhone = netPersonByPhone(nextPhone);
        if (otherPhone && otherPhone.id !== meSet.id) { toast("Ese celular ya es de otra cuenta."); return; }
        if (!meSet.authLoginEmail && meSet.authPhone && window.AvanzaCloud && window.AvanzaCloud.phoneEmail) {
          meSet.authLoginEmail = window.AvanzaCloud.phoneEmail(meSet.authPhone);
        }
        meSet.authPhone = nextPhone;
        meSet.phone = nextPhone;
        stampAuthPhone(meSet);
        st.ownerPhone = nextPhone;
      }
      var payoutAccEl = document.getElementById("payoutAccount");
      var payoutBank = ui.payoutBankId || st.payoutBankId || "";
      var payoutKind = ui.payoutKind || st.payoutKind || "";
      var payoutAccount = payoutAccEl ? String(payoutAccEl.value || "").trim() : String(ui.payoutAccount || st.payoutAccount || "");
      if (payoutBank && !bankById(payoutBank)) { toast("Elige un banco o billetera de la lista."); return; }
      if (payoutBank && !payoutKind) { toast("Indica si la cuenta es de ahorros, corriente o no aplica."); return; }
      if (payoutBank && !payoutAccount) { toast("Escribe el número de cuenta o el celular."); return; }
      st.payoutBankId = payoutBank;
      st.payoutKind = payoutKind;
      st.payoutAccount = payoutAccount;
      resetPayoutUi();
      persist();
      var passEl = document.getElementById("ownerPass");
      var nextPass = passEl ? String(passEl.value || "") : "";
      var phoneJob = Promise.resolve();
      if (nextPhone && meSet && phoneAccountUser() && window.AvanzaCloud && window.AvanzaCloud.updatePhoneEmail) {
        phoneJob = window.AvanzaCloud.updatePhoneEmail(nextPhone).then(function () {
          meSet.authLoginEmail = window.AvanzaCloud.phoneEmail(nextPhone);
        }).catch(function () {});
      } else if (nextPhone && meSet && !phoneAccountUser() && window.AvanzaCloud && window.AvanzaCloud.linkPhonePassword && !meSet.authLoginEmail) {
        var startPass = nextPass || phonePassDefault(nextPhone);
        phoneJob = window.AvanzaCloud.linkPhonePassword(nextPhone, startPass).then(function () {
          meSet.authLoginEmail = window.AvanzaCloud.phoneEmail(nextPhone);
        });
      }
      phoneJob.then(function () {
        persist();
        if (nextPass) {
          if (nextPass.length < 6) { toast("La contraseña debe tener al menos 6 caracteres."); return; }
          if (!window.AvanzaCloud || !window.AvanzaCloud.updatePassword) {
            toast("La contraseña se cambia cuando hay ingreso con celular.");
            return;
          }
          return window.AvanzaCloud.updatePassword(nextPass).then(function () {
            rememberLoginSecret(nextPass, meSet);
            toast("Guardado.");
          }).catch(function () {
            toast("Cierra sesión, entra de nuevo y vuelve a cambiar la contraseña.");
          });
        }
        toast("Guardado.");
      }).catch(function () {
        toast("No pude guardar el celular.");
      });
      return;
    }
    if (act === "settings-gmail") {
      var meG = currentNetPerson();
      if (!meG || !window.AvanzaCloud) return;
      var addJob = window.AvanzaCloud.linkGoogle
        ? window.AvanzaCloud.linkGoogle().catch(function () { return window.AvanzaCloud.signInGoogle(); })
        : window.AvanzaCloud.signInGoogle();
      addJob.then(function (user) {
        if (!user || !isGmailAddress(user.email)) { toast("La cuenta debe ser de Gmail."); return; }
        var owned = netPersonByEmail(user.email) || netPersonByUid(user.uid);
        if (owned && owned.id !== meG.id) { toast("Ese Gmail ya está en otra cuenta."); return; }
        rememberAuth(meG, user);
        persist();
        toast("Gmail añadido. Puedes entrar con esa cuenta y ver los mismos datos.");
        render();
      }).catch(function () {
        toast("No pude añadir ese Gmail.");
      });
      return;
    }
    if (act === "close-day") {
      pullDay();
      var prevLead = (db.checkins[dayDraft.date] && db.checkins[dayDraft.date].lead) || null;
      function storeDay(goalDone) {
        var next = {
          read: !!dayDraft.read, goal: dayDraft.goal, goalDone: !!goalDone,
          audioUrl: dayDraft.audioUrl, listened: !!dayDraft.listened,
        };
        if (prevLead) next.lead = prevLead;
        db.checkins[dayDraft.date] = next;
      }
      if (!dayDraft.read || !dayDraft.goalDone || !String(dayDraft.goal || "").trim()) {
        toast("Para cerrar el día, marca la lectura y la meta.");
        storeDay(dayDraft.goalDone);
        persist();
        render();
        return;
      }
      dayDraft.goal = dayDraft.goal.trim();
      storeDay(true);
      persist();
      toast("Día cerrado. Racha de " + eduStreak(dayDraft.date) + ".");
      render();
      return;
    }
    if (act === "delete") {
      var bucket = t.dataset.bucket;
      var id = t.dataset.id;
      modal = { title: "¿Quitar este registro?", text: "Esta acción cambia tus números.", yes: "Quitar", onYes: function () {
        if (bucket === "personal") {
          db.personal.movements = db.personal.movements.filter(function (x) { return x.id !== id; });
        } else if (bucket === "sales") {
          var seedSale = (db.sales || []).filter(function (x) { return x.id === id; })[0];
          var drop = {};
          salesGroupedWith(seedSale).forEach(function (s) { drop[s.id] = true; });
          drop[id] = true;
          db.sales = (db.sales || []).filter(function (x) { return !drop[x.id]; });
        } else if (bucket === "purchases") {
          var seedBuyDel = (db.purchases || []).filter(function (x) { return x.id === id; })[0];
          var dropBuyDel = {};
          purchasesGroupedWith(seedBuyDel).forEach(function (p) { dropBuyDel[p.id] = true; });
          dropBuyDel[id] = true;
          db.purchases = (db.purchases || []).filter(function (x) { return !dropBuyDel[x.id]; });
        } else {
          db[bucket] = db[bucket].filter(function (x) { return x.id !== id; });
        }
        persist();
        toast("Registro eliminado.");
        back();
      }};
      render();
      return;
    }
    if (act === "modal-yes" && modal) {
      var datePicked = "";
      if (modal.dateField) {
        var dateInput = document.getElementById("reschedule-date");
        datePicked = dateInput && dateInput.value ? dateInput.value : "";
        if (!datePicked) { toast("Elige una fecha."); return; }
      }
      var fn = modal.onYes;
      modal = null;
      if (fn) fn(datePicked);
      return;
    }
    if (act === "modal-no") { modal = null; render(); return; }
    if (act === "export") {
      var blob = new Blob([JSON.stringify({ rev: rev, state: db }, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "avanza-respaldo.json";
      a.click();
      URL.revokeObjectURL(a.href);
      toast("Copia descargada.");
      return;
    }
    if (act === "reset") {
      modal = { title: "¿Volver al Excel original?", text: "Se borran las ventas, pagos y el día que hayas anotado en la app.", yes: "Volver al Excel", onYes: function () {
        if (isEntrepreneurView()) {
          var keepEdu = db.edu;
          var keepNet = db.network;
          db = emptyPersonalBook({ products: db.products, settings: db.settings }, profileFromPerson(netPerson(viewerPersonId())) || {});
          db.edu = keepEdu;
          db.network = keepNet;
        } else {
          db = clone(window.SEED);
        }
        ensureShape();
        db.settings.seenWelcome = true;
        rev = mode === "server" ? rev : 0;
        persist();
        toast(isEntrepreneurView() ? "Dejé tus registros en blanco." : "Volví a cargar las cuentas del Excel.");
        goTab("home");
      }};
      render();
    }
  }

  function applyPick(value) {
    var which = route().which;
    var linePick = /^lineProduct:(\d+)$/.exec(String(which || ""));
    var buyPick = /^buyProduct:(\d+)$/.exec(String(which || ""));
    if (linePick && draft && (draft.kind === "venta" || draft.kind === "cotizar")) {
      var idx = Number(linePick[1]);
      var lines = saleLines();
      var line = lines[idx];
      if (!line) return;
      if (draft.kind === "venta" && lineStockRemaining(value, idx) <= 0) {
        toast("Sin stock. Primero registra una compra.");
        return;
      }
      line.product = value;
      line.unitPrice = "";
      syncSaleLine(line, idx);
      ui.q = "";
      back();
      return;
    }
    if (buyPick && draft && draft.kind === "compra") {
      var idxBuy = Number(buyPick[1]);
      var buyLs = buyLines();
      var buyLine = buyLs[idxBuy];
      if (!buyLine) return;
      buyLine.product = value;
      var picked = findProduct(value) || findProductByCode((findProduct(value) || {}).code);
      var catalogPick = (window.TRIBU_CATALOG || []).filter(function (p) { return p && p.name === value; })[0];
      if (catalogPick && catalogPick.code) buyLine.code = catalogPick.code;
      else if (picked && picked.code) buyLine.code = picked.code;
      if (!buyLine.amount) buyLine.amount = "";
      syncBuyLine(buyLine);
      ui.q = "";
      back();
      return;
    }
    if (which === "product" && draft && (draft.kind === "venta" || draft.kind === "consumo") && productStock(value) <= 0) {
      toast("Sin stock. Primero registra una compra.");
      return;
    }
    draft[which] = value;
    if (which === "product" && draft.kind === "venta") fillSaleTotal(true);
    if (which === "client" && draft.kind === "venta") fillSaleTotal(false);
    if (which === "client" && draft.kind === "pago") {
      draft.paySaleIds = [];
      if (!draft.payApply) draft.payApply = "total";
      if (!draft.amount) {
        var owing = snap().clients.filter(function (c) { return c.name === value; })[0];
        if (owing && owing.balance > 0.5) draft.amount = String(Math.round(owing.balance));
      }
    }
    if (which === "client" && draft.kind === "cotizar") {
      ui.q = "";
      if (route().name === "picker") stack.pop();
      push({ name: "quote", client: value });
      return;
    }
    ui.q = "";
    back();
  }

  function onInput(e) {
    if (e.target && e.target.id === "account-phone") {
      ui.accountPhone = e.target.value;
      return;
    }
    if (e.target && e.target.id === "account-pass") {
      ui.accountPass = e.target.value;
      return;
    }
    if (e.target && e.target.id === "account-owner") {
      ui.accountOwner = e.target.value;
      return;
    }
    if (e.target && e.target.id === "account-business") {
      ui.accountBusiness = e.target.value;
      return;
    }
    if (e.target && e.target.id === "account-code") {
      ui.accountCode = e.target.value;
      return;
    }
    if (e.target && e.target.id === "admin-cuenta-user") {
      ui.adminCuentaUserDraft = e.target.value;
      return;
    }
    if (e.target && e.target.id === "admin-cuenta-pass") {
      ui.adminCuentaPassDraft = e.target.value;
      return;
    }
    if (e.target && e.target.dataset && (e.target.dataset.leadGoal || e.target.dataset.leadNote || e.target.dataset.leadDue)) {
      if (pullLeadField(e.target)) persistLeadSoon();
      return;
    }
    if (e.target && e.target.id === "nb-paste") {
      ui.adminNextPaste = e.target.value;
      return;
    }
    if (e.target && e.target.dataset && e.target.dataset.clientRange) {
      if (!ui.clientMoves) resetClientMoves();
      ui.clientMoves[e.target.dataset.clientRange] = e.target.value;
      return;
    }
    if (e.target.dataset.field && draft) {
      var moneyKindsAmt = { sacar: 1, traslado: 1, ingresar: 1, "caja-fuente": 1, pago: 1, compra: 1 };
      if (e.target.dataset.field === "abono" || e.target.dataset.field === "shipAmount" || (e.target.dataset.field === "amount" && moneyKindsAmt[draft.kind])) {
        var moneyDigits = String(e.target.value || "").replace(/\D/g, "");
        draft[e.target.dataset.field] = moneyDigits ? String(Number(moneyDigits)) : "";
        var moneyShown = moneyDigits ? formatThousands(Number(moneyDigits)) : "";
        if (e.target.value !== moneyShown) e.target.value = moneyShown;
      } else {
        draft[e.target.dataset.field] = e.target.value;
      }
      if (e.target.dataset.field === "total") draft.totalTouched = true;
      if (e.target.dataset.field === "ivaPct") draft.ivaTouched = true;
      if (e.target.dataset.field === "qty" && draft.kind === "venta" && !draft.totalTouched && draft.product) {
        fillSaleTotal(true);
        var el = document.querySelector('[data-field="total"]');
        if (el && document.activeElement !== el) el.value = draft.total || "";
      }
      if (draft.kind === "sacar" || draft.kind === "traslado" || draft.kind === "compra") updateCashShortNote();
      var preview = document.querySelector(".preview");
      if (preview && draft.kind) {
        var hold = draft;
        var html = viewForm();
        var wrap = document.createElement("div");
        wrap.innerHTML = html;
        var next = wrap.querySelector(".preview");
        if (next) preview.innerHTML = next.innerHTML;
        draft = hold;
      }
    }
    if (draft && (draft.kind === "venta" || draft.kind === "cotizar") && e.target.dataset.saleLine != null) {
      var idx = Number(e.target.dataset.saleLine);
      var lines = saleLines();
      if (lines[idx]) {
        var fieldName = e.target.dataset.lineField;
        if (fieldName === "unitPrice") {
          var digits = String(e.target.value || "").replace(/\D/g, "");
          lines[idx].unitPrice = digits ? String(Number(digits)) : "";
          var shown = digits ? formatThousands(Number(digits)) : "";
          if (e.target.value !== shown) e.target.value = shown;
        } else if (fieldName === "qty") {
          var qDigits = String(e.target.value || "").replace(/\D/g, "");
          lines[idx].qty = qDigits ? String(Math.max(1, Number(qDigits))) : "1";
          if (e.target.value !== lines[idx].qty) e.target.value = lines[idx].qty;
        } else {
          lines[idx][fieldName] = e.target.value;
        }
        syncSaleLine(lines[idx], idx);
        if (fieldName === "qty" && e.target.value !== lines[idx].qty) e.target.value = lines[idx].qty;
        var totalEl = document.querySelector('[data-line-total="' + idx + '"]');
        if (totalEl) totalEl.textContent = money(parseMoney(lines[idx].total));
        var previewSale = document.querySelector(".preview");
        if (previewSale) {
          if (isQuoteDraft()) {
            var quoteTotal = 0;
            for (var qi = 0; qi < lines.length; qi++) quoteTotal += parseMoney(lines[qi].total);
            previewSale.innerHTML = '<div class="kv"><span>Total cotización</span><strong>' + money(quoteTotal) + "</strong></div>";
          } else {
            var sums = saleTotals();
            previewSale.innerHTML = '<div class="kv"><span>Total venta</span><strong>' + money(sums.subtotal) + '</strong></div><div class="kv"><span>Abono</span><strong>' + money(sums.abono) + '</strong></div><div class="kv"><span>Saldo pendiente</span><strong>' + money(sums.saldo) + '</strong></div>';
          }
        }
      }
    }
    if (compraUsesBuyLines() && e.target.dataset.buyLine != null) {
      var idxB = Number(e.target.dataset.buyLine);
      var buyLsIn = buyLines();
      if (buyLsIn[idxB]) {
        var buyField = e.target.dataset.lineField;
        if (buyField === "amount") {
          var buyDig = String(e.target.value || "").replace(/\D/g, "");
          buyLsIn[idxB].amount = buyDig ? String(Number(buyDig)) : "";
          var buyShown = buyDig ? formatThousands(Number(buyDig)) : "";
          if (e.target.value !== buyShown) e.target.value = buyShown;
        } else if (buyField === "qty") {
          var buyQ = String(e.target.value || "").replace(/\D/g, "");
          buyLsIn[idxB].qty = buyQ ? String(Math.max(1, Number(buyQ))) : "1";
          if (e.target.value !== buyLsIn[idxB].qty) e.target.value = buyLsIn[idxB].qty;
        } else if (buyField) {
          buyLsIn[idxB][buyField] = e.target.value;
        }
        syncBuyLine(buyLsIn[idxB]);
        if (buyField === "amount" || buyField === "qty") refreshBuyLineTax(buyLsIn[idxB]);
        var previewBuy = document.querySelector(".preview");
        if (previewBuy) {
          var buyHold = draft;
          var buyHtml = viewForm();
          var buyWrap = document.createElement("div");
          buyWrap.innerHTML = buyHtml;
          var buyNext = buyWrap.querySelector(".preview");
          if (buyNext) previewBuy.innerHTML = buyNext.innerHTML;
          draft = buyHold;
        }
        updateCashShortNote();
      }
    }
    if (e.target.dataset.day && dayDraft) {
      if (e.target.type === "checkbox") dayDraft[e.target.dataset.day] = e.target.checked;
      else dayDraft[e.target.dataset.day] = e.target.value;
    }
  }

  app.addEventListener("click", onClick);
  app.addEventListener("pointerdown", onBookQueuePointerDown);
  window.addEventListener("pointermove", onBookQueuePointerMove, { passive: false });
  window.addEventListener("pointerup", onBookQueuePointerUp);
  window.addEventListener("pointercancel", onBookQueuePointerUp);
  document.addEventListener("touchmove", function (e) {
    if (bookQueueDrag && bookQueueDrag.active && e.cancelable) e.preventDefault();
  }, { passive: false });
  app.addEventListener("contextmenu", function (e) {
    if (e.target && e.target.closest && e.target.closest(".lib-queue-book")) e.preventDefault();
  });
  app.addEventListener("toggle", function (e) {
    var el = e.target;
    if (!el || !el.matches || !el.matches("details.fold[data-fold]")) return;
    if (!ui.clientOpen) ui.clientOpen = { datos: false, ventas: false, cobrar: false };
    ui.clientOpen[el.dataset.fold] = !!el.open;
  }, true);
  app.addEventListener("input", function (e) {
    onInput(e);
  });
  app.addEventListener("submit", function (e) {
    if (e.target.id === "entry") {
      e.preventDefault();
      saveForm();
    }
  });
  app.addEventListener("change", function (e) {
    if (e.target && e.target.dataset && (e.target.dataset.leadGoal || e.target.dataset.leadNote || e.target.dataset.leadDue)) {
      if (pullLeadField(e.target)) {
        persist();
        if (route().name === "lead-goals" || route().name === "lead") render();
      }
      return;
    }
    if (e.target.dataset.invoice === "pick" && e.target.files && e.target.files[0]) {
      if (!draft || draft.kind !== "compra" || (draft.editId && !compraUsesBuyLines())) return;
      pullDraft();
      var invoiceFile = e.target.files[0];
      e.target.value = "";
      scanInvoiceFile(invoiceFile);
      return;
    }
    if (e.target.dataset.profilePhoto === "pick" && e.target.files && e.target.files[0]) {
      var profilePic = e.target.files[0];
      e.target.value = "";
      squeezePhoto(profilePic, { max: 160, maxChars: 12000 }).then(function (url) {
        db.settings.photo = url;
        persist();
        render();
      }).catch(function () {
        toast("No pude leer esa foto.");
      });
      return;
    }
    if (e.target.dataset.photo === "pick" && e.target.files && e.target.files[0]) {
      var picture = e.target.files[0];
      squeezePhoto(picture).then(function (url) {
        if (draft && draft.kind === "producto") {
          pullDraft();
          draft.photo = url;
        } else {
          rememberEdits();
          ui.pendingPhoto = url;
        }
        render();
      }).catch(function () {
        toast("No pude leer esa foto. Prueba con otra imagen.");
      });
      return;
    }
    if (e.target.dataset.bookFile && e.target.files && e.target.files[0]) {
      var bookFile = e.target.files[0];
      var bookTarget = e.target.dataset.bookFile;
      e.target.value = "";
      var bookReader = new FileReader();
      bookReader.onload = function () {
        var txt = String(bookReader.result || "");
        if (bookTarget === "proximo") ui.adminNextPaste = txt;
        else ui.adminBookPaste = txt;
        var titleEl = document.getElementById(bookTarget === "proximo" ? "nb-title" : "ab-title");
        var authorEl = document.getElementById(bookTarget === "proximo" ? "nb-author" : "ab-author");
        var startEl = document.getElementById(bookTarget === "proximo" ? "nb-start" : "ab-start");
        if (bookTarget === "proximo") {
          db.edu.nextBook = db.edu.nextBook || {};
          if (titleEl) db.edu.nextBook.title = titleEl.value;
          if (authorEl) db.edu.nextBook.author = authorEl.value;
          if (startEl) db.edu.nextBook.startDate = startEl.value;
        } else if (db.edu && db.edu.book) {
          if (titleEl) db.edu.book.title = titleEl.value;
          if (authorEl) db.edu.book.author = authorEl.value;
          if (startEl) db.edu.book.startDate = startEl.value;
        }
        ui.adminTab = "edu";
        ui.adminEduPane = bookTarget === "proximo" ? "proximo" : "libro";
        toast("Texto cargado. Genera las lecturas diarias.");
        render();
      };
      bookReader.onerror = function () { toast("No pude leer ese archivo."); };
      bookReader.readAsText(bookFile);
      return;
    }
    if (e.target.dataset.eventPhoto === "pick" && e.target.files && e.target.files.length) {
      var eventPics = Array.prototype.slice.call(e.target.files);
      e.target.value = "";
      pullAdminEventDraft();
      if (!Array.isArray(ui.adminEventImages)) ui.adminEventImages = [];
      var room = Math.max(0, 5 - ui.adminEventImages.length);
      if (!room) { toast("Máximo 5 imágenes por evento."); return; }
      var toLoad = eventPics.slice(0, room);
      Promise.all(toLoad.map(function (file) {
        return squeezePhoto(file, { max: 720, maxChars: 28000 });
      })).then(function (urls) {
        ui.adminEventImages = ui.adminEventImages.concat(urls);
        ui.adminTab = "eventos";
        render();
      }).catch(function () {
        toast("No pude leer esa imagen. Prueba con otra.");
      });
      return;
    }
    if (e.target.dataset.clubPhoto === "pick" && e.target.files && e.target.files[0]) {
      var clubPic = e.target.files[0];
      e.target.value = "";
      pullAdminClubDraft();
      squeezePhoto(clubPic, { max: 720, maxChars: 28000 }).then(function (url) {
        ui.adminClubImage = url;
        ui.adminTab = "edu";
        ui.adminEduPane = "club";
        ui.adminClubForm = true;
        render();
      }).catch(function () {
        toast("No pude leer esa imagen. Prueba con otra.");
      });
      return;
    }
    if (e.target.id === "importFile" && e.target.files && e.target.files[0]) {
      var file = e.target.files[0];
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(reader.result);
          var state = data.state || data;
          if (!state.sales || !state.products) throw new Error("archivo");
          db = state;
          ensureShape();
          db.settings.seenWelcome = true;
          persist();
          toast("Copia restaurada.");
          goTab("home");
        } catch (err) {
          toast("Ese archivo no es un respaldo de Network TwentyOne (N21).");
        }
      };
      reader.readAsText(file);
    }
    if (e.target.dataset.day) onInput(e);
  });

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.addEventListener("message", function (ev) {
      if (!ev.data || ev.data.type !== "open-agenda") return;
      if (!db || !sessionEntered()) return;
      ui.menu = false;
      if (ev.data.filter === "seguimiento" || ev.data.filter === "recompra") ui.loyaltyFilter = ev.data.filter;
      stack = [{ name: "history" }, { name: "agenda" }];
      render();
    });
    navigator.serviceWorker.register("sw.js").then(function (reg) {
      reg.update();
    }).catch(function () {});
    var refreshed = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (refreshed) return;
      refreshed = true;
      location.reload();
    });
  }

  window.addEventListener("avanza-auth", function (ev) {
    cloudUser = ev.detail || null;
    if (!authReady) return;
    if (ui.accountBusy) return;
    if (ui.accountOpen && (ui.accountStep === "recover-code" || ui.accountStep === "recover-done" || ui.accountStep === "recover-ask" || ui.accountStep === "recover-email")) return;
    if (cloudUser && cloudUser.phoneNumber && !cloudUser.email) return;
    if (!cloudUser) {
      if (sessionFresh()) {
        resumeFreshSession().then(function (ok) {
          if (ok) startCloudSession();
          else render();
        });
        return;
      }
      render();
      return;
    }
    startCloudSession();
  });
  boot();
})();
