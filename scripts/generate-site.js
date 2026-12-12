const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const write = (file, content) => fs.writeFileSync(path.join(root, file), content);
const content = JSON.parse(read('data/site-content.json'));
const navigationTemplate = read('templates/site-nav.html');
const footerTemplate = read('templates/site-footer.html');
const iconNames = ['home', 'lab', 'clipboard', 'menu', 'whatsapp', 'location', 'instagram'];

if (!Array.isArray(content.treatments) || content.treatments.length !== 12) {
  throw new Error('Expected exactly 12 treatment entries in data/site-content.json.');
}

function renderNavigation(activePage) {
  const activeAttributes = {
    homeCurrent: activePage === 'home' ? 'aria-current="page"' : '',
    treatmentsCurrent: activePage === 'treatments' ? 'aria-current="page"' : '',
    contactCurrent: activePage === 'contact' ? 'aria-current="page"' : '',
    logoWidth: content.assets['img/ArianeLOGOsemfundo.png'].width,
    logoHeight: content.assets['img/ArianeLOGOsemfundo.png'].height,
  };

  return navigationTemplate.replace(/\{\{(\w+)\}\}/g, (placeholder, key) => {
    if (!(key in activeAttributes)) {
      throw new Error(`Unknown navigation placeholder: ${placeholder}`);
    }
    return activeAttributes[key];
  });
}

function replaceNavigation(html, activePage, file) {
  const marker = /<!-- SITE_NAV_START -->[\s\S]*?<!-- SITE_NAV_END -->/;
  if (!marker.test(html)) {
    throw new Error(`Navigation markers are missing in ${file}.`);
  }
  return html.replace(marker, `<!-- SITE_NAV_START -->\n${renderNavigation(activePage)}\n<!-- SITE_NAV_END -->`);
}

function replaceFooter(html, file) {
  const marker = /^[ \t]*<footer\b[^>]*>[\s\S]*?<\/footer>/im;
  if (!marker.test(html)) {
    throw new Error(`Footer is missing in ${file}.`);
  }
  return html.replace(marker, renderFooter());
}

function renderFooter() {
  return footerTemplate.trim().split('\n').map((line) => `    ${line}`).join('\n');
}

function updateContactLinks(html) {
  if (!content.contact.whatsappContactMessage) {
    throw new Error('WhatsApp contact message is missing from data/site-content.json.');
  }
  const whatsappContactUrl = new URL(content.contact.whatsappUrl);
  whatsappContactUrl.searchParams.set('text', content.contact.whatsappContactMessage);
  const links = {
    instagram: content.contact.instagramUrl,
    whatsapp: content.contact.whatsappUrl,
    'whatsapp-contact': whatsappContactUrl.toString(),
  };
  return html.replace(/<a\b[^>]*data-site-link="([^"]+)"[^>]*>/g, (tag, key) => {
    if (!(key in links)) {
      throw new Error(`Unknown contact link marker: ${key}`);
    }
    return tag.replace(/\bhref="[^"]*"/, `href="${links[key]}"`);
  });
}

function updateContactValues(html) {
  const values = {
    whatsappDisplay: content.contact.whatsappDisplay,
    address: content.contact.address,
    instagramHandle: content.contact.instagramHandle,
  };

  Object.entries(values).forEach(([key, value]) => {
    const marker = new RegExp(`(<span data-site-value="${key}">)[\\s\\S]*?(</span>)`);
    if (!marker.test(html)) {
      throw new Error(`Contact value marker "${key}" is missing.`);
    }
    html = html.replace(marker, `$1${value}$2`);
  });

  return updateContactLinks(html);
}

function renderFeature(treatment, index) {
  return `        <a class="feature" href="${treatment.page}">
            <div class="feature__img feature__img--${index + 1}">
                <div class="feature__img--caption">${treatment.title}</div>
            </div>
        </a>`;
}

function renderCatalogCard(treatment) {
  const { width, height } = content.assets[treatment.image];
  return `        <div data-aos="fade-right" class="services__servicos">
            <img src="${treatment.image}" alt="${treatment.imageAlt}" class="services__img"
                width="${width}" height="${height}" loading="lazy" decoding="async">
            <div class="services__text">
                <h2 class="heading-3 services__text--heading">${treatment.title}</h2>
                <p class="paragraph">${treatment.summaryHtml}</p>
            </div>
            <a href="${treatment.page}" class="btn-link services__btn">Saiba Mais</a>
        </div>`;
}

