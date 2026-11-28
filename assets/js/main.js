(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

  /* =========================================================
   * 1. Physics-Based Architectural Custom Cursor
   * ========================================================= */
  if (hasFinePointer && !prefersReducedMotion) {
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");
    const aura = document.querySelector(".cursor-aura");
    const labelEl = document.querySelector(".cursor-label");

    if (dot && ring && aura && labelEl) {
      document.body.classList.add("has-custom-cursor");

      let mouseX = window.innerWidth / 2;
      let mouseY = window.innerHeight / 2;
      let ringX = mouseX;
      let ringY = mouseY;
      let auraX = mouseX;
      let auraY = mouseY;
      let visible = false;

      const labels = {
        code: "VIEW CODE ↗",
        copy: "COPY EMAIL",
        copied: "COPIED ✓",
      };

      const setCursorMode = (mode) => {
        document.body.classList.remove("cursor-pointer", "cursor-badge", "cursor-view");
        if (mode === "pointer") {
          document.body.classList.add("cursor-pointer");
        } else if (mode === "view") {
          document.body.classList.add("cursor-view");
        } else if (mode && labels[mode]) {
          labelEl.textContent = labels[mode];
          document.body.classList.add("cursor-badge");
        }
      };

      window.addEventListener(
        "mousemove",
        (e) => {
          mouseX = e.clientX;
          mouseY = e.clientY;
          if (!visible) {
            visible = true;
            ringX = mouseX;
            ringY = mouseY;
            auraX = mouseX;
            auraY = mouseY;
            document.body.classList.add("cursor-visible");
          }
          dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
        },
        { passive: true }
      );

      document.addEventListener("mouseleave", () => {
        visible = false;
        document.body.classList.remove("cursor-visible");
      });

      document.addEventListener("mousedown", (e) => {
        document.body.classList.add("cursor-pressed");
        const ripple = document.createElement("span");
        ripple.className = "cursor-ripple";
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        document.body.appendChild(ripple);
        ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
      });

      document.addEventListener("mouseup", () => {
        document.body.classList.remove("cursor-pressed");
      });

      // Context-aware cursor morphing via event delegation
      document.addEventListener("mouseover", (e) => {
        const target = e.target.closest("[data-cursor]");
        if (target) {
          setCursorMode(target.getAttribute("data-cursor"));
        } else {
          setCursorMode(null);
        }
      });

      // Spring-damped animation loop with velocity stretch on fast sweeps
      const tick = () => {
        const dx = mouseX - ringX;
        const dy = mouseY - ringY;
        ringX += dx * 0.16;
        ringY += dy * 0.16;

        auraX += (mouseX - auraX) * 0.08;
        auraY += (mouseY - auraY) * 0.08;

        const speed = Math.min(Math.hypot(dx, dy), 90);
        const isBadge = document.body.classList.contains("cursor-badge");
        const isPressed = document.body.classList.contains("cursor-pressed");
        const pressScale = isPressed ? 0.86 : 1;

        if (!isBadge && speed > 2.5) {
          const angle = Math.atan2(dy, dx) * (180 / Math.PI);
          const stretch = 1 + speed * 0.0045;
          const squeeze = Math.max(0.84, 1 - speed * 0.0025);
          ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${stretch * pressScale}, ${squeeze * pressScale})`;
        } else {
          ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${pressScale})`;
        }

        aura.style.transform = `translate3d(${auraX}px, ${auraY}px, 0) translate(-50%, -50%)`;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);

      // Expose quick label override for copy-email feedback
      window.__setCursorLabel = (mode) => setCursorMode(mode);
    }

    /* =========================================================
     * 2. Subtle Magnetic Buttons & Card Radial Sheen
     * ========================================================= */
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const relX = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const relY = (e.clientY - rect.top - rect.height / 2) * 0.22;
        el.style.transform = `translate3d(${relX.toFixed(1)}px, ${relY.toFixed(1)}px, 0)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "translate3d(0, 0, 0)";
      });
    });

    document.querySelectorAll(".glass-card").forEach((card) => {
      card.addEventListener(
        "mousemove",
        (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
          card.style.setProperty("--my", `${e.clientY - rect.top}px`);
        },
        { passive: true }
      );
    });

    // Subtle 3D tilt on Hero portrait
    const tiltCard = document.querySelector(".tilt-card");
    if (tiltCard) {
      tiltCard.addEventListener("mousemove", (e) => {
        const rect = tiltCard.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        tiltCard.style.transform = `perspective(1000px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg)`;
      });
      tiltCard.addEventListener("mouseleave", () => {
        tiltCard.style.transform = "perspective(1000px) rotateY(0deg) rotateX(0deg)";
      });
    }
  }

  /* =========================================================
   * 3. Mobile Menu Toggle
   * ========================================================= */
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.getElementById("nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* =========================================================
   * 4. Scroll Reveal (Only animates below-the-fold sections)
   * ========================================================= */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("will-reveal");
            entry.target.classList.add("is-visible");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );
    reveals.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        el.classList.add("will-reveal");
        revealObs.observe(el);
      } else {
        el.classList.add("is-visible");
      }
    });
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  const sections = document.querySelectorAll("section[id]");
  const navAnchors = document.querySelectorAll(".nav-links > a[href^='#']");
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navAnchors.forEach((a) => {
              a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* =========================================================
   * 5. Project Filter Tabs
   * ========================================================= */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-filter");
      filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      projectCards.forEach((card) => {
        const cats = (card.getAttribute("data-category") || "").split(" ");
        const show = selected === "all" || cats.includes(selected);
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* =========================================================
   * 6. Copy Email Interaction + Live Tokyo (JST) & Lahore Clocks
   * ========================================================= */
  const copyBtn = document.getElementById("copy-email-btn");
  const copyText = document.getElementById("copy-email-text");
  if (copyBtn && copyText) {
    const email = copyBtn.getAttribute("data-email") || "haidersalimkhawaja@gmail.com";
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email);
        copyText.textContent = "Copied to clipboard ✓";
        if (window.__setCursorLabel) window.__setCursorLabel("copied");
        setTimeout(() => {
          copyText.textContent = email;
          if (window.__setCursorLabel) window.__setCursorLabel("copy");
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  const jstClock = document.getElementById("jst-clock");
  const pktClock = document.getElementById("pkt-clock");
  const updateClocks = () => {
    const now = new Date();
    const fmt = (tz) =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone: tz,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(now);
    if (jstClock) jstClock.textContent = fmt("Asia/Tokyo");
    if (pktClock) pktClock.textContent = fmt("Asia/Karachi");
  };
  updateClocks();
  setInterval(updateClocks, 30000);

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
