
const opening = document.querySelector('#opening');
const envelope = document.querySelector('#envelopeWrap');

function updateEnvelope() {
  if (!opening || !envelope) return;
  const travel = Math.max(1, opening.offsetHeight - window.innerHeight);
  const rect = opening.getBoundingClientRect();
  const progress = Math.min(1, Math.max(0, -rect.top / travel));
  envelope.style.setProperty('--open-progress', progress.toFixed(4));
  envelope.style.setProperty('--flap-angle', `${progress * 180}deg`);
  envelope.style.setProperty('--card-rise', `${progress * 34}vh`);
  envelope.style.setProperty('--card-opacity', `${1 - progress * 0.12}`);
  envelope.style.setProperty('--seal-scale', `${1 - progress * 0.18}`);
  envelope.classList.toggle('open', progress > 0.98);
}
window.addEventListener('scroll', updateEnvelope, { passive: true });
window.addEventListener('resize', updateEnvelope);
updateEnvelope();

// Wedding time is 7:00 AM Philippine time (UTC+8).
const weddingTime = new Date('2026-12-27T07:00:00+08:00').getTime();
const pad = n => String(n).padStart(2,'0');
function tick(){
  let diff = weddingTime - Date.now();
  if(diff <= 0){ document.querySelector('.countdown').innerHTML = '<p class="eyebrow">Today is the day. Let the celebration begin!</p>'; return; }
  const days = Math.floor(diff / 86400000); diff %= 86400000;
  const hours = Math.floor(diff / 3600000); diff %= 3600000;
  const minutes = Math.floor(diff / 60000); diff %= 60000;
  const seconds = Math.floor(diff / 1000);
  document.querySelector('#days').textContent = days;
  document.querySelector('#hours').textContent = pad(hours);
  document.querySelector('#minutes').textContent = pad(minutes);
  document.querySelector('#seconds').textContent = pad(seconds);
}
tick(); setInterval(tick,1000);


const revealTargets = document.querySelectorAll(
  '.welcome > .eyebrow, .welcome > h2, .welcome > .body-copy, .couple-feature, ' +
  '.section-heading, .photo, .countdown-section > *, .venue-card, .timeline-stop, ' +
  '.attire-section > *, .attire-guides > *, .party-section > *, .party-list, ' +
  '.guest-guidelines > *, .guideline-card, .thanks-section > *, .gift-content > *, ' +
  '.qr-placeholder, .snap-share-section > *, .save-date-section > *, .save-date-video, ' +
  '.rsvp-section > *, .details-section > *, .venue-grid > *'
);
const revealObserver = ('IntersectionObserver' in window) ? new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' }) : null;

revealTargets.forEach((item, index) => {
  item.classList.add('scroll-reveal');
  item.style.setProperty('--reveal-delay', `${Math.min(index % 5, 4) * 75}ms`);
  if (revealObserver) revealObserver.observe(item);
  else item.classList.add('is-visible');
});


// Fullscreen gallery lightbox: click a photo, navigate with arrows, close with Escape.
(() => {
  const galleryPhotos = Array.from(document.querySelectorAll('.photo-grid .photo img'));
  const lightbox = document.getElementById('photoLightbox');
  if (!galleryPhotos.length || !lightbox) return;

  const viewerImage = lightbox.querySelector('.lightbox-image');
  const counter = lightbox.querySelector('.lightbox-counter');
  const caption = lightbox.querySelector('.lightbox-alt');
  const closeButton = lightbox.querySelector('.lightbox-close');
  const previousButton = lightbox.querySelector('.lightbox-prev');
  const nextButton = lightbox.querySelector('.lightbox-next');
  let currentIndex = 0;
  let previousFocus = null;

  function showPhoto(index) {
    currentIndex = (index + galleryPhotos.length) % galleryPhotos.length;
    const source = galleryPhotos[currentIndex];
    viewerImage.src = source.currentSrc || source.src;
    viewerImage.alt = source.alt || `Wedding photograph ${currentIndex + 1}`;
    counter.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(galleryPhotos.length).padStart(2, '0')}`;
    caption.textContent = source.alt || '';
  }

  function openViewer(index) {
    previousFocus = document.activeElement;
    showPhoto(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-active');
    closeButton.focus();
  }

  function closeViewer() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-active');
    if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
  }

  galleryPhotos.forEach((photo, index) => {
    photo.closest('figure').setAttribute('tabindex', '0');
    photo.closest('figure').setAttribute('role', 'button');
    photo.closest('figure').setAttribute('aria-label', `Open photo ${index + 1} in fullscreen`);
    photo.closest('figure').addEventListener('click', () => openViewer(index));
    photo.closest('figure').addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openViewer(index);
      }
    });
  });

  closeButton.addEventListener('click', closeViewer);
  previousButton.addEventListener('click', () => showPhoto(currentIndex - 1));
  nextButton.addEventListener('click', () => showPhoto(currentIndex + 1));

  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) closeViewer();
  });

  document.addEventListener('keydown', event => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeViewer();
    if (event.key === 'ArrowLeft') showPhoto(currentIndex - 1);
    if (event.key === 'ArrowRight') showPhoto(currentIndex + 1);
  });
})();


// Attire guide viewer: uses the same fullscreen presentation as the photo album.
(() => {
  const links = Array.from(document.querySelectorAll('.attire-guide-link'));
  const lightbox = document.getElementById('attireLightbox');
  if (!links.length || !lightbox) return;

  const image = lightbox.querySelector('.lightbox-image');
  const counter = lightbox.querySelector('.lightbox-counter');
  const caption = lightbox.querySelector('.lightbox-alt');
  const closeButton = lightbox.querySelector('.lightbox-close');
  const previousButton = lightbox.querySelector('.lightbox-prev');
  const nextButton = lightbox.querySelector('.lightbox-next');
  let index = 0;
  let previousFocus = null;

  function showGuide(nextIndex) {
    index = (nextIndex + links.length) % links.length;
    const source = links[index].querySelector('img');
    image.src = source.currentSrc || source.src;
    image.alt = source.alt || `Attire guide ${index + 1}`;
    counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(links.length).padStart(2, '0')}`;
    caption.textContent = source.alt || '';
  }
  function openGuide(nextIndex) {
    previousFocus = document.activeElement;
    showGuide(nextIndex);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-active');
    closeButton.focus();
  }
  function closeGuide() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-active');
    if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
  }

  links.forEach((link, i) => {
    link.addEventListener('click', event => {
      event.preventDefault();
      openGuide(i);
    });
  });
  closeButton.addEventListener('click', closeGuide);
  previousButton.addEventListener('click', () => showGuide(index - 1));
  nextButton.addEventListener('click', () => showGuide(index + 1));
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) closeGuide();
  });
  document.addEventListener('keydown', event => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeGuide();
    if (event.key === 'ArrowLeft') showGuide(index - 1);
    if (event.key === 'ArrowRight') showGuide(index + 1);
  });
})();
