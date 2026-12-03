(function () {
  var buttons = document.querySelectorAll("[data-copy]");
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      var id = this.getAttribute("data-copy");
      var el = document.getElementById(id);
      var text = el ? el.innerText.replace(/\s+/g, " ").trim() : "";
      var button = this;
      var original = button.getAttribute("data-label") || button.textContent;
      button.setAttribute("data-label", original);
      function done() {
        button.textContent = "Copied";
        window.setTimeout(function () { button.textContent = original; }, 1400);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          button.textContent = "Select to copy";
        });
      }
    });
  }

  var links = document.querySelectorAll(".toc a");
  if (!("IntersectionObserver" in window)) return;
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      for (var n = 0; n < links.length; n++) {
        if (links[n].getAttribute("href") === "#" + entry.target.id) links[n].setAttribute("aria-current", "true");
        else links[n].removeAttribute("aria-current");
      }
    });
  }, { rootMargin: "-40% 0px -50% 0px", threshold: 0 });
  for (var j = 0; j < links.length; j++) {
    var section = document.querySelector(links[j].getAttribute("href"));
    if (section) spy.observe(section);
  }
})();
