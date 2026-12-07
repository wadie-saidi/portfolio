/* Wadie Saidi — portfolio interactions
   Real-time canvas network, scroll reveals, pointer glow. */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal, .skill-groups");

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ---------- Header state ---------- */
  var nav = document.getElementById("nav");
  var onScroll = function () {
    nav.classList.toggle("scrolled", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");

  var closeMenu = function () {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Ouvrir le menu");
  };

  toggle.addEventListener("click", function () {
    var open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  });

  links.addEventListener("click", function (e) {
    if (e.target.tagName === "A") closeMenu();
  });

  /* ---------- Active section link ---------- */
  var sectionLinks = Array.prototype.slice.call(links.querySelectorAll('a[href^="#"]'));
  var sections = sectionLinks
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          sectionLinks.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Pointer glow ---------- */
  var glow = document.getElementById("glow");
  var pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  var glowAt = { x: pointer.x, y: pointer.y };

  window.addEventListener(
    "pointermove",
    function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    },
    { passive: true }
  );

  if (!reduceMotion && glow) {
    (function loop() {
      glowAt.x += (pointer.x - glowAt.x) * 0.08;
      glowAt.y += (pointer.y - glowAt.y) * 0.08;
      glow.style.transform = "translate3d(" + glowAt.x + "px," + glowAt.y + "px,0)";
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Hero canvas network ---------- */
  var canvas = document.getElementById("net");
  if (!canvas) return;

  var ctx = canvas.getContext("2d");
  var nodes = [];
  var width = 0;
  var height = 0;
  var dpr = 1;
  var mouse = { x: -9999, y: -9999, active: false };
  var LINK = 132;

  function resize() {
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var target = Math.round(Math.min(110, Math.max(34, (width * height) / 16000)));
    nodes = [];
    for (var i = 0; i < target; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.32,
        r: Math.random() * 1.4 + 0.7,
        hot: Math.random() > 0.82
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];

      n.x += n.vx;
      n.y += n.vy;

      if (n.x < -20) n.x = width + 20;
      if (n.x > width + 20) n.x = -20;
      if (n.y < -20) n.y = height + 20;
      if (n.y > height + 20) n.y = -20;

      if (mouse.active) {
        var dx = n.x - mouse.x;
        var dy = n.y - mouse.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150 && dist > 0.1) {
          var push = (150 - dist) / 150 * 0.55;
          n.x += (dx / dist) * push;
          n.y += (dy / dist) * push;
        }
      }
    }

    /* links */
    for (var a = 0; a < nodes.length; a++) {
      for (var b = a + 1; b < nodes.length; b++) {
        var ax = nodes[a].x;
        var ay = nodes[a].y;
        var bx = nodes[b].x;
        var by = nodes[b].y;
        var d2 = (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
        if (d2 > LINK * LINK) continue;
        var alpha = (1 - Math.sqrt(d2) / LINK) * 0.28;
        ctx.strokeStyle = "rgba(43, 228, 154, " + alpha.toFixed(3) + ")";
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }
    }

    /* nodes */
    for (var k = 0; k < nodes.length; k++) {
      var p = nodes[k];
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.hot ? "rgba(69, 182, 255, 0.75)" : "rgba(160, 200, 220, 0.45)";
      ctx.fill();
    }

    /* cursor halo */
    if (mouse.active) {
      var grad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 170);
      grad.addColorStop(0, "rgba(43, 228, 154, 0.10)");
      grad.addColorStop(1, "rgba(43, 228, 154, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 170, 0, Math.PI * 2);
      ctx.fill();
    }

    raf = requestAnimationFrame(draw);
  }

  var raf = null;

  canvas.addEventListener("pointermove", function (e) {
    var rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
  });

  canvas.addEventListener("pointerleave", function () {
    mouse.active = false;
  });

  window.addEventListener("resize", function () {
    clearTimeout(canvas._t);
    canvas._t = setTimeout(resize, 160);
  });

  resize();

  if (!reduceMotion) {
    draw();
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (raf) cancelAnimationFrame(raf);
        raf = null;
      } else if (!raf) {
        draw();
      }
    });
  } else {
    /* static frame for reduced motion */
    draw();
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }
})();
