import { expertiseTyping, initCaseStoryTyping } from './motion.js?v=23';
import { initDotCursor } from './cursor.js';
import { playPortfolioLottie } from './portfolio-lottie.js?v=mobile-motion';

const menu = document.getElementById('site-menu');
const menuToggle = document.querySelector('[aria-controls="site-menu"]');
const progress = document.querySelector('.scroll-progress');
const mark = document.querySelector('.case-mark');
const rotationDistance = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-mark-scroll-distance'));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionOn = !matchMedia('(max-width: 768px)').matches && !reducedMotion.matches &&
  !new URLSearchParams(location.search).has('static');
if (motionOn) initDotCursor();
playPortfolioLottie(document, { autoplay: motionOn });

const caseTitle = document.getElementById('case-title');
const shortProjectTitle = title => title?.split(/\s*[—–]\s*|\s+-\s+/u, 1)[0].trim();
async function loadProjectOptions(content) {
  const siteRoot = new URL('/', location.href);
  const homepage = new URL('presentation/', siteRoot);
  const response = await fetch(homepage, { cache: 'no-cache' });
  if (!response.ok) throw new Error('Не удалось загрузить список проектов.');
  const parser = new DOMParser();
  const doc = parser.parseFromString(await response.text(), 'text/html');
  const { apply, projectDestination, resolve } = window.PortfolioEditor;
  const builtInNames = new Map([
    ['eis-sob.html', 'ЕИС СОБ'], ['case-2.html', 'АВТОТЕХНОЛОГ'], ['case-3.html', 'FINANCE'],
    ['case-4.html', 'CARGO PLUS'], ['case-5.html', 'RADAR'], ['case-6.html', 'PRISM'],
  ]);
  const heading = card => card.querySelector('.showcase__case-title')?.textContent.trim();
  const selector = '#section-4 .showcase__card';
  const originalHeadings = new Map([...doc.querySelectorAll(selector)].map(card => [card.id, heading(card)]));
  const copies = new Map((content.blocks || []).filter(block => block.type === 'copy').map(block => [block.id, block]));
  const copyCounts = new Map();
  const copyNumbers = new Map();
  apply(doc, 'index.html', content);
  for (const id of copies.keys()) {
    const card = doc.getElementById(id);
    const href = card?.matches(selector) && projectDestination(card, siteRoot, content);
    if (!href) continue;
    const file = href.pathname.split('/').pop();
    const number = (copyCounts.get(file) || 0) + 1;
    copyCounts.set(file, number);
    copyNumbers.set(id, number);
  }
  return [...doc.querySelectorAll(selector)].flatMap(card => {
    const href = projectDestination(card, siteRoot, content);
    if (!href) return [];
    const file = href.pathname.split('/').pop();
    const title = heading(card);
    const shortName = builtInNames.get(file);
    const project = content.cases?.[file];
    let label = title === originalHeadings.get(card.id) && shortName ? shortName : title;
    const copy = copies.get(card.id);
    if (project?.copyRoot) {
      if (title === project.copyHeading) label = project.title;
    } else if (copy) {
      const initial = heading(parser.parseFromString(copy.html, 'text/html'));
      if (title === initial) {
        const source = resolve(doc, copy.anchor);
        const sourceHeading = source && heading(source);
        const name = source && shortName && originalHeadings.get(source.id) === sourceHeading ? shortName : initial;
        label = `${shortProjectTitle(name) || shortName || file} ${copyNumbers.get(card.id)}`;
      }
    }
    if (card.hidden || card.hasAttribute('data-portfolio-project-hidden')) return [];
    return [{ id: card.id, href, label: shortProjectTitle(label) || shortName || file, isCopy: Boolean(copy) }];
  });
}

if (caseTitle) {
  const content = window.PORTFOLIO_CONTENT || {};
  const picker = document.createElement('div');
  picker.className = 'case-picker';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'case-picker__toggle';
  const titleLabel = document.createElement('span');
  titleLabel.textContent = shortProjectTitle(caseTitle.textContent);
  button.append(titleLabel);
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', 'case-picker-list');
  const list = document.createElement('nav');
  list.id = 'case-picker-list';
  list.className = 'case-picker__list';
  list.setAttribute('aria-label', 'Выбрать проект');
  list.hidden = true;
  caseTitle.before(picker);
  caseTitle.replaceChildren(button);
  picker.append(caseTitle, list);

  const setOpen = open => {
    list.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  };
  let loading;
  const prepareOptions = () => loading ||= loadProjectOptions(content).then(projects => {
    const requested = new URLSearchParams(location.search).get('project');
    const matching = projects.filter(project => project.href.pathname === location.pathname);
    const active = requested ? matching.find(project => project.id === requested) :
      matching.find(project => !project.isCopy) || matching[0];
    for (const project of projects) {
      const link = document.createElement('a');
      link.href = project.href.href;
      link.textContent = project.label;
      if (project === active) {
        titleLabel.textContent = project.label;
        link.setAttribute('aria-current', 'page');
      }
      list.append(link);
    }
  }).catch(() => { loading = undefined; });
  void prepareOptions();
  button.addEventListener('click', async () => {
    await prepareOptions();
    if (list.childElementCount) setOpen(list.hidden);
  });
  picker.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !list.hidden) {
      event.preventDefault();
      setOpen(false);
      button.focus();
    } else if (event.key === 'ArrowDown' && event.target === button) {
      event.preventDefault();
      void prepareOptions().then(() => {
        if (!list.childElementCount || document.activeElement !== button) return;
        setOpen(true);
        (list.querySelector('[aria-current]') || list.firstElementChild)?.focus();
      });
    }
  });
  document.addEventListener('click', event => {
    if (!picker.contains(event.target)) setOpen(false);
  });
  picker.addEventListener('focusout', event => {
    if (!picker.contains(event.relatedTarget)) setOpen(false);
  });
}

if (motionOn) {
  initCaseStoryTyping(document.querySelector('.case-story'), reducedMotion);
  const elements = document.querySelectorAll('.case-layout :is(h2, h3, h4, p, dt, dd, figcaption, .case-back)');
  for (const element of elements) {
    if (!element.closest('.case-story')) expertiseTyping(element)(1);
  }
}

menuToggle.addEventListener('click', () => {
  menu.showModal();
  menu.querySelector('.site-menu__panel').getBoundingClientRect();
  menu.classList.add('is-visible');
  menuToggle.setAttribute('aria-expanded', 'true');
});
menu.querySelector('button').addEventListener('click', () => menu.close());
menu.addEventListener('click', event => {
  if (event.target === menu || event.target.closest('a')) menu.close();
});
menu.addEventListener('close', () => {
  menu.classList.remove('is-visible');
  menuToggle.setAttribute('aria-expanded', 'false');
});

const updateProgress = () => {
  const page = document.scrollingElement;
  const range = page.scrollHeight - page.clientHeight;
  const value = range ? Math.max(0, Math.min(1, page.scrollTop / range)) : 0;
  progress.style.setProperty('--scroll-progress-value', value);
  progress.setAttribute('aria-valuenow', Math.round(value * 100));
  progress.classList.toggle('is-visible', value > 0);
  mark.style.setProperty('--case-mark-rotation', `${motionOn && !reducedMotion.matches ? page.scrollTop / rotationDistance : 0}turn`);
};
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress, { passive: true });
reducedMotion.addEventListener('change', updateProgress);
updateProgress();
