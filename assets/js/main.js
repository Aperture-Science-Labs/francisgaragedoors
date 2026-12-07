/* Francis Garage Doors — template behaviour
   No dependencies. Every feature degrades gracefully without JS. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Current year ---------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* Header shadow on scroll ---------------------------------------------- */
  var header = document.querySelector("[data-header]");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Mobile navigation ----------------------------------------------------- */
  var nav = document.getElementById("site-nav");
  var navToggle = document.querySelector("[data-nav-toggle]");

  if (nav && navToggle) {
    var setNav = function (open) {
      nav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };

    navToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });

    document.addEventListener("click", function (event) {
      if (nav.classList.contains("is-open") && !event.target.closest(".header-inner")) {
        setNav(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setNav(false);
        navToggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) setNav(false);
    });
  }

  /* FAQ: one answer at a time -------------------------------------------- */
  document.querySelectorAll(".faq-list").forEach(function (list) {
    list.querySelectorAll("details").forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (!item.open) return;
        list.querySelectorAll("details[open]").forEach(function (other) {
          if (other !== item) other.open = false;
        });
      });
    });
  });

  /* Reveal on scroll ------------------------------------------------------ */
  if (!reduceMotion && "IntersectionObserver" in window) {
    var targets = document.querySelectorAll(
      ".section-head, .service-card, .value-row, .process-step, .area-panel, .area-card, .faq-item, .quote-panel, .local-panel, .info-card, .trust-item"
    );

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach(function (el, index) {
      el.classList.add("reveal");
      el.style.transitionDelay = Math.min(index % 4, 3) * 60 + "ms";
      observer.observe(el);
    });
  }

  /* Quote form ------------------------------------------------------------
     The action points at a Formspree placeholder. Until it is replaced,
     the form shows a local confirmation instead of pretending to send. */
  document.querySelectorAll("[data-quote-form]").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      var action = form.getAttribute("action") || "";

      if (action.indexOf("REPLACE_ME") === -1) {
        return; // Real endpoint configured: let the browser submit it.
      }

      event.preventDefault();

      var success = form.querySelector("[data-form-success]");
      if (success) {
        success.hidden = false;
        success.setAttribute("tabindex", "-1");
        success.focus({ preventScroll: true });
        success.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
      }
    });
  });
})();
