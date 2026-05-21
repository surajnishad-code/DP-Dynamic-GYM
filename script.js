const header = document.querySelector("#siteHeader");
const progress = document.querySelector(".scroll-progress");
const cursorGlow = document.querySelector(".cursor-glow");
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector("#navMenu");
const heroBg = document.querySelector(".hero-bg");

function onScroll() {
  const scrolled = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  header.classList.toggle("scrolled", scrolled > 24);
  progress.style.width = `${max > 0 ? (scrolled / max) * 100 : 0}%`;
  if (heroBg) heroBg.style.setProperty("--parallax", scrolled);
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

if (cursorGlow) {
  window.addEventListener("pointermove", (event) => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  }, { passive: true });
}

menuToggle.addEventListener("click", () => {
  const open = !navMenu.classList.contains("open");
  navMenu.classList.toggle("open", open);
  menuToggle.classList.toggle("active", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("menu-open", open);
});

document.querySelectorAll(".nav-menu a").forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    menuToggle.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  });
});

document.querySelectorAll(".btn").forEach((button) => {
  button.addEventListener("click", (event) => {
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    button.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
  });
});

const animatedCounters = new WeakSet();
function animateCounter(element) {
  if (animatedCounters.has(element)) return;
  animatedCounters.add(element);
  const target = Number(element.dataset.counter);
  const decimals = String(element.dataset.counter).includes(".") ? 1 : 0;
  const duration = 1500;
  const start = performance.now();

  function tick(now) {
    const progressValue = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progressValue, 3);
    element.textContent = (target * eased).toFixed(decimals);
    if (progressValue < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const delay = entry.target.dataset.delay || 0;
    entry.target.style.setProperty("--delay", `${delay}ms`);
    entry.target.classList.add("visible");
    entry.target.querySelectorAll("[data-counter]").forEach(animateCounter);
    if (entry.target.matches("[data-counter]")) animateCounter(entry.target);
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.16 });

document.querySelectorAll(".reveal, [data-counter]").forEach((element) => revealObserver.observe(element));

const testimonialTrack = document.querySelector("#testimonialTrack");
const testimonialDots = document.querySelector("#testimonialDots");
const testimonials = [...document.querySelectorAll(".testimonial-card")];
let testimonialIndex = 0;
let testimonialTimer;
let touchStart = 0;

function renderTestimonials() {
  testimonialTrack.style.transform = `translateX(-${testimonialIndex * 100}%)`;
  [...testimonialDots.children].forEach((dot, index) => dot.classList.toggle("active", index === testimonialIndex));
}

function moveTestimonial(direction = 1) {
  testimonialIndex = (testimonialIndex + direction + testimonials.length) % testimonials.length;
  renderTestimonials();
}

if (testimonialTrack && testimonialDots) {
  testimonials.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show testimonial ${index + 1}`);
    dot.addEventListener("click", () => {
      testimonialIndex = index;
      renderTestimonials();
      restartTestimonials();
    });
    testimonialDots.appendChild(dot);
  });

  testimonialTrack.addEventListener("touchstart", (event) => {
    touchStart = event.touches[0].clientX;
  }, { passive: true });

  testimonialTrack.addEventListener("touchend", (event) => {
    const distance = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(distance) > 40) moveTestimonial(distance < 0 ? 1 : -1);
    restartTestimonials();
  }, { passive: true });

  function restartTestimonials() {
    clearInterval(testimonialTimer);
    testimonialTimer = setInterval(moveTestimonial, 4500);
  }

  renderTestimonials();
  restartTestimonials();
}

const lightbox = document.querySelector("#lightbox");
const lightboxImg = lightbox.querySelector("img");
const lightboxClose = lightbox.querySelector("button");

document.querySelectorAll(".gallery-item").forEach((item) => {
  item.addEventListener("click", () => {
    const image = item.querySelector("img");
    lightboxImg.src = image.src;
    lightboxImg.alt = image.alt;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  });
});

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImg.src = "";
}

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
});

const bmiForm = document.querySelector("#bmiForm");
const bmiResult = document.querySelector("#bmiResult");

bmiForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const height = Number(document.querySelector("#heightInput").value) / 100;
  const weight = Number(document.querySelector("#weightInput").value);
  const bmi = weight / (height * height);
  let category = "Normal";
  let className = "good";

  if (!Number.isFinite(bmi) || bmi <= 0) {
    bmiResult.textContent = "Enter valid height and weight.";
    bmiResult.className = "bmi-result risk";
    return;
  }

  if (bmi < 18.5) {
    category = "Underweight";
    className = "warn";
  } else if (bmi >= 25 && bmi < 30) {
    category = "Overweight";
    className = "warn";
  } else if (bmi >= 30) {
    category = "Obesity range";
    className = "risk";
  }

  bmiResult.textContent = `BMI ${bmi.toFixed(1)} · ${category}`;
  bmiResult.className = `bmi-result ${className}`;
});

document.querySelectorAll(".faq-item").forEach((item) => {
  item.addEventListener("click", () => {
    const wasActive = item.classList.contains("active");
    document.querySelectorAll(".faq-item").forEach((faq) => {
      faq.classList.remove("active");
      faq.querySelector("i").textContent = "+";
    });
    item.classList.toggle("active", !wasActive);
    item.querySelector("i").textContent = wasActive ? "+" : "−";
  });
});

const contactForm = document.querySelector("#contactForm");
const formStatus = document.querySelector("#formStatus");

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = [...contactForm.querySelectorAll("input, textarea")];
  const invalid = fields.find((field) => !field.checkValidity() || !field.value.trim());

  if (invalid) {
    formStatus.textContent = "Please complete all fields with valid details.";
    formStatus.className = "form-status error";
    invalid.focus();
    return;
  }

  formStatus.textContent = "Thank you. DP Dynamic Gym will contact you shortly.";
  formStatus.className = "form-status success";
  contactForm.reset();
});

document.querySelector("#newsletterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  event.currentTarget.reset();
});
