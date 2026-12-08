/* Wadie Saidi — portfolio
   Scroll reveal · typing effect · scroll progress. No dependencies. */

(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Scroll reveal (staggered) ---------------- */
  var items = document.querySelectorAll(".reveal");

  function show(el) {
    el.classList.add("in-view");
  }

  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(show);
  } else {
    /* stagger only siblings that enter together */
    var groups = new Map();
    items.forEach(function (el) {
      var parent = el.parentElement;
      if (!groups.has(parent)) groups.set(parent, 0);
      var i = groups.get(parent);
      el.style.setProperty("--d", Math.min(i, 4) * 90 + "ms");
      groups.set(parent, i + 1);
    });

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          show(entry.target);
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- Typing effect ---------------- */
  var typed = document.getElementById("typed");
  var roles = [
    "Développeur web full stack",
    "Certified Cybersecurity Practitioner",
    "Étudiant à l'ISFO Casablanca"
  ];

  if (typed) {
    if (reduce) {
      typed.textContent = roles[0];
    } else {
      var roleIndex = 0;
      var charIndex = roles[0].length;
      var deleting = true;

      (function tick() {
        var word = roles[roleIndex];

        if (deleting) {
          charIndex -= 1;
          typed.textContent = word.slice(0, charIndex);
          if (charIndex <= 0) {
            deleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            setTimeout(tick, 180);
            return;
          }
          setTimeout(tick, 32);
          return;
        }

        /* pause fully typed, then delete */
        if (charIndex >= word.length) {
          deleting = true;
          setTimeout(tick, 2000);
          return;
        }

        charIndex += 1;
        typed.textContent = word.slice(0, charIndex);
        setTimeout(tick, 58);
      })();
    }
  }

  /* ---------------- Scroll progress ---------------- */
  var bar = document.querySelector(".scroll-progress i");
  var ticking = false;

  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? window.scrollY / max : 0;
    if (ratio < 0) ratio = 0;
    if (ratio > 1) ratio = 1;
    bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    ticking = false;
  }

  if (bar) {
    updateProgress();
    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(updateProgress);
      },
      { passive: true }
    );
    window.addEventListener("resize", updateProgress, { passive: true });
  }

  /* ---------------- Year ---------------- */
  var y = String(new Date().getFullYear());
  ["year", "year2", "year3"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.textContent = y;
  });

  /* ---------------- Ready flag ---------------- */
  /* lu par le filet de sécurité (dans index.html) : si ce script n'a pas
     tourné, la page en ligne est considérée comme cassée. */
  document.documentElement.dataset.app = "ready";
})();
