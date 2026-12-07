(function () {
  var $ = function (s) { return document.querySelector(s); };

  var side = $(".side"), menu = $(".menu");
  if (menu) menu.addEventListener("click", function () {
    var open = side.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
  });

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
  /* homepage boot: once per visit, desktop only */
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
