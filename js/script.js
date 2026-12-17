/* ═══════════════════════════════════════════════════════════
   SMP IT Ibnu Abbas Klaten — interaksi & motion
   UI/UX FlowOS-inspired · Vanilla JS
   ═══════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);

  /* ───────────── PRELOADER ───────────── */
  function finishPreloader() {
    const pre = $("preloader");
    if (pre) pre.classList.add("done");
    document.body.classList.add("loaded");
  }
  window.addEventListener("load", () => {
    setTimeout(finishPreloader, reduceMotion ? 0 : 550);
  });
  setTimeout(finishPreloader, 2200);

  /* ───────────── NAVBAR, SCROLL PROGRESS, TO TOP ───────────── */
  const navbar = $("navbar");
  const progress = $("scrollProgress");
  const toTop = $("toTop");
  const navLinks = $("navLinks");
  let lastY = window.scrollY;

  function onScroll() {
    const y = window.scrollY;
    if (navbar) {
      navbar.classList.toggle("scrolled", y > 40);
      if (y > lastY && y > 340 && navLinks && !navLinks.classList.contains("open")) {
        navbar.classList.add("hidden");
      } else {
        navbar.classList.remove("hidden");
      }
    }
    lastY = y;

    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    }
    if (toTop) toTop.classList.toggle("show", y > 560);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
    );
  }

  /* ───────────── MENU MOBILE ───────────── */
  const hamburger = $("hamburger");

  function closeMenu() {
    if (!navLinks || !hamburger) return;
    navLinks.classList.remove("open");
    hamburger.classList.remove("open");
    hamburger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      hamburger.classList.toggle("open", open);
      hamburger.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });
    navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navLinks.classList.contains("open")) {
        closeMenu();
        hamburger.focus();
      }
    });
  }

  /* ───────────── SCROLLSPY & CHAPTER HUD ───────────── */
  const sections = document.querySelectorAll("main section[id]");
  const linkMap = new Map();
  document.querySelectorAll(".nav-link").forEach((l) => {
    const href = l.getAttribute("href");
    if (href && href.startsWith("#")) linkMap.set(href.slice(1), l);
  });
  const chapterHud = $("chapterHud");
  const chapterText = $("chapterText");

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const id = e.target.id;
        linkMap.forEach((l) => l.classList.remove("active"));
        const link = linkMap.get(id);
        if (link) link.classList.add("active");

        if (chapterHud && chapterText) {
          const ch = e.target.dataset.chapter || "";
          if (id === "beranda" || !ch) {
            chapterHud.classList.remove("visible");
          } else {
            chapterText.textContent = ch;
            chapterHud.classList.add("visible");
          }
        }
      });
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  /* ───────────── WORD ANIMATION SETUP (preserves <em>) ───────────── */
  function wrapTextWords(node, wordIndexRef) {
    if (node.nodeType === Node.TEXT_NODE) {
      const parts = node.textContent.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          const span = document.createElement("span");
          span.className = "word-reveal";
          span.style.setProperty("--dl", `${wordIndexRef.count * 50}ms`);
          span.textContent = part;
          wordIndexRef.count++;
          frag.appendChild(span);
        }
      });
      node.replaceWith(frag);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      Array.from(node.childNodes).forEach((child) => wrapTextWords(child, wordIndexRef));
    }
  }

  function setupWordAnimation() {
    document.querySelectorAll("h2, h3").forEach((heading) => {
      if (heading.dataset.wordsDone || !heading.textContent.trim()) return;
      const wordIndexRef = { count: 0 };
      Array.from(heading.childNodes).forEach((child) => wrapTextWords(child, wordIndexRef));
      heading.dataset.wordsDone = "true";
    });
  }
  setupWordAnimation();

  /* ───────────── REVEAL ON SCROLL ───────────── */
  const revealObs = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in-view");
        e.target.querySelectorAll(".stagger > *").forEach((child, i) => {
          child.style.transitionDelay = `${i * 70}ms`;
          child.classList.add("in-view");
        });
        e.target.querySelectorAll(".word-reveal").forEach((w, i) => {
          w.style.transitionDelay = `${i * 35}ms`;
          w.classList.add("in-view");
        });
        obs.unobserve(e.target);
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -36px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

  /* ───────────── STAGGER LISTS ───────────── */
  document
    .querySelectorAll("ul:not(.nav-links):not(.social-list):not(.footer-nav):not(.filter-bar):not(#eksChips)")
    .forEach((ul) => {
      if (ul.dataset.staggerDone) return;
      ul.classList.add("stagger");
      [...ul.children].forEach((li, i) => (li.style.transitionDelay = `${i * 55}ms`));
      ul.dataset.staggerDone = "true";
    });

  /* ───────────── ANIMATED COUNTER ───────────── */
  const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

  function animateCounter(el) {
    if (!el.dataset.counterDone) {
      el.style.opacity = "0";
      el.style.transform = "translateY(10px)";
      el.style.transition = "opacity .5s var(--ease-out), transform .5s var(--ease-out)";
      requestAnimationFrame(() => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      el.dataset.counterDone = "true";
    }
    const target = parseInt(el.dataset.target, 10) || 0;
    if (reduceMotion) {
      el.textContent = target.toLocaleString("id-ID");
      return;
    }
    const dur = 1600;
    const start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(easeOutExpo(p) * target).toLocaleString("id-ID");
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const counterObs = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          animateCounter(e.target);
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.55 }
  );
  document.querySelectorAll(".counter").forEach((c) => counterObs.observe(c));

  /* ───────────── INTERACTIVE TOUR: TIGA PILAR ───────────── */
  const tourItems = Array.from(document.querySelectorAll(".tour-item"));
  const tabPanels = document.querySelectorAll(".tab-panel");
  const stageTitle = $("stageTitle");

  function activateTourTab(btn) {
    if (!btn) return;
    tourItems.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    tabPanels.forEach((p) => p.classList.remove("active"));

    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    const panel = document.getElementById(btn.dataset.tab);
    if (panel) {
      panel.classList.add("active");
      if (stageTitle && panel.dataset.title) {
        stageTitle.textContent = panel.dataset.title;
      }
      panel.querySelectorAll(".word-reveal").forEach((w) => w.classList.add("in-view"));
    }
  }

  tourItems.forEach((btn, idx) => {
    btn.addEventListener("click", () => activateTourTab(btn));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        const next = tourItems[(idx + 1) % tourItems.length];
        activateTourTab(next);
        next.focus();
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        const prev = tourItems[(idx - 1 + tourItems.length) % tourItems.length];
        activateTourTab(prev);
        prev.focus();
      }
    });
  });

  /* ───────────── FILTER PRESTASI ───────────── */
  const chips = document.querySelectorAll(".filter-chip");
  const cards = document.querySelectorAll(".ach-card");

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const f = chip.dataset.filter;
      cards.forEach((c) => c.classList.add("fade-out"));

      setTimeout(() => {
        cards.forEach((c) => {
          const match = f === "semua" || c.dataset.level === f;
          c.style.display = match ? "" : "none";
          c.classList.remove("fade-out");
          if (match) {
            c.style.opacity = "0";
            c.style.transform = "scale(.95)";
            requestAnimationFrame(() => {
              c.style.transition = "opacity .4s var(--ease-out), transform .4s var(--ease-out)";
              c.style.opacity = "1";
              c.style.transform = "";
              setTimeout(() => (c.style.transition = ""), 450);
            });
          }
        });
      }, reduceMotion ? 0 : 220);
    });
  });

  /* ───────────── EKSKUL: switch putra/putri + filter bidang ───────────── */
  const eksSwitch = $("eksSwitch");
  const eksGrid = $("eksGrid");

  if (eksSwitch && eksGrid) {
    const eksPill = $("eksPill");
    const eksTabs = eksSwitch.querySelectorAll(".eks-tab");
    const eksCards = eksGrid.querySelectorAll(".eks-card");
    const eksChips = document.querySelectorAll("#eksChips .eks-chip");

    let eksGender = "putra";
    let eksCat = "semua";
    let eksReady = false;

    function moveEksPill() {
      if (!eksPill) return;
      const active = eksSwitch.querySelector(".eks-tab.active");
      if (active) {
        eksPill.style.left = active.offsetLeft + "px";
        eksPill.style.width = active.offsetWidth + "px";
      }
    }

    function eksCount(key) {
      let n = 0;
      eksCards.forEach((c) => {
        if (c.dataset.gender === eksGender && (key === "semua" || c.dataset.cat === key)) n++;
      });
      return n;
    }

    function refreshEksChips() {
      eksChips.forEach((chip) => {
        const badge = chip.querySelector("em");
        if (badge) badge.textContent = eksCount(chip.dataset.cat);
      });
    }

    function playEks() {
      eksCards.forEach((c) => c.classList.remove("in-view"));
      void eksGrid.offsetWidth;
      let i = 0;
      eksCards.forEach((c) => {
        if (c.style.display === "none") return;
        c.style.setProperty("--d", reduceMotion ? "0ms" : i * 24 + "ms");
        c.classList.add("in-view");
        i++;
      });
    }

    function applyEks() {
      eksCards.forEach((c) => {
        const ok = c.dataset.gender === eksGender && (eksCat === "semua" || c.dataset.cat === eksCat);
        c.style.display = ok ? "" : "none";
      });
      if (eksReady) playEks();
    }

    eksTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.gender === eksGender) return;
        eksGender = btn.dataset.gender;
        eksTabs.forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        eksSwitch.dataset.gender = eksGender;
        moveEksPill();
        refreshEksChips();
        applyEks();
      });
    });

    eksChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        eksChips.forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        eksCat = chip.dataset.cat;
        applyEks();
      });
    });

    const eksObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            eksReady = true;
            moveEksPill();
            playEks();
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    eksObs.observe(eksGrid);

    window.addEventListener("load", moveEksPill);
    window.addEventListener("resize", moveEksPill);

    refreshEksChips();
    applyEks();
  }

  /* ───────────── 3D TILT + GLASS GLARE ───────────── */
  if (!reduceMotion && window.matchMedia("(pointer:fine)").matches) {
    document.querySelectorAll(".glass-tilt").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        el.style.setProperty("--mx", `${x.toFixed(1)}%`);
        el.style.setProperty("--my", `${y.toFixed(1)}%`);
      });
    });

    document.querySelectorAll(".tilt").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });

    document.querySelectorAll(".magnetic").forEach((btn) => {
      let rafId = null;
      btn.addEventListener("mousemove", (e) => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const r = btn.getBoundingClientRect();
          const x = e.clientX - r.left - r.width / 2;
          const y = e.clientY - r.top - r.height / 2;
          btn.style.transform = `translate(${x * 0.16}px, ${y * 0.24}px)`;
        });
      });
      btn.addEventListener("mouseleave", () => {
        if (rafId) cancelAnimationFrame(rafId);
        btn.style.transform = "";
      });
    });
  }

  /* ───────────── GALERI: switch fasilitas/kegiatan + lightbox ───────────── */
  const galSwitch = $("galSwitch");
  const galGrid = $("galGrid");

  if (galSwitch && galGrid) {
    const galPill = $("galPill");
    const galTabs = galSwitch.querySelectorAll(".gal-tab");
    const galItems = galGrid.querySelectorAll(".gal-item");
    const galBtns = galGrid.querySelectorAll(".gal-btn");

    let galCat = "fasilitas";
    let galReady = false;

    function moveGalPill() {
      if (!galPill) return;
      const active = galSwitch.querySelector(".gal-tab.active");
      if (active) {
        galPill.style.left = active.offsetLeft + "px";
        galPill.style.width = active.offsetWidth + "px";
      }
    }

    function playGal() {
      galItems.forEach((it) => it.classList.remove("in-view"));
      void galGrid.offsetWidth;
      let i = 0;
      galItems.forEach((it) => {
        if (it.style.display === "none") return;
        it.style.setProperty("--d", reduceMotion ? "0ms" : i * 24 + "ms");
        it.classList.add("in-view");
        i++;
      });
    }

    function applyGal() {
      galItems.forEach((it) => {
        const ok = it.dataset.gal === galCat;
        it.style.display = ok ? "" : "none";
      });
      if (galReady) playGal();
    }

    galTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.gal === galCat) return;
        galCat = btn.dataset.gal;
        galTabs.forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        galSwitch.dataset.gal = galCat;
        moveGalPill();
        applyGal();
      });
    });

    const galObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            galReady = true;
            moveGalPill();
            playGal();
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    galObs.observe(galGrid);

    window.addEventListener("load", moveGalPill);
    window.addEventListener("resize", moveGalPill);

    applyGal();

    /* slideshow background */
    const slideshow = $("galeriSlideshow");
    if (slideshow && !reduceMotion) {
      const slides = slideshow.querySelectorAll(".slide");
      let current = 0;
      const INTERVAL = 4800;
      let timer = null;

      function nextSlide() {
        const prev = slides[current];
        current = (current + 1) % slides.length;
        const next = slides[current];
        if (prev) prev.classList.remove("active");
        if (next) next.classList.add("active");
      }

      function startTimer() {
        if (timer) return;
        timer = setInterval(nextSlide, INTERVAL);
      }

      function stopTimer() {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
      }

      startTimer();

      const galeri = $("galeri");
      if (galeri) {
        galeri.addEventListener("mouseenter", stopTimer);
        galeri.addEventListener("mouseleave", startTimer);
        galeri.addEventListener("touchstart", stopTimer, { passive: true });
        galeri.addEventListener("touchend", startTimer, { passive: true });
      }
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) stopTimer();
        else startTimer();
      });
    }

    /* lightbox scoped to active tab */
    const lb = $("galLb");
    if (lb) {
      const lbImg = lb.querySelector("img");
      const lbCap = lb.querySelector(".lb-cap");
      const lbClose = lb.querySelector(".lb-close");
      const lbPrev = lb.querySelector(".lb-prev");
      const lbNext = lb.querySelector(".lb-next");

      let lbGroup = [];
      let lbIndex = 0;
      let lastFocused = null;

      function refreshLbGroup() {
        lbGroup = Array.from(galBtns).filter(
          (b) => b.closest(".gal-item")?.dataset.gal === galCat
        );
      }

      function showSlide(btn) {
        if (!btn) return;
        if (lbImg) {
          lbImg.src = btn.dataset.full;
          lbImg.alt = btn.dataset.cap || "";
        }
        if (lbCap) lbCap.textContent = btn.dataset.cap || "";
      }

      function openLb(btn) {
        if (!btn) return;
        refreshLbGroup();
        lbIndex = lbGroup.indexOf(btn);
        if (lbIndex === -1) return;
        lastFocused = document.activeElement;
        showSlide(btn);
        lb.classList.add("open");
        lb.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        updateNav();
        if (lbClose) lbClose.focus();
      }

      function closeLb() {
        lb.classList.remove("open");
        lb.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        if (lbImg) {
          lbImg.src = "";
          lbImg.alt = "";
        }
        if (lbCap) lbCap.textContent = "";
        if (lastFocused && typeof lastFocused.focus === "function") {
          lastFocused.focus();
          lastFocused = null;
        }
      }

      function updateNav() {
        if (lbPrev) lbPrev.disabled = lbIndex <= 0;
        if (lbNext) lbNext.disabled = lbIndex >= lbGroup.length - 1;
      }

      function nav(dir) {
        const n = lbIndex + dir;
        if (n < 0 || n >= lbGroup.length) return;
        lbIndex = n;
        showSlide(lbGroup[lbIndex]);
        updateNav();
      }

      galBtns.forEach((btn) => btn.addEventListener("click", () => openLb(btn)));
      if (lbClose) lbClose.addEventListener("click", closeLb);
      if (lbPrev) lbPrev.addEventListener("click", () => nav(-1));
      if (lbNext) lbNext.addEventListener("click", () => nav(1));
      lb.addEventListener("click", (e) => {
        if (e.target === lb) closeLb();
      });
      document.addEventListener("keydown", (e) => {
        if (!lb.classList.contains("open")) return;
        if (e.key === "Escape") closeLb();
        if (e.key === "ArrowLeft") nav(-1);
        if (e.key === "ArrowRight") nav(1);
      });
    }
  }

  /* ───────────── PARALLAX ORNAMENT HERO ───────────── */
  const ornaments = document.querySelectorAll(".ornament");
  if (!reduceMotion && ornaments.length) {
    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY;
        if (y > window.innerHeight * 1.4) return;
        ornaments.forEach((o, i) => {
          o.style.translate = `0 ${(y * (0.05 + i * 0.04)).toFixed(1)}px`;
        });
      },
      { passive: true }
    );
  }

  /* ───────────── SMOOTH SCROLL OFFSET ───────────── */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navH = navbar ? navbar.offsetHeight + 16 : 90;
        const targetPos = target.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top: targetPos, behavior: reduceMotion ? "auto" : "smooth" });
      }
    });
  });
})();
