(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var frame = $("#frame"), screen = $("#screen"), bootLog = $("#bootlog"),
      offNote = $("#off-note"), power = $("#power"), menu = $("#startmenu"), startBtn = $("#start");

  // ---------- boot and shut down ----------
  var lines = ["<b>AppSir BIOS v1.09</b>", "Copyright (C) AppSir, Inc.", "", "CPU: AppSir 486DX2-66", "MEMTEST", "",
    "Detecting drives...", "  Primary Master: APPSIR HDD 540MB", "  Secondary Master: CD-ROM", "",
    "Loading games...", "  13 found", "", "<b>Starting...</b>"];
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
  function boot() {
    state = "booting"; offNote.hidden = true; screen.classList.add("off");
    frames("on", 7, 90, log);
  }
  function shutdown() {
    closeMenu();
    state = "off"; screen.classList.add("off");
    frames("off", 4, 120, function () { offNote.hidden = false; });
  }
  bootLog.addEventListener("click", done);
  document.addEventListener("keydown", function () { if (!bootLog.hidden) done(); });
  power.addEventListener("click", function () {
    if (state === "on") shutdown();
    else if (state === "off") boot();
  });

  var seen = false;
  try { seen = sessionStorage.getItem("appsir-booted") === "1"; sessionStorage.setItem("appsir-booted", "1"); } catch (e) {}
  if (!seen && window.innerWidth > 760) boot();

  // ---------- start menu ----------
  function closeMenu() { menu.hidden = true; startBtn.setAttribute("aria-expanded", "false"); }
  startBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    var open = menu.hidden;
    menu.hidden = !open;
    startBtn.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", function (e) { if (!menu.hidden && !menu.contains(e.target)) closeMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  $("#shutdown").addEventListener("click", shutdown);

  // ---------- clock ----------
  function tick() {
    var d = new Date(), h = d.getHours(), m = d.getMinutes();
    $("#clock").textContent = ((h % 12) || 12) + ":" + (m < 10 ? "0" : "") + m + " " + (h < 12 ? "AM" : "PM");
  }
  tick(); setInterval(tick, 20000);

  // ---------- forms open the email app ----------
  function mail(subject, body) {
    location.href = "mailto:hello@appsirgames.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }
  var gb = $("#guestbook-form");
  if (gb) gb.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = gb.elements.name.value.trim() || "A mysterious visitor";
    var fav = gb.elements.fav.value;
    mail("Guestbook entry from " + name, gb.elements.message.value.trim() + (fav ? "\n\nFavorite AppSir game: " + fav : "") + "\n\n~ " + name);
  });
  var cf = $("#contact-form");
  if (cf) cf.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = cf.elements, name = f.name.value.trim() || "A visitor", lines = [f.message.value.trim()];
    if (f.game.value) lines.push("", "Game: " + f.game.value);
    if (f.email.value.trim()) lines.push("Reply to: " + f.email.value.trim());
    lines.push("", "~ " + name);
    mail(f.topic.value + " from " + name, lines.join("\n"));
  });
  var rnd = $("#ring-rand");
  if (rnd) rnd.addEventListener("click", function () {
    var sites = ["https://www.appsirgames.com/", "https://appsirgames.neocities.org/"];
    rnd.href = sites[Math.floor(Math.random() * sites.length)];
  });

  // ---------- screenshot viewer ----------
  var shots = $$(".shots button");
  if (shots.length) {
    var lb = document.createElement("div");
    lb.className = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Screenshot viewer");
    lb.innerHTML = '<img alt=""><button class="btn95 lb-close" type="button" aria-label="Close">X</button><button class="btn95 lb-prev" type="button" aria-label="Previous">&lt;</button><button class="btn95 lb-next" type="button" aria-label="Next">&gt;</button>';
    document.body.appendChild(lb);
    var li = 0, lbImg = $("img", lb), last = null;
    var show = function (k) { li = (k + shots.length) % shots.length; var im = $("img", shots[li]); lbImg.src = im.src; lbImg.alt = im.alt; lb.classList.add("open"); };
    var hide = function () { lb.classList.remove("open"); if (last) last.focus(); };
    shots.forEach(function (b, k) { b.addEventListener("click", function () { last = b; show(k); $(".lb-close", lb).focus(); }); });
    $(".lb-close", lb).addEventListener("click", hide);
    $(".lb-prev", lb).addEventListener("click", function () { show(li - 1); });
    $(".lb-next", lb).addEventListener("click", function () { show(li + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) hide(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") hide();
      if (e.key === "ArrowLeft") show(li - 1);
      if (e.key === "ArrowRight") show(li + 1);
    });
  }
})();
