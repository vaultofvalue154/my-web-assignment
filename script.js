function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function updateCurrentYear() {
  const year = new Date().getFullYear();
  document.querySelectorAll("[data-current-year]").forEach((node) => {
    node.textContent = year;
  });
}

function updateVisitCounters() {
  const totalKey = "srcsa-total-visits";
  const pageName = window.location.pathname.split("/").pop() || "index.html";
  const pageKey = `srcsa-page-${pageName}`;

  const totalVisits = Number(localStorage.getItem(totalKey) || "0") + 1;
  const pageVisits = Number(localStorage.getItem(pageKey) || "0") + 1;

  localStorage.setItem(totalKey, String(totalVisits));
  localStorage.setItem(pageKey, String(pageVisits));

  document.querySelectorAll("[data-total-visits]").forEach((node) => {
    node.textContent = String(totalVisits);
  });

  document.querySelectorAll("[data-page-visits]").forEach((node) => {
    node.textContent = String(pageVisits);
  });
}

function initialiseContrastToggle() {
  const storageKey = "srcsa-high-contrast";
  const buttons = document.querySelectorAll("[data-contrast-toggle]");
  const stored = localStorage.getItem(storageKey) === "true";

  if (stored) {
    document.body.classList.add("high-contrast");
  }

  buttons.forEach((button) => {
    button.setAttribute("aria-pressed", String(document.body.classList.contains("high-contrast")));
    button.addEventListener("click", () => {
      const enabled = document.body.classList.toggle("high-contrast");
      localStorage.setItem(storageKey, String(enabled));
      buttons.forEach((item) => item.setAttribute("aria-pressed", String(enabled)));
    });
  });
}

function initialiseNavigation() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const nav = document.getElementById("site-nav");

  if (!toggle || !nav) {
    return;
  }

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    nav.classList.toggle("is-open", !expanded);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth < 960) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 960) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

function applySearchToTarget(input) {
  const targetId = input.dataset.searchTarget;
  const target = document.getElementById(targetId);

  if (!target) {
    return;
  }

  const term = input.value.trim().toLowerCase();
  const items = Array.from(target.querySelectorAll("[data-search-item]"));
  let visibleCount = 0;

  items.forEach((item) => {
    const matches = item.textContent.toLowerCase().includes(term);
    item.hidden = !matches;
    if (matches) {
      visibleCount += 1;
    }
  });

  const container = target.closest(".container") || document;
  const emptyState = container.querySelector("[data-empty-state]");
  if (emptyState) {
    emptyState.hidden = visibleCount !== 0;
  }
}

function initialisePageSearch() {
  const searchInputs = document.querySelectorAll("[data-search-input]");

  if (!searchInputs.length) {
    return;
  }

  if (window.jQuery) {
    window.jQuery("[data-search-input]").on("input", function handleInput() {
      applySearchToTarget(this);
    });

    window.jQuery("[data-search-clear]").on("click", function handleClear() {
      const form = this.closest("[data-search-form]");
      const input = form ? form.querySelector("[data-search-input]") : null;
      if (!input) {
        return;
      }

      input.value = "";
      applySearchToTarget(input);
      input.focus();
    });
  } else {
    searchInputs.forEach((input) => {
      input.addEventListener("input", () => applySearchToTarget(input));
    });

    document.querySelectorAll("[data-search-clear]").forEach((button) => {
      button.addEventListener("click", () => {
        const form = button.closest("[data-search-form]");
        const input = form ? form.querySelector("[data-search-input]") : null;
        if (!input) {
          return;
        }

        input.value = "";
        applySearchToTarget(input);
        input.focus();
      });
    });
  }

  const query = new URLSearchParams(window.location.search).get("search");
  if (query) {
    const firstInput = document.querySelector("[data-search-input]");
    if (firstInput) {
      firstInput.value = query;
      applySearchToTarget(firstInput);
    }
  }
}

function initialiseGlobalSearch() {
  document.querySelectorAll("[data-global-search]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const field = form.querySelector("input[name='q']");
      const value = field ? field.value.trim() : "";
      const destination = new URL("programmes.html", window.location.href);

      if (value) {
        destination.searchParams.set("search", value);
      }

      window.location.href = destination.toString();
    });
  });
}

