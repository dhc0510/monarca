const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const mobileMenu = document.querySelector("[data-mobile-menu]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Header scroll state
const updateHeader = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

// Mobile menu
const closeMenu = () => {
  if (!menuToggle || !mobileMenu) return;

  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menú");
  mobileMenu.classList.remove("is-open");
  header?.classList.remove("is-menu-open");
  document.body.classList.remove("menu-open");
};

menuToggle?.addEventListener("click", () => {
  const willOpen = menuToggle.getAttribute("aria-expanded") !== "true";

  menuToggle.setAttribute("aria-expanded", String(willOpen));
  menuToggle.setAttribute("aria-label", willOpen ? "Cerrar menú" : "Abrir menú");
  mobileMenu?.classList.toggle("is-open", willOpen);
  header?.classList.toggle("is-menu-open", willOpen);
  document.body.classList.toggle("menu-open", willOpen);
});

mobileMenu?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

window.addEventListener("resize", () => {
  if (window.innerWidth >= 900) closeMenu();
});

// Reveal animations
const revealItems = document.querySelectorAll(".reveal");

if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.14,
      rootMargin: "0px 0px -7% 0px",
    },
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

// Editorial videos
const editorialVideos = document.querySelectorAll("[data-editorial-video]");

editorialVideos.forEach((video) => {
  const startAt = Number(video.dataset.start || 0);

  const setStartingPoint = () => {
    if (Number.isFinite(video.duration) && startAt < video.duration) {
      video.currentTime = startAt;
    }
  };

  video.addEventListener("loadedmetadata", setStartingPoint, { once: true });

  if (prefersReducedMotion.matches) {
    video.pause();
    return;
  }

  if (!("IntersectionObserver" in window)) {
    video.play().catch(() => {});
    return;
  }

  const videoObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    },
    {
      rootMargin: "150px 0px",
      threshold: 0.05,
    },
  );

  videoObserver.observe(video);
});

// Smooth anchor scrolling
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (event) => {
    const targetId = anchor.getAttribute("href");
    if (!targetId || targetId === "#") return;

    const target = document.querySelector(targetId);
    if (!target) return;

    event.preventDefault();

    if (target.matches("details")) {
      target.open = true;
    }

    const headerOffset = header?.offsetHeight || 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;

    window.scrollTo({
      top,
      behavior: prefersReducedMotion.matches ? "auto" : "smooth",
    });
  });
});

const openLinkedQuestion = () => {
  if (!window.location.hash) return;

  const linkedQuestion = document.querySelector(window.location.hash);
  if (linkedQuestion?.matches("details")) {
    linkedQuestion.open = true;
  }
};

openLinkedQuestion();
window.addEventListener("hashchange", openLinkedQuestion);

// Dynamic footer year
const year = document.querySelector("[data-year]");

if (year) {
  year.textContent = new Date().getFullYear();
}
