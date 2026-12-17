import { prepareRollingLabel, staticMode } from '../main-page/chrome.js';
import { dampedScrollState, paintIndexRow } from '../main-page/scroll-motion.js';
import { prepareStatCount } from '../js/stat-count.js?v=5';
import { observeEntry, prepareTextReveal } from '../main-page/text-reveal.js?v=2';
import { prepareToolsGame, showResultSparks } from './tools-game.js?v=14';

const scrollArea = document.querySelector('.about-scroll');
const index = document.querySelector('.about-index');
const profile = document.querySelector('.about-page .profile');
const view = scrollArea.closest('[data-portfolio-view]');
let contactView;
const scrollCue = document.querySelector('.about-scroll-cue');
const cueSize = Number(scrollCue.firstElementChild.getAttribute('width'));
const copyright = scrollCue.parentElement;
const backToTop = document.querySelector('.about-back-to-top');
const studioFrame = scrollArea.querySelector('.about-studio-frame');
const allEntries = [...index.querySelectorAll('a')].map(link => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
}));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const noMotion = () => staticMode || reducedMotion.matches;
const interactionEase = getComputedStyle(document.documentElement).getPropertyValue('--interaction-ease').trim();
let current = 0;
let stops = [];
let indexFrame = 0;
let scrollFrame = 0;
let trajectory;
let touchScrolling = false;

let entries;
function configureAbout() {
  contactView = document.documentElement.classList.contains('is-contact-view');
  entries = contactView ? allEntries.filter(({ link }) => link.hash === '#contact') : allEntries;
  current = 0;
  const title = contactView ? 'Контакты' : 'Обо мне';
  document.title = title + ' | Игорь Попов';
  scrollArea.parentElement.setAttribute('aria-label', title);
  scrollArea.setAttribute('aria-label', 'Содержание страницы «' + title + '»');
  index.querySelector('[aria-current]')?.removeAttribute('aria-current');
  entries[0].link.setAttribute('aria-current', 'location');
  backToTop.hidden = true;
}

configureAbout();
allEntries.forEach(({ link }) => prepareRollingLabel(link));
document.body.classList.add('has-about-index');

const patentButton = document.querySelector('.about-patent');
const patentPopup = document.querySelector('#about-patent-popup');
const patentFrame = patentPopup.querySelector('.about-patent-frame');
const patentPanel = patentPopup.querySelector('.about-patent-panel');
const patentClose = patentPopup.querySelector('.about-modal-close');

patentButton.addEventListener('click', () => {
  if (patentPopup.open) return;
  patentPopup.showModal();
  patentPanel.scrollTop = 0;
  patentFrame.getBoundingClientRect();
  patentPopup.classList.add('is-visible');
});

async function closePatent() {
  if (!patentPopup.classList.contains('is-visible')) return;
  patentPopup.classList.remove('is-visible');
  await Promise.allSettled(patentFrame.getAnimations().map(animation => animation.finished));
  patentPopup.close();
}

patentClose.addEventListener('click', closePatent);
patentPopup.addEventListener('click', event => {
  if (event.target === patentPopup) closePatent();
});
patentPopup.addEventListener('cancel', event => {
  event.preventDefault();
  closePatent();
});

const toolsResult = document.querySelector('.about-tools-result');
const resultFrame = toolsResult.querySelector('.about-tools-result-frame');
const resultPanel = toolsResult.querySelector('.about-patent-panel');
const resultTitle = toolsResult.querySelector('#about-tools-result-title');
const resultClose = toolsResult.querySelector('.about-modal-close');
const contactInvitation = scrollArea.querySelector('.about-contact-invitation');
const resultInvitation = contactInvitation.cloneNode(true);
const resultContact = document.createElement('div');
resultContact.className = 'about-tools-result-contact';
resultContact.append(
  resultInvitation,
  scrollArea.querySelector('.about-contact-actions').cloneNode(true),
);
toolsResult.querySelector('.about-patent-copy').append(resultContact);
const setResultWordVisible = staticMode ? () => {} : prepareContactWord(resultInvitation);
let stopResultSparks;

