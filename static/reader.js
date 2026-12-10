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
  // Fallback layout width for an iframe we cannot look into (cross-origin).
  var DESIGN_W = 860;
  var FRAME_CSS = "/__reader/frame.css";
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
    if (el.tagName === "IFRAME") {
      if (el.dataset.rdH !== undefined) el.style.height = el.dataset.rdH;
      var d = frameDoc(el);
      if (d) d.documentElement.classList.remove("rd-frame");
    }
    var sizer = el.parentElement;
    if (sizer && sizer.classList.contains("rd-sizer")) { sizer.style.width = ""; sizer.style.height = ""; }
  }

  /**
   * The exercise's "Current score: 3 out of 5" sits at the top of its box,
   * which grows with every question and hint, so it scrolled out of view
   * while answering at the bottom. Mirror it in a label above the box that
   * stays at the top of the screen while the exercise is in view.
   */
  function scoreBadge(el, d) {
    var ex = el.closest(".rd-ex");
    if (!ex || !d.getElementById("points-area")) return;
    var box = ex.querySelector(".rd-score");
    if (!box) {
      box = document.createElement("div");
      box.className = "rd-score";
      box.setAttribute("aria-live", "polite");
      ex.insertBefore(box, ex.firstChild);
    }
    var p = d.getElementById("points-progress"), t = d.getElementById("points-total");
    var txt = p && t ? "Poäng " + p.textContent.trim() + " av " + t.textContent.trim() : "";
    if (box.textContent !== txt) box.textContent = txt;
    ex.classList.toggle("rd-ex-score", !!txt);
  }

  /**
   * JSAV places a tree exercise's tree for the canvas width at draw time (950px,
   * before frame.css loads), so in the narrower canvas it stuck out to the
   * right. Move such a tree to the middle once; JSAV's own later layouts centre
   * it for the new width. (A CSS override fought JSAV's move animation: the
   * tree jumped to the left edge on every click.)
   */
  function centreTrees(d) {
    var trees = d.querySelectorAll(".jsavcanvas > .jsavtree");
    for (var i = 0; i < trees.length; i++) {
      var t = trees[i], cv = t.parentElement;
      if (t.offsetLeft + t.offsetWidth > cv.clientWidth) {
        t.style.left = Math.max(0, (cv.clientWidth - t.offsetWidth) / 2) + "px";
      }
    }
  }

  /** Put an exercise frame back at its top: the window and every box above the score line. */
  function unscroll(d) {
    var W = d.defaultView, moved = false;
    if (W.pageYOffset || W.pageXOffset) { W.scrollTo(0, 0); moved = true; }
    var se = d.scrollingElement || d.documentElement;
    if (se.scrollTop) { se.scrollTop = 0; moved = true; }
    if (d.body.scrollTop) { d.body.scrollTop = 0; moved = true; }
    var top = d.querySelector(".exercises-header") || d.body.firstElementChild;
    for (var e = top && top.parentElement; e && e !== d.body; e = e.parentElement) {
      if (e.scrollTop) { e.scrollTop = 0; moved = true; }
    }
    // The boxes around the frame on the book page can be scrolled the same way.
    for (var p = W.frameElement && W.frameElement.parentElement; p && p !== document.body; p = p.parentElement) {
      if (p.scrollTop) { p.scrollTop = 0; moved = true; }
    }
    if (moved) refit();
  }

  /** Same-origin document of an iframe once it has a body, else null. */
  function frameDoc(el) {
    try { var d = el.contentDocument; return d && d.body ? d : null; } catch (e) { return null; }
  }

  /**
   * Let an exercise reflow to the column: frame.css lifts its fixed desktop
   * widths. Runs again after the iframe navigates (new document).
   */
  function prepFrame(el, d) {
    if (!el.dataset.rdLoad) { el.dataset.rdLoad = "1"; el.addEventListener("load", refit); }
    d.documentElement.classList.add("rd-frame");
    if (d.getElementById("rd-frame-css")) return;
    var link = d.createElement("link");
    link.id = "rd-frame-css";
    link.rel = "stylesheet";
    link.href = FRAME_CSS;
    link.onload = function () { d.__rdFit = false; refit(); };  // widths change: measure again
    (d.head || d.documentElement).appendChild(link);
    var W = d.defaultView;
    if (W && W.ResizeObserver) new W.ResizeObserver(function () { refit(); }).observe(d.body);
    // Content that shrinks (a hint closed, the next question) does not always
    // resize <body>: watch the DOM too.
    if (W && W.MutationObserver) new W.MutationObserver(function () { refit(); })
      .observe(d.body, { childList: true, subtree: true, characterData: true });
    // The exercise must not scroll the book page: Khan Academy focuses the
    // hint and answer boxes, and focus/scrollIntoView inside an iframe moves
    // the parent page (the box seemed to jump up after a wrong answer).
    // The exercise never scrolls inside its own frame either: the frame is
    // as tall as its content, so a scroll there only hides the top (the
    // score line went out of view after a few questions). Undo it at once.
    // On iPad, Safari still scrolled the frame (or a clipped box in it) to the
    // "Next question" button after a right answer, hiding the score line for
    // the rest of the exercise. So undo any scroll after every scroll event
    // (elements too, via capture), every focus change and every refit.
    if (W) {
      var undo = function () { unscroll(d); };
      W.addEventListener("scroll", undo);
      d.addEventListener("scroll", undo, true);
      d.addEventListener("focusin", function () { setTimeout(undo, 0); setTimeout(undo, 350); }, true);
    }
    try {
      W.Element.prototype.scrollIntoView = function () {};
      var focus = W.HTMLElement.prototype.focus;
      W.HTMLElement.prototype.focus = function (o) {
        return focus.call(this, Object.assign({}, o, { preventScroll: true }));
      };
    } catch (e) {}
  }

  /**
   * Width an iframe document's content really needs. scrollWidth is not
   * enough: JSAV exercises clip a fixed-width canvas (min-width ~810px), so
   * the right edge of the widest element counts too.
   */
  function contentWidth(d, fresh) {
    var need = d.documentElement.scrollWidth;
    var els = d.body.getElementsByTagName("*");
    var sx = d.defaultView.pageXOffset || 0;
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (!e.offsetWidth || e.offsetLeft < -1000) continue;  // hidden or parked off-screen (-9999px inputs)
      var rect = e.getBoundingClientRect();
      var r = rect.right + sx;
      // A box that scrolls by itself (a JSAV tree wider than its canvas) needs room for all of it.
      // Counted again only when its overflow changes, so a box with a fixed width cannot widen the frame forever.
      var ov = e.scrollWidth - e.clientWidth;
      if (ov > 1 && (fresh || e.__rdOver !== ov) && /auto|scroll/.test(d.defaultView.getComputedStyle(e).overflowX)) {
        e.__rdOver = ov;
        r = Math.max(r, d.documentElement.clientWidth + ov);
      }
      if (r > need) need = r;
    }
    return Math.ceil(need);
  }

  /**
   * Height of an iframe document's content. frame.css sets html/body to
   * height: auto, so nothing is tied to the iframe's own height and it can be
   * measured in place: the iframe is never collapsed (that re-laid out the
   * whole exercise on every change, which made it stutter). Floats and
   * absolutely placed boxes count through their bottom edge.
   */
  function contentHeight(d) {
    var sy = d.defaultView.pageYOffset || 0;
    var need = d.documentElement.getBoundingClientRect().height;
    var els = d.body.getElementsByTagName("*");
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (!e.offsetHeight || e.offsetLeft < -1000) continue;
      var b = e.getBoundingClientRect().bottom + sy;
      if (b > need) need = b;
    }
    return Math.ceil(need);
  }

  /**
   * Make interactive blocks fit the column fully, with no sideways scrolling:
   * each block is laid out at the column width (divided by the text size, so
   * A+ makes it bigger) and only zoomed out if its content still needs more
   * room than that, e.g. a wide array or code listing.
   * - iframes (exercises): reflowed with frame.css, sized to their content,
   *   and scaled with a CSS transform (Safari does not zoom iframe contents).
   * - slideshows/visualisations: laid out at the width, then CSS zoom.
   */
  /**
   * A zoomed slideshow (CSS zoom) makes jQuery's .offset()/.position() return zoomed
   * pixels, but JSAV writes them back as CSS left/top, which are not zoomed.
   * Every animation step then moved the nodes further off (a tree in 8.3
   * ended thousands of pixels away from its edges). Undo the zoom here.
   */
  function patchPosition() {
    var $ = window.jQuery;
    if (!$ || !$.fn || !$.fn.offset || $.fn.offset.rd) return;
    // Only .offset(): jQuery's .position() is built on it, and JSAV places
    // pointers ("rt") by the difference of two offsets.
    ["offset"].forEach(function (name) {
      var orig = $.fn[name];
      $.fn[name] = function () {
        var res = orig.apply(this, arguments), el = this[0];
        if (arguments.length || !res || !el || !el.closest) return res;   // a setter, or nothing
        var box = el.closest(".rd-fit");
        var z = box && parseFloat(box.style.zoom);
        return z && z !== 1 ? { top: res.top / z, left: res.left / z } : res;
      };
    });
    $.fn.offset.rd = true;
  }

  function fitBoxes() {
    if (!document.body) return;
    patchPosition();
    var s = state.scale;
    var nodes = document.body.querySelectorAll(FIT_SEL);
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var outer = el.parentElement && el.parentElement.closest(FIT_SEL);
      if (outer || !state.on) { unfit(el); continue; }
      if (!el.classList.contains("rd-fit")) keepLineHeights(el);
      el.classList.add("rd-fit");
      if (el.dataset.rdW === undefined) el.dataset.rdW = el.style.width || "";

      if (el.tagName === "IFRAME") {
        if (el.dataset.rdH === undefined) el.dataset.rdH = el.style.height || "";
        el.setAttribute("scrolling", "no");   // no scrollbar inside the exercise (Safari honours it)
        var sizer = wrapOf(el, "rd-sizer");
        var wrap = wrapOf(sizer, "rd-fit-wrap");
        wrapOf(wrap, "rd-ex");   // room for the score above the exercise (see scoreBadge)
        var avail = wrap.clientWidth;
        if (!avail) continue;
        var d = frameDoc(el);
        var nat, h;
        el.style.transform = "";
        if (d) {
          prepFrame(el, d);
          unscroll(d);
          centreTrees(d);
          scoreBadge(el, d);
          // The layout width is chosen once per document, column width and
          // text size. Later changes inside the exercise (an answer, a hint)
          // only change the height, so the box never jumps sideways.
          var key = avail + "|" + s;
          if (!d.__rdFit || el.dataset.rdKey !== key) {
            d.__rdFit = true;
            el.dataset.rdKey = key;
            var w = Math.floor(avail / s);
            // The iframe's own layout catches up with a new width later, so
            // count only how far the content sticks out of its current view.
            var over = contentWidth(d, true) - d.documentElement.clientWidth;
            nat = w + Math.max(0, over);
            el.style.width = nat + "px";
            el.dataset.rdNat = nat;
          }
          nat = +el.dataset.rdNat;
          // A JSAV canvas drawn after the first fit may need more room: grow
          // (never shrink), so the exercise is zoomed out instead of clipped.
          var more = contentWidth(d) - d.documentElement.clientWidth;
          if (more > 2) { nat += more; el.dataset.rdNat = nat; el.style.width = nat + "px"; }
          // Safari on iPad widens an iframe that may not scroll to fit wide
          // content, whatever width we gave it. Its document then looks like it
          // fits, but the box around it cut off the right side: use that width.
          // (offsetWidth, not the document's width, which lags after a change.)
          var laid = el.offsetWidth;
          if (laid > nat + 2) { nat = laid; el.dataset.rdNat = nat; el.style.width = nat + "px"; }
          h = contentHeight(d);
          // Content that still overflows the frame (a margin the measurement
          // missed) must never make it scrollable: take the overflow too.
          var de = d.documentElement;
          if (de.scrollHeight > de.clientHeight + 1) h = Math.max(h, de.scrollHeight);
          if (h > 40) { if (Math.abs(h - el.offsetHeight) > 2) el.style.height = h + "px"; }
          else h = el.offsetHeight;
        } else {
          nat = parseFloat(el.getAttribute("width")) || el.offsetWidth || DESIGN_W;
          if (/%$/.test(el.getAttribute("width") || "")) nat = DESIGN_W;
          el.style.width = nat + "px";
          h = el.offsetHeight;
        }
        if (!h) continue;
        var z = Math.floor(Math.min(s, avail / nat) * 1000) / 1000;
        el.style.transformOrigin = "0 0";
        el.style.transform = "scale(" + z + ")";
        sizer.style.width = Math.min(avail, Math.ceil(nat * z)) + "px";
        sizer.style.height = Math.ceil(h * z) + "px";
        if (resizeObs && !el.dataset.rdObs) { el.dataset.rdObs = "1"; resizeObs.observe(el); }
      } else {
        var wrap2 = wrapOf(el, "rd-fit-wrap");
        var avail2 = wrap2.clientWidth;
        if (!avail2) continue;
        var w2 = Math.floor(avail2 / s);
        el.style.zoom = "1";
        el.style.width = w2 + "px";
        var nat2 = Math.max(w2, el.scrollWidth);
        // Wider content than the column (a tree in 8.3 on iPhone): lay the box
        // out at that width, so the zoom below shows all of it, not a cut-off part.
        if (nat2 > w2) el.style.width = nat2 + "px";
        // The JSAV canvas scrolls by itself, so a wide code listing in it (fixed
        // 528px) is not in scrollWidth: make room for it, then zoom to fit.
        // Code that is centred and then shifted (left: 175px) needs a few rounds.
        var cvs = el.querySelectorAll(".jsavcanvas");
        for (var c = 0; c < cvs.length; c++) { capCanvas(cvs[c]); roomOnLeft(cvs[c]); }
        for (var round = 0; round < 4; round++) {
          var more = 0;
          for (c = 0; c < cvs.length; c++) more = Math.max(more, overflowOf(cvs[c]));
          if (more <= 1) break;
          nat2 = Math.max(nat2, el.offsetWidth) + 2 * more;  // centred content moves half as far
          el.style.width = nat2 + "px";
        }
        // On a phone in portrait, smaller than 62% is unreadable: stop there and
        // let the box scroll sideways inside its full-width wrapper instead.
        var minZ = innerWidth < 600 ? 0.62 : 0;
        el.style.zoom = String(Math.floor(Math.max(minZ, Math.min(s, avail2 / nat2)) * 1000) / 1000);
      }
    }
  }

  /**
   * How far what is drawn in a canvas sticks out past its right edge. Not
   * scrollWidth: WebKit counts a shifted code box (left: 150px) as overflow
   * even where it fits, so the box kept widening and was zoomed to a speck.
   */
  function overflowOf(cv) {
    var right = cv.getBoundingClientRect().right, more = 0;
    for (var k = cv.firstElementChild; k; k = k.nextElementSibling) {
      if (k.nodeName.toLowerCase() === "svg") continue;
      var r = k.getBoundingClientRect();
      if (r.width) more = Math.max(more, r.right - right);
    }
    return more;
  }

  /**
   * Some slideshows put their tree partly left of the canvas (6.7 expression
   * tree: left -21.5px), so the leftmost node was cut off. Move the canvas
   * right by that much (measured at zoom 1, while fitting; it only grows).
   */
  function roomOnLeft(cv) {
    var left = cv.getBoundingClientRect().left, need = 0;
    for (var k = cv.firstElementChild; k; k = k.nextElementSibling) {
      if (k.nodeName.toLowerCase() === "svg") continue;
      var r = k.getBoundingClientRect();
      if (r.width) need = Math.max(need, left - r.left);
    }
    // The tree's place relative to the canvas does not change when the canvas
    // moves, so this is the whole shift, not an addition to the last one.
    var shift = Math.ceil(need + 8);
    if (need <= 1 || shift <= (parseFloat(cv.style.marginLeft) || 0)) return;
    // Move the whole canvas (pointers and labels with it) and let the tree show.
    cv.style.marginLeft = shift + "px";
    cv.style.overflow = "visible";
  }

  /**
   * JSAV grows its canvas (min-height) to fit what it holds, but some slideshows
   * (6.10 insert and remove) came out 2500-12000px tall in the column: a long
   * empty box. Cap the canvas at the bottom of what is really drawn in it.
   */
  function capCanvas(cv) {
    var mh = parseFloat(cv.style.minHeight);
    if (!mh) return;
    var bottom = 0, top = cv.getBoundingClientRect().top, k, b;
    for (k = cv.firstElementChild; k; k = k.nextElementSibling) {
      if (k.nodeName.toLowerCase() === "svg") {
        for (var g = k.firstElementChild; g; g = g.nextElementSibling) {
          try { b = g.getBBox(); bottom = Math.max(bottom, b.y + b.height); } catch (e) {}
        }
      } else if (k.offsetParent) {
        bottom = Math.max(bottom, k.offsetTop + k.offsetHeight);
      }
    }
    if (bottom && mh > bottom + 40) cv.style.minHeight = Math.ceil(bottom + 10) + "px";
  }

  /**
   * Slideshow message lines (.jsavoutput) have a fixed height made for an
   * 800px line. In a narrow column the text wraps to more lines and the last
   * ones disappeared under the picture: keep the height as a minimum and let
   * reader.css make the line grow.
   */
  function keepLineHeights(el) {
    if (el.tagName !== "IFRAME" && !el.style.getPropertyValue("--rd-box-h")) {
      var bh = parseFloat(getComputedStyle(el).height);
      if (bh) el.style.setProperty("--rd-box-h", bh + "px");   // OpenDSA's fixed height, now a minimum
    }
    var outs = el.querySelectorAll(".jsavoutput");
    for (var i = 0; i < outs.length; i++) {
      var o = outs[i];
      if (o.style.getPropertyValue("--rd-line-h")) continue;
      var hh = parseFloat(getComputedStyle(o).height);
      if (hh) o.style.setProperty("--rd-line-h", hh + "px");
    }
  }

  /**
   * Run fn (text size, column width) without losing the reading position:
   * the element under the top of the screen stays where it was.
   */
  function keepPlace(fn) {
    var a = document.elementFromPoint(innerWidth / 2, Math.min(160, innerHeight / 3));
    var top = a && a.getBoundingClientRect().top;
    fn();
    if (a && a.isConnected) scrollBy(0, a.getBoundingClientRect().top - top);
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
      if (el.closest(".rd-fit, .rd-pill, .rd-fit-wrap, " + FIT_SEL) || /^(IMG|SVG|CANVAS|IFRAME|INPUT|BUTTON)$/i.test(el.tagName)) continue;
      var cs = getComputedStyle(el);
      // Only inline marks: a box (tabs, code) can be white for a moment
      // before our stylesheet applies, and would stay yellow for good.
      if (!/^inline|^table-cell/.test(cs.display)) continue;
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

  /**
   * Remove OpenDSA's layout leftovers: an empty sidebar (its search box is
   * commented out) and the &nbsp; runs that indent the breadcrumb line.
   */
  function tidyChrome() {
    var sides = document.querySelectorAll(".sidebar");
    for (var i = 0; i < sides.length; i++) {
      var sb = sides[i];
      if (!sb.textContent.trim() && !sb.querySelector("img, input, svg, canvas, iframe")) sb.classList.add("rd-gone");
    }
    var navs = document.querySelectorAll(".topnav p, .bottomnav p");
    for (var j = 0; j < navs.length; j++) {
      var nodes = navs[j].childNodes;
      for (var k = nodes.length - 1; k >= 0; k--) {
        var n = nodes[k];
        if (n.nodeType !== 3) continue;
        var t = n.nodeValue.replace(/ /g, " ").trim();
        if (t) n.nodeValue = " " + t + " "; else n.parentNode.removeChild(n);
      }
    }
  }

  /** Fade/blur strip under the top pills. */
  function scrollEdge() {
    var e = document.createElement("div");
    e.id = "rd-edge";
    e.setAttribute("aria-hidden", "true");
    document.body.appendChild(e);
  }

  /** Open the login page, remembering which page to come back to. */
  function goLogin() {
    location.href = "/__reader/login.html?back=" + encodeURIComponent(location.pathname + location.search);
  }

  /**
   * Read aloud: the page's own text (not code, exercises, slideshows or the
   * Swedish summary), one sentence at a time with the best English voice the
   * device has. The sentence being read is marked and kept in view. Returns
   * null when the browser has no speech synthesis.
   */
  function readAloud() {
    var synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) return null;
    var BLOCKS = "h1, h2, h3, h4, h5, h6, p, li, dt, dd, figcaption, caption";
    var SKIP = ".rd-fit, .rd-fit-wrap, .rd-sizer, pre, .highlight, table, .rd-summary, .rd-plan, .toctree-wrapper, " +
      ".rd-pill, nav, .related, .footer, iframe, button, .jsavcontainer, .avcontainer, .footnote, #rd-speak";
    var INLINE_SKIP = ".MathJax, .MathJax_Preview, .MathJax_Display, mjx-container, .headerlink, .footnote-reference, sup, style";
    var RATES = [0.8, 0.9, 1, 1.1, 1.25, 1.5];
    var HL = window.CSS && CSS.highlights && window.Highlight;
    var sents = null, idx = -1, playing = false, cur = null, voice = null, open = false, toolBtn = null;
    // Neural voices: audio made beforehand by tools/tts.py, one mp3 per sentence.
    var NEURAL = [], neural = null, audio = new Audio();
    audio.preload = "auto";
    var rate = RATES.indexOf(state.rate) >= 0 ? state.rate : 1;

    // ---- voices: natural/premium English first, never the novelty voices ----
    function score(v) {
      var n = v.name, sc = 0;
      if (!/^en/i.test(v.lang)) return -1e9;
      if (/natural|neural|premium|enhanced|förbättrad/i.test(n)) sc += 50;
      if (/online/i.test(n)) sc += 15;
      if (/en[-_]US/i.test(v.lang)) sc += 10; else if (/en[-_]GB/i.test(v.lang)) sc += 8;
      if (/Ava|Zoe|Evan|Nathan|Samantha|Jenny|Aria|Guy|Emma|Andrew|Brian|Sonia|Libby|Ryan|Serena|Daniel|Karen|Allison|Susan|Tom/i.test(n)) sc += 5;
      if (/Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Wobble|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Zarvox|Fred|Junior|Ralph|Kathy|Rocko|Shelley|Grandma|Grandpa|Eddy|Flo|Reed|Sandy/i.test(n)) sc -= 100;
      return sc;
    }
    function english() {
      return synth.getVoices().filter(function (v) { return score(v) > -1e8; })
        .sort(function (a, b) { return score(b) - score(a) || a.name.localeCompare(b.name); });
    }
    function short(v) {
      var n = v.name.replace(/^Microsoft\s+/, "").replace(/\s*Online \(Natural\)/i, " (Natural)").replace(/\s*-\s*English.*$/i, "");
      var region = (v.lang.split(/[-_]/)[1] || "").toUpperCase();
      return n + (region && n.indexOf(region) < 0 ? " · " + region : "");
    }
    function pickVoice() {
      var list = english(), want = state.voice || "";
      // "n:<id>" a neural voice, "d:<name>" a device voice; anything else: neural first.
      if (/^d:/.test(want)) neural = null;
      else neural = NEURAL.indexOf(want.slice(2)) >= 0 ? want.slice(2) : (NEURAL[0] || null);
      voice = list.filter(function (v) { return "d:" + v.name === want; })[0] || list[0] || null;
      fillVoices(list);
    }
    function neuralLabel(id) {
      var n = id.split("_")[1] || id;
      return n.charAt(0).toUpperCase() + n.slice(1) + " · " + (/^b/.test(id) ? "GB" : "US");
    }
    /** 53-bit string hash (cyrb53); tools/tts.py names the files with the same one. */
    function cyrb53(str) {
      var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
      for (var i = 0, ch; i < str.length; i++) {
        ch = str.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
      }
      h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
      h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
      h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
      h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
      return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
    }
    function clipUrl(text) { return "/__reader/tts/" + neural + "/" + cyrb53(text) + ".mp3"; }

    // ---- text: blocks → sentences, each with a Range for marking ----
    function cleanTex(t) {
      return t.replace(/\\lfloor\b/g, " floor of ").replace(/\\lceil\b/g, " ceiling of ").replace(/\\r(floor|ceil)\b/g, " ")
        .replace(/\\(neq|ne)\b/g, " not equal to ").replace(/\\lt\b|</g, " less than ").replace(/\\gt\b|>/g, " greater than ")
        .replace(/\\(cdots|ldots|dots)\b/g, " and so on ")
        .replace(/\\(le|leq)\b/g, " less than or equal to ").replace(/\\(ge|geq)\b/g, " greater than or equal to ")
        .replace(/\\(cdot|times)\b/g, " times ").replace(/\\frac\s*\{([^}]*)\}\s*\{([^}]*)\}/g, "$1 over $2")
        .replace(/\\(left|right)\b/g, "").replace(/\\[a-zA-Z]+/g, function (m) { return " " + m.slice(1) + " "; })
        .replace(/\^/g, " to the power of ").replace(/[{}_$]/g, " ").replace(/\s+/g, " ");
    }
    function hidden(el) { return !el.getClientRects().length; }
    function partsOf(block) {
      var parts = [];
      (function walk(n) {
        for (var c = n.firstChild; c; c = c.nextSibling) {
          if (c.nodeType === 3) { parts.push({ node: c, text: c.data }); continue; }
          if (c.nodeType !== 1) continue;
          if (c.tagName === "SCRIPT") { if (/math\/tex/.test(c.type)) parts.push({ text: " " + cleanTex(c.textContent) + " " }); continue; }
          if (c.matches(INLINE_SKIP) || c.matches(BLOCKS) || c.matches(SKIP)) continue;
          if (c.tagName !== "BR" && hidden(c)) continue;
          walk(c);
        }
      })(block);
      return parts;
    }
    function split(text) {
      if (window.Intl && Intl.Segmenter) {
        var out = [], it = new Intl.Segmenter("en", { granularity: "sentence" }).segment(text);
        for (var seg of it) out.push({ start: seg.index, end: seg.index + seg.segment.length });
        return out;
      }
      var res = [], re = /[^.!?]+(?:[.!?]+|$)/g, m;
      while ((m = re.exec(text))) { res.push({ start: m.index, end: m.index + m[0].length }); if (!m[0]) break; }
      return res;
    }
    function rangeFor(parts, offs, a, b) {
      var first = null, last = null;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i]; if (!p.node) continue;
        var ps = offs[i], pe = ps + p.text.length;
        if (pe <= a || ps >= b) continue;
        var s0 = Math.max(a, ps) - ps, e0 = Math.min(b, pe) - ps;
        var sub = p.text.slice(s0, e0);
        if (!/\S/.test(sub)) continue;
        if (!first) first = { node: p.node, off: s0 + (sub.length - sub.replace(/^\s+/, "").length) };
        last = { node: p.node, off: e0 - (sub.length - sub.replace(/\s+$/, "").length) };
      }
      if (!first) return null;
      var r = document.createRange();
      r.setStart(first.node, first.off); r.setEnd(last.node, last.off);
      return r;
    }
    function collect() {
      var main = document.querySelector(".rd-main") || document.body, list = [], lastHead = "";
      var blocks = main.querySelectorAll(BLOCKS);
      for (var i = 0; i < blocks.length; i++) {
        var bl = blocks[i];
        if (bl.closest(SKIP) || hidden(bl)) continue;
        var parts = partsOf(bl), offs = [], full = "";
        for (var j = 0; j < parts.length; j++) { offs.push(full.length); full += parts[j].text; }
        // Line breaks in the page source are not sentence ends (same length, so offsets hold).
        full = full.replace(/\s/g, " ");
        var heading = /^H\d$/.test(bl.tagName);
        if (heading) {   // 6.12 and 6.12.1 often share a title: read it once
          var title = full.replace(/^\s*(Chapter\s+)?[\d.]+\s+/i, "").trim();
          if (title === lastHead) continue;
          lastHead = title;
        }
        (heading ? [{ start: 0, end: full.length }] : split(full)).forEach(function (sg) {
          var say = full.slice(sg.start, sg.end).replace(/\s+/g, " ").replace(/\s+([.,;:!?)])/g, "$1").replace(/\(\s+/g, "(").trim();
          if (heading) say = say.replace(/^(Chapter\s+)?[\d.]+\s+/i, "");
          if (!/[A-Za-z0-9]/.test(say)) return;
          list.push({ text: say, range: rangeFor(parts, offs, sg.start, sg.end), block: bl });
        });
      }
      return list;
    }

    // ---- marking and following ----
    var marked = null;
    function mark(sn) {
      if (marked) marked.classList.remove("rd-speaking");
      marked = null;
      if (HL) CSS.highlights.delete("rd-speak");
      if (!sn) return;
      if (HL && sn.range) CSS.highlights.set("rd-speak", new Highlight(sn.range));
      else { marked = sn.block; marked.classList.add("rd-speaking"); }
      var r = (sn.range || sn.block).getBoundingClientRect();
      var bottomLimit = innerHeight - 170;   // above the player and the toolbar
      if (r.top < 90 || r.bottom > bottomLimit) {
        var smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
        scrollBy({ top: r.top - innerHeight * 0.3, behavior: smooth ? "smooth" : "auto" });
      }
    }

    // ---- speaking ----
    function speakAt(i) {
      if (!sents || i < 0) i = 0;
      if (i >= sents.length) { setPlaying(false); idx = 0; mark(null); return; }
      idx = i;
      var sn = sents[i];
      mark(sn);
      if (neural) return playClip(sn, i);
      speakDevice(sn);
    }
    function playClip(sn, i) {
      var token = {};
      cur = token;
      audio.onended = function () { if (cur === token && playing) speakAt(idx + 1); };
      audio.onerror = function () { if (cur === token && playing) speakDevice(sn); };   // no file: device voice
      audio.src = clipUrl(sn.text);
      audio.playbackRate = rate;
      var p = audio.play();
      if (p && p.catch) p.catch(function (e) { if (cur === token && playing && e.name !== "AbortError") speakDevice(sn); });
      // Warm the cache for the next sentence so there is no gap.
      if (sents[i + 1] && window.fetch) fetch(clipUrl(sents[i + 1].text)).catch(function () {});
    }
    function speakDevice(sn) {
      var u = new SpeechSynthesisUtterance(sn.text);
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = "en-US";
      u.rate = rate;
      u.onend = function () { if (cur === u && playing) speakAt(idx + 1); };
      u.onerror = function (e) { if (cur === u && playing && e.error !== "interrupted" && e.error !== "canceled") speakAt(idx + 1); };
      cur = u;
      synth.speak(u);
    }
    function halt() { cur = null; synth.cancel(); audio.onended = audio.onerror = null; audio.pause(); }
    function setPlaying(on) {
      playing = on;
      playBtn.innerHTML = on ? ICON_PAUSE : ICON_PLAY;
      playBtn.title = on ? "Pausa" : "Spela";
      playBtn.setAttribute("aria-label", playBtn.title);
    }
    function firstVisible() {
      for (var i = 0; i < sents.length; i++) {
        var r = (sents[i].range || sents[i].block).getBoundingClientRect();
        if (r.bottom > 90 && r.height) return i;
      }
      return 0;
    }
    function play() {
      if (!sents) sents = collect();
      if (!sents.length) return;
      if (!voice) pickVoice();
      setPlaying(true);
      halt();
      speakAt(idx >= 0 ? idx : firstVisible());
    }
    function pause() { setPlaying(false); halt(); }
    function step(d) {
      if (!sents) sents = collect();
      var to = Math.max(0, Math.min(sents.length - 1, (idx < 0 ? firstVisible() : idx) + d));
      if (playing) { halt(); speakAt(to); } else { idx = to; mark(sents[to]); }
    }

    // ---- player bar ----
    var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
    var ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5.5" width="3.8" height="13" rx="1.2" fill="currentColor"/><rect x="13.7" y="5.5" width="3.8" height="13" rx="1.2" fill="currentColor"/></svg>';
    var bar = document.createElement("div");
    bar.id = "rd-speak"; bar.className = "rd-pill"; bar.hidden = true;
    bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "Uppläsning");
    function add(html, title, fn, cls) { var b = pillBtn(html, title, fn); if (cls) b.className += " " + cls; bar.appendChild(b); return b; }
    add('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 6v12M14.5 6L7 12l7.5 6z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>', "Föregående mening", function () { step(-1); });
    var playBtn = add(ICON_PLAY, "Spela", function () { playing ? pause() : play(); }, "rd-play");
    add('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 6v12M9.5 6L17 12l-7.5 6z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>', "Nästa mening", function () { step(1); });
    var rateBtn = add("", "Hastighet", function () {
      rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
      state.rate = rate; save(); showRate();
      if (neural) audio.playbackRate = rate;
      else if (playing) { halt(); speakAt(idx); }
    }, "rd-rate");
    function showRate() {
      rateBtn.textContent = String(rate).replace(".", ",") + "×";
      rateBtn.setAttribute("aria-label", "Hastighet " + rateBtn.textContent);
    }
    showRate();
    var sel = document.createElement("select");
    sel.setAttribute("aria-label", "Röst");
    sel.addEventListener("change", function () {
      state.voice = sel.value; save();
      pickVoice();
      if (playing) { halt(); speakAt(idx); }
    });
    bar.appendChild(sel);
    function fillVoices(list) {
      sel.innerHTML = "";
      function group(label, items) {
        if (!items.length) return;
        var g = document.createElement("optgroup");
        g.label = label;
        items.forEach(function (it) {
          var o = document.createElement("option");
          o.value = it[0]; o.textContent = it[1]; o.selected = it[2];
          g.appendChild(o);
        });
        sel.appendChild(g);
      }
      group("Naturliga röster", NEURAL.map(function (id) { return ["n:" + id, neuralLabel(id), neural === id]; }));
      group("Enhetens röster", list.map(function (v) { return ["d:" + v.name, short(v), !neural && voice && v.name === voice.name]; }));
      sel.hidden = NEURAL.length + list.length < 2;
    }
    add('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', "Stäng uppläsningen", function () { close(); }, "rd-close");
    document.body.appendChild(bar);

    function close() {
      pause(); mark(null); open = false; bar.hidden = true;
      if (toolBtn) toolBtn.setAttribute("aria-pressed", "false");
    }
    if (synth.onvoiceschanged !== undefined) synth.addEventListener("voiceschanged", pickVoice);
    pickVoice();
    if (window.fetch) fetch("/__reader/tts/voices.json").then(function (r) { return r.ok ? r.json() : []; })
      .then(function (v) { if (v && v.length) { NEURAL = v; pickVoice(); } }).catch(function () {});
    addEventListener("pagehide", function () { if (playing) pause(); });

    // While the player is open, a tap on the text starts from that sentence.
    document.addEventListener("click", function (e) {
      if (!open || !sents || e.target.closest("a, button, select, input, .rd-pill, .rd-fit, .rd-fit-wrap")) return;
      for (var i = 0; i < sents.length; i++) {
        var r = sents[i].range;
        if (!r || !sents[i].block.contains(e.target)) continue;
        var rs = r.getClientRects();
        for (var k = 0; k < rs.length; k++) {
          if (e.clientX >= rs[k].left - 2 && e.clientX <= rs[k].right + 2 && e.clientY >= rs[k].top - 2 && e.clientY <= rs[k].bottom + 2) {
            if (playing) { halt(); speakAt(i); } else { idx = i; play(); }
            return;
          }
        }
      }
    });

    window.rdSentences = function () { return collect().map(function (x) { return x.text; }); };  // used by tools/tts.py
    return {
      toggle: function (b) {
        toolBtn = b;
        if (open) { close(); return; }
        open = true; bar.hidden = false; b.setAttribute("aria-pressed", "true");
        sents = collect(); idx = -1;
        play();   // started from the tap: iOS only allows speech from a user gesture
      }
    };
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
      keepPlace(function () { apply(); save(); fitBoxes(); });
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
        keepPlace(function () { apply(); save(); fitBoxes(); });
      }, "rd-hide-phone");
    wideBtn.setAttribute("aria-pressed", String(!!state.wide));
    var origBtn = btn('<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 9h16" stroke="currentColor" stroke-width="1.8"/></svg>',
      "Visa originalsidan", function () {
        state.on = !state.on;
        origBtn.setAttribute("aria-pressed", String(!state.on));
        apply(); save(); fitBoxes();
      });
    origBtn.setAttribute("aria-pressed", String(!state.on));
    var speak = readAloud();
    if (speak) {
      var speakBtn = btn('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
        "Läs upp", function () { speak.toggle(speakBtn); });
      speakBtn.setAttribute("aria-pressed", "false");
    }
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
    // Back to a page from Safari's back-forward cache: the line came back under
    // the fade strip (#rd-edge) and looked dimmed until a reload. Put it on top
    // again and update it.
    addEventListener("pageshow", function (e) {
      if (!e.persisted) return;
      document.body.appendChild(prog);
      onScroll();
    });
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
    // Built once; render() only changes the text, so nothing is re-created
    // (and no animation restarts) every second.
    var time = pillBtn('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5z" fill="currentColor"/></svg>'
      + '<i class="rd-run"></i><span class="rd-digits"></span>', "Starta / pausa fokustimer", toggle);
    time.classList.add("rd-time");
    var digits = time.querySelector(".rd-digits");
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
      var label = t.left === 0 && !running ? "Klar!" : fmt(r);
      if (digits.textContent !== label) digits.textContent = label;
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

  /** Escape text and turn **bold** and `code` into HTML. */
  function inline(t) {
    return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  /**
   * The reader's own summary of this page (static/summaries.md), shown at
   * the end of the page, under the exercises. Each page is a "## Page.html"
   * section of plain lines and "- " bullets.
   */
  function summary() {
    var page = location.pathname.split("/").pop();
    var main = document.querySelector(".rd-main");
    if (!main || !/^[\w-]+\.html$/.test(page)) return;
    fetch("/__reader/summaries.md").then(function (r) { return r.ok ? r.text() : ""; }).then(function (md) {
      var part = md.split(/\n## /).slice(1).filter(function (p) { return p.split(/\s/)[0] === page; })[0];
      if (!part) return;
      var html = "", list = false;
      part.split("\n").slice(1).forEach(function (line) {
        line = line.trim();
        var item = /^- /.test(line);
        if (list && !item) { html += "</ul>"; list = false; }
        if (item) { if (!list) { html += "<ul>"; list = true; } html += "<li>" + inline(line.slice(2)) + "</li>"; }
        else if (line) html += "<p>" + inline(line) + "</p>";
      });
      if (list) html += "</ul>";
      var sec = document.createElement("div");  // not <section>: the page-frame rules reset sections
      sec.className = "rd-summary";
      sec.setAttribute("role", "region");
      sec.setAttribute("aria-labelledby", "rd-summary-h");
      sec.innerHTML = '<h2 id="rd-summary-h">Sammanfattning</h2>' + html +
        '<p class="rd-summary-note">Egen sammanfattning för repetition, inte en del av OpenDSA.</p>';
      main.appendChild(sec);
    }).catch(function () {});
  }

  /**
   * Study plan before the exam, at the top of the contents page, laid out
   * like a chapter of the table of contents: one row per block of sections.
   * A row gets the same checkmark as a finished section once every section
   * in it is finished in OpenDSA, and tapping it jumps to that chapter.
   */
  // From the owner's study plan and exam analysis (Tentaplugg DALG): the
  // sections the exam draws on, in the order of the plan.
  var PLAN = [
    ["2.6", ["RecurrenceIntro"], "del B"],
    ["3.1–3.16", ["AnalChap", "AnalPrelim", "AnalIntro", "AnalCases", "AnalCompvsAlg", "AnalAsymptotic",
      "AnalLower", "AnalProgram", "AnalProblem", "AnalMisunderstanding", "AmortAnal", "AnalMultiple",
      "AnalSpace", "AnalTuning", "AlgAnalSummCS2", "AlgAnalSummCS3"]],
    ["4.9–4.13", ["StackArray", "StackLinked", "StackRecur", "Queue", "QueueLinked"], "stackar och köer"],
    ["6.1–6.13", ["BinaryTreeIntro", "BinaryTree", "RecursiveDS", "BinaryTreeFullThm", "BinaryTreeTraversal",
      "WritingTraversals", "BinaryTreeImpl", "Composite", "BinaryTreeNodeSpace", "BST", "BSTDict",
      "CompleteTree", "Heaps"]],
    ["8.3", ["SequentialRep"]],
    ["7.1–7.3", ["BalancedTree", "AVL", "Splay"]],
    ["10.1–10.10", ["HashIntro", "HashFunc", "HashFuncExamp", "OpenHash", "BucketHash", "HashCSimple",
      "HashCImproved", "HashAnal", "HashDel", "HashSumm"]],
    ["13.1–13.5", ["GraphIntro", "GraphImpl", "GraphTraversal", "GraphTopsort", "GraphShortest"]],
    ["11.1–11.3, 11.9–11.12, 11.14", ["InSort", "SortNotation", "InsertionSort", "Mergesort", "MergesortImpl",
      "Quicksort", "Heapsort", "RadixSort"], "kärndelar"]
  ];
  function studyPlan() {
    var main = document.querySelector(".rd-main");
    var toc = main && main.querySelector(".toctree-wrapper");
    if (!toc || location.pathname.split("/").pop() !== "index.html") return;
    var box = document.createElement("div");
    box.className = "section rd-plan";
    box.innerHTML = '<h2>Före tentan</h2><div class="toctree-wrapper"><ul></ul></div>';
    var ul = box.querySelector("ul"), rows = [];
    PLAN.forEach(function (item) {
      var rowsInToc = item[1].map(function (page) {
        var a = main.querySelector('.toctree-wrapper a[href="' + page + '.html"]');
        return a && a.closest("li");
      }).filter(Boolean);
      if (!rowsInToc.length) return;
      var chapter = rowsInToc[0].closest(".section");
      var h = chapter && chapter.querySelector("h1, h2");
      // "Chapter 6 Binary Trees¶" -> "Binary Trees"; a single section keeps its own title.
      var name = rowsInToc.length === 1 ? rowsInToc[0].textContent.replace(/^[\d.]+\s*/, "")
        : (h ? h.textContent.replace(/¶/g, "").replace(/^\s*Chapter\s+\d+\s*/, "").trim() : "");
      if (item[2]) name += " (" + item[2] + ")";
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#";
      a.textContent = item[0] + " " + name;
      a.addEventListener("click", function (e) {
        e.preventDefault();
        (rowsInToc.length === 1 ? rowsInToc[0] : h || rowsInToc[0]).scrollIntoView({ block: "start" });
        rowsInToc.forEach(function (r) {
          r.classList.remove("rd-plan-hit");
          void r.offsetWidth;  // restart the flash
          r.classList.add("rd-plan-hit");
        });
      });
      li.appendChild(a);
      ul.appendChild(li);
      rows.push([li, rowsInToc]);
    });
    if (!rows.length) return;
    function update() {
      rows.forEach(function (r) {
        r[0].classList.toggle("rd-check", r[1].every(function (x) { return /check_mark/.test(x.getAttribute("style") || ""); }));
      });
    }
    update();
    // OpenDSA sets the checkmarks after loading the progress: follow it.
    if (window.MutationObserver) new MutationObserver(update).observe(main, { attributes: true, attributeFilter: ["style"], subtree: true });
    var top = toc.closest(".section") || toc;  // above the first chapter
    top.parentNode.insertBefore(box, top);
  }

  function init() {
    markMain();
    summary();
    studyPlan();
    tidyChrome();
    scrollEdge();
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
    // An exercise's boxes never scroll up or down by themselves (see unscroll).
    document.addEventListener("scroll", function (e) {
      var t = e.target;
      if (t.classList && (t.classList.contains("rd-sizer") || t.classList.contains("rd-fit-wrap")) && t.scrollTop) t.scrollTop = 0;
    }, true);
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
