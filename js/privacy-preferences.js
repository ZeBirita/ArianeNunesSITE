(() => {
  const key = 'ariane-privacy-choice-v1';
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  const banner = document.querySelector('.privacy-banner');
  const error = document.querySelector('[data-privacy-error]');
  const mapTemplate = document.querySelector('#map-template');
  const mapPlaceholder = document.querySelector('[data-map-placeholder]');
  const fontChoice = document.querySelector('[data-privacy-fonts]');
  const mapChoice = document.querySelector('[data-privacy-map-choice]');
  const options = document.querySelector('#privacy-options');
  const manage = document.querySelector('[data-privacy-manage]');
  const save = document.querySelector('[data-privacy-save]');
  const fontUrls = [
    'https://fonts.googleapis.com/css?family=Josefin+Sans:300,400,400i&display=swap',
    'https://fonts.googleapis.com/css?family=Source+Sans+Pro:400,600,700&display=swap',
  ];
  let choice = null;

  function showError(message) {
    error.textContent = message;
    error.hidden = false;
  }

  function setOptionsVisible(visible) {
    options.hidden = !visible;
    save.hidden = !visible;
    manage.setAttribute('aria-expanded', String(visible));
  }

  function applyChoice(preferences) {
    document
      .querySelectorAll('[data-privacy-font]')
      .forEach(link => link.remove());
    if (preferences.fonts) {
      fontUrls.forEach(url => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = url;
        link.dataset.privacyFont = 'true';
        document.head.appendChild(link);
      });
    }

    if (mapTemplate && mapPlaceholder) {
      const currentMap = document.querySelector('[data-privacy-map]');
      if (currentMap) currentMap.remove();
      mapPlaceholder.hidden = preferences.map;
      if (preferences.map) {
        const map = mapTemplate.content.firstElementChild.cloneNode(true);
        map.dataset.privacyMap = 'true';
        mapTemplate.before(map);
      }
    }
  }

  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (
      saved &&
      typeof saved.fonts === 'boolean' &&
      typeof saved.map === 'boolean' &&
      Number.isFinite(saved.time) &&
      saved.time <= Date.now() &&
      Date.now() - saved.time < lifetime
    ) {
      choice = { fonts: saved.fonts, map: saved.map };
    }
  } catch (storageError) {
    showError(
      'Não foi possível ler a sua preferência neste navegador. Poderá ter de escolhê-la novamente.'
    );
  }

  if (choice === null) {
    banner.hidden = false;
  } else {
    applyChoice(choice);
  }

  function saveChoice(preferences) {
    choice = preferences;
    applyChoice(preferences);
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ ...preferences, time: Date.now() })
      );
      error.hidden = true;
      banner.hidden = true;
      setOptionsVisible(false);
    } catch (storageError) {
      banner.hidden = false;
      showError(
        'A escolha foi aplicada nesta página, mas não pôde ser guardada. Terá de a repetir noutras páginas.'
      );
    }
  }

  document
    .querySelector('[data-privacy-accept]')
    .addEventListener('click', () => saveChoice({ fonts: true, map: true }));
  document
    .querySelector('[data-privacy-reject]')
    .addEventListener('click', () => saveChoice({ fonts: false, map: false }));
  save.addEventListener('click', () => {
    saveChoice({ fonts: fontChoice.checked, map: mapChoice.checked });
  });
  manage.addEventListener('click', () => {
    const opening = options.hidden;
    setOptionsVisible(opening);
    if (opening) fontChoice.focus();
  });
  document.querySelectorAll('[data-privacy-open]').forEach(button => {
    button.addEventListener('click', () => {
      fontChoice.checked = choice !== null && choice.fonts;
      mapChoice.checked = choice !== null && choice.map;
      setOptionsVisible(false);
      banner.hidden = false;
      document.querySelector('[data-privacy-reject]').focus();
    });
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) window.location.reload();
  });
})();