function showToolsResult() {
  toolsResult.showModal();
  resultPanel.scrollTop = 0;
  resultFrame.getBoundingClientRect();
  toolsResult.classList.add('is-visible');
  if (!noMotion()) stopResultSparks = showResultSparks(toolsResult);
  resultTitle.focus({ preventScroll: true });
  setResultWordVisible(true);
}

async function closeToolsResult() {
  if (!toolsResult.classList.contains('is-visible')) return;
  toolsResult.classList.remove('is-visible');
  stopResultSparks?.();
  stopResultSparks = undefined;
  setResultWordVisible(false);
  await Promise.allSettled(resultFrame.getAnimations().map(animation => animation.finished));
  toolsResult.close();
}

resultClose.addEventListener('click', closeToolsResult);
toolsResult.addEventListener('click', event => {
  if (event.target === toolsResult) closeToolsResult();
});
toolsResult.addEventListener('cancel', event => {
  event.preventDefault();
  closeToolsResult();
});
const resetToolsGame = prepareToolsGame(scrollArea.querySelector('.about-tools'), noMotion, showToolsResult);
toolsResult.addEventListener('close', resetToolsGame);

const clientGrid = scrollArea.querySelector('.about-clients');
let activeClientFrame = null;
function updateClientGridMask() {
  if (!activeClientFrame) {
    clientGrid.style.removeProperty('--about-client-grid-mask');
    return;
  }
  const { left, top } = clientGrid.getBoundingClientRect();
  const box = activeClientFrame.getBoundingClientRect();
  const hole = `linear-gradient(black 0 0) ${box.left - left}px ${box.top - top}px / ${box.width + 1}px ${box.height + 1}px no-repeat`;
  clientGrid.style.setProperty('--about-client-grid-mask', `linear-gradient(black 0 0) subtract, ${hole}`);
}

for (const tile of clientGrid.children) {
  const image = tile.querySelector('img');
  const body = document.createElement('span');
  body.className = 'flip-button__body';
  tile.classList.add('flip-button', 'flip-button--manual');
  image.before(body);
  for (const side of ['front', 'back']) {
    const face = document.createElement('span');
    face.className = `flip-button__face flip-button__face--${side}`;
    if (side === 'back') face.setAttribute('aria-hidden', 'true');
    face.append(side === 'front' ? image : image.cloneNode());
    body.append(face);
  }
  tile.addEventListener('pointerenter', () => {
    if (noMotion()) return;
    activeClientFrame = tile;
    updateClientGridMask();
  });
  tile.addEventListener('pointerleave', () => {
    if (activeClientFrame !== tile) return;
    requestAnimationFrame(async () => {
      const transitions = body.getAnimations({ subtree: true })
        .filter(animation => animation.transitionProperty === 'transform');
      await Promise.allSettled(transitions.map(animation => animation.finished));
      if (activeClientFrame !== tile || tile.matches(':hover')) return;
      activeClientFrame = null;
      updateClientGridMask();
    });
  });
}
reducedMotion.addEventListener('change', () => {
  if (!reducedMotion.matches || !activeClientFrame) return;
  activeClientFrame = null;
  updateClientGridMask();
});

const experience = scrollArea.querySelector('.about-timeline');
const experiencePreview = document.querySelector('.about-experience-preview');
const previewImage = experiencePreview.querySelector('img');
const previewVideo = experiencePreview.querySelector('video');
let previewRow;
let previewPointer;
let previewEntrance;
let previewRequest;

function hideExperiencePreview() {
  previewRow = null;
  previewRequest?.abort();
  previewEntrance?.cancel();
  experiencePreview.classList.remove('is-visible', 'is-playing');
  if (previewVideo.hasAttribute('src')) {
    previewVideo.removeAttribute('src');
    previewVideo.load();
  }
}

