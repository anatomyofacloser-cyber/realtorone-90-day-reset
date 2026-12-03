(function () {
  var url = window.WHATSAPP_URL;
  if (!url) return;

  var links = document.querySelectorAll("[data-whatsapp]");
  for (var i = 0; i < links.length; i++) {
    links[i].setAttribute("href", url);
    links[i].setAttribute("target", "_blank");
    links[i].setAttribute("rel", "noopener noreferrer");
  }

  var linksNav = document.querySelectorAll(".nav a");
  var seen = {};
  var sections = [];
  for (var n = 0; n < linksNav.length; n++) {
    var id = (linksNav[n].getAttribute("href") || "").slice(1);
    if (!id || seen[id]) continue;
    var section = document.getElementById(id);
    if (!section) continue;
    seen[id] = true;
    sections.push(section);
  }

  function setCurrent(id) {
    for (var j = 0; j < linksNav.length; j++) {
      if (linksNav[j].getAttribute("href") === "#" + id) {
        linksNav[j].setAttribute("aria-current", "true");
      } else {
        linksNav[j].removeAttribute("aria-current");
      }
    }
  }

  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setCurrent(entry.target.id);
      });
    }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
    sections.forEach(function (section) { spy.observe(section); });
  }
})();
