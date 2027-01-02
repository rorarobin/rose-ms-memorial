document.addEventListener("DOMContentLoaded", () => {
  initRosePetals();
  initMemorialData();
  initLightbox();
});

function initRosePetals() {
  const layer = document.getElementById("petalLayer");
  if (!layer) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const isMobile = window.innerWidth < 768;
  const count = isMobile ? 10 : 18;
  const colors = ["#e8b8c0", "#dfa2ae", "#f2d2d7", "#d48d9b"];

  for (let i = 0; i < count; i += 1) {
    const petal = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    petal.setAttribute("viewBox", "0 0 28 28");
    petal.classList.add("rose-petal");

    const color = colors[i % colors.length];
    const size = Math.round(12 + Math.random() * 14);
    const x = (Math.random() * 100).toFixed(1);
    const duration = (9 + Math.random() * 9).toFixed(1);
    const delay = (-Math.random() * 14).toFixed(1);
    const drift = Math.round((Math.random() * 2 - 1) * 44);
    const opacity = (0.35 + Math.random() * 0.35).toFixed(2);

    petal.style.setProperty("--x", `${x}%`);
    petal.style.setProperty("--size", `${size}px`);
    petal.style.setProperty("--duration", `${duration}s`);
    petal.style.setProperty("--delay", `${delay}s`);
    petal.style.setProperty("--drift", `${drift}px`);
    petal.style.setProperty("--opacity", opacity);

    petal.innerHTML = `
      <path
        fill="${color}"
        d="M14 2C20 5 25 11 23 18C21 23 17 26 14 26C11 26 7 23 5 18C3 11 8 5 14 2Z"
      />
    `;

    layer.appendChild(petal);
  }
}

async function initMemorialData() {
  const tributesGrid = document.getElementById("tributesGrid");
  const galleryGrid = document.getElementById("galleryGrid");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const searchInput = document.getElementById("searchInput");

  let tributes = [];
  let activeCategory = "All";

  const renderTributes = () => {
    if (!tributesGrid) return;
    const query = (searchInput?.value || "").trim().toLowerCase();

    const filtered = tributes.filter((item) => {
      const matchesCat = activeCategory === "All" || item.category === activeCategory;
      const hay = `${item.name || ""} ${item.role || ""} ${item.excerpt || ""}`.toLowerCase();
      return matchesCat && (!query || hay.includes(query));
    });

    if (!filtered.length) {
      tributesGrid.innerHTML = `<p class="center">No matching tributes found.</p>`;
      return;
    }

    tributesGrid.innerHTML = filtered
      .map(
        (item) => `
          <article class="tribute-card">
            <span class="tag">${escapeHtml(item.category || "Memory")}</span>
            <h3>${escapeHtml(item.name || "")}</h3>
            ${item.role ? `<p class="role">${escapeHtml(item.role)}</p>` : ""}
            <p class="excerpt">${escapeHtml(item.excerpt || "")}</p>
            ${
              item.docUrl
                ? `<a class="doc-link" href="${escapeAttr(item.docUrl)}" target="_blank" rel="noopener">Read Full Note</a>`
                : ""
            }
          </article>
        `
      )
      .join("");
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category || "All";
      renderTributes();
    });
  });

  searchInput?.addEventListener("input", renderTributes);

  try {
    const res = await fetch("tributes.json", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      tributes = Array.isArray(data) ? data : data.tributes || [];
    }
  } catch (_) {
    tributes = [];
  }
  renderTributes();

  try {
    const res = await fetch("gallery.json", { cache: "no-store" });
    if (res.ok && galleryGrid) {
      const data = await res.json();
      const items = Array.isArray(data) ? data : data.gallery || [];

      if (items.length) {
        const cardsHtml = items
          .map(
            (photo) => `
              <figure class="gallery-item" data-src="${escapeAttr(photo.src || "")}" data-caption="${escapeAttr(photo.caption || "")}">
                <img src="${escapeAttr(photo.src || "")}" alt="${escapeAttr(photo.caption || "Memorial photo")}" loading="eager" />
                ${photo.caption ? `<figcaption class="gallery-caption">${escapeHtml(photo.caption)}</figcaption>` : ""}
              </figure>
            `
          )
          .join("");

        galleryGrid.innerHTML = `<div class="gallery-track">${cardsHtml}${cardsHtml}</div>`;

        const track = galleryGrid.querySelector(".gallery-track");
        if (track) {
          const duration = Math.max(24, items.length * 4.5);
          track.style.setProperty("--gallery-duration", `${duration}s`);
        }
      }
    }
  } catch (_) {
    // Keep gallery clean if JSON is empty
  }
}

function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const closeBtn = document.getElementById("lightboxClose");
  const galleryGrid = document.getElementById("galleryGrid");

  if (!lightbox || !lightboxImg || !closeBtn) return;

  galleryGrid?.addEventListener("click", (event) => {
    const item = event.target.closest(".gallery-item");
    if (!item) return;
    lightboxImg.src = item.dataset.src || "";
    lightboxImg.alt = item.dataset.caption || "";
    if (lightboxCaption) lightboxCaption.textContent = item.dataset.caption || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  });

  const close = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImg.src = "";
  };

  closeBtn.addEventListener("click", close);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) close();
  });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/'/g, "&#39;");
}