experience.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch') return;
  const row = event.target.closest('[data-preview-src]');
  if (!row) {
    hideExperiencePreview();
    return;
  }

  const size = previewImage.width;
  const edge = 8;
  const gap = 20;
  const right = event.clientX + gap;
  const x = right + size <= innerWidth - edge ? right : Math.max(edge, event.clientX - gap - size);
  const y = Math.max(edge, event.clientY - size - 28);
  previewPointer = [event.clientX, event.clientY];
  experiencePreview.style.translate = `${x}px ${y}px`;

  if (row === previewRow) return;
  hideExperiencePreview();
  previewRow = row;
  previewRequest = new AbortController();
  const { signal } = previewRequest;
  function showPreview() {
    if (experiencePreview.classList.contains('is-visible')) return;
    experiencePreview.classList.add('is-visible');
    if (!noMotion()) {
      previewEntrance = experiencePreview.animate([
        { transform: 'translateY(12px) scale(.333333)' },
        { transform: 'none' },
      ], { duration: 460, easing: interactionEase });
    }
  }

  previewImage.src = row.dataset.previewSrc;
  previewImage.decode().then(() => {
    if (!signal.aborted) showPreview();
  }).catch(() => {});

  if (!noMotion() && row.dataset.previewVideo) {
    previewVideo.src = row.dataset.previewVideo;
    previewVideo.play().then(() => {
      if (signal.aborted) return;
      experiencePreview.classList.add('is-playing');
      showPreview();
    }).catch(() => {});
  }
});
experience.addEventListener('pointerleave', hideExperiencePreview);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hideExperiencePreview();
});
scrollArea.addEventListener('scroll', () => {
  if (previewRow && !previewRow.contains(document.elementFromPoint(...previewPointer))) hideExperiencePreview();
}, { passive: true });

const textBlocks = !staticMode
  ? scrollArea.querySelectorAll('h1, h2, h3, p:not(.about-contact-invitation), dt, .about-expertise li > span, .about-reviews figcaption')
  : [];

function measureStops() {
  if (view.hidden) return;
  const viewport = scrollArea.getBoundingClientRect();
  scrollArea.style.setProperty('--about-profile-height', profile.getBoundingClientRect().height + 'px');
  scrollArea.style.setProperty('--about-page-height', viewport.height + 'px');
  const inset = parseFloat(getComputedStyle(entries[0].section).paddingTop);
  const readingHeight = Math.max(80, viewport.height - inset * 2);
  const bounds = entries.map(({ section }) => section.getBoundingClientRect());
  const limit = scrollArea.scrollHeight - scrollArea.clientHeight;
  if (!contactView) {
    const footerText = copyright.getBoundingClientRect();
    const cueCenter = Math.max(cueSize / 2, Math.min(studioFrame.getBoundingClientRect().left - 72, footerText.left - 12 - cueSize / 2));
    scrollCue.style.setProperty('--about-cue-center', `${cueCenter - footerText.left}px`);
  }

  stops = entries.flatMap((entry, i) => {
    const box = bounds[i];
    const top = box.top - viewport.top + scrollArea.scrollTop;
    entry.start = Math.max(0, Math.min(limit, top));
    entry.end = Math.max(entry.start, Math.min(limit, top + box.height - viewport.height));
    const distance = entry.end - entry.start;
    const segments = distance > 2 ? Math.ceil(distance / readingHeight) : 0;
    return [entry.start, ...Array.from({ length: segments }, (_, step) => entry.start + distance * (step + 1) / segments)];
  });
  if (activeClientFrame) updateClientGridMask();
  queueIndexUpdate();
}

function updateIndex() {
  indexFrame = 0;
  const top = scrollArea.scrollTop;
  const next = entries.findIndex(entry => entry.start > top + 1);
  let position = next === -1 ? entries.length - 1 : Math.max(0, next - 1);
  if (next > 0) {
    const from = entries[next - 1].end;
    position += Math.max(0, Math.min(1, (top - from) / Math.max(1, entries[next].start - from)));
  }
  const active = Math.round(position);
  if (active !== current) {
    entries[current].link.removeAttribute('aria-current');
    entries[current].link.classList.remove('is-rolling');
    entries[active].link.setAttribute('aria-current', 'location');
    entries[active].link.classList.add('is-rolling');
    current = active;
  }
  entries.forEach(({ link }, i) => paintIndexRow(link.parentElement, i - (noMotion() ? active : position)));
  if (!contactView) {
    scrollCue.hidden = active === entries.length - 1;
    backToTop.hidden = top <= 1;
  }
}

function queueIndexUpdate() {
  if (!indexFrame) indexFrame = requestAnimationFrame(updateIndex);
}