function renderTreatmentPage(treatment) {
  const classes = ['container-3', 'treatment-page', ...treatment.bodyClasses].join(' ');
  const { width, height } = content.assets[treatment.image];
  const sections = treatment.sections.map(({ className, html }) => (
    `            <div class="${className}">\n                ${html}\n            </div>`
  )).join('\n\n');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/site-layout.css">
    <link rel="stylesheet" href="css/tratamento-images.css">
    <link href="https://fonts.googleapis.com/css?family=Josefin+Sans:300,400,400i|Nunito:300,300i" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css?family=Source+Sans+Pro:400,600,700&display=swap" rel="stylesheet">
    <link rel="shortcut icon" href="#" type="image/png">
    <title>${treatment.title}</title>
</head>
<body>
    <!-- SITE_NAV_START -->
${renderNavigation('treatments').trimEnd().split('\n').map((line) => `    ${line}`).join('\n')}
    <!-- SITE_NAV_END -->
    <main class="${classes}" id="main-content">
        <header class="${treatment.headerClass}">
            <h1 class="heading-2 ${treatment.headerClass}__h2">${treatment.title}</h1>
        </header>
        <section class="tratamentos" aria-label="Informações sobre ${treatment.title}">
            <div class="tratamentos__description">
                <div class="tratamentos__visual">
                    <img src="${treatment.image}" alt="${treatment.detailImageAlt}" class="tratamentos__img"
                        width="${width}" height="${height}" loading="lazy" decoding="async">
                    <a href="fale-conosco.html?tratamento=${encodeURIComponent(treatment.title)}"
                        class="btn-link tratamentos__btn">Agende Uma Sessão</a>
                </div>

${sections}
            </div>
        </section>
    </main>
${renderFooter()}
    <script src="js/functions.js"></script>
</body>
</html>
`;
}

function createIconSprite() {
  const source = read('img/symbol-defs.svg');
  const symbols = iconNames.map((name) => {
    const expression = new RegExp(`<symbol id="icon-${name}"[\\s\\S]*?</symbol>`);
    const symbol = source.match(expression);
    if (!symbol) {
      throw new Error(`Icon "icon-${name}" was not found in img/symbol-defs.svg.`);
    }
    return symbol[0].replace(/<title>[\s\S]*?<\/title>/, '');
  });
  write('img/site-icons.svg', `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join('\n')}\n</svg>\n`);
}

function generateRootPages() {
  let home = replaceFooter(replaceNavigation(read('index.html'), 'home', 'index.html'), 'index.html');
  const featureMarker = /(<div data-aos="fade-right" data-aos-duration="1000" class="features">)[\s\S]*?(<a href="tratamentos\.html" class="btn-link features__btn">)/;
  if (!featureMarker.test(home)) {
    throw new Error('Could not locate the treatment feature list in index.html.');
  }
  home = home.replace(featureMarker, `$1\n${content.treatments.map(renderFeature).join('\n\n')}\n\n        $2`);
  write('index.html', addImageDimensions(updateContactValues(home)));

  let treatments = replaceFooter(
    replaceNavigation(read('tratamentos.html'), 'treatments', 'tratamentos.html'),
    'tratamentos.html',
  );
  const catalogMarker = /(<section class="services">)[\s\S]*?(<\/section>)/;
  if (!catalogMarker.test(treatments)) {
    throw new Error('Could not locate the services section in tratamentos.html.');
  }
  treatments = treatments.replace(catalogMarker, `$1\n${content.treatments.map(renderCatalogCard).join('\n\n')}\n    $2`);
  write('tratamentos.html', addImageDimensions(updateContactLinks(treatments)));

  const contact = replaceFooter(
    replaceNavigation(read('fale-conosco.html'), 'contact', 'fale-conosco.html'),
    'fale-conosco.html',
  );
  write('fale-conosco.html', addImageDimensions(updateContactLinks(contact)));
}

function addImageDimensions(html) {
  return html.replace(/<img\b[^>]*>/g, (tag) => {
    const source = tag.match(/\bsrc="([^"]+)"/);
    if (!source) return tag;

    const dimensions = content.assets[source[1]];
    if (!dimensions) {
      throw new Error(`Missing image dimensions for ${source[1]}.`);
    }

    let updated = tag.replace(/\swidth="\d+"/, '');
    updated = updated.replace(/\sheight="\d+"/, '');
    return updated.replace(/>$/, ` width="${dimensions.width}" height="${dimensions.height}">`);
  });
}

function generateTreatmentPages() {
  content.treatments.forEach((treatment) => {
    write(treatment.page, addImageDimensions(updateContactLinks(renderTreatmentPage(treatment))));
  });
}

function generateRuntimeData() {
  const runtimeData = {
    contact: content.contact,
    treatments: content.treatments.map(({ slug, title }) => ({ slug, title })),
  };
  write('js/site-data.js', `window.SITE_DATA = Object.freeze(${JSON.stringify(runtimeData)});\n`);
}

function updateIconReferences() {
  const htmlFiles = fs.readdirSync(root).filter((file) => file.endsWith('.html'));
  htmlFiles.forEach((file) => {
    const html = read(file).replace(/img\/symbol-defs\.svg#(icon-[\w-]+)/g, 'img/site-icons.svg#$1');
    write(file, html);
  });
}

createIconSprite();
generateRootPages();
generateTreatmentPages();
generateRuntimeData();
updateIconReferences();
console.log(`Generated ${content.treatments.length} treatment pages, shared navigation, site data, and ${iconNames.length} SVG icons.`);
