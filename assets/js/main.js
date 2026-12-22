(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".scroll-progress span");
  const glow = document.querySelector(".cursor-glow");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.querySelector("#mobile-nav");
  const navLinks = document.querySelectorAll("[data-nav]");
  const sections = [...document.querySelectorAll("main section[id]")];
  const toast = document.querySelector("#toast");
  const hifz = document.querySelector("#hifz");
  const ring = document.querySelector("[data-acca-ring] .ring-value");

  const setHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    if (progress) progress.style.width = `${Math.min(ratio, 1) * 100}%`;
  };

  setHeader();
  window.addEventListener("scroll", setHeader, { passive: true });

  if (glow && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", (event) => {
      glow.style.left = `${event.clientX}px`;
      glow.style.top = `${event.clientY}px`;
    });
  }

  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    mobileNav.hidden = true;
    header.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!open));
    menuToggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
    mobileNav.hidden = open;
    header.classList.toggle("is-open", !open);
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  const setActiveNav = () => {
    const offset = window.scrollY + 120;
    let current = sections[0]?.id;
    sections.forEach((section) => {
      if (section.offsetTop <= offset) current = section.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.nav === current);
    });
  };

  setActiveNav();
  window.addEventListener("scroll", setActiveNav, { passive: true });

  document.querySelectorAll("[data-fallback]").forEach((img) => {
    const frame = img.closest(".portrait-frame");
    const fail = () => frame?.classList.add("is-fallback");
    img.addEventListener("error", fail);
    if (img.complete && img.naturalWidth === 0) fail();
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
  );

  document.querySelectorAll(".reveal").forEach((el, index) => {
    if (!reduceMotion) el.style.transitionDelay = `${Math.min(index % 6, 4) * 70}ms`;
    revealObserver.observe(el);
  });

  if (reduceMotion) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
  }

  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    if (reduceMotion) {
      el.textContent = String(target);
      return;
    }
    const duration = 1100;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll("[data-count]").forEach((el) => countObserver.observe(el));

  if (ring) {
    const circumference = 2 * Math.PI * 52;
    ring.style.strokeDasharray = String(circumference);
    ring.style.strokeDashoffset = String(circumference);
    const ringObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const passed = 2 / 17;
          ring.style.strokeDashoffset = String(circumference * (1 - passed));
          ringObserver.disconnect();
        });
      },
      { threshold: 0.4 }
    );
    ringObserver.observe(ring);
  }

  if (hifz) {
    hifz.querySelectorAll(".para-grid span").forEach((tile, index) => {
      tile.style.setProperty("--i", String(index));
    });
    const hifzObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) hifz.classList.add("is-revealed");
        });
      },
      { threshold: 0.28 }
    );
    hifzObserver.observe(hifz);
    if (reduceMotion) hifz.classList.add("is-revealed");
  }

  const portrait = document.querySelector("[data-parallax]");
  if (portrait && !reduceMotion) {
    window.addEventListener(
      "scroll",
      () => {
        const y = Math.min(window.scrollY, 280);
        portrait.style.transform = `translateY(${y * 0.08}px)`;
      },
      { passive: true }
    );
  }

  document.querySelectorAll(".magnetic").forEach((btn) => {
    if (reduceMotion) return;
    btn.addEventListener("pointermove", (event) => {
      const rect = btn.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
    });
    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "";
    });
  });

  document.querySelectorAll(".skill-card").forEach((card) => {
    card.addEventListener("click", () => {
      card.classList.toggle("is-open");
    });
  });

  const showToast = (message) => {
    toast.hidden = false;
    toast.textContent = message;
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => {
      toast.hidden = true;
    }, 1600);
  };

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast("Copied to clipboard");
      } catch {
        showToast(value);
      }
    });
  });

  const inixioModal = document.querySelector("#inixio-modal");
  const inixioOpen = document.querySelector("[data-inixio-open]");
  const inixioDialog = inixioModal?.querySelector(".inixio-dialog");
  let inixioLastFocus = null;

  const getInixioFocusable = () =>
    [...(inixioDialog?.querySelectorAll("a, button") || [])].filter((el) => !el.hasAttribute("disabled"));

  const openInixio = () => {
    if (!inixioModal) return;
    inixioLastFocus = document.activeElement;
    inixioModal.hidden = false;
    document.body.classList.add("modal-open");
    inixioModal.querySelector(".inixio-close")?.focus();
  };

  const closeInixio = () => {
    if (!inixioModal || inixioModal.hidden) return;
    inixioModal.hidden = true;
    document.body.classList.remove("modal-open");
    inixioLastFocus?.focus();
  };

  inixioOpen?.addEventListener("click", openInixio);
  inixioModal?.querySelectorAll("[data-inixio-close]").forEach((el) => {
    el.addEventListener("click", closeInixio);
  });

  document.addEventListener("keydown", (event) => {
    if (!inixioModal || inixioModal.hidden) return;
    if (event.key === "Escape") {
      closeInixio();
      return;
    }
    if (event.key !== "Tab") return;
    const items = getInixioFocusable();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
})();