function scrollState(time) {
  const { started, origin, target, velocity } = trajectory;
  return dampedScrollState(time, started, origin, target, velocity);
}

function renderScroll(time) {
  const { offset, velocity } = scrollState(time);
  const settled = Math.abs(offset) < .15 && Math.abs(velocity) < .002;
  scrollArea.scrollTop = trajectory.target + (settled ? 0 : offset);
  scrollFrame = settled ? 0 : requestAnimationFrame(renderScroll);
}

function cancelScroll() {
  if (scrollFrame) cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
}

function goTo(target, smooth = true) {
  const started = performance.now();
  const velocity = scrollFrame ? scrollState(started).velocity : 0;
  const origin = scrollArea.scrollTop;
  if (!smooth || noMotion() || Math.abs(target - origin) < 1) {
    cancelScroll();
    scrollArea.scrollTop = target;
    queueIndexUpdate();
    return;
  }
  trajectory = { origin, target, velocity, started };
  if (!scrollFrame) scrollFrame = requestAnimationFrame(renderScroll);
}

function restoreSection() {
  if (view.hidden) return;
  const destination = entries.find(({ link }) => link.hash === location.hash);
  goTo(destination?.start ?? 0, false);
}

function navigateToSection(event) {
  const link = event.target.closest('a');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const destination = entries.find(entry => entry.link.hash === link.hash);
  if (!destination || !link.getAttribute('href').startsWith('#')) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  goTo(destination.start);
}
index.addEventListener('click', navigateToSection);
backToTop.addEventListener('click', navigateToSection);
index.addEventListener('focusin', event => {
  if (!event.target.matches('a:focus-visible')) return;
  const frame = index.getBoundingClientRect();
  const link = event.target.getBoundingClientRect();
  if (link.top < frame.top || link.bottom > frame.bottom) {
    goTo(entries.find(entry => entry.link === event.target).start, false);
  }
});
scrollArea.addEventListener('scroll', queueIndexUpdate, { passive: true });
scrollArea.addEventListener('pointerdown', event => {
  cancelScroll();
  touchScrolling = event.pointerType === 'touch';
});
scrollArea.addEventListener('scrollend', () => {
  if (contactView || !touchScrolling) return;
  touchScrolling = false;
  const top = scrollArea.scrollTop;
  const closest = stops.reduce((best, stop) => Math.abs(stop - top) < Math.abs(best - top) ? stop : best, stops[0]);
  goTo(closest);
});
addEventListener('hashchange', restoreSection);
reducedMotion.addEventListener('change', () => {
  measureStops();
  if (noMotion()) {
    hideExperiencePreview();
    stopResultSparks?.();
    stopResultSparks = undefined;
  }
  if (noMotion() && scrollFrame) goTo(trajectory.target, false);
  queueIndexUpdate();
});

measureStops();
restoreSection();
cancelAnimationFrame(indexFrame);
updateIndex();
const resizeObserver = new ResizeObserver(measureStops);
resizeObserver.observe(scrollArea);
resizeObserver.observe(profile);
resizeObserver.observe(copyright);
allEntries.forEach(({ section }) => resizeObserver.observe(section));

document.addEventListener('portfoliochange', () => {
  cancelScroll();
  touchScrolling = false;
  hideExperiencePreview();
  if (view.hidden) {
    if (toolsResult.open) toolsResult.close();
    if (patentPopup.open) patentPopup.close();
    return;
  }
  configureAbout();
  measureStops();
  restoreSection();
  cancelAnimationFrame(indexFrame);
  updateIndex();
});

