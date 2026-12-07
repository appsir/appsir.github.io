(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* old homepage links (index.html#dere-vengeance, #about...) go to the new pages */
  var go = document.body.getAttribute("data-redirects");
  if (go && location.hash) {
    try {
      var map = JSON.parse(go), to = map[location.hash.slice(1)];
      if (to) { location.replace(to); return; }
    } catch (e) {}
  }

  /* start menu */
  var sb = $("#startbtn"), sm = $("#startmenu");
  function closeMenu() { if (sm && !sm.hidden) { sm.hidden = true; sb.setAttribute("aria-expanded", "false"); } }
  if (sb && sm) {
    sb.addEventListener("click", function (e) {
      e.stopPropagation();
      sm.hidden = !sm.hidden;
      sb.setAttribute("aria-expanded", String(!sm.hidden));
      if (!sm.hidden) { var f = $("a", sm); if (f) f.focus(); }
    });
    document.addEventListener("click", function (e) { if (!sm.contains(e.target)) closeMenu(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeMenu(); sb.focus(); } });
  }

  /* windows: focus, drag, minimize, maximize, close */
  var area = $(".area"), z = 10;
  var wins = area ? $$(".win", area) : [];
  var small = function () { return window.matchMedia("(max-width: 760px), (max-height: 480px), (max-width: 1100px) and (orientation: portrait)").matches; };
  var calm = function () { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; };
  /* shrink a window into its taskbar button (or just fade), then run done */
  function shrink(w, done, keep) {
    var t = tabFor(w);
    if (calm() || !w.animate || small()) { done(); return; }
    var r = w.getBoundingClientRect(), to = t && t.offsetParent ? t.getBoundingClientRect() : null;
    var dx = to ? (to.left + to.width / 2) - (r.left + r.width / 2) : 0;
    var dy = to ? (to.top + to.height / 2) - (r.top + r.height / 2) : 30;
    var sc = to ? Math.max(.06, to.width / r.width) : .9;
    var a = w.animate([{ transform: "none", opacity: 1 }, { transform: "translate(" + dx + "px," + dy + "px) scale(" + sc + ")", opacity: 0 }],
      { duration: to ? 230 : 140, easing: "cubic-bezier(.5,0,.9,.5)", fill: "forwards" });
    w._anim = a;
    a.onfinish = function () { w._anim = null; done(); if (!keep) a.cancel(); };
  }
  function pop(w) {
    w.classList.remove("opening"); void w.offsetWidth; w.classList.add("opening");
    setTimeout(function () { w.classList.remove("opening"); }, 250);
  }
  function hide(w) {
    var t = tabFor(w); if (t) t.classList.remove("on");
    shrink(w, function () { w.classList.add("hidden"); });
  }
  function tabFor(w) { return $('.tasks [data-win="' + w.id + '"]'); }
  function front(w) {
    wins.forEach(function (o) {
      var on = o === w;
      o.classList.toggle("inactive", !on);
      var t = tabFor(o);
      if (t) t.classList.toggle("on", on && !o.classList.contains("hidden"));
    });
    w.style.zIndex = ++z;
  }
  function floatAll() {
    if (!area || area.classList.contains("free")) return;
    var a = area.getBoundingClientRect();
    var rects = wins.map(function (w) { return w.getBoundingClientRect(); });
    area.classList.add("free");
    wins.forEach(function (w, i) {
      var r = rects[i];
      if (w.classList.contains("max") || !r.width) return;
      w.style.left = (r.left - a.left) + "px"; w.style.top = (r.top - a.top) + "px";
      w.style.width = r.width + "px"; w.style.height = r.height + "px";
    });
  }
  function show(w) {
    if (w._anim) { w._anim.onfinish = null; w._anim.cancel(); w._anim = null; }
    var was = w.classList.contains("hidden"), tb = tabFor(w);
    if (tb) tb.hidden = false;
    w.classList.remove("hidden");
    if (was) pop(w);
    front(w);
    if (small()) w.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function toggleMax(w) {
    if (small() || !$('.title-bar-controls [aria-label="Maximize"], .title-bar-controls [aria-label="Restore"]', w)) return;
    floatAll();
    var a = area.getBoundingClientRect();
    if (w.classList.contains("max")) {
      w.classList.remove("max");
      if (!w.style.width) {
        var ww = Math.round(a.width * 0.78), hh = Math.round(a.height * 0.82);
        w.style.width = ww + "px"; w.style.height = hh + "px";
        w.style.left = Math.round((a.width - ww) / 2) + "px"; w.style.top = Math.round((a.height - hh) / 2) + "px";
      }
    } else {
      w.classList.add("max");
    }
    var b = $('.title-bar-controls [aria-label="Maximize"], .title-bar-controls [aria-label="Restore"]', w);
    if (b) b.setAttribute("aria-label", w.classList.contains("max") ? "Restore" : "Maximize");
    front(w);
  }
  wins.forEach(function (w) {
    var home = w.getAttribute("data-home");
    w.addEventListener("pointerdown", function () { front(w); });
    $$(".title-bar-controls button", w).forEach(function (b) {
      b.addEventListener("click", function () {
        var a = b.getAttribute("aria-label");
        if (a === "Maximize" || a === "Restore") { toggleMax(w); return; }
        if (home) { shrink(w, function () { location.href = home; }, true); return; }
        if (a === "Close") { var tb = tabFor(w); if (tb) tb.hidden = true; }
        hide(w);
      });
    });
    var bar = $(".title-bar", w);
    bar.addEventListener("dblclick", function (e) { if (!e.target.closest("button")) toggleMax(w); });
    bar.addEventListener("pointerdown", function (e) {
      if (small() || e.button !== 0 || e.target.closest("button") || w.classList.contains("max")) return;
      floatAll();
      front(w);
      var a = area.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
      var l0 = w.style.left ? parseFloat(w.style.left) : w.offsetLeft, t0 = w.style.top ? parseFloat(w.style.top) : w.offsetTop;
      bar.setPointerCapture(e.pointerId);
      w.classList.add("dragging");
      function move(ev) {
        var l = l0 + ev.clientX - sx, t = t0 + ev.clientY - sy;
        l = Math.max(-w.offsetWidth + 80, Math.min(a.width - 80, l));
        t = Math.max(0, Math.min(a.height - 30, t));
        w.style.left = l + "px"; w.style.top = t + "px";
      }
      function up() {
        w.classList.remove("dragging");
        bar.removeEventListener("pointermove", move);
        bar.removeEventListener("pointerup", up);
        bar.removeEventListener("pointercancel", up);
      }
      bar.addEventListener("pointermove", move);
      bar.addEventListener("pointerup", up);
      bar.addEventListener("pointercancel", up);
      e.preventDefault();
    });
  });
  if (wins.length) front(wins[0]);
  /* coming back with the browser's back button: undo a half-finished close */
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) wins.forEach(function (w) { if (w.getAnimations) w.getAnimations().forEach(function (a) { a.cancel(); }); w._anim = null; });
  });
  $$(".tasks [data-win]").forEach(function (t) {
    t.addEventListener("click", function () {
      var w = document.getElementById(t.getAttribute("data-win"));
      if (!w) return;
      if (!w.classList.contains("hidden") && t.classList.contains("on")) {
        hide(w);
      } else show(w);
    });
  });
  /* desktop icons that open a window on this page */
  /* OK buttons and the like that just close their window */
  $$("[data-close]").forEach(function (b) {
    var w = b.closest(".win");
    if (w) b.addEventListener("click", function () { var tb = tabFor(w); if (tb) tb.hidden = true; hide(w); });
  });
  /* links that open a window when it lives on this page, and the page otherwise */
  $$("a[data-win]").forEach(function (a) {
    var w = document.getElementById(a.getAttribute("data-win"));
    if (!w || !w.classList.contains("win")) return;
    a.addEventListener("click", function (e) {
      e.preventDefault(); closeMenu(); show(w);
      var tab = document.getElementById((a.getAttribute("data-tab") || "") + "-tab");
      if (tab) tab.click();
      var to = document.getElementById(a.getAttribute("data-to") || "");
      if (to) { var box = to.closest(".notepad"); if (box) box.scrollTop += to.getBoundingClientRect().top - box.getBoundingClientRect().top - 6; }
    });
  });
  $$(".dicons a").forEach(function (a) {
    a.addEventListener("click", function () {
      a.classList.remove("pop"); void a.offsetWidth; a.classList.add("pop");
      setTimeout(function () { a.classList.remove("pop"); }, 140);
    });
  });

  /* drag a selection box on the empty desktop, like the real thing */
  var row = $(".deskrow"), icons = $$(".dicons a");
  if (row && icons.length) {
    var empty = function (el) { return el === row || el === area || el.classList.contains("dnav") || el.classList.contains("dicons") || el.tagName === "LI" && el.parentNode.classList.contains("dicons"); };
    row.addEventListener("pointerdown", function (e) {
      if (small() || e.button !== 0 || !empty(e.target)) return;
      icons.forEach(function (i) { i.classList.remove("sel"); });
      var box = row.getBoundingClientRect(), sx = e.clientX - box.left, sy = e.clientY - box.top;
      var las = document.createElement("div"); las.className = "lasso"; row.appendChild(las);
      row.setPointerCapture(e.pointerId);
      function move(ev) {
        var x = Math.max(0, Math.min(box.width, ev.clientX - box.left)), y = Math.max(0, Math.min(box.height, ev.clientY - box.top));
        var l = Math.min(sx, x), t = Math.min(sy, y), wd = Math.abs(x - sx), ht = Math.abs(y - sy);
        las.style.left = l + "px"; las.style.top = t + "px"; las.style.width = wd + "px"; las.style.height = ht + "px";
        icons.forEach(function (i) {
          var r = i.getBoundingClientRect(), il = r.left - box.left, it = r.top - box.top;
          i.classList.toggle("sel", il < l + wd && il + r.width > l && it < t + ht && it + r.height > t);
        });
      }
      function up() {
        las.parentNode && las.parentNode.removeChild(las);
        row.removeEventListener("pointermove", move); row.removeEventListener("pointerup", up); row.removeEventListener("pointercancel", up);
      }
      row.addEventListener("pointermove", move); row.addEventListener("pointerup", up); row.addEventListener("pointercancel", up);
      e.preventDefault();
    });
  }

  /* balloon tip from the tray, once per visit */
  var bal = $("#balloon");
  function balloon() {
    if (!bal) return;
    try { if (sessionStorage.getItem("appsir-balloon") === "1") return; sessionStorage.setItem("appsir-balloon", "1"); } catch (e) {}
    var gone = false;
    function bye() {
      if (gone) return; gone = true;
      bal.classList.add("bye");
      setTimeout(function () { bal.hidden = true; }, 220);
    }
    setTimeout(function () { bal.hidden = false; setTimeout(bye, 9000); }, 900);
    $(".bx", bal).addEventListener("click", bye);
    var hi = $("[data-win]", bal);
    hi.addEventListener("click", function (e) {
      e.preventDefault(); bye();
      var w = document.getElementById("w-pet"); if (w) show(w);
    });
  }

  /* tabs (About window) */
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    function pick(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute("aria-controls"));
        if (p) p.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(t); history.replaceState(null, "", "#" + t.getAttribute("aria-controls")); });
      t.addEventListener("keydown", function (e) {
        var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (n) { e.preventDefault(); pick(tabs[(i + n + tabs.length) % tabs.length], true); }
      });
    });
    var want = location.hash && $('[aria-controls="' + location.hash.slice(1) + '"]', list);
    pick(want || tabs[0]);
    window.addEventListener("hashchange", function () {
      var t = location.hash && $('[aria-controls="' + location.hash.slice(1) + '"]', list);
      if (t) pick(t);
    });
  });

  /* clock and visitor counter */
  var clock = $("#clock");
  function tick() {
    if (!clock) return;
    var d = new Date(), h = d.getHours(), m = d.getMinutes(), ap = h < 12 ? "AM" : "PM";
    clock.textContent = (h % 12 || 12) + ":" + (m < 10 ? "0" : "") + m + " " + ap;
  }
  tick(); setInterval(tick, 20000);
  var views = $("#views");
  if (views) {
    var x = new XMLHttpRequest();
    x.onreadystatechange = function () {
      if (x.readyState === 4 && x.status === 200) {
        try {
          views.textContent = JSON.parse(x.responseText).info.views.toLocaleString("en-US") + " visitors";
          views.parentNode.hidden = false;
        } catch (e) {}
      }
    };
    x.open("GET", "https://weirdscifi.ratiosemper.com/neocities.php?sitename=appsirgames", true);
    x.send();
  }

  /* turn off computer */
  var off = $("#off"), offBtn = $("#turnoff");
  if (off && offBtn) {
    var scr = $("#screen");
    offBtn.addEventListener("click", function () {
      closeMenu();
      if (calm() || small()) { off.hidden = false; off.focus(); return; }
      scr.classList.add("poweroff");
      setTimeout(function () { off.hidden = false; off.focus(); scr.classList.remove("poweroff"); }, 440);
    });
    var on = function () {
      if (off.hidden) return;
      off.hidden = true;
      if (calm() || small()) return;
      scr.classList.add("poweron");
      setTimeout(function () { scr.classList.remove("poweron"); }, 400);
    };
    off.addEventListener("click", on);
    off.addEventListener("keydown", on);
  }

  /* forms open the visitor's email app */
  function mail(subject, body) {
    location.href = "mailto:hello@appsirgames.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }
  var gb = $("#guestbook-form");
  if (gb) gb.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = gb.elements.name.value.trim() || "A mysterious visitor", fav = gb.elements.fav.value;
    mail("Guestbook entry from " + name, gb.elements.message.value.trim() + (fav ? "\n\nFavorite AppSir game: " + fav : "") + "\n\n~ " + name);
  });
  var cf = $("#contact-form");
  if (cf) cf.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = cf.elements, name = f.name.value.trim() || "A visitor", out = [f.message.value.trim()];
    if (f.game.value) out.push("", "Game: " + f.game.value);
    if (f.email.value.trim()) out.push("Reply to: " + f.email.value.trim());
    out.push("", "~ " + name);
    mail(f.topic.value + " from " + name, out.join("\n"));
  });
  var rnd = $("#ring-rand");
  if (rnd) rnd.addEventListener("click", function () {
    var sites = ["https://www.appsirgames.com/", "https://appsirgames.neocities.org/"];
    rnd.href = sites[Math.floor(Math.random() * sites.length)];
  });

  /* homepage boot: once per visit, on bigger screens */
  var boot = $("#boot"), desk = $(".desk");
  function wake() {
    if (desk && !calm()) { desk.classList.add("waking"); setTimeout(function () { desk.classList.remove("waking"); }, 900); }
    balloon();
  }
  if (!boot) balloon();
  if (boot) {
    var seen = false;
    try { seen = sessionStorage.getItem("appsir-booted") === "1"; } catch (e) {}
    if (!seen && !calm() && !small()) {
      try { sessionStorage.setItem("appsir-booted", "1"); } catch (e) {}
      var frame = $("#boot-frame"), log = $("#boot-log"), timers = [], done = false;
      var lines = ["AppSir BIOS v1.09", "Copyright (C) AppSir, Inc.", "", "CPU: AppSir 486DX2-66", "Memory Test: 16384K OK", "",
        "Detecting drives...", "  Primary Master: APPSIR HDD 540MB", "  Secondary Master: CD-ROM", "",
        "Loading AppSirOS...", "  HIMEM.SYS .......... OK", "  MOUSE.COM .......... OK", "  PET.EXE ............ OK", "  AIDE.EXE ........... OK", "", "Starting AppSirOS..."];
      for (var k = 0; k < 7; k++) { var pre = new Image(); pre.src = "images/monitor/on" + k + ".png"; }
      var end = function () {
        if (done) return; done = true;
        timers.forEach(clearTimeout);
        boot.classList.remove("on");
        document.removeEventListener("keydown", end);
        boot.removeEventListener("click", end);
        wake();
      };
      boot.classList.add("on");
      document.addEventListener("keydown", end);
      boot.addEventListener("click", end);
      var t = 0;
      for (var f = 0; f < 7; f++) (function (n) {
        timers.push(setTimeout(function () { frame.src = "images/monitor/on" + n + ".png"; }, t)); t += 110;
      })(f);
      timers.push(setTimeout(function () { log.classList.add("on"); }, t));
      lines.forEach(function (line, i) {
        timers.push(setTimeout(function () { log.textContent += (i ? "\n" : "") + line; }, t + 60 + i * 70));
      });
      timers.push(setTimeout(end, t + 60 + lines.length * 70 + 600));
    } else balloon();
  }
})();
