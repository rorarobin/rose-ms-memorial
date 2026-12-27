const tributesGrid = document.getElementById("tributesGrid");
const galleryGrid = document.getElementById("galleryGrid");
const filterButtons = document.querySelectorAll(".filter-btn");
const searchInput = document.getElementById("searchInput");

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");

let allTributes = [];
let activeCategory = "All";
let searchQuery = "";

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isSafeUrl(url = "") {
  const trimmed = String(url).trim();
  return (
    trimmed.startsWith("assets/") ||
    trimmed.startsWith("./assets/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  );
}

function renderTributes() {
  if (!tributesGrid) return;

  const filtered = allTributes.filter((item) => {
    const matchesCategory =
      activeCategory === "All" ||
      (item.category || "").toLowerCase() === activeCategory.toLowerCase();

    const haystack = [item.name, item.role, item.category, item.message]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch = !searchQuery || haystack.includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    tributesGrid.innerHTML =
      '<p class="center" style="grid-column: 1 / -1;">No tributes match this filter yet.</p>';
    return;
  }

  tributesGrid.innerHTML = filtered
    .map((item) => {
      const hasFile = item.file && isSafeUrl(item.file);
      const docLink = hasFile
        ? `<a class="doc-link" href="${escapeHtml(item.file)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.fileLabel || "Open Document")}</a>`
        : "";

      return `
        <article class="tribute-card">
          <span class="tag">${escapeHtml(item.category || "Tribute")}</span>
          <h3>${escapeHtml(item.name || "Anonymous")}</h3>
          ${item.role ? `<p class="role">${escapeHtml(item.role)}</p>` : ""}
          <p class="excerpt">${escapeHtml(item.message || "")}</p>
          ${docLink}
        </article>
      `;
    })
    .join("");
}

function renderGallery(items = []) {
  if (!galleryGrid) return;

  if (!Array.isArray(items) || items.length === 0) {
    galleryGrid.innerHTML = "<p>Gallery photos will appear here soon.</p>";
    return;
  }

  galleryGrid.innerHTML = "";

  items.forEach((item) => {
    if (!item.src || !isSafeUrl(item.src)) return;

    const card = document.createElement("figure");
    card.className = "gallery-item";

    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.caption || "Memorial photograph";
    img.loading = "lazy";

    card.appendChild(img);

    if (item.caption) {
      const caption = document.createElement("figcaption");
      caption.className = "gallery-caption";
      caption.textContent = item.caption;
      card.appendChild(caption);
    }

    card.addEventListener("click", () => openLightbox(item.src, item.caption || ""));
    galleryGrid.appendChild(card);
  });
}

function openLightbox(src, caption) {
  if (!lightbox || !lightboxImg) return;
  lightboxImg.src = src;
  lightboxImg.alt = caption || "Memorial photograph";
  if (lightboxCaption) lightboxCaption.textContent = caption;
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  if (lightboxImg) lightboxImg.src = "";
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category || "All";
    renderTributes();
  });
});

if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderTributes();
  });
}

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

async function loadData() {
  try {
    const res = await fetch("data/tributes.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load tributes.json");
    const data = await res.json();
    allTributes = Array.isArray(data) ? data : [];
  } catch (err) {
    allTributes = [];
    if (tributesGrid) {
      tributesGrid.innerHTML =
        '<p class="center" style="grid-column: 1 / -1;">Unable to load tributes right now.</p>';
    }
  }
  renderTributes();

  try {
    const res = await fetch("data/gallery.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load gallery.json");
    const data = await res.json();
    renderGallery(data);
  } catch (err) {
    renderGallery([]);
  }
}

loadData();
