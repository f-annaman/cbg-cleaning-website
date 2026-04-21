// ===== NAV SCROLL =====
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 30);
});

// ===== MOBILE MENU =====
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
burger.addEventListener('click', () => {
  burger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});
function closeMenu() {
  burger.classList.remove('open');
  mobileMenu.classList.remove('open');
}

// ===== QUOTE FORM SERVICE OPTIONS =====
document.querySelectorAll('#serviceOptions .option-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('#serviceOptions .option-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
  });
});

function preselect(serviceValue) {
  setTimeout(() => {
    document.querySelectorAll('#serviceOptions .option-card').forEach(card => {
      const radio = card.querySelector('input[type="radio"]');
      const match = card.dataset.val === serviceValue;
      card.classList.toggle('selected', match);
      radio.checked = match;
    });
    document.getElementById('quote').scrollIntoView({ behavior: 'smooth' });
  }, 100);
}

// ===== QUOTE FORM SUBMISSION =====
const quoteForm = document.getElementById('quoteForm');
const successEl = document.getElementById('formSuccess');

quoteForm.addEventListener('submit', (e) => {
  e.preventDefault();
  let valid = true;

  quoteForm.querySelectorAll('.error').forEach(el => el.classList.remove('error'));

  ['name', 'email', 'postcode'].forEach(id => {
    const el = document.getElementById(id);
    if (!el.value.trim()) { el.classList.add('error'); valid = false; }
  });

  const emailEl = document.getElementById('email');
  if (emailEl.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value)) {
    emailEl.classList.add('error'); valid = false;
  }

  const serviceSelected = quoteForm.querySelector('input[name="service"]:checked');
  const serviceOptionsEl = document.getElementById('serviceOptions');
  if (!serviceSelected) {
    serviceOptionsEl.style.outline = '2px solid #ef4444';
    serviceOptionsEl.style.borderRadius = '10px';
    valid = false;
  } else {
    serviceOptionsEl.style.outline = '';
  }

  if (!valid) return;

  const submitBtn = quoteForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.querySelector('.btn-text').textContent = 'Sending…';

  // TODO: replace with real API call when backend is ready
  setTimeout(() => {
    quoteForm.style.display = 'none';
    successEl.classList.add('show');
    successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 900);
});

quoteForm.querySelectorAll('input, select, textarea').forEach(el => {
  el.addEventListener('input', () => el.classList.remove('error'));
});

// ===== STAR RATING PICKER =====
const starEls = document.querySelectorAll('#starPicker .star');
const ratingInput = document.getElementById('rv-rating');

starEls.forEach(star => {
  star.addEventListener('mouseenter', () => {
    const val = +star.dataset.val;
    starEls.forEach(s => s.classList.toggle('active', +s.dataset.val <= val));
  });
  star.addEventListener('click', () => {
    ratingInput.value = star.dataset.val;
    starEls.forEach(s => s.classList.toggle('active', +s.dataset.val <= +star.dataset.val));
  });
});
document.getElementById('starPicker').addEventListener('mouseleave', () => {
  const selected = ratingInput.value;
  starEls.forEach(s => s.classList.toggle('active', !!selected && +s.dataset.val <= +selected));
});

// ===== REVIEW PHOTO UPLOAD =====
const photoInput = document.getElementById('rv-photo');
const photoPreviews = document.getElementById('photoPreviews');
const uploadPrompt = document.getElementById('uploadPrompt');
const photoUploadZone = document.getElementById('photoUploadZone');
let uploadedDataURLs = [];

photoInput.addEventListener('change', () => handleFiles(photoInput.files));

photoUploadZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  photoUploadZone.classList.add('drag-over');
});
photoUploadZone.addEventListener('dragleave', () => photoUploadZone.classList.remove('drag-over'));
photoUploadZone.addEventListener('drop', (e) => {
  e.preventDefault();
  photoUploadZone.classList.remove('drag-over');
  handleFiles(e.dataTransfer.files);
});

function handleFiles(files) {
  Array.from(files).forEach(file => {
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataURL = ev.target.result;
      const idx = uploadedDataURLs.length;
      uploadedDataURLs.push(dataURL);

      const item = document.createElement('div');
      item.className = 'photo-preview-item';
      item.dataset.idx = idx;
      item.innerHTML = `
        <img src="${dataURL}" alt="preview" />
        <button class="photo-preview-remove" type="button">✕</button>
      `;
      item.querySelector('.photo-preview-remove').addEventListener('click', () => {
        uploadedDataURLs.splice(+item.dataset.idx, 1);
        item.remove();
        if (photoPreviews.children.length === 0) uploadPrompt.style.display = 'flex';
      });
      photoPreviews.appendChild(item);
      uploadPrompt.style.display = 'none';
    };
    reader.readAsDataURL(file);
  });
}

// ===== REVIEWS — localStorage persistence =====
// NOTE: reviews are stored per-browser until the API is connected.
// Once you provide the API endpoint, swap loadReviews/saveReview to fetch() calls.

const REVIEWS_KEY = 'cbg_reviews';

function loadReviews() {
  try { return JSON.parse(localStorage.getItem(REVIEWS_KEY)) || []; }
  catch { return []; }
}

function saveReview(review) {
  const reviews = loadReviews();
  reviews.unshift(review);
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
}

function renderReviews() {
  const reviews = loadReviews();
  const grid = document.getElementById('reviewsGrid');
  const emptyState = document.getElementById('reviewsEmpty');

  grid.innerHTML = '';

  if (reviews.length === 0) {
    emptyState.style.display = 'flex';
    return;
  }

  emptyState.style.display = 'none';
  reviews.forEach(r => grid.appendChild(buildReviewCard(r)));
}

function buildReviewCard(r) {
  const filledStars = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
  const initials = r.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const photoHTML = (r.photos || [])
    .map(src => `<img class="review-photo" src="${src}" alt="Review photo" />`)
    .join('');

  const card = document.createElement('div');
  card.className = 'review-card animate';
  card.innerHTML = `
    <div class="review-stars">${filledStars}</div>
    <p class="review-text">${r.text}</p>
    ${photoHTML}
    <div class="review-footer">
      <div class="review-avatar">${initials}</div>
      <div>
        <strong>${r.name}</strong>
        <span>${r.service || 'CBG Customer'}</span>
      </div>
    </div>
  `;
  return card;
}

// ===== REVIEW FORM SUBMIT =====
document.getElementById('reviewForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name    = document.getElementById('rv-name').value.trim();
  const text    = document.getElementById('rv-text').value.trim();
  const rating  = +document.getElementById('rv-rating').value;
  const service = document.getElementById('rv-service').value;

  if (!name || !text || !rating) return;

  const review = {
    name,
    text,
    rating,
    service,
    photos: [...uploadedDataURLs],
    date: new Date().toISOString(),
  };

  saveReview(review);
  renderReviews();

  // Reset form
  document.getElementById('reviewForm').reset();
  ratingInput.value = '';
  starEls.forEach(s => s.classList.remove('active'));
  photoPreviews.innerHTML = '';
  uploadPrompt.style.display = 'flex';
  uploadedDataURLs = [];

  document.getElementById('reviewsGrid').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// ===== SCROLL ANIMATIONS =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('animate');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.service-card, .feature, .visual-card').forEach(el => {
  observer.observe(el);
});

// ===== DATE PICKER MIN =====
const dateInput = document.getElementById('date');
if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

// ===== INIT =====
renderReviews();
