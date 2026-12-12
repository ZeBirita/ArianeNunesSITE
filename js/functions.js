const menuButton = document.querySelector('#menu-event');
const navbar = document.querySelector('.navbar');

if (menuButton && navbar) {
  const setMenuExpanded = (expanded) => {
    navbar.classList.toggle('responsive', expanded);
    navbar.style.top = '0';
    menuButton.setAttribute('aria-expanded', String(expanded));
    menuButton.setAttribute('aria-label', expanded ? 'Fechar menu' : 'Abrir menu');

    if (expanded) {
      navbar.removeAttribute('id');
    } else {
      navbar.setAttribute('id', 'topNav');
    }
  };

  menuButton.addEventListener('click', () => {
    setMenuExpanded(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  navbar.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      setMenuExpanded(false);
      menuButton.focus();
    }
  });
}

let prevScroll = window.pageYOffset;
const mobileViewport = window.matchMedia('(max-width: 720px)');

window.addEventListener('scroll', () => {
  const currentScroll = window.pageYOffset;
  const navbarPosition = document.querySelector('.navbar');

  if (!navbarPosition) return;

  if (mobileViewport.matches) {
    navbarPosition.style.top = '0';
    prevScroll = currentScroll;
    return;
  }

  if (
    currentScroll === 0
    || prevScroll > currentScroll
    || navbarPosition.classList.contains('responsive')
  ) {
    navbarPosition.style.top = '0';
  } else {
    navbarPosition.style.top = '-148px';
  }
  prevScroll = currentScroll;
});

const featureCards = document.querySelectorAll('.features .feature');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (featureCards.length) {
  let captionRotation;
  const updateCaptionRotation = () => {
    window.clearInterval(captionRotation);

    if (!mobileViewport.matches || reducedMotion.matches || document.hidden) {
      featureCards.forEach((card) => card.classList.remove('feature--show-caption'));
      return;
    }

    captionRotation = window.setInterval(() => {
      const interactionActive = Array.from(featureCards).some(
        (card) => card.matches(':hover, :focus-within'),
      );
      if (document.hidden || interactionActive) return;

      featureCards.forEach((card) => {
        card.classList.toggle('feature--show-caption');
      });
    }, 2000);
  };

  document.addEventListener('visibilitychange', updateCaptionRotation);
  if (typeof mobileViewport.addEventListener === 'function') {
    mobileViewport.addEventListener('change', updateCaptionRotation);
    reducedMotion.addEventListener('change', updateCaptionRotation);
  } else {
    mobileViewport.addListener(updateCaptionRotation);
    reducedMotion.addListener(updateCaptionRotation);
  }
  updateCaptionRotation();
}
