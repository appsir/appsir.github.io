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
})();
