document.addEventListener("DOMContentLoaded", () => {
  // First-visit realistic glass foam, squeegee push physics, crystal shine & unblur reveal
  const rootEl = document.documentElement;
  const introEl = document.getElementById("crystal-intro");
  const introCanvas = document.getElementById("intro-canvas");
  const skipBtn = document.getElementById("intro-skip");

  if (rootEl.classList.contains("intro-active") && introEl && introCanvas) {
    const ctx = introCanvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = window.innerWidth;
    let H = window.innerHeight;
    introCanvas.width = Math.floor(W * dpr);
    introCanvas.height = Math.floor(H * dpr);

    // Deterministic pseudo-random for rich repeatable foam clusters
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const drawBubble = (targetCtx, x, y, r, alphaBoost = 1) => {
      // Translucent soap film interior
      const grad = targetCtx.createRadialGradient(
        x - r * 0.32,
        y - r * 0.32,
        r * 0.08,
        x,
        y,
        r
      );
      grad.addColorStop(0, `rgba(255, 255, 255, ${0.88 * alphaBoost})`);
      grad.addColorStop(0.28, `rgba(240, 250, 255, ${0.28 * alphaBoost})`);
      grad.addColorStop(0.75, `rgba(175, 224, 255, ${0.18 * alphaBoost})`);
      grad.addColorStop(0.93, `rgba(255, 255, 255, ${0.72 * alphaBoost})`);
      grad.addColorStop(1, `rgba(110, 185, 240, ${0.42 * alphaBoost})`);

      targetCtx.beginPath();
      targetCtx.arc(x, y, r, 0, Math.PI * 2);
      targetCtx.fillStyle = grad;
      targetCtx.fill();

      // Crisp specular highlight arc on upper-left
      if (r >= 4) {
        targetCtx.beginPath();
        targetCtx.arc(x, y, r * 0.72, Math.PI * 1.08, Math.PI * 1.52);
        targetCtx.strokeStyle = `rgba(255, 255, 255, ${0.9 * alphaBoost})`;
        targetCtx.lineWidth = Math.max(1, r * 0.14);
        targetCtx.lineCap = "round";
        targetCtx.stroke();
      }
    };

    // Build realistic multi-layered soapy foam onto an offscreen canvas once
    const foamCanvas = document.createElement("canvas");
    foamCanvas.width = Math.floor(W * dpr);
    foamCanvas.height = Math.floor(H * dpr);
    const fctx = foamCanvas.getContext("2d");
    fctx.scale(dpr, dpr);

    // 1. Translucent wet soap film across glass
    const filmGrad = fctx.createLinearGradient(0, 0, 0, H);
    filmGrad.addColorStop(0, "rgba(232, 245, 255, 0.42)");
    filmGrad.addColorStop(0.5, "rgba(216, 238, 255, 0.32)");
    filmGrad.addColorStop(1, "rgba(230, 244, 255, 0.45)");
    fctx.fillStyle = filmGrad;
    fctx.fillRect(0, 0, W, H);

    // 2. Organic frothy suds patches (scrubbed soap streaks across glass)
    const clusterCenters = [];
    for (let c = 0; c < 34; c++) {
      clusterCenters.push({
        x: rand() * W,
        y: rand() * H,
        spread: 45 + rand() * 110,
      });
    }

    for (let i = 0; i < 360; i++) {
      const cl = clusterCenters[i % clusterCenters.length];
      const angle = rand() * Math.PI * 2;
      const dist = rand() * cl.spread;
      const x = cl.x + Math.cos(angle) * dist;
      const y = cl.y + Math.sin(angle) * dist * 0.72;
      const r = 14 + rand() * 44;
      const cloud = fctx.createRadialGradient(x, y, r * 0.1, x, y, r);
      const a = 0.22 + rand() * 0.42;
      cloud.addColorStop(0, `rgba(255, 255, 255, ${a})`);
      cloud.addColorStop(0.55, `rgba(242, 250, 255, ${a * 0.6})`);
      cloud.addColorStop(1, "rgba(255, 255, 255, 0)");
      fctx.fillStyle = cloud;
      fctx.beginPath();
      fctx.arc(x, y, r, 0, Math.PI * 2);
      fctx.fill();
    }

    // 3. Subtle soapy gravity drips
    for (let d = 0; d < 18; d++) {
      const dx = rand() * W;
      const dy = rand() * H * 0.65;
      const len = 60 + rand() * 160;
      const dg = fctx.createLinearGradient(dx, dy, dx, dy + len);
      dg.addColorStop(0, "rgba(255, 255, 255, 0.45)");
      dg.addColorStop(0.7, "rgba(235, 248, 255, 0.22)");
      dg.addColorStop(1, "rgba(255, 255, 255, 0.62)");
      fctx.strokeStyle = dg;
      fctx.lineWidth = 1.5 + rand() * 2.5;
      fctx.lineCap = "round";
      fctx.beginPath();
      fctx.moveTo(dx, dy);
      fctx.lineTo(dx + (rand() - 0.5) * 4, dy + len);
      fctx.stroke();
    }

    // 4. Dense micro-foam & glossy medium/large soap bubbles
    for (let b = 0; b < 460; b++) {
      const cl = clusterCenters[Math.floor(rand() * clusterCenters.length)];
      const nearCluster = rand() < 0.72;
      const x = nearCluster ? cl.x + (rand() - 0.5) * cl.spread * 1.9 : rand() * W;
      const y = nearCluster ? cl.y + (rand() - 0.5) * cl.spread * 1.4 : rand() * H;
      const tier = rand();
      const r = tier < 0.64 ? 1.8 + rand() * 3.4 : tier < 0.92 ? 5.2 + rand() * 6.5 : 12 + rand() * 11;
      drawBubble(fctx, x, y, r, tier < 0.64 ? 0.85 : 0.95);
    }

    // Dynamic bubbles riding along the pushed foam wave
    const waveBubbles = [];
    for (let wb = 0; wb < 95; wb++) {
      waveBubbles.push({
        u: rand(),
        yOff: rand(),
        r: 2.2 + rand() * 9.5,
        phase: rand() * Math.PI * 2,
      });
    }

    const drawPushedFoamWave = (wipeY, now) => {
      if (wipeY <= 0 || wipeY > H + 70) return;
      const collected = Math.min(1, wipeY / (H * 0.45));
      const baseThickness = 14 + collected * 34;
      const lobes = 38;

      // Soft shadow cast by thick pushed foam onto remaining glass
      ctx.save();
      const shadowGrad = ctx.createLinearGradient(0, wipeY, 0, wipeY + baseThickness + 20);
      shadowGrad.addColorStop(0, "rgba(10, 26, 52, 0.2)");
      shadowGrad.addColorStop(1, "rgba(10, 26, 52, 0)");
      ctx.fillStyle = shadowGrad;
      ctx.fillRect(0, wipeY, W, baseThickness + 20);

      // Thick churning white/frothy foam wave directly in front of the squeegee blade
      ctx.beginPath();
      ctx.moveTo(-10, wipeY - 1);
      ctx.lineTo(W + 10, wipeY - 1);
      for (let i = lobes; i >= 0; i--) {
        const x = (i / lobes) * (W + 20) - 10;
        const ripple =
          Math.sin(i * 0.9 + now * 0.012) * (5 + collected * 8) +
          Math.cos(i * 1.7 - now * 0.008) * 4;
        const y = wipeY + baseThickness + ripple;
        ctx.lineTo(x, y);
      }
      ctx.closePath();

      const waveGrad = ctx.createLinearGradient(0, wipeY, 0, wipeY + baseThickness + 12);
      waveGrad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
      waveGrad.addColorStop(0.45, "rgba(244, 251, 255, 0.94)");
      waveGrad.addColorStop(0.85, "rgba(215, 238, 255, 0.84)");
      waveGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = waveGrad;
      ctx.fill();

      // Frothy puffs & rolling soap bubbles churning inside the pushed ridge
      for (let i = 0; i <= 26; i++) {
        const px = (i / 26) * W + Math.sin(i * 2.3 + now * 0.006) * 8;
        const pr = 10 + collected * 12 + (i % 3) * 4;
        const py = wipeY + pr * 0.55 + Math.cos(i + now * 0.01) * 3;
        const puff = ctx.createRadialGradient(px, py, 2, px, py, pr);
        puff.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        puff.addColorStop(0.65, "rgba(236, 248, 255, 0.72)");
        puff.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = puff;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      waveBubbles.forEach((b) => {
        const bx = b.u * W + Math.sin(now * 0.005 + b.phase) * 6;
        const by = wipeY + 3 + b.yOff * (baseThickness * 0.82);
        drawBubble(ctx, bx, by, b.r * (0.7 + collected * 0.45), 1);
      });
      ctx.restore();
    };

    const drawSqueegee = (wipeY) => {
      if (wipeY < -80 || wipeY > H + 85) return;
      ctx.save();

      // Faint wet sheen right above the blade that dries quickly
      const sheenGrad = ctx.createLinearGradient(0, wipeY - 38, 0, wipeY);
      sheenGrad.addColorStop(0, "rgba(180, 232, 255, 0)");
      sheenGrad.addColorStop(1, "rgba(210, 242, 255, 0.24)");
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(0, wipeY - 38, W, 38);

      // Soft blade shadow onto pushed foam
      ctx.fillStyle = "rgba(4, 12, 26, 0.28)";
      ctx.fillRect(0, wipeY - 2, W, 6);

      // Rubber squeegee lip pressing the glass
      const rubberGrad = ctx.createLinearGradient(0, wipeY - 11, 0, wipeY + 1);
      rubberGrad.addColorStop(0, "#0b2548");
      rubberGrad.addColorStop(0.55, "#0d74e6");
      rubberGrad.addColorStop(1, "#061529");
      ctx.fillStyle = rubberGrad;
      ctx.fillRect(0, wipeY - 10, W, 11);

      // Anodized metal channel bar
      const barGrad = ctx.createLinearGradient(0, wipeY - 22, 0, wipeY - 10);
      barGrad.addColorStop(0, "#dbe8f8");
      barGrad.addColorStop(0.25, "#193561");
      barGrad.addColorStop(0.75, "#0a172e");
      barGrad.addColorStop(1, "#f5b700");
      ctx.fillStyle = barGrad;
      ctx.fillRect(0, wipeY - 22, W, 12);

      // Center clamp & ergonomic handle
      const cx = W / 2;
      ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 4;

      // Handle grip extending upward
      ctx.fillStyle = "#0b1a33";
      ctx.strokeStyle = "#f5b700";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - 17, wipeY - 72, 34, 52, [12, 12, 3, 3]);
      ctx.fill();
      ctx.stroke();

      // Metal clamp bracket with two gold rivets
      ctx.shadowBlur = 6;
      ctx.fillStyle = "#162d54";
      ctx.beginPath();
      ctx.roundRect(cx - 46, wipeY - 26, 92, 16, 4);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = "#f5b700";
      ctx.beginPath();
      ctx.arc(cx - 26, wipeY - 18, 3, 0, Math.PI * 2);
      ctx.arc(cx + 26, wipeY - 18, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    let finished = false;
    let rafId = 0;
    const timers = [];
    const startTime = performance.now();
    const foamHoldMs = 460;
    const wipeDurationMs = 1450;

    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const renderFrame = (now) => {
      if (finished) return;
      const elapsed = now - startTime;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      if (elapsed < foamHoldMs) {
        // Show full realistic soapy foam covering the blurred glass
        ctx.drawImage(foamCanvas, 0, 0, W, H);
        // Gently drifting top-layer highlight bubbles
        waveBubbles.slice(0, 20).forEach((b, i) => {
          const bx = b.u * W;
          const by = ((i * 53) % (H * 0.85)) + Math.sin(now * 0.004 + b.phase) * 3;
          drawBubble(ctx, bx, by, b.r * 0.85, 0.75);
        });
      } else {
        const wipeProgress = Math.min(1, (elapsed - foamHoldMs) / wipeDurationMs);
        const eased = easeInOutCubic(wipeProgress);
        const wipeY = -40 + eased * (H + 125);

        // Draw only the un-wiped foam below wipeY
        const clipStart = Math.max(0, Math.min(H, wipeY));
        if (clipStart < H) {
          const sy = Math.floor(clipStart * dpr);
          const sh = foamCanvas.height - sy;
          if (sh > 0) {
            ctx.drawImage(foamCanvas, 0, sy, foamCanvas.width, sh, 0, clipStart, W, H - clipStart);
          }
        }

        // Draw rolling foam wave pushed directly in front of the squeegee blade
        drawPushedFoamWave(wipeY, now);
        // Draw realistic squeegee wiping down
        drawSqueegee(wipeY);
      }

      if (elapsed < foamHoldMs + wipeDurationMs + 120) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    const finishIntro = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(rafId);
      timers.forEach((id) => clearTimeout(id));
      try {
        localStorage.setItem("cristal_club_intro_v1", "1");
      } catch (e) {}

      rootEl.classList.add("intro-revealing");
      const cleanupTimer = setTimeout(() => {
        rootEl.classList.remove("intro-active", "intro-shining", "intro-revealing");
      }, 900);
      timers.push(cleanupTimer);
    };

    timers.push(setTimeout(() => rootEl.classList.add("intro-shining"), foamHoldMs + wipeDurationMs - 90));
    timers.push(setTimeout(finishIntro, foamHoldMs + wipeDurationMs + 680));

    if (skipBtn) {
      skipBtn.addEventListener("click", finishIntro);
    }
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape" && rootEl.classList.contains("intro-active")) {
          finishIntro();
        }
      },
      { once: true }
    );
  }

  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      navLinks.classList.toggle("is-open");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Gallery category filters
  const filterButtons = document.querySelectorAll(".filter-btn");
  const galleryItems = document.querySelectorAll(".gallery-item");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      galleryItems.forEach((item) => {
        const categories = (item.dataset.category || "").split(/\s+/);
        const match = filter === "all" || categories.includes(filter);
        item.classList.toggle("is-hidden", !match);
      });
    });
  });

  // Lightbox preview
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    if (lightboxImg) lightboxImg.src = "";
  };

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      const img = item.querySelector("img");
      if (!lightbox || !lightboxImg || !img) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      if (lightboxCaption) {
        lightboxCaption.textContent = item.dataset.caption || img.alt;
      }
      lightbox.hidden = false;
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  // Pre-select plan in quote form when clicking plan CTA
  const planSelect = document.getElementById("q-plan");
  document.querySelectorAll(".select-plan").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (planSelect && btn.dataset.plan) {
        planSelect.value = btn.dataset.plan;
      }
    });
  });

  // WhatsApp quote builder
  const quoteForm = document.getElementById("quote-form");
  if (quoteForm) {
    quoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("q-name").value.trim();
      const service = document.getElementById("q-service").value;
      const plan = document.getElementById("q-plan").value;
      const zone = document.getElementById("q-zone").value.trim() || "Villa Carlos Paz";
      const phone = document.getElementById("q-contact").value;
      const notes = document.getElementById("q-notes").value.trim();

      const lines = [
        `Hola! Te escribo desde la web de *Cristal Club*.`,
        `*Nombre / Empresa:* ${name}`,
        `*Servicio:* ${service}`,
        `*Etapa / Modalidad:* ${plan}`,
        `*Zona:* ${zone}`,
      ];
      if (notes) {
        lines.push(`*Detalles:* ${notes}`);
      }

      const url = `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }
});
