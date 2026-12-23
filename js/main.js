document.addEventListener("DOMContentLoaded", () => {
  // First-visit glass foam, squeegee wipe, crystal shine & unblur reveal
  const rootEl = document.documentElement;
  const introEl = document.getElementById("crystal-intro");
  const bubblesContainer = document.getElementById("intro-bubbles");
  const skipBtn = document.getElementById("intro-skip");

  if (rootEl.classList.contains("intro-active") && introEl) {
    if (bubblesContainer) {
      const bubbleSpecs = [
        [6, 12, 34], [14, 24, 22], [22, 8, 46], [31, 18, 28], [42, 10, 38],
        [52, 22, 26], [63, 9, 44], [74, 20, 32], [85, 11, 40], [92, 25, 24],
        [9, 42, 42], [19, 54, 26], [28, 38, 36], [39, 50, 20], [49, 40, 48],
        [60, 56, 30], [71, 44, 38], [81, 52, 24], [90, 41, 42], [12, 72, 36],
        [24, 82, 48], [35, 68, 28], [46, 78, 38], [58, 70, 22], [68, 84, 44],
        [79, 74, 32], [89, 82, 38], [16, 91, 24], [44, 92, 30], [73, 93, 26]
      ];
      const frag = document.createDocumentFragment();
      bubbleSpecs.forEach(([left, top, size], idx) => {
        const b = document.createElement("span");
        b.className = "soap-bubble";
        b.style.left = `${left}%`;
        b.style.top = `${top}%`;
        b.style.width = `${size}px`;
        b.style.height = `${size}px`;
        b.style.setProperty("--dur", `${2.2 + (idx % 5) * 0.45}s`);
        b.style.animationDelay = `${(idx % 6) * -0.35}s`;
        frag.appendChild(b);
      });
      bubblesContainer.appendChild(frag);
    }

    let finished = false;
    const timers = [];
    const finishIntro = () => {
      if (finished) return;
      finished = true;
      timers.forEach((id) => clearTimeout(id));
      try {
        localStorage.setItem("cristal_club_intro_v1", "1");
      } catch (e) {}

      rootEl.classList.add("intro-revealing");
      const cleanupTimer = setTimeout(() => {
        rootEl.classList.remove("intro-active", "intro-wiping", "intro-shining", "intro-revealing");
      }, 900);
      timers.push(cleanupTimer);
    };

    timers.push(setTimeout(() => rootEl.classList.add("intro-wiping"), 380));
    timers.push(setTimeout(() => rootEl.classList.add("intro-shining"), 1550));
    timers.push(setTimeout(finishIntro, 2250));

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
