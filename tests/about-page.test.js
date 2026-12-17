const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'sobre-ariane.html'), 'utf8');
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const navigation = fs.readFileSync(
  path.join(root, 'templates', 'site-nav.html'),
  'utf8'
);
const iconSprite = fs.readFileSync(
  path.join(root, 'img', 'site-icons.svg'),
  'utf8'
);
const content = JSON.parse(
  fs.readFileSync(path.join(root, 'data', 'site-content.json'), 'utf8')
);

test('profile page links to every treatment with SPA dos Pés first', () => {
  const spaTreatment = content.treatments.find(
    ({ slug }) => slug === 'spa-dos-pes'
  );
  const orderedTreatments = [
    spaTreatment,
    ...content.treatments.filter(treatment => treatment !== spaTreatment),
  ];
  const pageLinks = [
    ...page.matchAll(/<a class="about-treatment" href="([^"]+)">/g),
  ].map(([, href]) => href);

  assert.deepEqual(
    pageLinks,
    orderedTreatments.map(({ page: treatmentPage }) => treatmentPage)
  );
});

test('profile content does not repeat address, phone, or email details', () => {
  const mainContent = page.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];

  assert.equal(
    mainContent.includes(content.contact.address.split(',')[0]),
    false
  );
  assert.equal(mainContent.includes(content.contact.whatsappDisplay), false);
  assert.doesNotMatch(mainContent, /nunes\.ariane\.nunes@gmail\.com/);
});

test('about navigation uses the profile icon from the generated sprite', () => {
  assert.match(navigation, /site-icons\.svg#icon-profile/);
  assert.match(iconSprite, /<symbol id="icon-profile"/);
});

test('the booking-section photo and Ariane caption link to her profile', () => {
  const profileCard = home.match(
    /<section class="agendamento__ceo">([\s\S]*?)<\/section>/
  )[1];

  assert.match(
    profileCard,
    /<a\b[^>]*href="sobre-ariane\.html"[^>]*>[\s\S]*<img\b[\s\S]*<p>[\s\S]*<\/a>/
  );
});
