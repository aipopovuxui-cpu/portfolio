import { carousel } from './case-carousel.js?v=2';
import { projects } from './project-data.js?v=46';
import { initCaseCarousel, initCasePhotoFog } from '../js/motion.js?v=case-wave-3';
import { prepareRollingLabel, staticMode } from './chrome.js?v=3';


function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function pair(label, value) {
  const row = document.createElement('div');
  row.append(element('dt', label), element('dd', value));
  return row;
}

function drawProblemMap({ title, branches, result, impact }) {
  const diagram = element('figure', '', 'case-dotted-background case-problem-map');
  const nodes = element('ul', '', 'case-problem-map__branches');
  for (const [label, detail, tool] of branches) {
    const node = element('li');
    node.append(element('strong', label), element('span', detail), element('span', tool, 'case-problem-map__tool'));
    nodes.append(node);
  }
  const outcome = element('div', '', 'case-problem-map__outcome');
  outcome.append(element('strong', result), element('span', impact));
  diagram.append(element('figcaption', title), nodes, outcome);
  return diagram;
}

function picture({ src, alt, width, height, portrait }, loading = 'lazy') {
  const img = document.createElement('img');
  img.width = width;
  img.height = height;
  img.alt = alt;
  img.loading = loading;
  if (portrait) img.classList.add('case-image--portrait');
  img.decoding = 'async';
  img.src = src;
  return img;
}

function framedMedia(media, theme) {
  const frame = element('div', '', 'case-media-backdrop case-media-frame');
  if (theme === 'technical') frame.classList.add('case-media-backdrop--technical');
  if (theme === 'heroes') frame.classList.add('case-media-backdrop--heroes');
  frame.append(media);
  return frame;
}


const calculationLayers = [
  {
    "file": "workspace",
    "rect": [
      0,
      0,
      1920,
      1080
    ],
    "kind": "workspace"
  },
  {
    "file": "initial-links",
    "rect": [
      358,
      370,
      1202,
      264
    ],
    "kind": "initial-links"
  },
  {
    "file": "initial-input",
    "rect": [
      372,
      394,
      178,
      160
    ],
    "kind": "initial-card"
  },
  {
    "file": "initial-model",
    "rect": [
      780,
      458,
      348,
      154
    ],
    "kind": "initial-card"
  },
  {
    "file": "initial-output",
    "rect": [
      1362,
      394,
      184,
      160
    ],
    "kind": "initial-card"
  },
  {
    "file": "input",
    "rect": [
      158,
      394,
      172,
      264
    ],
    "kind": "model",
    "revealAt": 29.5
  },
  {
    "file": "preparation",
    "rect": [
      392,
      274,
      352,
      154
    ],
    "kind": "model",
    "revealAt": 44
  },
  {
    "file": "base-model",
    "rect": [
      392,
      458,
      352,
      152
    ],
    "kind": "model",
    "revealAt": 33.5
  },
  {
    "file": "rolling",
    "rect": [
      392,
      640,
      352,
      156
    ],
    "kind": "model",
    "revealAt": 45.5
  },
  {
    "file": "condition",
    "rect": [
      702,
      640,
      182,
      356
    ],
    "kind": "model",
    "revealAt": 47
  },
  {
    "file": "thermal",
    "rect": [
      964,
      282,
      348,
      156
    ],
    "kind": "model",
    "revealAt": 48.5
  },
  {
    "file": "properties",
    "rect": [
      962,
      468,
      352,
      156
    ],
    "kind": "model",
    "revealAt": 50
  },
  {
    "file": "limits",
    "rect": [
      958,
      680,
      348,
      156
    ],
    "kind": "model",
    "revealAt": 51.5
  },
  {
    "file": "temperature",
    "rect": [
      1450,
      210,
      318,
      138
    ],
    "kind": "model",
    "revealAt": 53
  },
  {
    "file": "steel",
    "rect": [
      1450,
      360,
      318,
      138
    ],
    "kind": "model",
    "revealAt": 54
  },
  {
    "file": "processing",
    "rect": [
      1450,
      512,
      318,
      136
    ],
    "kind": "model",
    "revealAt": 55
  },
  {
    "file": "output",
    "rect": [
      1594,
      682,
      182,
      270
    ],
    "kind": "model",
    "revealAt": 56
  },
  {
    "file": "model-links",
    "rect": [
      146,
      192,
      1680,
      824
    ],
    "kind": "model-links"
  },
  {
    "file": "running-board",
    "rect": [
      8,
      160,
      1120,
      852
    ],
    "kind": "running"
  },
  {
    "file": "launch-panel",
    "rect": [
      1136,
      176,
      760,
      882
    ],
    "kind": "panel"
  }
];

