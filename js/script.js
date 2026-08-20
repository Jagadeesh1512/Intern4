/* ===== NAVBAR TOGGLE ===== */
const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.classList.toggle("active", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      navToggle.classList.remove("active");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* ===== HEADER SCROLL CLASS ===== */
const siteHeader = document.querySelector(".site-header");
if (siteHeader) {
  window.addEventListener("scroll", () => {
    siteHeader.classList.toggle("scrolled", window.scrollY > 20);
  }, { passive: true });
}

/* ===== SCROLL-TO-TOP BUTTON ===== */
const scrollTopBtn = document.querySelector("#scrollTop");
if (scrollTopBtn) {
  window.addEventListener("scroll", () => {
    scrollTopBtn.classList.toggle("visible", window.scrollY > 400);
  }, { passive: true });

  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* ===== REVEAL ON SCROLL ===== */
const revealElements = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  revealElements.forEach((el) => revealObserver.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add("visible"));
}

/* ===== ANIMATED COUNTERS ===== */
function animateCounter(el, target) {
  const duration = 1800;
  const start = performance.now();
  const update = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    el.textContent = Math.floor(eased * target) + (progress < 1 ? "" : "+");
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target + "+";
  };
  requestAnimationFrame(update);
}

const counters = document.querySelectorAll(".stat-number[data-count]");
if (counters.length > 0 && "IntersectionObserver" in window) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = parseInt(entry.target.dataset.count, 10);
          animateCounter(entry.target, target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );
  counters.forEach((counter) => counterObserver.observe(counter));
}

/* ===== CONTACT FORM VALIDATION ===== */
const contactForm = document.querySelector("#contactForm");

if (contactForm) {
  const fields = {
    fullName: {
      input: document.querySelector("#fullName"),
      error: document.querySelector("#fullNameError"),
      message: "Full name is required.",
      validate: (value) => value.trim().length > 0
    },
    email: {
      input: document.querySelector("#email"),
      error: document.querySelector("#emailError"),
      message: "Email address is required.",
      validate: (value) => value.trim().length > 0,
      formatMessage: "Please enter a valid email address.",
      formatValidate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
    },
    message: {
      input: document.querySelector("#message"),
      error: document.querySelector("#messageError"),
      message: "Message is required.",
      validate: (value) => value.trim().length > 0
    }
  };

  const successMessage = document.querySelector("#successMessage");

  const setFieldState = (field, message = "") => {
    const group = field.input.closest(".form-group");
    field.error.textContent = message;
    group.classList.toggle("invalid", Boolean(message));
    field.input.setAttribute("aria-invalid", String(Boolean(message)));
  };

  const validateField = (field) => {
    const value = field.input.value;
    if (!field.validate(value)) { setFieldState(field, field.message); return false; }
    if (field.formatValidate && !field.formatValidate(value)) { setFieldState(field, field.formatMessage); return false; }
    setFieldState(field);
    return true;
  };

  Object.values(fields).forEach((field) => {
    field.input.addEventListener("input", () => {
      validateField(field);
      successMessage.textContent = "";
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const isValid = Object.values(fields).map(validateField).every(Boolean);
    if (!isValid) { successMessage.textContent = ""; return; }

    // Save to LocalStorage
    const submission = {
      name: fields.fullName.input.value.trim(),
      email: fields.email.input.value.trim(),
      message: fields.message.input.value.trim(),
      date: new Date().toLocaleString()
    };
    const existing = JSON.parse(localStorage.getItem("contacts")) || [];
    existing.push(submission);
    localStorage.setItem("contacts", JSON.stringify(existing));

    successMessage.innerHTML =
      'Your message has been sent successfully. We\'ll be in touch soon! &nbsp;' +
      '<a href="submissions.html" style="color:var(--primary);font-weight:700;text-decoration:underline;">View Submissions →</a>';
    contactForm.reset();
    Object.values(fields).forEach((field) => setFieldState(field));
  });
}
