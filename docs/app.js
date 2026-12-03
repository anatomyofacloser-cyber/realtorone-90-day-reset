(function () {
  var STORAGE = "realtorone-90-day-reset-checks-v1";
  var boxes = Array.prototype.slice.call(document.querySelectorAll("[data-check]"));
  var progress = document.getElementById("check-progress");
  var bar = document.getElementById("check-bar");
  var live = document.getElementById("copy-live");

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE)) || {};
    } catch (err) {
      return {};
    }
  }

  function save(state) {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(state));
    } catch (err) {
      /* Private mode can block storage. Ticks still work for this visit. */
    }
  }

  function renderProgress() {
    var done = boxes.filter(function (box) { return box.checked; }).length;
    if (progress) {
      progress.textContent = done + " of " + boxes.length + " marked on this device";
    }
    if (bar) {
      var pct = boxes.length ? (done / boxes.length) * 100 : 0;
      bar.style.width = pct + "%";
    }
  }

  var state = load();
  boxes.forEach(function (box) {
    box.checked = Boolean(state[box.getAttribute("data-check")]);
    box.addEventListener("change", function () {
      state[box.getAttribute("data-check")] = box.checked;
      save(state);
      renderProgress();
    });
  });
  renderProgress();

  var reset = document.getElementById("check-reset");
  if (reset) {
    reset.addEventListener("click", function () {
      boxes.forEach(function (box) { box.checked = false; });
      state = {};
      save(state);
      renderProgress();
      if (live) live.textContent = "Ticks cleared on this device.";
    });
  }

  function ymd(date) {
    var month = String(date.getMonth() + 1).padStart(2, "0");
    var day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
  }

  var today = ymd(new Date());
  Array.prototype.forEach.call(document.querySelectorAll("[data-start]"), function (block) {
    var start = block.getAttribute("data-start");
    var end = block.getAttribute("data-end");
    if (today >= start && today <= end) {
      block.classList.add("is-now");
      var flag = block.querySelector(".flag");
      if (flag) flag.hidden = false;
    }
  });

  function scriptText(id) {
    var el = document.getElementById(id);
    if (!el) return "";
    return el.innerText.replace(/\s+/g, " ").trim();
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (button) {
    button.addEventListener("click", function () {
      var text = scriptText(button.getAttribute("data-copy"));
      function done(message) {
        var original = button.getAttribute("data-label") || button.textContent;
        button.setAttribute("data-label", original);
        button.textContent = "Copied";
        if (live) live.textContent = message;
        window.setTimeout(function () {
          button.textContent = original;
        }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          done("Script copied.");
        }).catch(function () {
          if (live) live.textContent = "Copy failed. Select the script and copy it manually.";
        });
      } else if (live) {
        live.textContent = "Copy is not available in this browser. Select the script and copy it manually.";
      }
    });
  });

  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a, .dock a"));
  var seen = {};
  var sections = [];
  links.forEach(function (link) {
    var id = (link.getAttribute("href") || "").slice(1);
    if (!id || seen[id]) return;
    var section = document.getElementById(id);
    if (!section) return;
    seen[id] = true;
    sections.push(section);
  });

  function setCurrent(id) {
    links.forEach(function (link) {
      if (link.getAttribute("href") === "#" + id) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    var nav = document.querySelector(".nav");
    var active = document.querySelector('.nav a[href="#' + id + '"]');
    if (nav && active) {
      var left = active.offsetLeft - (nav.clientWidth / 2) + (active.clientWidth / 2);
      nav.parentElement.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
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
