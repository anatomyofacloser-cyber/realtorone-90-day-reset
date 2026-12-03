(function () {
  var HOT_MIN_DEALS = 1;

  var GAP_COPY = {
    branding: {
      label: "Branding",
      why: "Your profile and digital identity are the weak point you named.",
      packageName: "Growth",
      price: 3000,
      payKey: "growth"
    },
    content: {
      label: "Content",
      why: "Content is the thin spot in your answers.",
      packageName: "Growth",
      price: 3000,
      payKey: "growth"
    },
    research: {
      label: "Research",
      why: "Research is the gap to close first.",
      packageName: "Foundation",
      price: 2000,
      payKey: "foundation"
    },
    tracking: {
      label: "Tracking",
      why: "Tracking the pipeline is the gap to close first.",
      packageName: "Premium",
      price: 5000,
      payKey: "premium"
    }
  };

  function money(n) {
    var value = Math.round(Number(n));
    if (!isFinite(value)) return "AED —";
    return "AED " + value.toLocaleString("en-US");
  }

  function isLiveUrl(url) {
    if (!url || typeof url !== "string") return false;
    var trimmed = url.trim();
    if (!/^https?:\/\/\S+$/i.test(trimmed)) return false;
    var lower = trimmed.toLowerCase();
    if (lower.indexOf("placeholder") !== -1) return false;
    if (lower.indexOf("example.com") !== -1) return false;
    if (lower.indexOf("000000000000") !== -1) return false;
    if (lower.indexOf("your-link") !== -1) return false;
    return true;
  }

  function meetLine() {
    var url = String(window.MEET_URL || "").trim();
    return url ? "Calls happen on Google Meet: " + url : "Calls happen on Google Meet.";
  }

  function strategyMessage(summary) {
    var lines = [
      "I'd like to book the free 15-min Strategy Call and confirm a time.",
      meetLine()
    ];
    if (summary) lines.push("", summary);
    return lines.join("\n");
  }

  function teamMessage() {
    return [
      "I'd like to book a 20-minute pitch meeting for my team and confirm a time.",
      meetLine()
    ].join("\n");
  }

  function waLink(text) {
    var digits = String(window.WHATSAPP_NUMBER || "").replace(/\D/g, "");
    var url = "https://wa.me/" + digits;
    if (text) url += "?text=" + encodeURIComponent(text);
    return url;
  }

  function dealsNeeded(target, commission) {
    var fee = Number(commission);
    var goal = Number(target);
    if (!isFinite(fee) || fee <= 0 || !isFinite(goal) || goal <= 0) return null;
    return Math.ceil(goal / fee);
  }

  function assess(answers) {
    var scores = { branding: 0, content: 0, research: 0, tracking: 0 };
    if (answers.weaker && scores.hasOwnProperty(answers.weaker)) scores[answers.weaker] += 2;
    if (answers.content === "rarely") scores.content += 2;
    else if (answers.content === "sometimes") scores.content += 1;
    if (answers.deals === 0) scores.research += 1;

    var keys = ["branding", "content", "research", "tracking"];
    var best = answers.weaker && scores.hasOwnProperty(answers.weaker) ? answers.weaker : "content";
    for (var i = 0; i < keys.length; i++) {
      if (scores[keys[i]] > scores[best]) best = keys[i];
    }
    var even = scores[best] === 0;
    var gap = GAP_COPY[best];
    var hot = answers.ready === "ready" && answers.deals >= HOT_MIN_DEALS;
    return {
      deals: dealsNeeded(answers.target, answers.commission),
      gapKey: even ? "" : best,
      gapLabel: even ? "No single gap stands out" : gap.label,
      gapWhy: even
        ? "These answers do not point to one gap. Use the call or the audit to choose the package."
        : gap.why,
      packageName: even ? "" : gap.packageName,
      packagePrice: even ? 0 : gap.price,
      payKey: even ? "" : gap.payKey,
      hot: hot,
      even: even
    };
  }

  function readAnswers(form) {
    var data = new FormData(form);
    var contentLabels = {
      rarely: "Rarely",
      sometimes: "Sometimes",
      weekly: "Most weeks"
    };
    var weakerLabels = {
      branding: "Profile and brand",
      content: "Content rhythm",
      research: "Research habits",
      tracking: "Pipeline tracking"
    };
    var readyLabels = {
      ready: "Ready to invest, and wants to start now",
      soon: "Wants to start now, not ready to invest yet",
      later: "Not urgent"
    };
    var content = String(data.get("content") || "");
    var weaker = String(data.get("weaker") || "");
    var ready = String(data.get("ready") || "");
    return {
      target: Number(data.get("target")),
      commission: Number(data.get("commission")),
      deals: Number(data.get("deals")),
      content: content,
      contentLabel: contentLabels[content] || content,
      weaker: weaker,
      weakerLabel: weakerLabels[weaker] || weaker,
      ready: ready,
      readyLabel: readyLabels[ready] || ready
    };
  }

  function diagnosisLines(answers, result) {
    var lines = [
      "Hi, here is my RealtorOne 90-Day Diagnosis.",
      "Target: " + money(answers.target),
      "Average commission: " + money(answers.commission),
      "Deals closed, last 90 days: " + answers.deals,
      "Content: " + answers.contentLabel,
      "Weaker today: " + answers.weakerLabel,
      "Readiness: " + answers.readyLabel,
      "Deals this target implies: " + result.deals,
      "Biggest gap: " + result.gapLabel,
      "Next step: " + (result.hot ? "15-min Strategy Call" : "AED 299 Commission Audit"),
      "Targets are goals, not guaranteed commissions."
    ];
    if (result.packageName) {
      lines.splice(9, 0, "Package that matches the gap: " + result.packageName + " (" + money(result.packagePrice) + ")");
    }
    return lines.join("\n");
  }

  function bindAnchor(el, url) {
    if (!el) return;
    el.setAttribute("href", url);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
  }

  function setPayButton(el) {
    var key = el.getAttribute("data-pay");
    var labels = {
      audit: "the Commission Audit (AED 299)",
      foundation: "the Foundation package (AED 2,000)",
      growth: "the Growth package (AED 3,000)",
      premium: "the Premium package (AED 5,000)"
    };
    if (!labels[key]) return;
    var text = "Hi, I'm interested in " + labels[key] + ". Please send me the payment link.";
    bindAnchor(el, waLink(text));
  }

  var latest = null;

  function renderResult(answers, result) {
    latest = { answers: answers, result: result };
    var panel = document.getElementById("result");
    if (!panel) return;
    panel.hidden = false;
    document.getElementById("result-deals").textContent = String(result.deals);
    document.getElementById("result-math").textContent =
      "A target of " + money(answers.target) +
      " at an average commission of " + money(answers.commission) +
      " implies " + result.deals + " deals. That is a goal, not a guaranteed commission.";
    document.getElementById("result-gap").textContent = result.gapLabel;
    document.getElementById("result-why").textContent = result.gapWhy;

    var branch = document.getElementById("result-branch");
    var strategy = document.getElementById("strategy");
    var audit = document.getElementById("audit");
    strategy.classList.toggle("is-recommended", result.hot);
    audit.classList.toggle("is-recommended", !result.hot);
    document.getElementById("strategy-flag").hidden = !result.hot;
    document.getElementById("audit-flag").hidden = result.hot;

    var bookInResult = document.getElementById("book-call");
    var payInResult = document.getElementById("go-audit");
    if (result.hot) {
      branch.textContent = "You qualify for a free 15-min Strategy Call.";
      panel.classList.add("is-hot");
      panel.classList.remove("is-audit");
      if (bookInResult) bookInResult.hidden = false;
      if (payInResult) payInResult.hidden = true;
    } else {
      branch.textContent = "Start with the AED 299 Commission Audit.";
      panel.classList.add("is-audit");
      panel.classList.remove("is-hot");
      if (bookInResult) bookInResult.hidden = true;
      if (payInResult) payInResult.hidden = false;
    }

    var packageLine = document.getElementById("result-package");
    if (result.packageName) {
      packageLine.hidden = false;
      packageLine.textContent = "The package that matches this gap is " + result.packageName + " (" + money(result.packagePrice) + "). The audit fee is credited in full if you take a package.";
    } else {
      packageLine.hidden = true;
      packageLine.textContent = "";
    }

    var summary = diagnosisLines(answers, result);
    bindAnchor(document.getElementById("send-diagnosis"), waLink(summary));
    bindAnchor(document.getElementById("book-call"), waLink(strategyMessage(summary)));
    bindAnchor(document.getElementById("book-call-2"), waLink(strategyMessage(summary)));
    var resultMeet = document.getElementById("result-meet");
    if (resultMeet) resultMeet.hidden = !result.hot;
    var resultPayNote = document.getElementById("result-pay-note");
    if (resultPayNote) resultPayNote.hidden = result.hot;

    var dock = document.getElementById("dock-link");
    if (dock) {
      if (result.hot) {
        dock.textContent = "Book the 15-min call";
        dock.removeAttribute("data-pay");
        bindAnchor(dock, waLink(strategyMessage(summary)));
      } else {
        dock.textContent = "Reserve the audit on WhatsApp";
        dock.setAttribute("data-pay", "audit");
        setPayButton(dock);
      }
    }

    var stepLabel = document.getElementById("step-branch-label");
    if (stepLabel) stepLabel.textContent = result.hot ? "Strategy call" : "Audit";

    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function showError(form, message) {
    var box = form.querySelector(".form-error");
    box.hidden = !message;
    box.textContent = message || "";
  }

  function initForm() {
    var form = document.getElementById("diagnosis-form");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var answers = readAnswers(form);
      if (!answers.target) {
        showError(form, "Choose a target: AED 50K, 100K, or 500K.");
        return;
      }
      if (!isFinite(answers.commission) || answers.commission <= 0) {
        showError(form, "Enter your average commission in AED. Use a number above zero so the deal count can be worked out.");
        return;
      }
      if (!isFinite(answers.deals) || answers.deals < 0) {
        showError(form, "Enter how many deals you closed in the last 90 days. Zero is fine.");
        return;
      }
      if (!answers.content || !answers.weaker || !answers.ready) {
        showError(form, "Answer all five questions.");
        return;
      }
      showError(form, "");
      renderResult(answers, assess(answers));
    });
  }

  function initLinks() {
    var nodes = document.querySelectorAll("[data-pay]");
    for (var i = 0; i < nodes.length; i++) setPayButton(nodes[i]);

    bindAnchor(document.getElementById("book-call"), waLink(strategyMessage("")));
    bindAnchor(document.getElementById("book-call-2"), waLink(strategyMessage("")));
    bindAnchor(document.getElementById("book-team"), waLink(teamMessage()));

    var meetNodes = document.querySelectorAll("[data-meet]");
    var meetLive = isLiveUrl(window.MEET_URL);
    for (var m = 0; m < meetNodes.length; m++) {
      if (meetLive) bindAnchor(meetNodes[m], window.MEET_URL.trim());
    }

    var proposal = document.getElementById("request-proposal");
    if (isLiveUrl(window.TEAM_PROPOSAL_URL)) {
      bindAnchor(proposal, window.TEAM_PROPOSAL_URL.trim());
    } else if (proposal) {
      bindAnchor(proposal, waLink("I'd like a proposal for the team and brokerage package (5 to 10 agents, from AED 15,000)."));
    }

    var calendarNodes = document.querySelectorAll("[data-calendar]");
    var calendarLive = isLiveUrl(window.CALENDAR_URL);
    for (var c = 0; c < calendarNodes.length; c++) {
      if (calendarLive) {
        bindAnchor(calendarNodes[c], window.CALENDAR_URL.trim());
        calendarNodes[c].hidden = false;
      } else {
        calendarNodes[c].hidden = true;
      }
    }

    var send = document.getElementById("send-diagnosis");
    if (send) {
      bindAnchor(send, waLink("Hi, I want to send my RealtorOne 90-Day Diagnosis. I will complete it on the page first."));
    }
  }

  function initStepper() {
    var items = document.querySelectorAll("#stepper-a [data-step]");
    var map = {
      diagnosis: "diagnosis",
      branch: "branch",
      packages: "package"
    };
    if (!("IntersectionObserver" in window)) return;
    var sections = ["diagnosis", "branch", "packages"];
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var key = map[entry.target.id] || "";
        for (var i = 0; i < items.length; i++) {
          if (items[i].getAttribute("data-step") === key) items[i].setAttribute("aria-current", "step");
          else items[i].removeAttribute("aria-current");
        }
      });
    }, { rootMargin: "-40% 0px -45% 0px", threshold: 0 });
    sections.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  function initDeepLink() {
    var params = new URLSearchParams(window.location.search);
    var step = params.get("step");
    var track = params.get("track");
    var target = "";
    if (step === "audit") target = "audit";
    else if (step === "packages") target = "packages";
    else if (track === "team") target = "track-b";
    if (!target) return;
    var el = document.getElementById(target);
    if (!el) return;
    el.classList.add("is-linked");
    window.setTimeout(function () {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  function initPathButtons() {
    var buttons = document.querySelectorAll("[data-path]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function () {
        var path = this.getAttribute("data-path");
        document.body.setAttribute("data-path", path);
      });
    }
  }

  initLinks();
  initForm();
  initStepper();
  initPathButtons();
  initDeepLink();

  window.RealtorOneFlow = {
    dealsNeeded: dealsNeeded,
    assess: assess,
    isLiveUrl: isLiveUrl,
    HOT_MIN_DEALS: HOT_MIN_DEALS
  };
})();