function calculationCover(cover) {
  const button = element('button', '', 'calculation-cover');
  button.type = 'button';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduceMotion.matches;
  function sync() {
    button.classList.toggle('is-paused', paused);
    button.setAttribute('aria-label', paused ? 'Воспроизвести анимацию расчёта' : 'Приостановить анимацию расчёта');
  }
  button.addEventListener('click', () => {
    if (reduceMotion.matches) button.classList.add('is-enabled');
    paused = !paused;
    sync();
  });
  reduceMotion.addEventListener('change', () => {
    button.classList.remove('is-enabled');
    paused = reduceMotion.matches;
    sync();
  });
  const canvas = element('span', '', 'calculation-cover__canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const scene = element('span', '', 'calculation-cover__scene');
  const initial = element('span', '', 'calculation-cover__initial');

  const media = new URL('calculation/', new URL(cover.src, document.baseURI));
  const layers = calculationLayers.map(({ file, rect: [x,y,width,height], kind, revealAt }) => {
    const img = picture({ src: new URL(file + '.webp', media).href, alt: '', width, height }, 'eager');
    img.className = 'calculation-cover__layer calculation-cover__layer--' + kind;
    if (file === 'base-model') img.classList.add('calculation-cover__layer--focus-model');
    Object.assign(img.style, { left: x / 19.2 + '%', top: y / 10.8 + '%', width: width / 19.2 + '%' });
    if (kind === 'model') img.style.setProperty('--reveal-at', revealAt);
    return { img, kind };
  });
  const pointer = element('span', '', 'calculation-cover__pointer');
  const play = element('span', '', 'calculation-cover__pulse calculation-cover__pulse--play');
  const pencil = element('span', '', 'calculation-cover__pulse calculation-cover__pulse--pencil');
  const fallback = picture({ src: new URL('03-basic-flow.jpg', new URL(cover.src, document.baseURI)).href, alt: '', width: 1920, height: 1080 }, 'eager');
  fallback.className = 'calculation-cover__fallback';
  const workspace = layers.find(layer => layer.kind === 'workspace').img;
  const links = layers.find(layer => layer.kind === 'model-links').img;
  const firstLink = links.cloneNode();
  firstLink.className = 'calculation-cover__layer calculation-cover__layer--first-link';
  initial.append(...layers.filter(layer => layer.kind.startsWith('initial-')).map(layer => layer.img));
  const board = layers.filter(layer => ['model', 'running', 'panel'].includes(layer.kind)).map(layer => layer.img);
  scene.append(workspace, initial, links, firstLink, ...board, pointer, play, pencil);
  canvas.append(fallback, scene);
  Promise.all(layers.map(({ img }) => img.decode())).then(() => button.classList.add('is-ready')).catch(() => {
    button.disabled = true;
    button.setAttribute('aria-label', cover.alt);
  });
  button.append(canvas);
  sync();
  return button;
}

function coverMedia(cover) {
  if (cover.animateCalculation) return calculationCover(cover);
  if (!cover.videoSrc) return picture(cover, 'eager');

  const video = document.createElement('video');
  video.width = cover.width;
  video.height = cover.height;
  video.poster = cover.src;
  video.src = cover.videoSrc;
  video.preload = 'metadata';
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.controls = true;
  video.setAttribute('aria-label', cover.alt);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!staticMode && !reducedMotion.matches) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .25) return;
      observer.disconnect();
      if (!reducedMotion.matches) video.play().catch(() => {});
    }, { threshold: .25 });
    observer.observe(video);
  }
  return video;
}

function overview(project) {
  const tags = element('ul', '', 'project-tags');
  tags.lang = 'en';
  tags.setAttribute('aria-label', 'Категории проекта');
  for (const tag of project.tags) {
    const item = element('li');
    item.append(element('span', tag));
    tags.append(item);
  }
  const title = element('h1', project.title);
  title.id = 'case-name';

  const facts = element('dl', '', 'case-facts');
  const role = pair('Роль:', project.role);
  role.lastElementChild.lang = 'en';
  facts.append(
    pair('Период:', project.period),
    ...(project.client ? [pair('Клиент:', project.client)] : []),
    role,
    pair('Проблема:', project.problem),
  );

  const solution = element('section', '', 'case-summary case-summary-card');
  solution.append(element('h2', 'Решение'), element('p', project.solution));
  return [tags, title, element('p', project.subtitle, 'case-subtitle'), facts, solution];
}

function launchMetrics(project) {
  const results = element('section', '', 'case-metrics');
  const metrics = element('dl');
  metrics.append(...project.metrics.map(([label, value]) => pair(label, value)));
  results.append(element('h2', project.metricsTitle), metrics);
  return results;
}

