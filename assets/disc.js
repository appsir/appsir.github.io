(function () {
  var $ = function (id) { return document.getElementById(id); };
  var screen = $("screen"), frame = $("frame"), bootLog = $("bootlog"), offNote = $("offnote");

  function booting() { return !bootLog.hidden || screen.classList.contains("off"); }

  // ---------- main menu (index only) ----------
  var games = window.GAMES || [], tiles = $("tiles"), menu = $("menu"), game = $("game"), preview = $("preview"), cur = 0, btns = [];

  function meta(g) { return g.y + " &middot; " + g.k + " &middot; " + g.p; }
  function sel(i) {
    cur = (i + games.length) % games.length;
    btns.forEach(function (b, n) { b.classList.toggle("on", n === cur); b.setAttribute("aria-selected", n === cur); });
    var g = games[cur];
    preview.innerHTML = '<img src="' + g.c + '" alt=""><h2>' + g.t + '</h2><p class="meta">' + meta(g) + "</p><p>" + g.b + '</p><p class="hint">Click to run program</p>';
  }
  function setBack(on) {
    var bar = $("bar"), x = $("backbtn");
    if (on && !x) {
      x = document.createElement("a");
      x.className = "chunky"; x.id = "backbtn"; x.href = "#"; x.textContent = "< Main Menu";
      bar.insertBefore(x, bar.firstChild);
    }
    if (!on && x) x.remove();
  }
  function show(i) {
    sel(i);
    var g = games[cur], installs = "";
    g.l.forEach(function (l) { installs += '<a class="chunky" href="' + l[1] + '" target="_blank" rel="noopener">Install: ' + l[0] + "</a>"; });
    if (g.v) installs += '<button class="chunky" type="button" id="trailer">Watch Trailer</button>';
    if (g.pg) installs += '<a class="chunky" href="' + g.pg + '">More Info</a>';
    game.innerHTML = '<div class="art" id="artbox"><img src="' + g.c + '" alt="' + g.t + '"></div>' +
      '<div class="info"><h2>' + g.t + '</h2><p class="meta">' + meta(g) + "</p><p>" + g.b + '</p><div class="install">' + installs + "</div></div>";
    menu.hidden = true; game.hidden = false; setBack(true);
    document.title = g.t + " ~ AppSir Games";
    var tr = $("trailer");
    if (tr) tr.onclick = function () {
      $("artbox").innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + g.v + '?autoplay=1&rel=0" title="' + g.t + ' trailer" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    };
  }
  function showMenu() {
    game.hidden = true; game.innerHTML = ""; menu.hidden = false; setBack(false);
    document.title = "AppSir Games ~ Official Homepage";
  }
  function route() {
    var id = location.hash.slice(1), n = -1;
    games.forEach(function (g, k) { if (g.id === id) n = k; });
    if (n >= 0) show(n);
    else { showMenu(); if (btns[cur] && !booting()) btns[cur].focus({ preventScroll: true }); }
  }
  if (tiles) {
    tiles.innerHTML = games.map(function (g) {
      return '<a class="tile" href="#' + g.id + '" role="option" aria-label="' + g.t + '"><img src="' + g.c + '" alt="">' + (g.n ? "<em>NEW!</em>" : "") + "</a>";
    }).join("");
    btns = Array.prototype.slice.call(tiles.querySelectorAll(".tile"));
    btns.forEach(function (b, n) {
      b.addEventListener("mouseenter", function () { sel(n); });
      b.addEventListener("focus", function () { sel(n); });
    });
    document.addEventListener("click", function (e) {
      if (e.target.id === "backbtn") { e.preventDefault(); history.length > 1 && location.hash ? history.back() : (location.hash = ""); }
    });
    document.addEventListener("keydown", function (e) {
      if (booting()) return;
      if (!game.hidden) { if (e.key === "Escape" || e.key === "Backspace") { location.hash = ""; e.preventDefault(); } return; }
      var k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 }[e.key];
      if (k) { sel(cur + k); btns[cur].focus(); e.preventDefault(); }
    });
    window.addEventListener("hashchange", route);
    sel(0);
    route();
  }

  // ---------- boot, exit and power ----------
  var lines = ["<b>AppSir BIOS v1.09</b>", "Copyright (C) AppSir, Inc.", "", "CPU: AppSir 486DX2-66", "MEMTEST", "",
    "Detecting drives...", "  Primary Master: APPSIR HDD 540MB", "  Secondary Master: CD-ROM", "",
    "Reading CD-ROM... APPSIR_CD1", "Running AUTORUN.EXE", "", "<b>Starting...</b>"];
  var timer = null, state = "on";
  function frames(prefix, count, ms, then) {
    var n = 0, t = setInterval(function () {
      if (n >= count) { clearInterval(t); then(); return; }
      frame.src = "images/os/" + prefix + n++ + ".png";
    }, ms);
  }
  function done() {
    clearInterval(timer); clearTimeout(timer);
    bootLog.hidden = true; frame.src = "images/os/monitor.png";
    screen.classList.remove("off"); state = "on";
    if (btns.length && game.hidden) btns[cur].focus({ preventScroll: true });
  }
  function log() {
    frame.src = "images/os/monitor.png"; bootLog.hidden = false; bootLog.innerHTML = "";
    var n = 0, mem = 0, memLine = null;
    timer = setInterval(function () {
      if (memLine) {
        mem += 2048;
        memLine.textContent = "Memory Test: " + mem + "K" + (mem >= 16384 ? " OK" : "");
        if (mem >= 16384) memLine = null;
        return;
      }
      if (n >= lines.length) { clearInterval(timer); timer = setTimeout(done, 400); return; }
      var d = document.createElement("div");
      if (lines[n] === "MEMTEST") { memLine = d; d.textContent = "Memory Test: 0K"; }
      else d.innerHTML = lines[n] || "&nbsp;";
      bootLog.appendChild(d); n++;
    }, 70);
  }
  function boot() { state = "booting"; offNote.hidden = true; screen.classList.add("off"); frames("on", 7, 90, log); }
  function shutdown() {
    if (state !== "on") return;
    state = "off"; screen.classList.add("off");
    frames("off", 4, 120, function () { offNote.hidden = false; });
  }
  bootLog.addEventListener("click", done);
  document.addEventListener("keydown", function () { if (!bootLog.hidden) done(); }, true);
  $("power").addEventListener("click", function () { if (state === "on") shutdown(); else if (state === "off") boot(); });
  $("exit").addEventListener("click", shutdown);

  var seen = false;
  try { seen = sessionStorage.getItem("appsir-booted") === "1"; sessionStorage.setItem("appsir-booted", "1"); } catch (e) {}
  if (!seen && window.innerWidth > 760) boot();

  // ---------- forms open the email app ----------
  function mail(subject, body) {
    location.href = "mailto:hello@appsirgames.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }
  var gb = $("guestbook-form");
  if (gb) gb.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = gb.elements.name.value.trim() || "A mysterious visitor", fav = gb.elements.fav.value;
    mail("Guestbook entry from " + name, gb.elements.message.value.trim() + (fav ? "\n\nFavorite AppSir game: " + fav : "") + "\n\n~ " + name);
  });
  var cf = $("contact-form");
  if (cf) cf.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = cf.elements, name = f.name.value.trim() || "A visitor", out = [f.message.value.trim()];
    if (f.game.value) out.push("", "Game: " + f.game.value);
    if (f.email.value.trim()) out.push("Reply to: " + f.email.value.trim());
    out.push("", "~ " + name);
    mail(f.topic.value + " from " + name, out.join("\n"));
  });
  var rnd = $("ring-rand");
  if (rnd) rnd.addEventListener("click", function () {
    var sites = ["https://www.appsirgames.com/", "https://appsirgames.neocities.org/"];
    rnd.href = sites[Math.floor(Math.random() * sites.length)];
  });

  // ---------- screenshot viewer ----------
  var shots = Array.prototype.slice.call(document.querySelectorAll(".shots button"));
  if (shots.length) {
    var lb = document.createElement("div");
    lb.className = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Screenshot viewer");
    lb.innerHTML = '<img alt=""><button class="chunky lb-close" type="button">Close</button><button class="chunky lb-prev" type="button" aria-label="Previous">&lt;</button><button class="chunky lb-next" type="button" aria-label="Next">&gt;</button>';
    document.body.appendChild(lb);
    var li = 0, lbImg = lb.querySelector("img"), last = null;
    var open = function (k) { li = (k + shots.length) % shots.length; var im = shots[li].querySelector("img"); lbImg.src = im.src; lbImg.alt = im.alt; lb.classList.add("open"); };
    var hide = function () { lb.classList.remove("open"); if (last) last.focus(); };
    shots.forEach(function (b, k) { b.addEventListener("click", function () { last = b; open(k); lb.querySelector(".lb-close").focus(); }); });
    lb.querySelector(".lb-close").addEventListener("click", hide);
    lb.querySelector(".lb-prev").addEventListener("click", function () { open(li - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { open(li + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) hide(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") hide();
      if (e.key === "ArrowLeft") open(li - 1);
      if (e.key === "ArrowRight") open(li + 1);
    });
  }
})();
