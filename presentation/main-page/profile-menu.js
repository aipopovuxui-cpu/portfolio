import { prepareRollingLabel, staticMode } from './chrome.js';

const menu = document.querySelector('.profile-menu');
const toggle = menu.querySelector('.profile-menu__toggle');
const panel = menu.querySelector('.profile-menu__panel');
const caption = menu.querySelector('.profile-menu__current');
const links = [...panel.querySelectorAll('[data-section]')];
const projectsPath = new URL(panel.querySelector('[data-section="projects"]').href).pathname;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const initialView = document.querySelector('[data-portfolio-view]');
const views = new Map([[initialView.dataset.portfolioView, initialView]]);
let section;
let navigation = 0;

// The header and styles stay mounted when the address changes.
for (const node of document.querySelectorAll('head link[href], .header a[href]')) node.href = node.href;
for (const image of document.querySelectorAll('.header img')) image.src = image.src;
prepareRollingLabel(toggle.querySelector('.profile-menu__label'));
for (const link of links) {
  if (!link.querySelector('.section-label')) prepareRollingLabel(link);
}

function sectionAt(url) {
  if (url.pathname.replace(/index\.html$/, '') === projectsPath) return 'projects';
  return url.searchParams.get('view') === 'contact' ? 'contact' : 'about';
}

function selectSection(name) {
  section = name;
  for (const link of links) {
    if (link.dataset.section === name) {
      link.setAttribute('aria-current', 'page');
      caption.textContent = link.getAttribute('aria-label');
    } else link.removeAttribute('aria-current');
  }
}
selectSection(sectionAt(new URL(location.href)));

function setOpen(open) {
  toggle.setAttribute('aria-expanded', String(open));
  panel.inert = !open;
  if (open) panel.scrollTop = 0;
}

toggle.addEventListener('click', () => setOpen(panel.inert));
function closeOutside(event) {
  if (!panel.inert && !menu.contains(event.target)) setOpen(false);
}
document.addEventListener('pointerdown', closeOutside);
document.addEventListener('focusin', closeOutside);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !panel.inert) {
    setOpen(false);
    toggle.focus({ preventScroll: true });
  }
});

// Keep scrolling inside the panel independent of the gallery's slide controls.
for (const type of ['wheel', 'pointerdown', 'keydown']) {
  menu.addEventListener(type, event => {
    if (type !== 'keydown' || (!panel.inert && event.key !== 'Escape')) event.stopPropagation();
  });
}

async function loadView(name, url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Cannot open ' + name);
  const template = document.createElement('template');
  template.innerHTML = await response.text();
  const view = template.content.querySelector('[data-portfolio-view]');
  if (view?.dataset.portfolioView !== name) throw new Error('Missing view ' + name);
  view.querySelector('.gallery-intro__shutters')?.remove();
  const src = new URL(template.content.querySelector('script[data-view-module]').getAttribute('src'), url);
  const preload = document.createElement('link');
  preload.rel = 'modulepreload';
  preload.href = src;
  document.head.append(preload);
  const styles = [...template.content.querySelectorAll('link[data-view-style]')];
  await Promise.all(styles.map(style => new Promise((resolve, reject) => {
    style.href = new URL(style.getAttribute('href'), url);
    style.onload = resolve;
    style.onerror = reject;
    document.head.append(style);
  })));
  view.hidden = true;
  view.dataset.module = src.href;
  return view;
}

async function navigate(url, push) {
  const id = ++navigation;
  const next = sectionAt(url);
  if (next === section) return;
  const name = next === 'projects' ? 'projects' : 'about';
  try {
    if (!views.has(name)) views.set(name, loadView(name, url));
    const view = await views.get(name);
    if (id !== navigation) return;
    const show = async () => {
      if (id !== navigation) return;
      if (push) history.pushState(null, '', url);
      document.querySelectorAll('.gallery-intro, .gallery-intro__shutters').forEach(el => el.remove());
      const previous = document.querySelector('[data-portfolio-view]:not([hidden])');
      if (previous !== view) previous.hidden = true;
      root.classList.toggle('is-interactive', name === 'projects');
      root.classList.toggle('is-contact-view', next === 'contact');
      document.body.classList.toggle('about-page', name === 'about');
      if (!view.isConnected) document.body.append(view);
      view.hidden = false;
      selectSection(next);
      document.title = caption.textContent + ' | Игорь Попов';
      document.dispatchEvent(new Event('portfoliochange'));
      if (view.dataset.module) {
        await import(view.dataset.module);
        delete view.dataset.module;
      }
    };
    if (document.startViewTransition && !staticMode && !reduced.matches) {
      await document.startViewTransition(show).updateCallbackDone;
    } else await show();
  } catch (error) {
    console.error(error);
    if (id === navigation) location.assign(url);
  }
}

panel.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  setOpen(false);
  if (!link.dataset.section) return;
  event.preventDefault();
  toggle.focus({ preventScroll: true });
  const url = new URL(link.href);
  if (link.dataset.section === 'projects') {
    url.hash = document.querySelector('.project-index a[aria-current]')?.hash || '';
  }
  if (staticMode) url.searchParams.set('static', '');
  navigate(url, true);
});
addEventListener('popstate', () => {
  setOpen(false);
  navigate(new URL(location.href), false);
});
