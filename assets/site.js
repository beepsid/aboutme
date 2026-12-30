(function () {
  "use strict";
  var byId = function (id) { return document.getElementById(id); };

  // Dark mode, remembered on this device
  byId("theme-toggle").addEventListener("click", function () {
    var dark = document.documentElement.classList.toggle("dark");
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
  });

  // Works: filter by skill
  var filters = byId("filters");
  if (filters) {
    filters.hidden = false;
    filters.addEventListener("click", function (event) {
      var button = event.target.closest(".filter");
      if (!button) return;
      filters.querySelectorAll(".filter").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === button));
      });
      document.querySelectorAll(".project-card").forEach(function (card) {
        var tag = button.dataset.tag;
        card.hidden = tag !== "" && card.dataset.tags.split("|").indexOf(tag) === -1;
      });
    });
  }

  // Contact form: say what is wrong in words, and send without leaving the page
  var form = byId("contact-form");
  if (form) {
    form.noValidate = true;
    var fields = Array.prototype.slice.call(form.querySelectorAll("[required]"));
    var check = function (field) {
      var text = "";
      if (!field.value.trim()) text = field.dataset.missing;
      else if (!field.validity.valid) text = field.dataset.wrong;
      byId(field.id + "-error").textContent = text;
      field.setAttribute("aria-invalid", String(text !== ""));
      return text === "";
    };
    fields.forEach(function (field) {
      field.addEventListener("input", function () {
        if (field.getAttribute("aria-invalid") === "true") check(field);
      });
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var wrong = fields.filter(function (field) { return !check(field); });
      var status = byId("form-status");
      status.textContent = "";
      if (wrong.length) { wrong[0].focus(); return; }
      var button = form.querySelector("button[type=submit]");
      button.disabled = true;
      button.textContent = "Sending...";
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (response) {
          if (response.ok) {
            form.reset();
            status.textContent = "Message sent. I'll get back to you soon.";
          } else {
            status.textContent = "Not sent: the form service refused the message. Please email me directly instead.";
          }
        })
        .catch(function () {
          status.textContent = "Not sent: the form service couldn't be reached. Check your internet connection and try again.";
        })
        .finally(function () {
          button.disabled = false;
          button.textContent = "Send";
        });
    });
  }

  // Volatility case study: crash-day demo
  var demo = byId("crash-demo");
  if (demo) {
    var days = JSON.parse(byId("crash-data").textContent); // [nifty %, gold %]
    var plot = byId("crash-plot");
    var slider = byId("crash-threshold");
    var W = 640, H = 360, X = 6, Y = 11; // axis limits in %
    var px = function (v) { return W / 2 + (v / X) * (W / 2 - 10); };
    var py = function (v) { return H / 2 - (v / Y) * (H / 2 - 10); };
    var add = function (tag, attrs, text) {
      var node = document.createElementNS("http://www.w3.org/2000/svg", tag);
      Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]); });
      if (text) node.textContent = text;
      return plot.appendChild(node);
    };
    add("line", { x1: 0, x2: W, y1: H / 2, y2: H / 2 });
    add("line", { x1: W / 2, x2: W / 2, y1: 0, y2: H });
    var dots = days.map(function (d) { return add("circle", { cx: px(d[0]), cy: py(d[1]), r: 3 }); });
    var cut = add("line", { y1: 0, y2: H, "stroke-dasharray": "4 4" });
    add("text", { x: W, y: H / 2 - 8, "text-anchor": "end" }, "Nifty up →");
    add("text", { x: 0, y: H / 2 - 8 }, "← Nifty down");
    add("text", { x: W / 2 + 8, y: 14 }, "Gold up ↑");
    add("text", { x: W / 2 + 8, y: H - 6 }, "Gold down ↓");
    var signed = function (v) { return (v > 0 ? "+" : "") + v.toFixed(2) + "%"; };

    var update = function () {
      var limit = -Number(slider.value);
      var count = 0, nifty = 0, gold = 0, beat = 0;
      days.forEach(function (d, i) {
        var on = d[0] <= limit;
        dots[i].setAttribute("class", on ? "on" : "");
        if (!on) return;
        count++; nifty += d[0]; gold += d[1];
        if (d[1] > d[0]) beat++;
      });
      cut.setAttribute("x1", px(limit));
      cut.setAttribute("x2", px(limit));
      byId("crash-value").textContent = (-limit).toFixed(1) + "%";
      byId("crash-days").textContent = count;
      byId("crash-nifty").textContent = signed(nifty / count);
      byId("crash-gold").textContent = signed(gold / count);
      byId("crash-beat").textContent = beat + " of " + count;
    };
    slider.addEventListener("input", update);
    update();
    demo.hidden = false;
  }
})();
