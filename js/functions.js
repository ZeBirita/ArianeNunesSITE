const menuButton = document.querySelector('#menu-event');
const navbar = document.querySelector('.navbar');

if (menuButton && navbar) {
  const setMenuExpanded = expanded => {
    navbar.classList.toggle('responsive', expanded);
    navbar.style.top = '0';
    menuButton.setAttribute('aria-expanded', String(expanded));
    menuButton.setAttribute(
      'aria-label',
      expanded ? 'Fechar menu' : 'Abrir menu'
    );

    if (expanded) {
      navbar.removeAttribute('id');
    } else {
      navbar.setAttribute('id', 'topNav');
    }
  };

  menuButton.addEventListener('click', () => {
    setMenuExpanded(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  navbar.addEventListener('keydown', event => {
    if (
      event.key === 'Escape' &&
      menuButton.getAttribute('aria-expanded') === 'true'
    ) {
      setMenuExpanded(false);
      menuButton.focus();
    }
  });
}
