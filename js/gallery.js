const galleryToggle = document.querySelector('[data-gallery-toggle]');
const galleryPanel = document.querySelector('[data-gallery-panel]');
const galleryClose = document.querySelector('[data-gallery-close]');
const gallery = document.querySelector('[data-gallery]');
const lightbox = document.querySelector('[data-gallery-lightbox]');

if (galleryToggle && galleryPanel && gallery && galleryClose && lightbox) {
  const photos = Array.from(gallery.querySelectorAll('.gallery-photo'));
  const lightboxImage = lightbox.querySelector('[data-lightbox-image]');
  const lightboxCaption = lightbox.querySelector('[data-lightbox-caption]');
  const lightboxClose = lightbox.querySelector('[data-lightbox-close]');
  const previousButton = lightbox.querySelector('[data-lightbox-previous]');
  const nextButton = lightbox.querySelector('[data-lightbox-next]');
  let activePhotoIndex = 0;
  let lastFocusedPhoto = null;

  const setGalleryExpanded = (expanded) => {
    galleryToggle.setAttribute('aria-expanded', String(expanded));
    galleryPanel.setAttribute('aria-hidden', String(!expanded));

    if (expanded) {
      galleryPanel.removeAttribute('inert');
      galleryPanel.classList.add('is-open');
    } else {
      galleryPanel.setAttribute('inert', '');
      galleryPanel.classList.remove('is-open');
    }
  };

  const showPhoto = (index) => {
    activePhotoIndex = (index + photos.length) % photos.length;
    const image = photos[activePhotoIndex].querySelector('img');

    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightboxCaption.textContent = image.alt;
  };

  galleryToggle.addEventListener('click', () => {
    const expanded = galleryToggle.getAttribute('aria-expanded') === 'true';
    setGalleryExpanded(!expanded);
  });

  galleryClose.addEventListener('click', () => {
    setGalleryExpanded(false);
    galleryToggle.focus();
  });

  photos.forEach((photo, index) => {
    photo.addEventListener('click', () => {
      lastFocusedPhoto = photo;
      showPhoto(index);
      lightbox.showModal();
    });
  });

  lightboxClose.addEventListener('click', () => {
    lightbox.close();
  });

  previousButton.addEventListener('click', () => {
    showPhoto(activePhotoIndex - 1);
  });

  nextButton.addEventListener('click', () => {
    showPhoto(activePhotoIndex + 1);
  });

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      lightbox.close();
    }
  });

  lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      lightbox.close();
    } else if (event.key === 'ArrowLeft') {
      showPhoto(activePhotoIndex - 1);
    } else if (event.key === 'ArrowRight') {
      showPhoto(activePhotoIndex + 1);
    }
  });

  lightbox.addEventListener('close', () => {
    if (lastFocusedPhoto) {
      lastFocusedPhoto.focus();
    }
  });
}
