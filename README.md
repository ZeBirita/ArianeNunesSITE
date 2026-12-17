# Ariane Nunes — Estética e Bem-estar

Site institucional da Ariane Nunes, dedicado à apresentação de tratamentos de estética e bem-estar, à divulgação do espaço em Portimão e ao contato para agendamentos.

**Site:** [arianenunes.com](https://arianenunes.com)

## Funcionalidades

- **Página inicial:** apresentação da clínica, destaques de tratamentos, galeria, informações de contato e localização.
- **Catálogo de tratamentos:** lista de serviços com resumo e acesso às respectivas páginas de detalhes.
- **Páginas de cada tratamento:** descrição, explicação de como funciona e resultados esperados, com acesso ao contato para agendamento.
- **Contato e agendamento pelo WhatsApp:** o formulário coleta nome, e-mail, telefone e mensagem e prepara uma conversa no WhatsApp. Os botões de agendamento dos tratamentos abrem o formulário com uma mensagem inicial preenchida.
- **Galeria expansível:** o álbum começa em formato compacto e revela uma grade de nove fotos ao ser aberto. Cada foto pode ser ampliada em um lightbox com navegação anterior/próxima; o diálogo pode ser fechado por botão, clique fora ou tecla `Esc`. O álbum informa seu estado com atributos ARIA, mantém o foco do teclado e as imagens usam carregamento sob demanda.
- **Informações da clínica:** endereço em Portimão, mapa incorporado do Google Maps e links para WhatsApp e Instagram.
- **Privacidade:** uma página de informações legais com privacidade, cookies, termos, reclamações e preferências, ligada por âncoras no rodapé e no sumário. As fontes tipográficas são servidas localmente; a preferência do mapa pode ser alterada na página e é guardada no navegador por 180 dias. Os textos legais e as condições comerciais devem ser revistos por profissional jurídico em Portugal antes da publicação.
- **Navegação responsiva:** menu adaptado para celular e navegação fixa. Os nomes dos tratamentos permanecem visíveis nos cards, sem depender de hover ou alternância automática.
- **Acessibilidade:** navegação por teclado com botão de menu nomeado e estado ARIA, atalho para o conteúdo principal, campos de formulário associados a rótulos, landmarks e foco visível.
- **Animações e acessibilidade:** microinterações CSS discretas respeitam a preferência por movimento reduzido.
- **Conteúdo compartilhado:** os 12 tratamentos e as informações de contato são mantidos em uma única fonte de dados; um gerador atualiza as páginas HTML estáticas, a navegação e os dados usados pelo formulário.
- **Carregamento de imagens:** as imagens do catálogo são carregadas sob demanda, reservam espaço com dimensões intrínsecas e a imagem de cabeçalho do catálogo foi redimensionada e comprimida.
- **Metadados de compartilhamento:** a página inicial inclui descrição, Open Graph e Twitter Card.

O agendamento é iniciado por contato no WhatsApp; o projeto não inclui calendário de reservas, processamento de pagamentos ou backend próprio.

### Tratamentos disponíveis

O catálogo reúne 12 tratamentos:

| Tratamento | Página |
| --- | --- |
| Reiki (grafado “REIKE” no site) | [`reike.html`](./reike.html) |
| Drenagem Linfática | [`drenagem-linfatica.html`](./drenagem-linfatica.html) |
| Massagem Relaxante | [`massagem-relaxante.html`](./massagem-relaxante.html) |
| Massagem Desportiva | [`massagem-desportiva.html`](./massagem-desportiva.html) |
| Massagem Modeladora | [`massagem-modeladora.html`](./massagem-modeladora.html) |
| Massagem com Pedras Quentes | [`massagem-pedras-quentes.html`](./massagem-pedras-quentes.html) |
| Massagem Relaxante com Vela nos Pés | [`massagem-relaxante-vela-pes.html`](./massagem-relaxante-vela-pes.html) |
| SPA dos Pés | [`spa-dos-pes.html`](./spa-dos-pes.html) |
| Reflexologia | [`reflexologia.html`](./reflexologia.html) |
| Hidratação com Argila e Parafina | [`hidratacao-argila-parafina.html`](./hidratacao-argila-parafina.html) |
| Taping | [`taping.html`](./taping.html) |
| Depilação a Cera | [`depilacao-cera.html`](./depilacao-cera.html) |

## Design e experiência

O visual usa tons de vinho e rosa, tipografia Nunito, Josefin Sans e Source Sans Pro, cartões com imagens e ícones SVG. O layout adapta navegação, formulários, cartões e galeria a diferentes larguras de tela.

A galeria expande na própria página por meio de uma transição de grade e respeita a preferência por movimento reduzido. O lightbox usa o elemento nativo `<dialog>` e permite navegação pelo teclado com as setas. As fotos da galeria e o mapa usam `loading="lazy"`.

## Tecnologias

- **HTML5** para páginas estáticas multipágina.
- **CSS3 e Sass/SCSS** para layout, temas, breakpoints e animações.
- **JavaScript sem framework** para menu, galeria/lightbox e envio do formulário ao WhatsApp.
- **Fontes Josefin Sans e Source Sans Pro** hospedadas localmente, com licenças SIL Open Font License incluídas, e **Google Maps Embed** para localização.
- **Sprite SVG** local reduzido (`img/site-icons.svg`) para os ícones usados pelo site.
- **Node.js/npm** para gerar as páginas estáticas, compilar SCSS, aplicar autoprefixer e executar ESLint.

Não há framework de interface, Tailwind, bundler, roteador de aplicação ou configuração de variáveis de ambiente.

## Estrutura do repositório

```text
.
├── index.html                    # Página inicial, galeria, agendamento e mapa
├── tratamentos.html              # Catálogo dos tratamentos
├── sobre-ariane.html             # Perfil, percurso e tratamentos de Ariane
├── fale-conosco.html             # Formulário de contato
├── *.html                        # Páginas individuais dos tratamentos
├── data/
│   └── site-content.json         # Fonte central dos tratamentos e contatos
├── templates/
│   └── site-nav.html             # Modelo da navegação compartilhada
├── scripts/
│   └── generate-site.js          # Gera páginas, navegação e dados compartilhados
├── css/
│   ├── style.css                 # Folha principal carregada pelas páginas
│   ├── redesign.css              # Tokens e camada visual atual do redesign
│   ├── style.comp.css            # CSS compilado a partir do Sass
│   ├── site-layout.css           # Ajustes de layout e responsividade
│   ├── gallery-framing.css       # Álbum e lightbox
│   ├── agendamento.css           # Estilos da área de agendamento
│   └── tratamento-images.css     # Ajustes das imagens de tratamentos
├── sass/
│   ├── main.scss                 # Entrada que importa os módulos Sass
│   └── _*.scss                   # Módulos de componentes, páginas e estilos
├── js/
│   ├── functions.js              # Menu, navegação e legendas dos cards
│   ├── gallery.js                # Expansão da galeria e lightbox
│   ├── site-data.js               # Dados do site gerados para uso no navegador
│   └── whatsapp-contact.js       # Formulário e redirecionamento ao WhatsApp
├── img/                          # Fotografias e sprite reduzido de ícones
├── package.json                  # Scripts e dependências de desenvolvimento
├── package-lock.json             # Versões travadas das dependências npm
└── CNAME                         # Domínio personalizado: arianenunes.com
```

O projeto não usa as pastas `src/` ou `public/`: os arquivos HTML são servidos diretamente da raiz do repositório.

## Executar localmente

Para apenas visualizar o site, é necessário um navegador e um servidor HTTP local. Por exemplo, com Python instalado:

```bash
# Windows
py -m http.server 8000

# macOS/Linux (alternativa)
python3 -m http.server 8000
```

Abra [http://localhost:8000](http://localhost:8000). O servidor deve permanecer em execução enquanto o site estiver aberto.

### Compilar estilos e executar verificações

Node.js e npm são necessários somente para as tarefas de desenvolvimento. Instale as dependências travadas pelo lockfile:

```bash
npm ci
```

Comandos disponíveis em `package.json`:

| Comando | O que faz |
| --- | --- |
| `npm run generate:site` | Gera as páginas de tratamentos, navegação compartilhada e `js/site-data.js` a partir de `data/site-content.json` e `templates/site-nav.html`. |
| `npm start` | Inicia o observador de Sass (`sass/main.scss` → `css/style.css`). Não inicia um servidor web. |
| `npm run build:css` | Compila o Sass, aplica autoprefixer e gera a folha CSS comprimida usada pelo site. |
| `npm run compile:sass` | Compila `sass/main.scss` para `css/style.comp.css`. |
| `npm run lint` | Executa ESLint nos arquivos do projeto. |
| `node --test tests/privacy-preferences.test.js` | Verifica as escolhas de privacidade com o executor de testes do Node.js (Node 18 ou superior). |

Não há scripts `dev`, `build` ou `preview` para servir o site. Para desenvolver, mantenha o servidor HTTP local e, se necessário, o observador Sass em terminais separados.

> **Compatibilidade:** as dependências incluem `node-sass@4.13.0`, uma versão antiga com bindings nativos. Pode ser necessário usar uma versão de Node.js compatível com essa dependência para instalar ou compilar os estilos. A visualização estática do site não exige Node.js.

## Publicação

O repositório contém um arquivo `CNAME` com o domínio `arianenunes.com` e os arquivos estáticos na raiz, estrutura compatível com hospedagem como GitHub Pages. Não há workflow de deploy nem configuração de pipeline versionada no repositório.

Para publicar pelo GitHub Pages, configure a fonte de publicação nas configurações do repositório para a branch e pasta que contêm os arquivos da raiz. A configuração de DNS do domínio personalizado é feita separadamente no provedor de domínio. A disponibilidade do domínio depende dessas configurações externas ao código.

## Onde atualizar o conteúdo

- **Tratamentos, descrições, imagens e contatos:** edite `data/site-content.json` e execute `npm run generate:site`. As páginas individuais e o catálogo são arquivos estáticos gerados; evite editar esses arquivos diretamente.
- **Navegação compartilhada:** edite `templates/site-nav.html` e execute `npm run generate:site`.
- **Perfil de Ariane:** edite `sobre-ariane.html`; o gerador sincroniza a navegação, o rodapé e os cartões de tratamentos.
- **Conteúdo específico da página inicial e da galeria:** `index.html`.
- **Galeria:** atualize as imagens `img/gallery-*.jpg` e a marcação em `index.html`. Se alterar a quantidade de fotos, atualize também o contador exibido no card.
- **Fotos dos tratamentos:** arquivos em `img/` referenciados por `data/site-content.json` e em `sass/_features.scss`.
- **Estilos globais:** edite os módulos em `sass/` e execute `npm run build:css`. A camada visual e os ajustes responsivos do redesign ficam em `css/redesign.css`, carregado após as folhas existentes.
- **Contato e WhatsApp:** atualize os dados em `data/site-content.json`; o gerador sincroniza os links exibidos e o destino usado pelo formulário.
- **Agendamento pré-preenchido:** os links gerados passam o nome do tratamento pela query string; a lista de nomes aceitos vem da mesma fonte de dados.
- **Localização:** atualize o iframe do mapa em `index.html`; o endereço textual fica em `data/site-content.json`.

O mapa é carregado de um serviço externo apenas após autorização; sua disponibilidade depende de conexão à internet. O formulário prepara os dados preenchidos para envio por WhatsApp ou SMS e não armazena as informações no site. Edite `informacoes-legais.html` para atualizar os textos legais; o gerador aplica a navegação e o rodapé compartilhados.
