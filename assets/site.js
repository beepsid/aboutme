(function () {
  "use strict";
  var byId = function (id) { return document.getElementById(id); };

  // Dark mode, remembered on this device
  var toggle = byId("theme-toggle"); // Home has no button, it is always dark
  if (toggle) toggle.addEventListener("click", function () {
    var dark = document.documentElement.classList.toggle("dark");
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
  });

  // Home: fly through the stars while scrolling
  var flight = byId("flight");
  if (flight) {
    var canvas = byId("stars");
    var ctx = canvas.getContext("2d");
    var astronaut = flight.querySelector(".astronaut");
    var words = flight.querySelector(".text-content");
    var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var stars = [];
    var width, height, running = false, last = 0;
    var progress = 0;            // 0 at the top, 1 when the flight ends
    var mouse = { x: 0, y: 0 };  // -0.5 to 0.5
    var look = { x: 0, y: 0 };   // follows the mouse smoothly
    var drift = 0, travel = 0;

    var resize = function () {
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      var wanted = Math.round(Math.min(3200, Math.max(1100, width * height / 330)));
      while (stars.length < wanted) stars.push({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() });
      stars.length = wanted;
    };

    var draw = function (speed) {
      var size = Math.max(width, height) * 0.6;
      var cx = width / 2 - look.x * 40;
      var cy = height * (0.32 + 0.18 * progress) - look.y * 40;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = ctx.strokeStyle = "#fff";
      stars.forEach(function (star) {
        var z = (star.z - travel) % 1;
        if (z < 0) z += 1;                       // passed us: start again far away
        z += 0.03;
        var x = cx + star.x * size / z * 0.9;
        var y = cy + star.y * size / z * 0.9;
        if (x < -50 || x > width + 50 || y < -50 || y > height + 50) return;
        var near = 1.03 - z;
        var radius = 0.45 + near * near * 1.5;
        ctx.globalAlpha = Math.min(1, near * 5) * (0.45 + near * 0.55);
        var tail = z + Math.min(0.12, Math.abs(speed) * 2.5);
        var tx = cx + star.x * size / tail * 0.9;
        var ty = cy + star.y * size / tail * 0.9;
        if (Math.abs(tx - x) + Math.abs(ty - y) > 3) {
          ctx.lineWidth = radius * 1.4;
          ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
        } else if (radius < 0.9) {
          ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);  // tiny, so a square is faster and looks the same
        } else {
          ctx.beginPath(); ctx.arc(x, y, radius, 0, 7); ctx.fill();
        }
      });
    };

    var frame = function (now) {
      if (!running) return;
      var dt = Math.min(50, now - last) / 1000;
      last = now;
      var ease = 1 - Math.exp(-dt * 7);
      var room = flight.offsetHeight - window.innerHeight;
      var target = Math.min(1, Math.max(0, -flight.getBoundingClientRect().top / room));
      progress += (target - progress) * ease;
      look.x += (mouse.x - look.x) * ease;
      look.y += (mouse.y - look.y) * ease;
      drift += dt * 0.006;
      var before = travel;
      travel = drift + progress * 1.6;
      draw(travel - before);
      // The astronaut is close, so it grows and sinks past us while the stars open up
      var fall = progress * progress;
      astronaut.style.transform = "translate3d(" + look.x * 14 + "px," + (look.y * 14 + fall * height * 1.15) + "px,0) scale(" + (1.02 + progress * 0.45) + ")";
      words.style.opacity = Math.max(0, 1 - progress * 3);
      requestAnimationFrame(frame);
    };

    resize();
    window.addEventListener("resize", function () { resize(); if (still) draw(0); });
    if (still) {
      draw(0);
    } else {
      flight.classList.add("on");
      flight.addEventListener("pointermove", function (event) {
        if (event.pointerType !== "mouse") return;
        mouse.x = event.clientX / width - 0.5;
        mouse.y = event.clientY / height - 0.5;
      });
      // Only runs while the sky is on screen
      new IntersectionObserver(function (entries) {
        var seen = entries[entries.length - 1].isIntersecting;
        if (seen && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
        if (!seen) running = false;
      }).observe(flight);
    }
  }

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
