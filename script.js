{\rtf1\ansi\ansicpg1252\cocoartf2908
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;}
{\colortbl;\red255\green255\blue255;}
{\*\expandedcolortbl;;}
\paperw11900\paperh16840\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\pard\tx720\tx1440\tx2160\tx2880\tx3600\tx4320\tx5040\tx5760\tx6480\tx7200\tx7920\tx8640\pardirnatural\partightenfactor0

\f0\fs24 \cf0 let allTributes = [];\
let activeCategory = 'All';\
\
const tributesGrid = document.getElementById('tributesGrid');\
const galleryGrid = document.getElementById('galleryGrid');\
const searchInput = document.getElementById('searchInput');\
const filterButtons = document.querySelectorAll('.filter-btn');\
\
// Load Tributes\
fetch('data/tributes.json')\
  .then((res) => res.json())\
  .then((data) => \{\
    allTributes = data;\
    renderTributes();\
  \})\
  .catch(() => \{\
    tributesGrid.innerHTML = '<p>Unable to load tributes right now.</p>';\
  \});\
\
function renderTributes() \{\
  const query = searchInput.value.trim().toLowerCase();\
  const filtered = allTributes.filter((item) => \{\
    const matchCategory = activeCategory === 'All' || item.category === activeCategory;\
    const matchSearch =\
      item.name.toLowerCase().includes(query) ||\
      item.role.toLowerCase().includes(query) ||\
      item.message.toLowerCase().includes(query);\
    return matchCategory && matchSearch;\
  \});\
\
  if (filtered.length === 0) \{\
    tributesGrid.innerHTML = '<p>No matching tributes found.</p>';\
    return;\
  \}\
\
  tributesGrid.innerHTML = filtered\
    .map(\
      (item) => `\
      <article class="tribute-card">\
        <p>\'93$\{item.message\}\'94</p>\
        <div class="tribute-meta">\
          <div class="tribute-author">$\{item.name\}</div>\
          <div class="tribute-role">$\{item.role\} \'95 $\{item.category\}</div>\
        </div>\
      </article>\
    `\
    )\
    .join('');\
\}\
\
filterButtons.forEach((btn) => \{\
  btn.addEventListener('click', () => \{\
    filterButtons.forEach((b) => b.classList.remove('active'));\
    btn.classList.add('active');\
    activeCategory = btn.dataset.category;\
    renderTributes();\
  \});\
\});\
\
searchInput.addEventListener('input', renderTributes);\
\
// Load Gallery\
fetch('data/gallery.json')\
  .then((res) => res.json())\
  .then((photos) => \{\
    galleryGrid.innerHTML = photos\
      .map(\
        (photo) => `\
        <figure class="gallery-item" data-src="$\{photo.src\}" data-caption="$\{photo.caption\}">\
          <img src="$\{photo.src\}" alt="$\{photo.caption\}" loading="lazy" />\
          <figcaption>$\{photo.caption\}</figcaption>\
        </figure>\
      `\
      )\
      .join('');\
\
    document.querySelectorAll('.gallery-item').forEach((item) => \{\
      item.addEventListener('click', () => \{\
        document.getElementById('lightboxImg').src = item.dataset.src;\
        document.getElementById('lightboxCaption').textContent = item.dataset.caption;\
        document.getElementById('lightbox').classList.add('open');\
      \});\
    \});\
  \})\
  .catch(() => \{\
    galleryGrid.innerHTML = '<p>Gallery photos will appear here soon.</p>';\
  \});\
\
// Lightbox close\
const lightbox = document.getElementById('lightbox');\
document.getElementById('lightboxClose').addEventListener('click', () => \{\
  lightbox.classList.remove('open');\
\});\
lightbox.addEventListener('click', (e) => \{\
  if (e.target === lightbox) lightbox.classList.remove('open');\
\});}