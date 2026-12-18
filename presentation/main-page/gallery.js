import { createGalleryOptics } from './gallery-optics.js?v=9';
import { prepareRollingLabel, staticMode } from './chrome.js';
import { dampedScrollState, paintIndexRow } from './scroll-motion.js';

const gallery = document.querySelector('.gallery-track');
const view = gallery.closest('[data-portfolio-view]');
const galleryWindow = gallery.parentElement;
const details = document.querySelector('.project-current');
const projects = [...document.querySelectorAll('.project-steps article')];
const links = [...document.querySelectorAll('.project-index a')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const projectIds = new Map(projects.map((project, i) => [project.id, i]));
for (const alias of ['eis', 'heroes']) projectIds.set(alias, projectIds.get('eis-sob'));
const count = projects.length;
const wrap = index => ((index % count) + count) % count;
const distanceTo = (index, position) => wrap(index - position + count / 2) - count / 2;

links.forEach(prepareRollingLabel);

const initialProject = projectIds.get('eis-sob') ?? 0;
const openingProject = projectIds.get(location.hash.slice(1)) ?? initialProject;
const slideLogos = projects.map(project => {
  if (!project.dataset.logo) return null;
  const logo = new Image();
  logo.className = 'gallery-project-logo';
  logo.alt = '';
  logo.src = project.dataset.logo;
  galleryWindow.append(logo);
  return logo;
});
const slides = projects.map((project, i) => {
  const slide = document.createElement('div');
  slide.className = 'gallery-slide';
  const background = project.dataset.photoBackground ?? '#000000';
  slide.style.backgroundColor = background;
  const img = new Image();
  img.alt = '';
  img.decoding = 'async';
  if (i === openingProject) img.fetchPriority = 'high';
  img.src = project.dataset.photo;
  img.dataset.background = background;
  const fog = img.cloneNode();
  fog.className = 'gallery-slide__fog';
  fog.removeAttribute('fetchpriority');
  slide.append(img, fog);
  if (project.dataset.motion) {
    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    const prime = project.hasAttribute('data-restart') && !reducedMotion.matches && !staticMode;
    video.preload = prime ? 'auto' : 'none';
    if (prime) video.src = project.dataset.motion;
    video.hidden = true;
    slide.append(video);
  }
  gallery.append(slide);
  return slide;
});

let active = -1;
let projectFlip;
let projectTransition;
let target = openingProject;
let position = target;
let frame = 0;
let origin = position;
let started = 0;
let originVelocity = 0;
let step;
let viewportHeight;
const videos = slides.map(slide => slide.querySelector('video'));
const optics = createGalleryOptics(galleryWindow, gallery, slides.map(slide => slide.firstElementChild), videos, paint);

videos.forEach((video, index) => {
  if (!video) return;
  let pendingFrame;
  video.addEventListener('playing', () => {
    if (reducedMotion.matches || staticMode || index !== active) return;
    video.hidden = false;
    if (!video.requestVideoFrameCallback) {
      paint();
      return;
    }
    const paintFrame = () => {
      pendingFrame = undefined;
      if (video.paused || video.hidden) return;
      if (reducedMotion.matches) {
        syncGalleryVideo();
        paint();
        return;
      }
      paint();
      pendingFrame = video.requestVideoFrameCallback(paintFrame);
    };
    if (pendingFrame === undefined) pendingFrame = video.requestVideoFrameCallback(paintFrame);
  });
  video.addEventListener('pause', () => {
    if (pendingFrame === undefined) return;
    video.cancelVideoFrameCallback(pendingFrame);
    pendingFrame = undefined;
  });
  if (!video.requestVideoFrameCallback) {
    video.addEventListener('timeupdate', () => {
      if (reducedMotion.matches) syncGalleryVideo();
      paint();
    });
  }
});

function syncGalleryVideo() {
  videos.forEach((video, index) => {
    if (!video) return;
    if (reducedMotion.matches || staticMode) video.hidden = true;
    if (view.hidden || document.hidden || index !== active || reducedMotion.matches || staticMode) {
      video.pause();
      if (projects[index].hasAttribute('data-restart') && (view.hidden || index !== active)) {
        video.hidden = true;
        if (video.currentTime > 0) video.currentTime = 0;
      }
      return;
    }
    if (!video.hasAttribute('src')) video.src = projects[index].dataset.motion;
    video.play().catch(() => { video.hidden = true; });
  });
}

function measureGallery() {
  viewportHeight = gallery.clientHeight;
  step = Math.max(parseFloat(getComputedStyle(gallery).width) * .747, viewportHeight / (count - 1));
  galleryWindow.style.setProperty('--frame-size', step + 'px');
  optics?.resize(step);
}

function pixelEdge(slot) {
  const ratio = window.devicePixelRatio || 1;
  return Math.round((viewportHeight / 2 + (slot - position - .5) * step) * ratio) / ratio;
}

function showProject(projectIndex) {
  if (active === projectIndex) return;
  const direction = active < 0 ? 0 : Math.sign(distanceTo(projectIndex, active));
  if (active >= 0) {
    links[active].removeAttribute('aria-current');
    links[active].classList.remove('is-rolling');
    links[projectIndex].classList.add('is-rolling');
  } else {
    links.find(link => link.hasAttribute('aria-current'))?.removeAttribute('aria-current');
  }
  active = projectIndex;
  syncGalleryVideo();
  links[active].setAttribute('aria-current', 'true');
  projectFlip?.cancel();
  projectTransition?.cancel();
  details.replaceChildren(...Array.from(projects[active].children, child => child.cloneNode(true)));
  prepareRollingLabel(details.querySelector('h2'));
  if (!staticMode && !reducedMotion.matches) {
    const style = getComputedStyle(details);
    projectTransition = details.animate([
      { opacity: .06, transform: 'translateX(var(--project-arrive-distance))', filter: 'blur(var(--project-arrive-blur))' },
      { opacity: 1, transform: 'translateX(0)', filter: 'blur(0)' },
    ], {
      duration: parseFloat(style.getPropertyValue('--project-arrive-duration')),
      easing: style.getPropertyValue('--interaction-ease').trim(),
    });
    if (direction && projectIndex === wrap(target)) {
      projectFlip = details.querySelector('.project-link .flip-button__body').animate([
        { transform: `rotateX(${180 * direction}deg)` },
        { transform: 'rotateX(0deg)' },
      ], {
        duration: parseFloat(style.getPropertyValue('--project-flip-duration')),
        easing: 'ease-in-out',
        composite: 'add',
      });
    }
  }
}

function paint() {
  if (view.hidden) return;
  const frames = slides.map((slide, i) => {
    const offset = distanceTo(i, position);
    const slot = Math.round(position + offset);
    const top = pixelEdge(slot);
    const bottom = pixelEdge(slot + 1);
    const center = (top + bottom) / 2;
    const tilt = Math.max(-1, Math.min(1, (center - viewportHeight / 2) / (viewportHeight * .42)));
    slide.style.setProperty('--frame-top', top + 'px');
    slideLogos[i]?.style.setProperty('--frame-top', top + 'px');
    slide.style.setProperty('--frame-height', (bottom - top) + 'px');
    slide.style.setProperty('--edge-tilt', tilt * 22 + 'deg');
    slide.style.setProperty('--fog-top-start', -top + 'px');
    slide.style.setProperty('--fog-top-end', (viewportHeight * .28 - top) + 'px');
    slide.style.setProperty('--fog-bottom-start', (viewportHeight * .72 - top) + 'px');
    slide.style.setProperty('--fog-bottom-end', (viewportHeight - top) + 'px');

    paintIndexRow(links[i].parentElement, offset);
    return { index: i, top, bottom };
  });

  const financeIndex = projectIds.get('finance');
  const financePulse = !staticMode && !document.hidden && Math.abs(distanceTo(financeIndex, position)) < .2 ? financeIndex : -1;
  const vtbIndex = projectIds.get('vtb');
  const ceilingLights = !staticMode && !document.hidden && Math.abs(distanceTo(vtbIndex, position)) < .2 ? vtbIndex : -1;
  optics?.draw(frames, reducedMotion.matches, financePulse, ceilingLights);
  showProject(wrap(Math.round(position)));
}

function scrollState(time) {
  return dampedScrollState(time, started, origin, target, originVelocity);
}

function render(time) {
  const state = scrollState(time);
  const settled = reducedMotion.matches || (Math.abs(state.offset) * step < .15 && Math.abs(state.velocity) * step < .002);
  position = settled ? target : target + state.offset;
  paint();
  frame = settled ? 0 : requestAnimationFrame(render);
}

function goTo(next) {
  const now = performance.now();
  const state = frame ? scrollState(now) : null;
  origin = state ? target + state.offset : position;
  originVelocity = state?.velocity ?? 0;
  target = next;
  started = now;
  if (reducedMotion.matches) {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    position = target;
    paint();
    return;
  }
  if (!frame) frame = requestAnimationFrame(render);
}

function select(projectIndex) {
  goTo(target + distanceTo(projectIndex, target));
}

document.documentElement.classList.add('is-interactive');
measureGallery();
paint();
addEventListener('resize', () => {
  if (view.hidden) return;
  measureGallery();
  paint();
}, { passive: true });
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    projectFlip?.cancel();
    details.getAnimations().forEach(animation => animation.cancel());
  }
  syncGalleryVideo();
  paint();
});

