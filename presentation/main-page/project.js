import { carousel } from './case-carousel.js?v=2';
import { projects } from './project-data.js?v=51-autotechnolog-skills';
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

function drawProblemMap({ title, branches, result, impact, detailed }) {
  const base = detailed ? 'calculation-map' : 'case-problem-map';
  const diagram = element('figure', '', 'case-dotted-background ' + base);
  const nodes = element(detailed ? 'ol' : 'ul', '', base + '__branches');
  for (const [label, detail, tool] of branches) {
    const node = element('li');
    node.append(element('strong', label), element('span', detail), element('span', tool, base + '__tool'));
    nodes.append(node);
  }
  const outcome = element('div', '', base + '__outcome');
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


function calculationCover(cover) {
  const button = element('button', '', 'calculation-cover');
  button.type = 'button';
  const video = element('video', '', 'calculation-cover__canvas');
  video.width = cover.width;
  video.height = cover.height;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'none';
  video.poster = cover.src;
  video.setAttribute('aria-hidden', 'true');
  button.append(video);

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = staticMode || motion.matches;
  let visible = false;
  function sync() {
    button.classList.toggle('is-paused', paused);
    button.setAttribute('aria-label', paused ? 'Воспроизвести анимацию расчёта' : 'Приостановить анимацию расчёта');
    if (paused || !visible || document.hidden) {
      video.pause();
      return;
    }
    video.play().catch(error => {
      if (error.name !== 'AbortError' && !video.error) {
        paused = true;
        sync();
      }
    });
  }
  button.addEventListener('click', () => {
    visible = true;
    paused = !paused;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', () => {
    paused = staticMode || motion.matches;
    sync();
  });
  video.addEventListener('error', () => {
    button.disabled = true;
    button.setAttribute('aria-label', cover.alt);
    video.replaceWith(picture(cover, 'eager'));
  }, { once: true });
  video.src = cover.videoSrc;
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    sync();
  }, { threshold: .25 });
  observer.observe(video);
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
  const skills = project.skills?.length && pair('Компетенции:', project.skills.join(' / '));
  if (skills) skills.lastElementChild.lang = 'en';
  facts.append(
    pair('Период:', project.period),
    ...(project.client ? [pair('Клиент:', project.client)] : []),
    role,
    ...(skills ? [skills] : []),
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
  const hero = document.querySelector('#autotechnolog-hero');
  const cover = hero instanceof HTMLTemplateElement
    ? hero.content.firstElementChild.cloneNode(true)
    : coverMedia(project.cover);
  const paragraph = element('p', lead);
  const demo = project.introDemo ? coverMedia(project.introDemo) : null;
  const sections = project.sections ?? [];
  const problemTemplate = document.querySelector('#autotechnolog-problem');
  const featuredProblem = hero?.dataset.leadImage && problemTemplate instanceof HTMLTemplateElement
    ? sections.find(section => section.title === 'Проблема')
    : undefined;
  if (hero?.dataset.leadImage) {
    const stack = element('div', '', 'case-hero-stack');
    const leadBlock = element('div', '', 'case-cover-lead');
    const content = element('div', '', 'case-cover-lead__content');
    const image = element('img');
    image.src = hero.dataset.leadImage;
    image.alt = 'Роботизированный захват держит карточку модели MI STanMI 200';
    image.width = 332;
    image.height = 332;
    image.decoding = 'async';
    content.append(image, paragraph);
    leadBlock.append(heading, content);
    stack.append(cover, leadBlock);
    if (featuredProblem) {
      const feature = problemTemplate.content.firstElementChild.cloneNode(true);
      feature.querySelector('h2').textContent = featuredProblem.title;
      feature.querySelector('p').textContent = featuredProblem.items[0].text;
      stack.append(feature);
    }
    const task = document.querySelector('#autotechnolog-task');
    if (task instanceof HTMLTemplateElement) stack.append(task.content.firstElementChild.cloneNode(true));
    const solutions = document.querySelector('#autotechnolog-solutions');
    if (demo && solutions instanceof HTMLTemplateElement) {
      const block = solutions.content.firstElementChild.cloneNode(true);
      demo.id = 'calculation-demo';
      block.append(demo);
      stack.append(block);
    }
    intro.append(stack);
  } else {
    intro.append(cover, heading, paragraph);
  }
  if (rest.length) {
    const copy = element('div', '', 'case-intro-copy');
    copy.append(...rest.map(text => element('p', text)));
    intro.append(copy);
  }

  const chapters = sections.filter(section => section !== featuredProblem).map(({ title, items }) => {
    const chapter = element('section', '', 'case-chapter');
    if (title) chapter.append(element('h3', title));
    chapter.append(...items.map(item => {
      if (item.scheme) {
        const inline = element('button', '', 'eis-scheme');
        inline.type = 'button';
        inline.setAttribute('aria-label', 'Увеличить схему. ' + item.alt);
        inline.append(picture(item));
        inline.addEventListener('click', () => {
          const modal = element('dialog', '', 'eis-detail');
          modal.setAttribute('aria-label', item.alt);
          const close = element('button', 'Закрыть', 'eis-detail-close');
          close.type = 'button';
          const stage = element('div', '', 'eis-detail-stage');
          stage.append(picture(item,'eager'));
          modal.append(close, stage);
          document.body.append(modal);
          modal.addEventListener('close', () => {modal.remove(); inline.focus({preventScroll:true});}, {once:true});
          close.addEventListener('click', () => modal.close());
          modal.addEventListener('click', e => {if (e.target===modal) modal.close();});
          modal.showModal();
        });
        return inline;
      }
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
  if (demo && !demo.parentElement) storyBlocks.push(demo);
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
        const video = cover instanceof HTMLVideoElement ? cover : cover.querySelector('video');
        const playing = video && !video.paused;
        parent.prepend(cover);
        if (playing) video.play().catch(() => {});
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
    initCasePhotoFog(article.querySelectorAll('img:not(.case-carousel img, .calculation-cover img, .case-hero-stack img)'), reducedMotion);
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
const projectId = ['eis', 'heroes'].includes(projectParam) ? 'eis-sob' : projectParam;
if (Object.hasOwn(projects, projectId)) {
  renderProject(projects[projectId]);
} else {
  location.replace('/');
}
