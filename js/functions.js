const menu = document.querySelector('#menu-event');
menu.addEventListener('click', () => {
  const navbar = document.querySelector('.navbar');
  navbar.classList.toggle('responsive');
  navbar.style.top = '0';

  if (navbar.classList.contains('responsive')) {
    navbar.removeAttribute('id');
  } else {
    navbar.setAttribute('id', 'topNav');
  }
});

let prevScroll = window.pageYOffset;
const mobileViewport = window.matchMedia('(max-width: 620px)');

window.onscroll = () => {
  const currentScroll = window.pageYOffset;
  const navbarPosition = document.querySelector('.navbar');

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
};

const featureCards = document.querySelectorAll('.features .feature');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (featureCards.length && mobileViewport.matches && !reducedMotion.matches) {
  window.setInterval(() => {
    featureCards.forEach((card) => {
      card.classList.toggle('feature--show-caption');
    });
  }, 2000);
}