let lastWheelTime = -Infinity;
let wheelDirection = 0;
let accumulated = 0;
let wheelHandled = false;
addEventListener('wheel', event => {
  if (view.hidden || toolsResult.open || patentPopup.open) return;
  if (contactView || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  if (event.cancelable) event.preventDefault();
  touchScrolling = false;
  const direction = Math.sign(event.deltaY);
  if (event.timeStamp - lastWheelTime > 140 || direction !== wheelDirection) {
    wheelDirection = direction;
    accumulated = 0;
    wheelHandled = false;
  }
  lastWheelTime = event.timeStamp;
  if (wheelHandled) return;
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scrollArea.clientHeight : 1;
  accumulated += Math.abs(event.deltaY) * unit;
  if (accumulated < 14) return;
  wheelHandled = true;
  const from = scrollFrame ? trajectory.target : scrollArea.scrollTop;
  const target = direction > 0 ? stops.find(stop => stop > from + 2) : stops.findLast(stop => stop < from - 2);
  if (target !== undefined) goTo(target);
}, { passive: false });

function revealOnEntry(elements, options) {
  observeEntry(elements, { root: scrollArea, ...options });
}

function revealOnceOnEntry(elements, { enter, ...options }) {
  const revealed = new WeakSet();
  revealOnEntry(elements, {
    ...options,
    enter(element, index) {
      if (revealed.has(element)) return;
      revealed.add(element);
      enter(element, index);
    },
  });
}

const signature = studioFrame.querySelector('.about-studio-signature:not([hidden])');
if (!noMotion()) {
  const photo = studioFrame.querySelector('img');
  photo.classList.add('is-curtain-pending');
  signature?.classList.add('is-signature-pending');
  let curtain;
  const revealImmediately = () => {
    curtain?.cancel();
    photo.classList.remove('is-curtain-pending');
    signature?.classList.remove('is-signature-pending', 'is-signature-drawing');
  };
  reducedMotion.addEventListener('change', revealImmediately, { once: true });
  signature?.lastElementChild.addEventListener('animationend', revealImmediately, { once: true });
  photo.decode().then(() => {
    revealOnceOnEntry([studioFrame], {
      threshold: .12,
      async enter() {
        if (noMotion()) return revealImmediately();
        const keyframes = Array.from({ length: 31 }, (_, frame) => {
          const points = Array.from({ length: 10 }, (_, strip) => {
            const start = strip * 10;
            const progress = Math.max(0, Math.min(1, (frame / 30 - strip * .055) / .505));
            const end = start + 10 * (1 - (1 - progress) ** 3);
            return `${start}% 0, ${start}% 100%, ${end}% 100%, ${end}% 0`;
          });
          return { clipPath: `polygon(${points.join(', ')})` };
        });
        curtain = photo.animate(keyframes, { duration: 1150 });
        photo.classList.remove('is-curtain-pending');
        await Promise.allSettled([curtain.finished]);
        if (!noMotion()) signature?.classList.replace('is-signature-pending', 'is-signature-drawing');
      },
    });
  }).catch(revealImmediately);
}

if (textBlocks.length) {
  revealOnceOnEntry(textBlocks, {
    threshold: .2,
    enter(element) {
      if (noMotion()) return;
      prepareTextReveal([element]);
      element.classList.add('is-typing');
    },
  });
}

function prepareContactWord(invitation) {
  const word = invitation.querySelector('[data-contact-word]');
  const possessive = invitation.querySelector('[data-contact-possessive]');
  const adjective = invitation.querySelector('[data-contact-adjective]');
  const words = ['идею', 'проект', 'бизнес', 'продукт'];
  const symbols = '/!<>-_[]{}=+*^?#';
  const changeDuration = 800;
  const holdDuration = 1500;
  let wordIndex = 0;
  let contactVisible = false;
  let wordTimer = 0;
  let wordFrame = 0;

  function setContactAgreement() {
    possessive.textContent = wordIndex === 0 ? 'Вашу' : 'Ваш';
    adjective.textContent = wordIndex === 0 ? 'следующую' : 'следующий';
  }

  function changeContactWord() {
    wordIndex = (wordIndex + 1) % words.length;
    const target = words[wordIndex];
    const start = performance.now();
    let previousStep = -1;
    setContactAgreement();

    function renderWord(now) {
      const elapsed = now - start;
      if (elapsed >= changeDuration) {
        word.textContent = target;
        wordFrame = 0;
        wordTimer = setTimeout(changeContactWord, holdDuration);
        return;
      }

      const step = Math.floor(elapsed / 45);
      if (step !== previousStep) {
        const fixed = Math.floor(elapsed * target.length / changeDuration);
        const changing = Array.from({ length: target.length - fixed }, () => symbols[Math.floor(Math.random() * symbols.length)]).join('');
        word.textContent = target.slice(0, fixed) + changing;
        previousStep = step;
      }
      wordFrame = requestAnimationFrame(renderWord);
    }

    wordTimer = 0;
    wordFrame = requestAnimationFrame(renderWord);
  }

  function syncContactWord() {
    if (contactVisible && !document.hidden && !noMotion()) {
      if (!wordTimer && !wordFrame) wordTimer = setTimeout(changeContactWord, holdDuration);
      return;
    }
    clearTimeout(wordTimer);
    cancelAnimationFrame(wordFrame);
    wordTimer = wordFrame = wordIndex = 0;
    word.textContent = words[0];
    setContactAgreement();
  }

  document.addEventListener('visibilitychange', syncContactWord);
  reducedMotion.addEventListener('change', syncContactWord);
  return visible => {
    contactVisible = visible;
    syncContactWord();
  };
}

if (!staticMode) {
  const setContactWordVisible = prepareContactWord(contactInvitation);
  const contactObserver = new IntersectionObserver(([record]) => {
    setContactWordVisible(record.intersectionRatio >= .5);
  }, { root: scrollArea, threshold: .5 });
  contactObserver.observe(contactInvitation);
}

if (!staticMode) {
  const icons = new Map();
  revealOnceOnEntry(scrollArea.querySelectorAll('.about-patent'), {
    threshold: .15,
    rootMargin: '-4% 0px -7%',
    enter(element, index) {
      if (noMotion()) return;
      icons.set(element, element.animate([
        { opacity: .14, filter: 'blur(10px)', translate: '0 12px' },
        { opacity: 1, filter: 'blur(0px)', translate: '0 0' },
      ], { duration: 460, delay: Math.min(index, 4) * 30, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' }));
    },
    exit(element) {
      icons.get(element)?.cancel();
      icons.delete(element);
    },
  });

  const clientTiles = [...scrollArea.querySelectorAll('.about-clients li')];
  const clientReveals = new Set();
  if (!noMotion()) {
    let nextClientAt = 0;
    for (const tile of clientTiles) tile.classList.add('is-client-pending');
    revealOnceOnEntry(clientTiles, {
      threshold: .2,
      enter(tile) {
        if (noMotion() || !tile.classList.contains('is-client-pending')) return;
        const now = performance.now();
        const delay = Math.max(0, nextClientAt - now);
        nextClientAt = now + delay + 110;
        const animation = tile.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 280, delay, easing: interactionEase, fill: 'backwards',
        });
        clientReveals.add(animation);
        const cleanup = () => clientReveals.delete(animation);
        animation.finished.then(cleanup, cleanup);
        tile.classList.remove('is-client-pending');
      },
    });
  }

  const numbers = scrollArea.querySelector('.about-metrics');
  const patentNote = numbers.querySelector('.about-patent-note:not([hidden])');
  const toolsNote = scrollArea.querySelector('.about-tools-note:not([hidden])');
  if (!noMotion()) {
    patentNote?.classList.add('is-note-pending');
    if (toolsNote) {
      toolsNote.classList.add('is-note-pending');
      revealOnceOnEntry([toolsNote], {
        threshold: .35,
        enter: note => note.classList.replace('is-note-pending', 'is-note-drawing'),
      });
    }
  }
  const counter = prepareStatCount(numbers.querySelectorAll('[data-about-count]'), {
    onComplete() {
      patentNote?.classList.replace('is-note-pending', 'is-note-drawing');
    },
  });
  if (noMotion()) counter.finish();
  revealOnceOnEntry([numbers], {
    threshold: .12,
    enter() {
      if (!noMotion()) counter.start();
    },
    exit() {
      counter.finish();
      patentNote?.classList.remove('is-note-pending');
    },
  });
  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches) return;
    for (const tile of clientTiles) tile.classList.remove('is-client-pending');
    for (const animation of clientReveals) animation.cancel();
    counter.finish();
    patentNote?.classList.remove('is-note-pending', 'is-note-drawing');
    toolsNote?.classList.remove('is-note-pending', 'is-note-drawing');
    for (const animation of icons.values()) animation.cancel();
    icons.clear();
  });
}
