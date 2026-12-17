(() => {
  const key = 'ariane-privacy-choice-v1';
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  const banner = document.querySelector('.privacy-banner');
  const error = document.querySelector('[data-privacy-error]');
  const mapTemplate = document.querySelector('#map-template');
  const mapPlaceholder = document.querySelector('[data-map-placeholder]');
  const mapChoice = document.querySelector('[data-privacy-map-choice]');
  const pageMapChoice = document.querySelector('[data-privacy-map-page]');
  const pageStatus = document.querySelector('[data-privacy-page-status]');
  const pageSave = document.querySelector('[data-privacy-save-page]');
  const options = document.querySelector('#privacy-options');
  const manage = document.querySelector('[data-privacy-manage]');
  const save = document.querySelector('[data-privacy-save]');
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

  function updatePagePreference(message) {
    if (!pageMapChoice) return;
    pageMapChoice.checked = choice !== null && choice.map;
    if (pageStatus) {
      if (message) {
        pageStatus.textContent = message;
      } else if (choice === null) {
        pageStatus.textContent =
          'Ainda não guardou uma preferência para o mapa.';
      } else if (choice.map) {
        pageStatus.textContent =
          'A preferência guardada permite carregar o mapa.';
      } else {
        pageStatus.textContent =
          'A preferência guardada impede o carregamento do mapa.';
      }
    }
  }

  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (
      saved &&
      typeof saved.map === 'boolean' &&
      Number.isFinite(saved.time) &&
      saved.time <= Date.now() &&
      Date.now() - saved.time < lifetime
    ) {
      choice = { map: saved.map };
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
  updatePagePreference();

  function saveChoice(preferences) {
    choice = preferences;
    applyChoice(preferences);
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ map: preferences.map, time: Date.now() })
      );
      updatePagePreference(
        preferences.map
          ? 'Preferência guardada: o mapa pode ser carregado.'
          : 'Preferência guardada: o mapa não será carregado.'
      );
      error.hidden = true;
      banner.hidden = true;
      setOptionsVisible(false);
    } catch (storageError) {
      updatePagePreference(
        'Preferência aplicada apenas nesta página; não foi possível guardá-la no navegador.'
      );
      banner.hidden = false;
      showError(
        'A escolha foi aplicada nesta página, mas não pôde ser guardada. Terá de a repetir noutras páginas.'
      );
    }
  }

  document
    .querySelector('[data-privacy-accept]')
    .addEventListener('click', () => saveChoice({ map: true }));
  document
    .querySelector('[data-privacy-reject]')
    .addEventListener('click', () => saveChoice({ map: false }));
  save.addEventListener('click', () => {
    saveChoice({ map: mapChoice.checked });
  });
  if (pageSave && pageMapChoice) {
    pageSave.addEventListener('click', () => {
      saveChoice({ map: pageMapChoice.checked });
    });
  }
  manage.addEventListener('click', () => {
    const opening = options.hidden;
    setOptionsVisible(opening);
    if (opening) mapChoice.focus();
  });
  document.querySelectorAll('[data-privacy-open]').forEach(button => {
    button.addEventListener('click', () => {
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