// Note: this CAPTCHA stores the answer in a data attribute visible in DevTools.
// In a real system, CAPTCHA validation would happen server-side.
function setCaptcha(form) {
  const first = Math.floor(Math.random() * 8) + 2;
  const second = Math.floor(Math.random() * 8) + 1;
  const question = form.querySelector("[data-captcha-question]");
  const error = form.querySelector("[data-captcha-error]");
  const input = form.querySelector("input[name='captchaAnswer']");

  form.dataset.captchaAnswer = String(first + second);

  if (question) {
    question.textContent = `Human check: ${first} + ${second} = ?`;
  }

  if (error) {
    error.textContent = "";
  }

  if (input) {
    input.value = "";
  }
}

function buildRegisterMessage(data) {
  const fullName = escapeHtml(data.get("fullName") || "Member");
  const sport = escapeHtml(data.get("sport") || "your chosen sport");
  const email = escapeHtml(data.get("email") || "");
  const subscribed = data.get("newsletter") ? "You also subscribed to academy updates." : "You can subscribe later from the registration page if needed.";
  const memberId = `SRC-2026-${Math.floor(Math.random() * 900 + 100)}`;

  return `
    <h3>Registration completed</h3>
    <p><strong>${fullName}</strong>, your registration for <strong>${sport}</strong> has been recorded.</p>
    <p>Reference number: <strong>${memberId}</strong></p>
    <p>A confirmation email would be sent to <strong>${email}</strong> in the full production system.</p>
    <p>${subscribed}</p>
  `;
}

function buildBookingMessage(data) {
  const fullName = escapeHtml(data.get("fullName") || "Visitor");
  const sport = escapeHtml(data.get("sport") || "sports training");
  const email = escapeHtml(data.get("email") || "");
  const date = escapeHtml(data.get("date") || "your preferred date");
  const participants = escapeHtml(data.get("participants") || "1");

  return `
    <h3>Booking request prepared</h3>
    <p><strong>${fullName}</strong>, your <strong>${sport}</strong> request for <strong>${date}</strong> is ready.</p>
    <p>Participants: <strong>${participants}</strong></p>
    <p>The email-based request will be addressed from <strong>${email}</strong>.</p>
    <p>Use the button below to open the prepared booking email in your mail application.</p>
  `;
}

function buildBookingMailto(data) {
  const subject = `SRC Sports Academy Booking Request - ${data.get("sport") || "Training Session"}`;
  const body = [
    "Hello SRC Sports Academy,",
    "",
    "I would like to request a booking.",
    "",
    `Full name: ${data.get("fullName") || ""}`,
    `Email: ${data.get("email") || ""}`,
    `Phone: ${data.get("phone") || ""}`,
    `Sport: ${data.get("sport") || ""}`,
    `Preferred date: ${data.get("date") || ""}`,
    `Session type: ${data.get("sessionType") || ""}`,
    `Participants: ${data.get("participants") || ""}`,
    `Support needed: ${data.get("supportNeeded") ? "Yes" : "No"}`,
    "",
    "Booking notes:",
    data.get("message") || "No additional notes provided.",
    "",
    "Thank you."
  ].join("\n");

  return `mailto:bookings@srcsportsacademy.edu.gh?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function initialiseForms() {
  const forms = document.querySelectorAll(".captcha-form");

  forms.forEach((form) => {
    setCaptcha(form);

    const refreshButton = form.querySelector("[data-captcha-refresh]");
    if (refreshButton) {
      refreshButton.addEventListener("click", () => setCaptcha(form));
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const answer = form.querySelector("input[name='captchaAnswer']");
      const error = form.querySelector("[data-captcha-error]");
      if (!answer || answer.value.trim() !== form.dataset.captchaAnswer) {
        if (error) {
          error.textContent = "That CAPTCHA answer is incorrect. Please try a new challenge.";
        }
        setCaptcha(form);
        if (answer) {
          answer.focus();
        }
        return;
      }

      const data = new FormData(form);
      const targetId = form.dataset.successTarget;
      const target = targetId ? document.getElementById(targetId) : null;
      const formType = form.dataset.formType;

      if (formType === "register" && target) {
        target.innerHTML = buildRegisterMessage(data);
      }

      if (formType === "booking" && target) {
        target.innerHTML = buildBookingMessage(data);
        const emailLink = document.getElementById("booking-email-link");
        if (emailLink) {
          emailLink.href = buildBookingMailto(data);
          emailLink.hidden = false;
        }
      }

      setCaptcha(form);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateCurrentYear();
  updateVisitCounters();
  initialiseContrastToggle();
  initialiseNavigation();
  initialiseGlobalSearch();
  initialisePageSearch();
  initialiseForms();
});