let lastWheelTime = -Infinity;
let wheelDirection = 0;
let wheelDistance = 0;
let wheelHandled = false;
addEventListener('wheel', event => {
  if (view.hidden) return;
  if (event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  if (event.cancelable) event.preventDefault();
  const direction = Math.sign(event.deltaY);
  if (event.timeStamp - lastWheelTime > 140 || direction !== wheelDirection) {
    wheelDirection = direction;
    wheelDistance = 0;
    wheelHandled = false;
  }
  lastWheelTime = event.timeStamp;
  if (wheelHandled) return;

  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
  wheelDistance += Math.abs(event.deltaY) * unit;
  if (wheelDistance < 14) return;
  wheelHandled = true;
  goTo(target + direction);
}, { passive: false });

let touchStart;
addEventListener('pointerdown', event => {
  if (view.hidden) return;
  if (event.isPrimary && event.pointerType === 'touch') touchStart = event.clientY;
}, { passive: true });
addEventListener('pointercancel', () => { touchStart = undefined; }, { passive: true });
addEventListener('pointerup', event => {
  if (view.hidden) return;
  if (!event.isPrimary || event.pointerType !== 'touch' || touchStart === undefined) return;
  const delta = touchStart - event.clientY;
  touchStart = undefined;
  if (Math.abs(delta) >= 30) goTo(target + Math.sign(delta));
}, { passive: true });

addEventListener('hashchange', () => {
  if (view.hidden) return;
  const next = projectIds.get(location.hash.slice(1));
  if (next !== undefined) select(next);
});
document.querySelector('.project-index').addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  history.replaceState(null, '', link.hash);
  select(projectIds.get(link.hash.slice(1)));
});
document.addEventListener('visibilitychange', syncGalleryVideo);
document.addEventListener('portfoliochange', () => {
  touchStart = undefined;
  cancelAnimationFrame(frame);
  frame = 0;
  if (!view.hidden) {
    position = target = projectIds.get(location.hash.slice(1)) ?? wrap(target);
    measureGallery();
    paint();
  }
  syncGalleryVideo();
});

addEventListener('keydown', event => {
  if (view.hidden) return;
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  const direction = { ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1 }[event.key];
  if (!direction) return;
  event.preventDefault();
  if (!event.repeat) goTo(target + direction);
});