function story(project) {
  const intro = element('div', '', 'case-intro');
  const heading = element('h2', project.heading);
  heading.id = 'case-intro-title';
  const [lead, ...rest] = project.intro;
  intro.append(coverMedia(project.cover), heading, element('p', lead));
  if (rest.length) {
    const copy = element('div', '', 'case-intro-copy');
    copy.append(...rest.map(text => element('p', text)));
    intro.append(copy);
  }

  const chapters = (project.sections || []).map(({ title, items }) => {
    const chapter = element('section', '', 'case-chapter');
    if (title) chapter.append(element('h3', title));
    chapter.append(...items.map(item => {
      if (item.problemMap) return drawProblemMap(item.problemMap);
      if (item.carousel) return carousel(item.carousel, false, item.theme, item.playbackRate);
      if (item.src?.endsWith('/mobile-mockups.webp')) {
        const link = document.createElement('a');
        link.href = item.src;
        link.target = '_blank';
        link.rel = 'noopener';
        link.title = 'Открыть мокап в полном размере';
        link.append(picture(item));
        link.className = 'case-mobile-mockups';
        return link;
      }
      if (item.imageTitle) {
        const figure = element('div', '', 'case-image-label');
        const title = element('span', item.imageTitle, 'case-image-label__title');
        title.lang = 'en';
        title.setAttribute('aria-hidden', 'true');
        title.style.backgroundImage = `url("${item.src}")`;
        figure.append(picture(item), title);
        return figure;
      }
      if (item.pairedScreens) {
        const scene = element('div', '', 'case-dotted-background case-device-pair');
        scene.setAttribute('role', 'img');
        scene.setAttribute('aria-label', item.alt);
        scene.style.setProperty('--device-source', `url("${item.src}")`);
        const frame = element('div', '', 'case-device-pair__frame');
        frame.append(element('div', '', 'case-device-pair__screen'));
        scene.append(frame, element('div', '', 'case-device-pair__phone'));
        return scene;
      }
      if (item.src) {
        const image = picture(item);
        if (item.theme === 'dotted') {
          const research = element('div', '', 'case-dotted-background case-research');
          research.append(image);
          return research;
        }
        return item.framed ? framedMedia(image, project.mediaTheme) : image;
      }
      return element(item.heading ? 'h4' : 'p', item.text);
    }));
    return chapter;
  });

  const storyBlocks = [intro];
  if (project.introDemo) storyBlocks.push(coverMedia(project.introDemo));
  return [...storyBlocks, ...chapters];
}

function renderProject(project) {
  const rail = document.querySelector('[data-overview]');
  const sidebar = rail.parentElement;
  const article = document.querySelector('.case-article');
  const reading = article.parentElement;
  const back = document.querySelector('.case-return');
  prepareRollingLabel(back.querySelector('span'));
  document.title = `${project.title} | Игорь Попов`;
  back.href = `/#${projectId}`;
  rail.append(...overview(project));
  article.append(...story(project));
  if (project.cover.beforeOverviewOnMobile) {
    const intro = article.querySelector('.case-intro');
    const cover = intro.firstElementChild;
    const compact = matchMedia('(max-width: 1000px), (max-height: 680px), (max-width: 1150px) and (max-height: 760px)');
    function placeCover() {
      const parent = compact.matches ? sidebar.parentElement : intro;
      if (cover.parentElement === parent) return;
      if (parent.moveBefore) parent.moveBefore(cover, parent.firstElementChild);
      else {
        const playing = !cover.paused;
        parent.prepend(cover);
        if (playing) cover.play().catch(() => {});
      }
    }
    placeCover();
    compact.addEventListener('change', placeCover);
  }
  const metrics = launchMetrics(project);
  const backToTop = element('button', '', 'back-to-top case-back-to-top');
  backToTop.type = 'button';
  backToTop.hidden = true;
  backToTop.setAttribute('aria-label', 'Вернуться к началу проекта');
  metrics.append(backToTop);
  reading.after(metrics);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!reducedMotion.matches && !staticMode) {
    initCasePhotoFog(article.querySelectorAll('img:not(.case-carousel img, .calculation-cover img)'), reducedMotion);
  }
  article.querySelectorAll('.case-carousel').forEach(gallery => {
    initCaseCarousel(gallery, { reducedMotion, staticMode });
  });

  function updateBackToTop() {
    backToTop.hidden = reading.scrollTop <= 1 && window.scrollY <= 1;
  }
  reading.addEventListener('scroll', updateBackToTop, { passive: true });
  window.addEventListener('scroll', updateBackToTop, { passive: true });
  backToTop.addEventListener('click', () => {
    const behavior = reducedMotion.matches || staticMode ? 'instant' : 'smooth';
    reading.scrollTo({ top: 0, behavior });
    window.scrollTo({ top: 0, behavior });
  });
  updateBackToTop();

  window.addEventListener('wheel', event => {
    if (reading.scrollHeight <= reading.clientHeight || reading.contains(event.target) || event.ctrlKey ||
      Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (sidebar.contains(event.target) && sidebar.scrollHeight > sidebar.clientHeight) return;
    const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16
      : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? reading.clientHeight : 1;
    reading.scrollTop += event.deltaY * unit;
  }, { passive: true });
}

const projectParam = document.body.dataset.project;
const projectId = projectParam === 'eis' ? 'heroes' : projectParam;
if (Object.hasOwn(projects, projectId)) {
  renderProject(projects[projectId]);
} else {
  location.replace('/');
}
