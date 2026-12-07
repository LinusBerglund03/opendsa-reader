/*
 * OpenDSA Reader - runtime part of the theme.
 * Loaded synchronously at the top of <head> so the theme applies before first
 * paint and the stored session is in place before OpenDSA's scripts run.
 * - Restores saved settings (on/off, theme, width, text size).
 * - Scales exercises/visualisations so they always fit the column
 *   (no sideways scrolling on iPad/iPhone) and follow the text size.
 * - Adds a compact toolbar and a reading-progress bar.
 */
(function () {
  "use strict";

  var KEY = "odsa-reader";
  var root = document.documentElement;
  var THEMES = ["dark", "sepia", "light"];
  var THEME_LABEL = { dark: "Mörk", sepia: "Sepia", light: "Ljus" };
  var SCALES = [0.85, 0.92, 1, 1.1, 1.2, 1.32, 1.45];

  /** Read persisted settings. Dark is the default theme. */
  function load() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    if (!s.v2) { s.theme = "dark"; s.v2 = true; } // new default for existing users
    if (THEMES.indexOf(s.theme) < 0) s.theme = "dark";
    if (s.on === undefined) s.on = true;
    if (typeof s.scale !== "number") s.scale = 1;
    return s;
  }

  /** Persist settings. */
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  /** Apply settings to <html>. */
  function apply() {
    root.classList.toggle("rd-on", !!state.on);
    root.classList.toggle("rd-wide", !!state.wide);
    root.setAttribute("data-rd-theme", state.theme);
    root.style.setProperty("--rd-scale", String(state.scale));
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", { dark: "#1c1c1e", sepia: "#f6f1e7", light: "#ffffff" }[state.theme]);
  }

  var state = load();
  apply();
  save();

  // Session kept by the reader server: pre-fill OpenDSA's localStorage.
  var SESS = window.__RD_SESSION || null;
  if (SESS && SESS.k) {
    try {
      localStorage.username = SESS.u || localStorage.username || "?";
      localStorage.session_key = SESS.k;
      localStorage.session_expires = String(Date.now() + 5 * 864e5);
      localStorage.warn_login = "false";
    } catch (e) {}
  }

  // Interactive blocks that get scaled to fit the column.
  var FIT_SEL = "iframe, .ssAV, .jsavcontainer, .avcontainer, .ka-exercise";
  // Below this, exercises get too small to use: they scroll inside their own box instead.
  var MIN_ZOOM = 0.62;

  // Width OpenDSA's slideshows/visualisations are laid out for (desktop).
  var DESIGN_W = 860;
  var resizeObs = window.ResizeObserver ? new ResizeObserver(function () { refit(); }) : null;

  /** Wrap el once in an element that can scroll sideways by itself. */
  function wrapOf(el, cls) {
    var w = el.parentElement;
    if (w && w.classList.contains(cls)) return w;
    w = document.createElement("div");
    w.className = cls;
    el.parentNode.insertBefore(w, el);
    w.appendChild(el);
    return w;
  }

  /** Undo all fitting on an element (reader off or nested match). */
  function unfit(el) {
    el.classList.remove("rd-fit");
    el.style.zoom = ""; el.style.transform = ""; el.style.width = el.dataset.rdW || "";
    var sizer = el.parentElement;
    if (sizer && sizer.classList.contains("rd-sizer")) { sizer.style.width = ""; sizer.style.height = ""; }
  }

  /**
   * Scale interactive blocks so the whole thing is visible in the column:
   * - iframes (exercises): CSS transform inside a sized box. Safari does not
   *   zoom iframe contents, so zoom would clip them.
   * - slideshows/visualisations: laid out at desktop width, then zoomed, so
   *   code and arrays keep their original layout instead of being cut off.
   * Below MIN_ZOOM the box scrolls sideways inside itself, never the page.
   */
  function fitBoxes() {
    if (!document.body) return;
    var nodes = document.body.querySelectorAll(FIT_SEL);
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var outer = el.parentElement && el.parentElement.closest(FIT_SEL);
      if (outer || !state.on) { unfit(el); continue; }
      el.classList.add("rd-fit");

      if (el.tagName === "IFRAME") {
        var sizer = wrapOf(el, "rd-sizer");
        var wrap = wrapOf(sizer, "rd-fit-wrap");
        el.style.transform = "";
        var nat = parseFloat(el.getAttribute("width")) || el.offsetWidth || DESIGN_W;
        if (/%$/.test(el.getAttribute("width") || "")) nat = DESIGN_W;
        el.style.width = nat + "px";
        var h = el.offsetHeight;
        var avail = wrap.clientWidth;
        if (!avail || !h) continue;
        var z = Math.min(state.scale, Math.max(MIN_ZOOM, avail / nat) * state.scale);
        z = Math.floor(z * 1000) / 1000;
        el.style.transformOrigin = "0 0";
        el.style.transform = "scale(" + z + ")";
        sizer.style.width = Math.ceil(nat * z) + "px";
        sizer.style.height = Math.ceil(h * z) + "px";
        if (resizeObs && !el.dataset.rdObs) { el.dataset.rdObs = "1"; resizeObs.observe(el); }
      } else {
        var wrap2 = wrapOf(el, "rd-fit-wrap");
        if (el.dataset.rdW === undefined) el.dataset.rdW = el.style.width || "";
        el.style.zoom = "1";
        el.style.width = DESIGN_W + "px";
        var nat2 = Math.max(DESIGN_W, el.scrollWidth);
        el.style.width = nat2 + "px";
        var avail2 = wrap2.clientWidth;
        if (!avail2) continue;
        var z2 = Math.min(state.scale, Math.max(MIN_ZOOM, avail2 / nat2) * state.scale);
        el.style.zoom = String(Math.floor(z2 * 1000) / 1000);
      }
    }
  }

  var fitTimer;
  /** Debounced fitBoxes for resize/rotation. */
  function refit() {
    clearTimeout(fitTimer);
    fitTimer = setTimeout(fitBoxes, 120);
  }

  /** Relative luminance (0..1) of an "rgb(a)(...)" colour, or -1 if transparent. */
  function lum(c) {
    var m = c && c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
    if (!m || (m[4] !== undefined && parseFloat(m[4]) < 0.4)) return -1;
    return (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255;
  }

  /**
   * In dark mode, text highlighted by OpenDSA/Sphinx with a light (yellow)
   * background but our light text colour becomes unreadable: tag those
   * elements so CSS gives them a dark-friendly highlight.
   */
  function fixHighlights() {
    var main = document.querySelector(".rd-main");
    if (!main) return;
    var els = main.querySelectorAll("*");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.classList.contains("rd-hl")) continue;
      if (el.closest(".rd-fit, .rd-pill, " + FIT_SEL) || /^(IMG|SVG|CANVAS|IFRAME|INPUT|BUTTON)$/i.test(el.tagName)) continue;
      var cs = getComputedStyle(el);
      if (lum(cs.backgroundColor) > 0.55) el.classList.add("rd-hl");
    }
  }

  /**
   * Language tabs (C++/Java/...): switch panels ourselves, so the tabs work
   * even where OpenDSA's jQuery UI tabs fail to (e.g. its _isLocal check).
   */
  function onTabClick(e) {
    var a = e.target.closest && e.target.closest(".ui-tabs-nav a, .ui-tabs-nav li");
    if (!a) return;
    var li = a.closest("li");
    var nav = li && li.parentElement;
    var box = nav && nav.parentElement;
    if (!box) return;
    e.preventDefault();
    var lis = Array.prototype.filter.call(nav.children, function (x) { return x.tagName === "LI"; });
    var idx = lis.indexOf(li);
    var link = li.querySelector("a");
    var href = (link && (link.getAttribute("href") || link.getAttribute("aria-controls") || "")) || "";
    var id = (li.getAttribute("aria-controls") || href.split("#")[1] || "").trim();
    var panels = Array.prototype.filter.call(box.children, function (x) { return x !== nav && x.tagName === "DIV"; });
    panels.forEach(function (p, i) {
      var on = id ? p.id === id : i === idx;
      p.style.display = on ? "" : "none";
      p.setAttribute("aria-hidden", String(!on));
    });
    lis.forEach(function (x) {
      var on = x === li;
      x.classList.toggle("ui-tabs-active", on);
      x.classList.toggle("ui-state-active", on);
      x.setAttribute("aria-selected", String(on));
    });
  }

  /** Back button: browser history, or the book's contents page. */
  function goBack() {
    if (history.length > 1 && document.referrer && document.referrer.indexOf(location.host) >= 0) {
      history.back();
    } else {
      location.href = location.pathname.replace(/[^/]*$/, "index.html");
    }
  }

  /** Tag the main content element. */
  function markMain() {
    var main = document.querySelector("div.content, div.body, [role='main']") || document.body;
    main.classList.add("rd-main");
  }

  /** Open the login page, remembering which page to come back to. */
  function goLogin() {
    location.href = "/__reader/login.html?back=" + encodeURIComponent(location.pathname + location.search);
  }

  /** Build the floating toolbar. */
  function toolbar() {
    var bar = document.createElement("div");
    bar.id = "rd-toolbar";
    bar.className = "rd-pill";
    bar.setAttribute("role", "toolbar");

    function btn(html, title, onClick, cls) {
      var b = document.createElement("button");
      b.className = "rd-btn" + (cls ? " " + cls : "");
      b.type = "button";
      b.innerHTML = html;
      b.title = title;
      b.setAttribute("aria-label", title);
      b.addEventListener("click", onClick);
      bar.appendChild(b);
      return b;
    }
    function sep() {
      var s = document.createElement("span");
      s.className = "rd-sep";
      bar.appendChild(s);
    }
    function setScale(dir) {
      var i = SCALES.indexOf(state.scale);
      if (i < 0) i = 2;
      i = Math.max(0, Math.min(SCALES.length - 1, i + dir));
      state.scale = SCALES[i];
      apply(); save(); fitBoxes();
    }

    btn('<span class="rd-a rd-a-sm">A</span>', "Mindre text och rutor", function () { setScale(-1); });
    btn('<span class="rd-a rd-a-lg">A</span>', "Större text och rutor", function () { setScale(1); });
    sep();
    var themeBtn = btn('<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>',
      "Tema: " + THEME_LABEL[state.theme], function () {
        state.theme = THEMES[(THEMES.indexOf(state.theme) + 1) % THEMES.length];
        themeBtn.title = "Tema: " + THEME_LABEL[state.theme];
        apply(); save();
      });
    var wideBtn = btn('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      "Bred spalt", function () {
        state.wide = !state.wide;
        wideBtn.setAttribute("aria-pressed", String(!!state.wide));
        apply(); save(); fitBoxes();
      }, "rd-hide-phone");
    wideBtn.setAttribute("aria-pressed", String(!!state.wide));
    var origBtn = btn('<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 9h16" stroke="currentColor" stroke-width="1.8"/></svg>',
      "Visa originalsidan", function () {
        state.on = !state.on;
        origBtn.setAttribute("aria-pressed", String(!state.on));
        apply(); save(); fitBoxes();
      });
    origBtn.setAttribute("aria-pressed", String(!state.on));
    sep();
    var ok = SESS && SESS.valid !== false;
    btn('<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4.5 20c1.2-3.6 4.2-5.5 7.5-5.5s6.3 1.9 7.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><i class="rd-dot"></i>',
      ok ? "Inloggad – visa status" : (SESS ? "Inloggningen har gått ut" : "Logga in"),
      goLogin, ok ? "rd-ok" : "rd-warn");

    document.body.appendChild(bar);

    var prog = document.createElement("div");
    prog.id = "rd-progress";
    document.body.appendChild(prog);
    function onScroll() {
      var h = document.documentElement.scrollHeight - innerHeight;
      prog.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
    }
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /** Create a glass pill button. */
  function pillBtn(html, title, onClick) {
    var b = document.createElement("button");
    b.className = "rd-btn"; b.type = "button"; b.innerHTML = html;
    b.title = title; b.setAttribute("aria-label", title);
    b.addEventListener("click", onClick);
    return b;
  }

  /** Top-left pill with a back button. */
  function backBar() {
    var bar = document.createElement("div");
    bar.id = "rd-back"; bar.className = "rd-pill";
    bar.appendChild(pillBtn('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      "Tillbaka", goBack));
    document.body.appendChild(bar);
  }

  /**
   * Top-right focus timer. State lives in localStorage so it keeps running
   * across page loads: {dur: ms, end: timestamp|null (running), left: ms (paused)}.
   */
  function focusTimer() {
    var TK = "odsa-reader-timer", STEP = 5 * 60000, MAX = 180 * 60000;
    var t;
    try { t = JSON.parse(localStorage.getItem(TK)); } catch (e) {}
    if (!t || typeof t.dur !== "number") t = { dur: 45 * 60000, end: null, left: 45 * 60000 };
    function store() { try { localStorage.setItem(TK, JSON.stringify(t)); } catch (e) {} }
    function remaining() { return t.end ? Math.max(0, t.end - Date.now()) : t.left; }

    var bar = document.createElement("div");
    bar.id = "rd-timer"; bar.className = "rd-pill";
    var minus = pillBtn("−5", "5 minuter mindre", function () { adjust(-STEP); });
    var time = pillBtn("", "Starta / pausa fokustimer", toggle);
    time.classList.add("rd-time");
    var plus = pillBtn("+5", "5 minuter mer", function () { adjust(STEP); });
    var reset = pillBtn('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4M4.5 4.5v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      "Nollställ", function () { t.end = null; t.left = t.dur; store(); render(); });
    [minus, time, plus, reset].forEach(function (b) { bar.appendChild(b); });
    document.body.appendChild(bar);

    function adjust(d) {
      if (t.end) {
        var r = remaining() + d;
        if (r < 60000) r = 60000;
        t.end = Date.now() + Math.min(r, MAX);
      } else {
        t.left = Math.max(STEP, Math.min(MAX, (t.left || t.dur) + d));
        t.dur = t.left;
      }
      store(); render();
    }
    function toggle() {
      if (t.end) { t.left = remaining(); t.end = null; }
      else { if (t.left <= 0) t.left = t.dur; t.end = Date.now() + t.left; rang = false; }
      store(); render();
    }
    function fmt(ms) {
      var s = Math.ceil(ms / 1000), m = Math.floor(s / 60);
      return m + ":" + String(s % 60).padStart(2, "0");
    }
    var rang = false;
    function chime() {
      try {
        var ac = new (window.AudioContext || window.webkitAudioContext)();
        [0, 0.35, 0.7].forEach(function (off) {
          var o = ac.createOscillator(), g = ac.createGain();
          o.frequency.value = 880; o.connect(g); g.connect(ac.destination);
          g.gain.setValueAtTime(0.0001, ac.currentTime + off);
          g.gain.exponentialRampToValueAtTime(0.25, ac.currentTime + off + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + off + 0.3);
          o.start(ac.currentTime + off); o.stop(ac.currentTime + off + 0.32);
        });
      } catch (e) {}
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    }
    function render() {
      var r = remaining();
      var running = !!t.end && r > 0;
      if (t.end && r <= 0) {          // finished
        t.end = null; t.left = 0; store();
        if (!rang) { rang = true; chime(); }
      }
      time.innerHTML = (running ? '<i class="rd-run"></i>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5z" fill="currentColor"/></svg>')
        + "<span>" + (t.left === 0 && !running ? "Klar!" : fmt(r)) + "</span>";
      bar.classList.toggle("rd-running", running);
      bar.classList.toggle("rd-done", t.left === 0 && !running);
      reset.style.display = (running || remaining() !== t.dur) ? "" : "none";
    }
    render();
    setInterval(render, 1000);
    addEventListener("storage", function (e) {          // keep tabs in sync
      if (e.key === TK) { try { t = JSON.parse(e.newValue) || t; } catch (x) {} render(); }
    });
  }

  function init() {
    markMain();
    toolbar();
    focusTimer();
    backBar();
    fitBoxes();
    addEventListener("resize", refit);
    addEventListener("orientationchange", refit);
    addEventListener("load", fitBoxes);
    // JSAV/MathJax/KA render after load; re-check a few times.
    [600, 1500, 3500, 7000].forEach(function (t) { setTimeout(fitBoxes, t); });
    [300, 2000, 6000].forEach(function (t) { setTimeout(fixHighlights, t); });
    document.addEventListener("click", onTabClick, true);
    // iOS Safari only shows :active press states when a touchstart listener exists.
    document.addEventListener("touchstart", function () {}, { passive: true });

    // OpenDSA's own "Login" link cannot work here: route it to our page.
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("#login-link");
      if (a) { e.preventDefault(); e.stopImmediatePropagation(); goLogin(); }
    }, true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
