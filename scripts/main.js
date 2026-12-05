/* ========================================================
   HEALER WORKSHOP — COMPLETE INTERACTIONS & AUDIENCE SYNC
   ======================================================== */

const REGISTER_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbyLafruO_8zEYpjBYTjh5jnh5XKXZPptM47FQ49ivDBRiw-9wT21paNbZ0qvZ61Xn8x/exec";

document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const audienceKey = (params.get("audience") || "students").toLowerCase().trim();

  const store =
    typeof AUDIENCES_DATA !== "undefined"
      ? AUDIENCES_DATA
      : typeof audiencesData !== "undefined"
        ? audiencesData
        : null;

  const audience = store ? store[audienceKey] || store.students || null : null;

  /* ------------------------------------------------------
     0. SYNC WORKSHOP DATE, TIME, DURATION, MODE & WHATSAPP
     ------------------------------------------------------ */
  if (typeof WORKSHOP_CONFIG !== "undefined") {
    const dateEl = document.getElementById("workshopDate");
    const timeEl = document.getElementById("workshopTime");
    const durationEl = document.getElementById("workshopDuration");
    const modeEl = document.getElementById("workshopMode");
    const whatsappBtn = document.getElementById("whatsappJoinBtn");

    if (dateEl && WORKSHOP_CONFIG.date) dateEl.textContent = WORKSHOP_CONFIG.date;
    if (timeEl && WORKSHOP_CONFIG.time) timeEl.textContent = WORKSHOP_CONFIG.time;
    if (durationEl && WORKSHOP_CONFIG.duration) durationEl.textContent = WORKSHOP_CONFIG.duration;
    if (modeEl && WORKSHOP_CONFIG.mode) modeEl.textContent = WORKSHOP_CONFIG.mode;
    if (whatsappBtn && WORKSHOP_CONFIG.whatsappGroupUrl) {
      whatsappBtn.href = WORKSHOP_CONFIG.whatsappGroupUrl.trim();
    }
  }

  /* ------------------------------------------------------
     1. SCROLL PROGRESS & REVEAL ANIMATIONS
     ------------------------------------------------------ */
  const progressBar = document.querySelector(".scroll-progress");
  const updateProgress = () => {
    if (!progressBar) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length > 0) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------
     2. SMART MOBILE STICKY CTA
     ------------------------------------------------------ */
  const stickyBar = document.querySelector(".mobile-sticky-cta");
  const heroEl = document.querySelector(".hero-center");
  const finalEl = document.querySelector(".final-cta-banner");

  if (stickyBar && heroEl && finalEl && "IntersectionObserver" in window) {
    let heroInView = true;
    let finalInView = false;

    const syncSticky = () => {
      stickyBar.classList.toggle("is-visible", !heroInView && !finalInView);
    };

    const stickyObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === heroEl) heroInView = entry.isIntersecting;
          if (entry.target === finalEl) finalInView = entry.isIntersecting;
        });
        syncSticky();
      },
      { threshold: 0.15 }
    );

    stickyObs.observe(heroEl);
    stickyObs.observe(finalEl);
  }

  /* ------------------------------------------------------
     3. ENTRY PAGE (index.html) PATH SELECTION
     ------------------------------------------------------ */
  const cards = Array.from(document.querySelectorAll(".identity-card"));
  const nextPathBtn =
    document.getElementById("continuePathBtn") ||
    document.getElementById("discoverPathBtn") ||
    document.querySelector(".entry-cta-wrap .btn-primary") ||
    document.querySelector(".entry-cta-wrap button");
  const hintEl =
    document.getElementById("selectionHint") || document.querySelector(".selection-hint");

  if (cards.length > 0) {
    let chosen = "";

    const selectCard = (card) => {
      cards.forEach((c) => {
        c.classList.remove("is-selected");
        c.setAttribute("aria-checked", "false");
      });

      card.classList.add("is-selected");
      card.setAttribute("aria-checked", "true");

      const headingText = card.querySelector("strong")?.textContent?.trim().toLowerCase() || "";
      let inferredKey = "students";
      if (headingText.includes("mid-career") || headingText.includes("professional")) {
        inferredKey = "professionals";
      } else if (headingText.includes("homemaker")) {
        inferredKey = "homemakers";
      } else if (headingText.includes("parent")) {
        inferredKey = "parents";
      } else if (headingText.includes("retired") || headingText.includes("senior")) {
        inferredKey = "retired";
      }

      chosen =
        card.dataset.audience ||
        card.dataset.path ||
        card.dataset.value ||
        card.getAttribute("data-audience") ||
        inferredKey;

      if (nextPathBtn) {
        nextPathBtn.disabled = false;
        nextPathBtn.removeAttribute("disabled");
      }

      const label = card.querySelector("strong")?.textContent?.trim() || chosen;
      if (hintEl) {
        hintEl.textContent = `Selected: ${label} — click Discover My Path to continue.`;
      }
    };

    cards.forEach((card) => {
      card.style.cursor = "pointer";
      card.addEventListener("click", (e) => {
        e.preventDefault();
        selectCard(card);
      });
    });

    if (nextPathBtn) {
      nextPathBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const targetAudience = chosen || "students";
        window.location.href = `workshop.html?audience=${encodeURIComponent(targetAudience)}`;
      });
    }
  }

  /* ------------------------------------------------------
     4. AUDIENCE CONTENT HYDRATION (KEEPS ALL SECTIONS & IMAGES)
     ------------------------------------------------------ */
  if (audience && document.body.dataset.page === "workshop") {
    if (audience.pageTitle) document.title = audience.pageTitle;

    const heroTitle = document.querySelector(".hero-title");
    const heroSub = document.querySelector(".hero-subtitle");
    const editionPill = document.querySelector(".edition-pill");
    const heroCtaBtn = document.querySelector(".hero-actions .btn-primary");

    const badgeText = audience.heroBadge || audience.badge;
    if (typeof badgeText === "string" && badgeText.trim() && editionPill) {
      editionPill.innerHTML = `<span class="live-dot"></span>${badgeText}`;
    }
    if (typeof audience.heroTitle === "string" && audience.heroTitle.trim() && heroTitle) {
      heroTitle.innerHTML = audience.heroTitle;
    }
    if (typeof audience.heroSubtitle === "string" && audience.heroSubtitle.trim() && heroSub) {
      heroSub.textContent = audience.heroSubtitle;
    }
    if (typeof audience.heroCta === "string" && audience.heroCta.trim() && heroCtaBtn) {
      heroCtaBtn.textContent = audience.heroCta;
    }

    // Pain points
    const painList = document.querySelector(".pain-points-list");
    const painClosing = document.querySelector(".pain-closing");
    if (painList && Array.isArray(audience.painPoints) && audience.painPoints.length > 0) {
      painList.innerHTML = audience.painPoints
        .map((pt) => `<li><span class="pain-check">✦</span><span>${pt}</span></li>`)
        .join("");
    }
    if (painClosing && audience.painClosing) {
      painClosing.textContent = audience.painClosing;
    }

    // Update text inside existing discovery cards without replacing <img> elements
    const discoveryCards = document.querySelectorAll("#discoveriesGrid .art-card");
    if (Array.isArray(audience.discoveries) && discoveryCards.length > 0) {
      audience.discoveries.slice(0, discoveryCards.length).forEach((item, idx) => {
        if (!item) return;
        const card = discoveryCards[idx];
        const badgeEl = card.querySelector(".day-float-badge");
        const titleEl = card.querySelector(".art-card-body h3");
        const descEl = card.querySelector(".art-card-body p");
        const imgEl = card.querySelector(".art-img");

        if (badgeEl && item.badge) badgeEl.textContent = item.badge;
        if (titleEl && item.title) titleEl.textContent = item.title;
        if (descEl && (item.desc || item.description)) {
          descEl.textContent = item.desc || item.description;
        }
        if (imgEl && !imgEl.getAttribute("src")) {
          imgEl.setAttribute("src", item.img || item.image || `assets/discovery-${idx + 1}.png`);
        }
      });
    }

    // Outcomes & Why Different
    const outcomesTitle = document.querySelector(".outcomes-box .section-title");
    const outcomesList = document.querySelector(".outcomes-list");
    const outcomesNote = document.querySelector(".outcomes-note");
    const differentPara = document.querySelector(".different-box > div:first-child p");
    const whoPara = document.querySelector(".who-box p");

    if (outcomesTitle && audience.outcomesHeading) outcomesTitle.textContent = audience.outcomesHeading;
    if (outcomesList && Array.isArray(audience.outcomes) && audience.outcomes.length > 0) {
      outcomesList.innerHTML = audience.outcomes
        .map((item) => `<li><span class="outcome-dot">✓</span><span>${item}</span></li>`)
        .join("");
    }
    if (outcomesNote && audience.outcomesNote) outcomesNote.textContent = audience.outcomesNote;
    if (differentPara && audience.differentText) differentPara.textContent = audience.differentText;
    if (whoPara && audience.whoShouldAttend) whoPara.textContent = audience.whoShouldAttend;

    // FAQs
    const faqList = document.querySelector(".faq-list");
    if (faqList && Array.isArray(audience.faqs) && audience.faqs.length > 0) {
      faqList.innerHTML = audience.faqs
        .map(
          (faq) => `
          <div class="faq-item">
            <button type="button" class="faq-trigger" aria-expanded="false">
              <span>${faq.q}</span>
              <span class="faq-plus">+</span>
            </button>
            <div class="faq-body">
              <div class="faq-body-inner">${faq.a}</div>
            </div>
          </div>
        `
        )
        .join("");
    }

    // Final CTA Banner
    const finalHeading = document.querySelector(".final-cta-banner h2");
    const finalSub = document.querySelector(".final-cta-banner p");
    if (finalHeading && audience.finalHeading) finalHeading.textContent = audience.finalHeading;
    if (finalSub && audience.finalSub) finalSub.textContent = audience.finalSub;
  }

  /* ------------------------------------------------------
     5. 10-DAY BLUEPRINT VAULT SWITCHER
     ------------------------------------------------------ */
  const defaultDays = [
    { day: 1, tag: "Days 1–5 · Discover Who You Are", short: "Driving Force", title: "Day 1 — Discover your driving force", desc: "Uncover the core inner motivation that energises your best work and keeps you moving forward." },
    { day: 2, tag: "Days 1–5 · Discover Who You Are", short: "Flow & Genius", title: "Day 2 — Unlock your flow state and zone of genius", desc: "Identify the activities where time disappears and your natural talent performs effortlessly." },
    { day: 3, tag: "Days 1–5 · Discover Who You Are", short: "Core Values", title: "Day 3 — Define your non-negotiable core values", desc: "Clarify what matters most so your career choices feel authentic rather than borrowed." },
    { day: 4, tag: "Days 1–5 · Discover Who You Are", short: "Personality Fit", title: "Day 4 — Map your personality and work style", desc: "See which environments, teams, and problem types help you thrive long-term." },
    { day: 5, tag: "Days 1–5 · Discover Who You Are", short: "Strengths Audit", title: "Day 5 — Audit your hidden strengths and signals", desc: "Connect everyday wins and feedback into a clear picture of what you do well." },
    { day: 6, tag: "Days 6–8 · Align Purpose & Direction", short: "Purpose Bridge", title: "Day 6 — Bridge your strengths with real-world problems", desc: "See how your natural gifts translate into meaningful paths and roles." },
    { day: 7, tag: "Days 6–8 · Align Purpose & Direction", short: "Career Options", title: "Day 7 — Filter high-fit career directions", desc: "Narrow noisy options down to paths that match your curiosity, lifestyle, and growth goals." },
    { day: 8, tag: "Days 6–8 · Align Purpose & Direction", short: "Life Vision", title: "Day 8 — Shape your 3-to-5-year life vision", desc: "Align your career choice with the kind of day-to-day life and freedom you want." },
    { day: 9, tag: "Days 9–10 · Build Your Roadmap", short: "No. 1 Blueprint", title: "Day 9 — Lock in your No. 1 career blueprint", desc: "Commit to a clear primary direction with confidence instead of second-guessing." },
    { day: 10, tag: "Days 9–10 · Build Your Roadmap", short: "Action Roadmap", title: "Day 10 — Build your 30-day action roadmap", desc: "Turn clarity into concrete weekly steps, skills to explore, and milestones to start right away." }
  ];

  const daysList =
    audience && Array.isArray(audience.days) && audience.days.length === 10
      ? audience.days
      : defaultDays;

  const pillsGrid = document.getElementById("secretPillsGrid");
  const stageBadge = document.getElementById("stageDayBadge");
  const stageTag = document.getElementById("stageTag");
  const stageTitle = document.getElementById("stageTitle");
  const stageDesc = document.getElementById("stageDesc");
  const stageFill = document.getElementById("stageProgressFill");
  const prevBtn = document.getElementById("prevDayBtn");
  const nextBtn = document.getElementById("nextDayBtn");
  const stageNext = document.getElementById("stageNextCta");

  let currentDayIdx = 0;

  const showDay = (idx) => {
    const safeIdx = ((idx % daysList.length) + daysList.length) % daysList.length;
    currentDayIdx = safeIdx;
    const d = daysList[safeIdx] || defaultDays[safeIdx];
    const num = d.day || safeIdx + 1;
    const tagText = d.phase || d.tag;

    if (stageBadge) stageBadge.textContent = `DAY ${String(num).padStart(2, "0")} OF 10`;
    if (stageTag && tagText) stageTag.textContent = tagText;
    if (stageTitle && d.title) stageTitle.textContent = d.title;
    if (stageDesc && d.desc) stageDesc.textContent = d.desc;
    if (stageFill) stageFill.style.width = `${((safeIdx + 1) / daysList.length) * 100}%`;

    if (pillsGrid) {
      pillsGrid.querySelectorAll(".secret-pill-btn").forEach((btn, i) => {
        const active = i === safeIdx;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
    }
  };

  if (pillsGrid) {
    pillsGrid.innerHTML = daysList
      .map((d, i) => {
        const num = String((d && d.day) || i + 1).padStart(2, "0");
        const label = (d && d.short) || `Day ${num}`;
        return `
          <button type="button" class="secret-pill-btn ${i === 0 ? "is-active" : ""}" aria-pressed="${i === 0}">
            <span class="pill-num">D${num}</span>
            <span class="pill-short">${label}</span>
          </button>
        `;
      })
      .join("");

    pillsGrid.querySelectorAll(".secret-pill-btn").forEach((btn, i) => {
      btn.addEventListener("click", () => showDay(i));
    });
  }

  prevBtn?.addEventListener("click", () => showDay(currentDayIdx - 1));
  nextBtn?.addEventListener("click", () => showDay(currentDayIdx + 1));
  stageNext?.addEventListener("click", () => showDay(currentDayIdx + 1));

  if (stageBadge || stageTitle) showDay(0);

  /* ------------------------------------------------------
     6. FAQ ACCORDION
     ------------------------------------------------------ */
  document.querySelectorAll(".faq-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const panel = item?.querySelector(".faq-body");
      if (!item || !panel) return;

      const open = item.classList.contains("is-open");
      item.classList.toggle("is-open", !open);
      btn.setAttribute("aria-expanded", String(!open));
      panel.style.maxHeight = !open ? `${panel.scrollHeight}px` : "0px";
    });
  });

  /* ------------------------------------------------------
     7. REGISTRATION MODAL (GOOGLE SHEETS + WHATSAPP REDIRECT)
     ------------------------------------------------------ */
  const registerModal = document.getElementById("registerModal");
  const registerForm = document.getElementById("registerForm");
  const registerSuccess = document.getElementById("registerSuccess");
  const resetRegisterBtn = document.getElementById("resetRegisterBtn");
  const openModalBtns = document.querySelectorAll(".open-modal-btn");
  const closeModalBtns = document.querySelectorAll(
    "#closeModalBtn, .modal-close, .close-modal-btn, #closeRegisterModal"
  );

  let resetTimer = null;
  let redirectTimer = null;

  const resetModalState = () => {
    if (redirectTimer) {
      clearTimeout(redirectTimer);
      redirectTimer = null;
    }
    if (registerForm) {
      registerForm.reset();
      registerForm.hidden = false;
      registerForm.style.display = "";
    }
    if (registerSuccess) {
      registerSuccess.hidden = true;
      registerSuccess.style.display = "none";
    }
  };

  const openRegisterModal = () => {
    if (!registerModal) return;
    if (resetTimer) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
    registerModal.classList.add("is-open");
    registerModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeRegisterModal = () => {
    if (!registerModal) return;
    if (redirectTimer) {
      clearTimeout(redirectTimer);
      redirectTimer = null;
    }
    registerModal.classList.remove("is-open");
    registerModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    resetTimer = setTimeout(resetModalState, 220);
  };

  openModalBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openRegisterModal();
    });
  });

  closeModalBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      closeRegisterModal();
    });
  });

  resetRegisterBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    resetModalState();
  });

  registerModal?.addEventListener("click", (e) => {
    if (e.target === registerModal) {
      closeRegisterModal();
    }
  });

  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const submitBtn = registerForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.textContent : "Confirm Free Seat";

      const nameInput = registerForm.querySelector('[name="name"]');
      const emailInput = registerForm.querySelector('[name="email"]');
      const phoneInput = registerForm.querySelector('[name="phone"]');

      const payload = {
        name: nameInput ? nameInput.value.trim() : "",
        email: emailInput ? emailInput.value.trim() : "",
        phone: phoneInput ? phoneInput.value.trim() : "",
        audience: audienceKey,
        pageUrl: window.location.href,
      };

      const whatsappUrl =
        typeof WORKSHOP_CONFIG !== "undefined" && WORKSHOP_CONFIG.whatsappGroupUrl
          ? WORKSHOP_CONFIG.whatsappGroupUrl.trim()
          : "";

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Reserving...";
      }

      try {
        await fetch(REGISTER_ENDPOINT, {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "text/plain;charset=utf-8",
          },
          body: JSON.stringify(payload),
        });

        registerForm.hidden = true;
        registerForm.style.display = "none";
        if (registerSuccess) {
          registerSuccess.hidden = false;
          registerSuccess.style.display = "block";
        }

        const whatsappBtn = document.getElementById("whatsappJoinBtn");
        if (whatsappBtn && whatsappUrl) {
          whatsappBtn.href = whatsappUrl;
        }

        if (whatsappUrl) {
          redirectTimer = setTimeout(() => {
            window.location.href = whatsappUrl;
          }, 1500);
        }
      } catch (err) {
        console.error("Registration submission failed:", err);
        alert("Unable to submit right now. Please check your connection and try again.");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  }

  /* ------------------------------------------------------
     8. STORY CARDS — CINEMA VIDEO LIGHTBOX PLAYER
     ------------------------------------------------------ */
  const videoModal = document.getElementById("videoModal");
  const videoModalPlayer = document.getElementById("videoModalPlayer");
  const videoModalTitle = document.getElementById("videoModalTitle");
  const videoModalSub = document.getElementById("videoModalSub");
  const closeVideoModalBtn = document.getElementById("closeVideoModal");
  const storyCards = document.querySelectorAll(".story-card");

  const openVideoModal = (src, title, sub) => {
    if (!videoModal || !videoModalPlayer || !src) return;

    if (videoModalTitle) videoModalTitle.textContent = title || "Transformation Story";
    if (videoModalSub) videoModalSub.textContent = sub || "";

    videoModalPlayer.pause();
    videoModalPlayer.src = src;
    videoModalPlayer.load();

    videoModal.classList.add("is-open");
    videoModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    videoModalPlayer.play().catch((err) => {
      console.error("Video playback failed:", err);
    });
  };

  const closeVideoModal = () => {
    if (!videoModal || !videoModalPlayer) return;

    videoModalPlayer.pause();
    videoModalPlayer.removeAttribute("src");
    videoModalPlayer.load();

    videoModal.classList.remove("is-open");
    videoModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  storyCards.forEach((card) => {
    card.addEventListener("click", () => {
      const previewVideo = card.querySelector(".story-preview-video");
      const previewSrc = previewVideo?.getAttribute("src") || "";
      // Always pull the exact working video source from the preview card (stripped of #t=...)
      const cleanSrc = previewSrc ? previewSrc.split("#")[0] : card.dataset.videoSrc;

      const title =
        card.dataset.videoTitle ||
        card.querySelector(".story-card-overlay strong")?.textContent?.trim() ||
        "Transformation Story";
      const sub =
        card.dataset.videoSub ||
        card.querySelector(".story-card-overlay span")?.textContent?.trim() ||
        "";

      openVideoModal(cleanSrc, title, sub);
    });
  });

  closeVideoModalBtn?.addEventListener("click", closeVideoModal);

  videoModal?.addEventListener("click", (e) => {
    if (e.target === videoModal) {
      closeVideoModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (videoModal?.classList.contains("is-open")) {
        closeVideoModal();
      } else if (registerModal?.classList.contains("is-open")) {
        closeRegisterModal();
      }
    }
  });

  /* ------------------------------------------------------
     9. STORY SLIDER CONTROLS (ARROWS ONLY)
     ------------------------------------------------------ */
  const track = document.getElementById("testimonialsTrack");
  const prevTestimonialBtn = document.getElementById("prevTestimonialBtn");
  const nextTestimonialBtn = document.getElementById("nextTestimonialBtn");

  if (track) {
    const slideCards = Array.from(track.querySelectorAll(".story-card"));

    const getStepWidth = () => {
      if (slideCards.length === 0) return 280;
      const style = window.getComputedStyle(track);
      const gap = parseFloat(style.columnGap || style.gap) || 20;
      return slideCards[0].getBoundingClientRect().width + gap;
    };

    const syncSliderUI = () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (prevTestimonialBtn) prevTestimonialBtn.disabled = track.scrollLeft <= 4;
      if (nextTestimonialBtn) nextTestimonialBtn.disabled = track.scrollLeft >= maxScroll - 4;
    };

    prevTestimonialBtn?.addEventListener("click", () => {
      track.scrollBy({ left: -getStepWidth(), behavior: "smooth" });
    });

    nextTestimonialBtn?.addEventListener("click", () => {
      track.scrollBy({ left: getStepWidth(), behavior: "smooth" });
    });

    track.addEventListener("scroll", syncSliderUI, { passive: true });
    window.addEventListener("resize", syncSliderUI);
    syncSliderUI();
  }
});