const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(
  path.join(__dirname, '..', 'js', 'privacy-preferences.js'),
  'utf8'
);
const key = 'ariane-privacy-choice-v1';

function createPage(saved, storageAvailable = true) {
  const links = [];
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
  const fonts = element();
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
    '[data-privacy-fonts]': fonts,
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
      return selector === '[data-privacy-font]' ? [...links] : [open];
    },
    createElement() {
      const link = element();
      link.remove = () => links.splice(links.indexOf(link), 1);
      return link;
    },
    head: { appendChild: link => links.push(link) },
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
    fonts,
    mapChoice,
    options,
    manage,
    reject,
    accept,
    save,
    open,
    links,
    getMap: () => map,
    getStored: () => JSON.parse(stored),
  };
}

test('no external resources load before a choice or after rejection', () => {
  const page = createPage();
  assert.equal(page.banner.hidden, false);
  assert.equal(page.links.length, 0);
  assert.equal(page.getMap(), null);
  page.reject.click();
  assert.equal(page.banner.hidden, true);
  assert.deepEqual(
    { fonts: page.getStored().fonts, map: page.getStored().map },
    { fonts: false, map: false }
  );
  assert.equal(page.links.length, 0);
  assert.equal(page.getMap(), null);
});

test('individual choices persist and can be revoked', () => {
  const page = createPage();
  assert.equal(page.options.hidden, true);
  assert.equal(page.save.hidden, true);
  page.manage.click();
  assert.equal(page.options.hidden, false);
  assert.equal(page.save.hidden, false);
  assert.equal(page.manage['aria-expanded'], 'true');
  assert.equal(page.links.length, 0);
  assert.equal(page.getMap(), null);
  page.mapChoice.checked = true;
  page.save.click();
  assert.equal(page.links.length, 0);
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
  assert.equal(revisited.links.length, 2);
  revisited.open.click();
  revisited.reject.click();
  assert.equal(revisited.links.length, 0);
  assert.equal(revisited.getMap(), null);
  assert.equal(revisited.placeholder.hidden, false);
});

test('expired choices do not activate external services', () => {
  const page = createPage(
    JSON.stringify({
      fonts: true,
      map: true,
      time: Date.now() - 181 * 86400000,
    })
  );
  assert.equal(page.banner.hidden, false);
  assert.equal(page.links.length, 0);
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
