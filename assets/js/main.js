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

  /* Quote forms ------------------------------------------------------------
     Forms pointing at the FormSubmit AJAX endpoint are sent in the background
     and show an inline confirmation or error. The home form can route Georgia
     cities to the Marietta endpoint via data-alt-action and data-alt-cities.
     Forms still carrying REPLACE_ME show an honest message instead of
     pretending to send. */
  document.querySelectorAll("[data-quote-form]").forEach(function (form) {
    var button = form.querySelector('button[type="submit"]');
    var buttonLabel = button ? button.textContent : "";
    var success = form.querySelector("[data-form-success]");
    var successText = success ? success.textContent : "";
    var failure = form.querySelector("[data-form-error]");

    var showMessage = function (el) {
      if (!el) return;
      el.hidden = false;
      el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    };

    form.addEventListener("submit", function (event) {
      var action = form.getAttribute("action") || "";

      if (action.indexOf("REPLACE_ME") !== -1) {
        event.preventDefault();
        showMessage(success);
        return;
      }

      if (action.indexOf("formsubmit.co/ajax/") === -1) {
        return; // Some other endpoint: let the browser submit normally.
      }

      event.preventDefault();
      if (success) success.hidden = true;
      if (failure) failure.hidden = true;

      var payload = {};
      new FormData(form).forEach(function (value, key) {
        payload[key] = value;
      });

      var endpoint = action;
      var altAction = form.getAttribute("data-alt-action");
      var altCities = (form.getAttribute("data-alt-cities") || "").split("|");
      if (altAction && payload.city && altCities.indexOf(payload.city) !== -1) {
        endpoint = altAction;
      }

      if (button) {
        button.disabled = true;
        button.textContent = "Sending...";
      }

      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          return response.json().catch(function () { return {}; }).then(function (data) {
            return { ok: response.ok, data: data };
          });
        })
        .then(function (result) {
          var sent = result.ok && result.data && (result.data.success === true || result.data.success === "true");
          if (sent) {
            form.reset();
            if (success) {
              success.textContent = successText;
              showMessage(success);
            }
          } else {
            showMessage(failure);
          }
        })
        .catch(function () {
          showMessage(failure);
        })
        .then(function () {
          if (button) {
            button.disabled = false;
            button.textContent = buttonLabel;
          }
        });
    });
  });
})();
