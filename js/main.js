document.addEventListener("DOMContentLoaded", () => {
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
        `*Modalidad:* ${plan}`,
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
