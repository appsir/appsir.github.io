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

  /* window buttons */
  $$(".win").forEach(function (w) {
    var home = w.getAttribute("data-home");
    $$(".title-bar-controls button", w).forEach(function (b) {
      var a = b.getAttribute("aria-label");
      b.addEventListener("click", function () {
        if (home) { location.href = home; return; }
        if (a === "Close" || a === "Minimize") {
          w.classList.add("hidden");
          var t = $('.tasks [data-win="' + w.id + '"]');
          if (t) t.classList.remove("on");
        }
      });
    });
  });
  $$(".tasks [data-win]").forEach(function (t) {
    t.addEventListener("click", function () {
      var w = document.getElementById(t.getAttribute("data-win"));
      if (!w) return;
      var hide = !w.classList.contains("hidden") && t.classList.contains("on");
      w.classList.toggle("hidden", hide);
      t.classList.toggle("on", !hide);
      if (!hide) w.scrollIntoView({ block: "nearest" });
    });
  });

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
    offBtn.addEventListener("click", function () { closeMenu(); off.hidden = false; off.focus(); });
    off.addEventListener("click", function () { off.hidden = true; });
    off.addEventListener("keydown", function () { off.hidden = true; });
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
  var boot = $("#boot");
  if (boot) {
    var seen = false;
    try { seen = sessionStorage.getItem("appsir-booted") === "1"; } catch (e) {}
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!seen && !calm && window.innerWidth > 760) {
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
    }
  }
})();
