const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(
  path.join(root, 'js', 'privacy-preferences.js'),
  'utf8'
);
const key = 'ariane-privacy-choice-v1';

function createPage(saved, storageAvailable = true) {
  let map = null;
  let stored = saved || null;
  const element = () => ({
    hidden: true,
    checked: false,
    dataset: {},
    addEventListener(type, handler) {
      this[type] = handler;
    },
    setAttribute(name, value) {
      this[name] = value;
    },
    focus() {},
  });
  const banner = element();
  const error = element();
  const placeholder = element();
  const mapChoice = element();
  const options = element();
  const manage = element();
  const reject = element();
  const accept = element();
  const save = element();
  const open = element();
  const template = {
    content: {
      firstElementChild: {
        cloneNode() {
          return {
            dataset: {},
            remove() {
              map = null;
            },
          };
        },
      },
    },
    before(iframe) {
      map = iframe;
    },
  };
  const elements = {
    '.privacy-banner': banner,
    '[data-privacy-error]': error,
    '#map-template': template,
    '[data-map-placeholder]': placeholder,
    '[data-privacy-map-choice]': mapChoice,
    '#privacy-options': options,
    '[data-privacy-manage]': manage,
    '[data-privacy-reject]': reject,
    '[data-privacy-accept]': accept,
    '[data-privacy-save]': save,
  };
  const document = {
    querySelector(selector) {
      return selector === '[data-privacy-map]' ? map : elements[selector];
    },
    querySelectorAll(selector) {
      assert.equal(selector, '[data-privacy-open]');
      return [open];
    },
  };
  const localStorage = {
    getItem() {
      if (!storageAvailable) throw new Error('Storage unavailable');
      return stored;
    },
    setItem(name, value) {
      assert.equal(name, key);
      if (!storageAvailable) throw new Error('Storage unavailable');
      stored = value;
    },
  };
  vm.runInNewContext(source, {
    document,
    localStorage,
    window: { addEventListener() {} },
  });
  return {
    banner,
    error,
    placeholder,
    mapChoice,
    options,
    manage,
    reject,
    accept,
    save,
    open,
    getMap: () => map,
    getStored: () => JSON.parse(stored),
  };
}

test('the optional map does not load before a choice or after rejection', () => {
  const page = createPage();
  assert.equal(page.banner.hidden, false);
  assert.equal(page.getMap(), null);
  page.reject.click();
  assert.equal(page.banner.hidden, true);
  assert.equal(page.getStored().map, false);
  assert.equal('fonts' in page.getStored(), false);
  assert.equal(page.getMap(), null);
});

test('map choice persists and can be managed or revoked', () => {
  const page = createPage();
  assert.equal(page.options.hidden, true);
  assert.equal(page.save.hidden, true);
  page.manage.click();
  assert.equal(page.options.hidden, false);
  assert.equal(page.save.hidden, false);
  assert.equal(page.manage['aria-expanded'], 'true');
  assert.equal(page.getMap(), null);
  page.mapChoice.checked = true;
  page.save.click();
  assert.notEqual(page.getMap(), null);

  const revisited = createPage(JSON.stringify(page.getStored()));
  assert.equal(revisited.banner.hidden, true);
  assert.notEqual(revisited.getMap(), null);
  revisited.open.click();
  assert.equal(revisited.mapChoice.checked, true);
  assert.equal(revisited.options.hidden, true);
  revisited.manage.click();
  assert.equal(revisited.options.hidden, false);
  revisited.accept.click();
  assert.equal(revisited.getStored().map, true);
  revisited.open.click();
  revisited.reject.click();
  assert.equal(revisited.getStored().map, false);
  assert.equal(revisited.getMap(), null);
  assert.equal(revisited.placeholder.hidden, false);
});

test('expired choices do not activate external services', () => {
  const page = createPage(
    JSON.stringify({
      map: true,
      time: Date.now() - 181 * 86400000,
    })
  );
  assert.equal(page.banner.hidden, false);
  assert.equal(page.getMap(), null);
});

test('storage failure is reported without silently remembering consent', () => {
  const page = createPage(null, false);
  assert.equal(page.error.hidden, false);
  page.accept.click();
  assert.equal(page.banner.hidden, false);
  assert.equal(page.error.hidden, false);
  assert.match(page.error.textContent, /não pôde ser guardada/);
});

test('font files are served locally with both font licenses present', () => {
  const css = fs.readFileSync(path.join(root, 'css', 'redesign.css'), 'utf8');
  assert.equal(css.includes('fonts.googleapis.com'), false);
  const sources = [...css.matchAll(/url\("\.\.\/fonts\/([^"]+\.woff2)"\)/g)];
  assert.equal(sources.length, 10);
  sources.forEach(([, file]) => {
    assert.equal(fs.existsSync(path.join(root, 'fonts', file)), true, file);
  });
  assert.equal(
    fs.existsSync(path.join(root, 'fonts', 'JOSEFIN-SANS-OFL.txt')),
    true
  );
  assert.equal(
    fs.existsSync(path.join(root, 'fonts', 'SOURCE-SANS-PRO-OFL.txt')),
    true
  );
});

test('legal footer links target sections on one shared page', () => {
  const footer = fs.readFileSync(
    path.join(root, 'templates', 'site-footer.html'),
    'utf8'
  );
  const page = fs.readFileSync(
    path.join(root, 'informacoes-legais.html'),
    'utf8'
  );
  const destinations = [
    'privacidade',
    'cookies',
    'termos-e-condicoes',
    'reclamacoes-e-litigios',
    'preferencias-de-cookies',
  ];
  destinations.forEach(destination => {
    assert.match(
      footer,
      new RegExp(`href="informacoes-legais\\.html#${destination}"`)
    );
    assert.match(page, new RegExp(`id="${destination}"`));
  });
});
