import { initContactMarks } from './contacts-marks.js';
import { prepareStatCount } from './stat-count.js';

export function initVtbReaderGlow() {
  const cover = document.querySelector('#portfolio-bacc1966-5f5d-4d69-8a2a-7b7a2f3a92a3 .showcase__media');
  const filename = '93f59458ed3827d4452e9d967f3fce9ee45855380b71f6b0ef6dfebf57257bbc.jpg';
  if (!cover?.style.backgroundImage.includes(filename)) return;

  const light = document.createElement('canvas');
  light.className = 'vtb-reader-glow';
  light.setAttribute('aria-hidden', 'true');
  light.width = 884;
  light.height = 623;
  const context = light.getContext('2d');
  if (!context) return;
  const source = new Image();
  source.onload = () => {
    // Cover coordinates at 884 × 623, with the reflection below the ring excluded.
    const region = { x: 382, y: 340, width: 37, height: 45 };
    context.drawImage(source, 0, 0, light.width, light.height);
    const { x, y, width, height } = region;
    const pixels = context.getImageData(x, y, width, height);
    context.clearRect(0, 0, light.width, light.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const red = pixels.data[i];
      const green = pixels.data[i + 1];
      const blue = pixels.data[i + 2];
      const strength = Math.min(1, Math.max(0, (green - blue - 30) / 110));
      pixels.data.set([red * 1.25, green * 1.25, blue * 1.16, strength * 255], i);
    }
    context.putImageData(pixels, x, y);
    cover.append(light);
    const observer = new IntersectionObserver(([entry]) => {
      light.classList.toggle('is-playing', entry.isIntersecting);
    });
    observer.observe(cover);
  };
  source.src = new URL('../assets/uploads/' + filename, import.meta.url).href;
}

export function initFinanceChart() {
  const cover = document.querySelector('#case-card-3 > .showcase__media');
  if (!cover) return;

  const desktop = matchMedia('(min-width: 769px)');
  if (!desktop.matches) return;
  const revealCover = 'fde0c7cbac81ef98f3e4895c23bb9f2a3b230fc32deccf188ce242ca80670077.jpg';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const mask = document.createElement('canvas');
  mask.className = 'finance-chart-mask';
  mask.setAttribute('aria-hidden', 'true');
  mask.width = 884;
  mask.height = 623;
  let maskReady = false;
  let inView = false;
  const source = new Image();
  source.onload = () => {
    const context = mask.getContext('2d');
    if (!context) return;
    const region = { x: 255, y: 350, width: 399, height: 35 };
    context.drawImage(source, 0, 0, mask.width, mask.height);
    const pixels = context.getImageData(region.x, region.y, region.width, region.height);
    context.clearRect(0, 0, mask.width, mask.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const [red, green, blue] = pixels.data.subarray(i, i + 3);
      const colored = Math.max(red, green, blue) - Math.min(red, green, blue) > 10;
      if (!colored) {
        pixels.data[i + 3] = 0;
        continue;
      }
      const y = Math.floor(i / 4 / region.width) + region.y;
      const shade = y > 355 && y < 373 && green > red ? 246 : 255;
      pixels.data.set([shade, shade, shade, 255], i);
    }
    context.putImageData(pixels, region.x, region.y);
    maskReady = true;
    syncCover();
  };

  // The earlier cover keeps its own chart coordinates.
  const charts = [
    ['64fa1f8d749ca8e54c66479dd1462c916334701839a2ab4934e49bafca35ad0a.jpg', '0 0 884 673', [
      'M293 386 C310 381 317 375 326 380 S335 395 348 394 C365 393 365 373 371 352 S374 314 380 306 S399 297 402 305 S408 320 420 314 S429 297 435 279 S439 260 450 257 S465 260 468 267 S481 278 490 270 S501 244 514 239 L542 231',
      'M293 375 C312 370 319 367 333 371 S353 376 360 365 S370 338 381 339 S392 343 399 354 S420 363 425 355 S434 331 442 312 S462 302 472 301 S484 292 490 274 S503 236 508 226 S527 215 542 213',
    ]],
  ];
  const overlay = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  overlay.setAttribute('class', 'finance-chart-loop');
  overlay.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  overlay.setAttribute('aria-hidden', 'true');
  let activeChart;
  const syncCover = () => {
    const reveal = desktop.matches && !reducedMotion.matches && cover.style.backgroundImage.includes(revealCover);
    if (reveal && !source.src) source.src = new URL('../assets/uploads/' + revealCover, import.meta.url).href;
    if (reveal && maskReady) {
      if (!mask.isConnected) cover.append(mask);
      mask.classList.toggle('is-playing', inView);
    } else {
      mask.remove();
    }
    const chart = charts.find(([filename]) => cover.style.backgroundImage.includes(filename));
    if (chart === activeChart) return;
    activeChart = chart;
    if (!chart) {
      overlay.remove();
      return;
    }
    const [, viewBox, paths] = chart;
    overlay.setAttribute('viewBox', viewBox);
    overlay.replaceChildren(...paths.map(coordinates => {
      const path = document.createElementNS(overlay.namespaceURI, 'path');
      path.setAttribute('d', coordinates);
      return path;
    }));
    if (!overlay.isConnected) cover.append(overlay);
  };
  syncCover();
  new MutationObserver(syncCover).observe(cover, { attributes: true, attributeFilter: ['style'] });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    mask.classList.toggle('is-playing', inView);
    overlay.classList.toggle('is-playing', inView);
  }).observe(cover);
  desktop.addEventListener('change', syncCover);
  reducedMotion.addEventListener('change', syncCover);
}

/* Реестр приёмов data-reveal. Каждый приём описан в docs/motion.md до того, как появился здесь.
   Порядок в элементе: подготовить начальное состояние → пометить is-ready (снять visibility: hidden) → твин по ScrollTrigger.
   Переопределения из разметки: data-reveal-delay="0.2", data-reveal-stagger="0.05". */
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const num = (el, key, fallback) => (el.dataset[key] !== undefined ? parseFloat(el.dataset[key]) : fallback);
const ready = el => el.classList.add('is-ready');
const trigger = (el, once = true) => ({ trigger: el, start: 'top 85%', once });
const yPx = () => parseFloat(css('--reveal-y')) || 24;

const brandHover = el => {
  ready(el);
  el.addEventListener('pointerenter', () => el.classList.add('is-hovered'));
  el.addEventListener('pointerleave', () => el.classList.remove('is-hovered'));
  el.addEventListener('focus', () => el.classList.add('is-hovered'));
  el.addEventListener('blur', () => el.classList.remove('is-hovered'));
};

const brandScroll = el => {
  brandHover(el);
  const mark = el.querySelector('.brand-lockup__mark');
  const distance = parseFloat(css('--header-mark-scroll-distance'));
  if (!mark || !distance) return;
  let frame = 0;
  const update = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      mark.style.rotate = `${window.scrollY / distance}turn`;
      frame = 0;
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
};

export const expertiseTyping = (el, scrub = false) => {
  if (!window.CSS?.highlights || !window.Highlight) return () => {};
  const name = 'expertise-untyped';
  let highlight = CSS.highlights.get(name);
  if (!highlight) {
    highlight = new Highlight();
    CSS.highlights.set(name, highlight);
  }
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (walker.currentNode.length) nodes.push(walker.currentNode);
  const total = nodes.reduce((sum, node) => sum + node.length, 0);
  if (!total) return () => {};
  const range = new Range();
  range.selectNodeContents(el);
  highlight.add(range);
  let progress = 0;
  let frame = 0;
  const render = value => {
    progress = Math.max(0, Math.min(1, value));
    el.style.setProperty('--typing-progress', progress);
    el.classList.toggle('is-typing', progress < 1);
    if (progress >= 1) {
      const last = nodes[nodes.length - 1];
      range.setStart(last, last.length);
    } else {
      let visible = Math.ceil(total * progress);
      for (const node of nodes) {
        if (visible <= node.length) {
          range.setStart(node, visible);
          break;
        }
        visible -= node.length;
      }
    }
  };
  render(0);
  if (scrub === true) return render;
  return (target, immediate = false) => {
    cancelAnimationFrame(frame);
    if (immediate) {
      render(target);
      return;
    }
    if (progress === target) return;
    const from = progress;
    const started = performance.now();
    const duration = (parseFloat(css('--skills-type-duration')) || 1000) * Math.abs(target - from);
    const draw = now => {
      const portion = Math.min(1, (now - started) / duration);
      render(from + (target - from) * portion);
      if (portion < 1) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
  };
};

export function initCaseStoryTyping(story, reducedMotion, scrollRoot = window) {
  if (!story || !window.CSS?.highlights || !window.Highlight) return;
  const selector = 'h1, h2, h3, h4, h5, h6, p, li, dt, dd, figcaption, blockquote, pre, td, th, a.portfolio-added';
  const text = new Map([...story.querySelectorAll(selector)]
    .filter(el => el.textContent.trim() && !el.closest('[hidden]') && !el.parentElement.closest(selector))
    .map(el => [el, expertiseTyping(el)]));
  const pending = new Set(text.keys());
  const threshold = parseFloat(css('--skills-trigger-viewport')) || .85;
  let frame = 0;
  const update = () => {
    frame = 0;
    for (const el of pending) {
      if (el.getBoundingClientRect().top > window.innerHeight * threshold) continue;
      pending.delete(el);
      text.get(el)(1);
    }
    if (!pending.size) {
      scrollRoot.removeEventListener('scroll', schedule);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    }
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  if (scrollRoot !== window) scrollRoot.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  story.addEventListener('focusin', event => {
    let el = event.target.closest(selector);
    while (el && !text.has(el)) el = el.parentElement.closest(selector);
    if (!el) return;
    pending.delete(el);
    text.get(el)(1, true);
  });
  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches) return;
    text.forEach(type => type(1, true));
    pending.clear();
    schedule();
  });
  update();
}

export function initCasePhotoFog(images, reducedMotion) {
  if (!window.IntersectionObserver) return;

  const observer = new IntersectionObserver(records => {
    for (const { target: image, isIntersecting } of records) {
      if (!isIntersecting) continue;
      observer.unobserve(image);
      const reveal = () => image.classList.remove('is-fog-pending');
      image.decode().then(reveal, reveal);
    }
  });

  for (const image of images) {
    image.dataset.reveal = 'case-photo-fog';
    image.classList.add('is-fog-pending');
    observer.observe(image);
  }

  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches) return;
    observer.disconnect();
    for (const image of images) image.classList.remove('is-fog-pending');
  });
}

export function initCaseCarousel(gallery, { reducedMotion, staticMode }) {
  if (staticMode) return;
  const track = gallery.querySelector('.case-carousel__track');
  const slides = [...track.children];
  const toggle = gallery.querySelector('.case-carousel__toggle');
  const count = slides.filter(slide => !slide.hasAttribute('aria-hidden')).length;
  const pitch = parseFloat(getComputedStyle(track).getPropertyValue('--pitch'));

  // Each step is a left-to-right wave across six positions, including the edges.
  const speed = 0.8;
  const step = 12850 / 6 / speed;
  const travel = 1842 / speed;
  const stagger = 52 / speed;
  const duration = count * step;
  const frame = (time, pos) => ({
    offset: time / duration,
    transform: `translateX(${-pos * pitch}%)`
  });
  const loops = slides.map((slide, i) => {
    const frames = [frame(0, 0)];
    for (let k = 0; k < count; k++) {
      const slot = Math.min(5, Math.max(0, i - k));
      const start = k * step + slot * stagger;
      frames.push({ ...frame(start, k), easing: 'cubic-bezier(.38, 0, 0, 1)' });
      frames.push(frame(start + travel, k + 1));
    }
    frames.push(frame(duration, count));
    const loop = slide.animate(frames, { duration, iterations: Infinity });
    loop.playbackRate = Number(gallery.dataset.playbackRate ?? 1);
    loop.pause();
    return loop;
  });

  let visible = false;
  let paused = false;
  function sync() {
    toggle.hidden = reducedMotion.matches;
    toggle.setAttribute('aria-label', paused ? 'Продолжить прокрутку' : 'Приостановить прокрутку');
    const play = visible && !paused && !document.hidden && !reducedMotion.matches;
    for (const loop of loops) {
      if (play) loop.play();
      else loop.pause();
      if (reducedMotion.matches) loop.currentTime = 0;
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(gallery);
  toggle.addEventListener('click', () => {
    paused = !paused;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  sync();
}

const watchExpertiseThreshold = (el, change) => {
  let active = false;
  let pending = false;
  const update = () => {
    pending = false;
    const next = el.getBoundingClientRect().top <= window.innerHeight * parseFloat(css('--skills-trigger-viewport'));
    if (next === active) return;
    active = next;
    change(active);
  };
  const schedule = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
};

const expertiseType = el => {
  const animate = expertiseTyping(el);
  ready(el);
  watchExpertiseThreshold(el, active => animate(active ? 1 : 0));
};

const holdScrollExit = (lenis, bounds, ready, onExit = () => {}) => {
  const gesturePause = 140;
  let previousWheel = -Infinity;
  let held = false;
  let released = false;
  const reset = () => {
    held = released = false;
    previousWheel = -Infinity;
  };
  document.addEventListener('section-navigation', reset);
  const jump = top => {
    if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
    else window.scrollTo({ top, behavior: 'instant' });
  };

  window.addEventListener('wheel', event => {
    if (!event.cancelable || event.defaultPrevented || event.ctrlKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) || document.querySelector('dialog[open]')) return;
    if (event.deltaY < 0) {
      reset();
      return;
    }
    if (!event.deltaY || released || document.documentElement.hasAttribute('data-section-jump')) return;

    const boundary = bounds();
    if (!boundary) return;
    const { start, end } = boundary;
    const y = window.scrollY;
    if (y > end + 2 || y < start - window.innerHeight) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
    const target = Math.max(y, lenis?.targetScroll ?? y);
    const fresh = event.timeStamp - previousWheel > gesturePause;
    previousWheel = event.timeStamp;
    if (target + event.deltaY * unit < start && y < start - 2) return;

    if (fresh && ready()) {
      if (held) {
        released = true;
        onExit();
        if (Math.abs(y - end) > 1) jump(end);
        return;
      }
      held = true;
    }

    event.preventDefault();
    event.stopImmediatePropagation();
    if (Math.abs(y - start) > 1 || Math.abs(target - start) > 1) jump(start);
  }, { capture: true, passive: false });
};

const expertiseStory = (stage, lenis) => {
  const section = stage.closest('#expertise');
  const cards = [...stage.querySelectorAll('.skills-card')];
  const lines = [...stage.querySelectorAll('.skills-story__line-reveal')];
  const motion = matchMedia('(min-width: 1101px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)');
  if (!motion.matches) return;
  section.classList.add('has-skills-story');

  const source = document.querySelector('#hero .hero__portrait');
  const portrait = stage.querySelector('.skills-story__portrait');
  const scrollCue = stage.querySelector('.skills-story__cue');
  const image = portrait.firstElementChild;
  const front = portrait.querySelector('img + img');
  const flashLayer = document.createElement('span');
  flashLayer.className = 'skills-story__flash';
  portrait.append(flashLayer);
  const textGroups = cards.map(card => [...card.querySelectorAll('h3, p')].map(el => expertiseTyping(el)));
  textGroups[0].push(...[...stage.querySelectorAll('.skills-section__title, .skills-section__lead')].map(el => expertiseTyping(el)));
  const typing = cards.map(() => false);
  let frontFacing = false;
  let flash;
  const transfer = image.cloneNode();
  transfer.className = 'skills-story__transfer';
  transfer.loading = 'eager';
  document.body.append(transfer, scrollCue);

  const syncSource = () => {
    const url = source?.currentSrc || source?.src || image.src;
    if (image.src !== url) image.src = url;
    if (transfer.src !== url) transfer.src = url;
  };
  syncSource();
  source?.addEventListener('load', syncSource);

  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  let origin, geometry;
  let pending = false;
  let lastStep;
  const draw = () => {
    pending = false;
    const top = section.getBoundingClientRect().top;
    const { width, height, travel, left, startY, avatarWidth, avatarHeight } = geometry;
    const passing = motion.matches && origin && top > 0 && top < height;
    transfer.classList.toggle('is-visible', Boolean(passing));
    origin?.classList.toggle('is-transferring', Boolean(passing));
    scrollCue.classList.toggle('is-visible', motion.matches && top <= height - geometry.cueClearance && top + travel > .5);
    if (!motion.matches) return;
    if (passing) {
      const progress = ease(1 - top / height);
      transfer.style.setProperty('--skills-shadow-opacity', `${19 * progress}%`);
      transfer.style.setProperty('--skills-transfer-y', `${startY + (height / 2 - startY) * progress}px`);
    }

    portrait.classList.toggle('is-awaiting-transfer', Boolean(origin && top > 0));
    const step = clamp(-top / travel) * 10.45;
    stage.classList.toggle('has-moving-lines', step > 3.5 && top > -travel - height);
    if (step === lastStep) return;
    lastStep = step;

    const center = ease(origin ? step / 3 : (step - 1) / 2);
    const showFront = step >= 3 && front.complete && front.naturalWidth > 0;
    if (showFront !== frontFacing) {
      frontFacing = showFront;
      portrait.classList.toggle('is-front-facing', showFront);
      flash?.cancel();
      if (Math.abs(step - 3) < .35) {
        flash = flashLayer.animate([{ opacity: .8 }, { opacity: 0 }], {
          duration: 110,
          easing: 'ease-out',
        });
      }
    }
    const zoomProgress = clamp(step - 3);
    const zoom = zoomProgress ** 3 * (10 + zoomProgress * (-15 + 6 * zoomProgress));
    const startX = left + avatarWidth / 2;
    stage.style.setProperty('--skills-story-y', `${origin ? 50 : -12 + 62 * ease(step)}%`);
    stage.style.setProperty('--skills-story-x', `${startX + (width / 2 - startX) * center}px`);
    stage.style.setProperty('--skills-story-width', `${avatarWidth + (width * .204 - avatarWidth) * zoom}px`);
    stage.style.setProperty('--skills-story-height', `${avatarHeight + (height * .456 - avatarHeight) * zoom}px`);
    cards.forEach((card, index) => {
      const progress = step - 3.5 - index;
      const reveal = ease((progress - .55) / .4);
      lines[index]?.style.setProperty('--skills-story-line', clamp(progress / .55));
      card.style.setProperty('--skills-story-card', reveal);
      const active = progress > .55;
      if (active !== typing[index]) {
        typing[index] = active;
        textGroups[index].forEach(type => type(active ? 1 : 0));
      }
      const textReveal = ease((progress - .55) / .2);
      card.style.setProperty('--skills-story-text', textReveal);
      if (!index) stage.style.setProperty('--skills-story-intro', textReveal);
    });
  };
  const schedule = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(draw);
  };
  const measure = () => {
    const avatar = document.querySelector('#hero .expertise-portrait');
    origin = avatar?.offsetWidth ? avatar : null;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    geometry = {
      width, height,
      travel: Math.max(1, section.offsetHeight - height),
      cueClearance: parseFloat(getComputedStyle(scrollCue).insetBlockEnd) + scrollCue.offsetHeight,
      left: origin?.getBoundingClientRect().left ?? width * .0325,
      startY: origin ? origin.offsetTop + origin.offsetParent.offsetTop + origin.offsetHeight / 2 : 0,
      avatarWidth: origin?.offsetWidth ?? width * .095,
      avatarHeight: origin?.offsetHeight ?? height * .2,
    };
    transfer.style.left = `${geometry.left}px`;
    transfer.style.width = `${geometry.avatarWidth}px`;
    transfer.style.height = `${geometry.avatarHeight}px`;
    lastStep = undefined;
    schedule();
  };
  holdScrollExit(lenis, () => {
    if (!motion.matches) return null;
    const start = window.scrollY + section.getBoundingClientRect().top;
    const { travel } = geometry;
    return { start: start + travel * 8.45 / 10.45, end: start + travel };
  }, () => typing.every(Boolean) && !stage.querySelector('.is-typing'),
  () => scrollCue.classList.remove('is-visible'));
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', measure);
  motion.addEventListener('change', () => {
    typing.fill(!motion.matches);
    textGroups.forEach(group => group.forEach(type => type(motion.matches ? 0 : 1, true)));
    measure();
  });
  front.addEventListener('load', () => { lastStep = undefined; schedule(); });
  const observer = new ResizeObserver(measure);
  observer.observe(stage);
  measure();
};

const expertiseCards = (el, afterSchedule) => {
  const cards = Array.from(el.children, card => ({
    card,
    animate: Array.from(card.querySelectorAll('h3, p'), expertiseTyping),
  }));
  ready(el);
  let timers = [];
  watchExpertiseThreshold(el, active => {
    timers.forEach(clearTimeout);
    timers = [];
    const stagger = parseFloat(active
      ? getComputedStyle(el).getPropertyValue('--skills-card-stagger')
      : css('--skills-card-stagger'));
    const order = active ? cards : [...cards].reverse();
    order.forEach(({ card, animate }, index) => {
      timers.push(setTimeout(() => {
        card.classList.toggle('is-visible', active);
        animate.forEach(run => run(active ? 1 : 0));
      }, stagger * index));
    });
    if (typeof afterSchedule === 'function') afterSchedule(active, stagger);
  });
};

const toolsMarquee = grid => {
  if (!matchMedia('(min-width: 769px)').matches) {
    expertiseCards(grid);
    return;
  }
  const viewport = grid.closest('.tools__viewport');
  const track = grid.parentElement;
  const copy = grid.cloneNode(true);
  copy.removeAttribute('data-reveal');
  copy.setAttribute('aria-hidden', 'true');
  Array.from(copy.children).forEach(tile => tile.classList.add('is-visible'));
  track.append(copy);
  viewport.classList.add('is-marquee');
  const header = viewport.previousElementSibling;
  const measureInsets = () => {
    const style = getComputedStyle(header);
    viewport.style.setProperty('--tools-entry-start', style.paddingInlineStart);
    viewport.style.setProperty('--tools-entry-end', style.paddingInlineEnd);
  };
  measureInsets();
  new ResizeObserver(measureInsets).observe(header);

  const loop = () => track.getAnimations().find(animation => animation.animationName === 'tools-loop');
  let drag;
  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !viewport.classList.contains('is-ready')) return;
    const animation = loop();
    const width = copy.offsetLeft - grid.offsetLeft;
    const duration = animation?.effect.getComputedTiming().duration;
    if (!(width > 0) || !(duration > 0)) return;
    drag = {
      pointer: event.pointerId, x: event.clientX, time: animation.currentTime || 0,
      width, duration, animation,
    };
    event.preventDefault();
    viewport.setPointerCapture(event.pointerId);
    viewport.classList.add('is-dragging');
  });
  viewport.addEventListener('pointermove', event => {
    if (drag?.pointer !== event.pointerId) return;
    const time = drag.time - (event.clientX - drag.x) / drag.width * drag.duration;
    drag.animation.currentTime = (time % drag.duration + drag.duration) % drag.duration;
  });
  viewport.addEventListener('lostpointercapture', event => {
    if (drag?.pointer !== event.pointerId) return;
    drag = undefined;
    viewport.classList.remove('is-dragging');
  });

  let startTimer;
  expertiseCards(grid, (visible, stagger) => {
    clearTimeout(startTimer);
    if (!visible) {
      viewport.classList.remove('is-ready');
      if (drag) viewport.releasePointerCapture(drag.pointer);
      const animation = loop();
      if (animation) animation.currentTime = 0;
      Array.from(grid.children).forEach(tile => tile.classList.remove('is-visible'));
      return;
    }
    const columns = Number(getComputedStyle(grid).getPropertyValue('--tools-columns'));
    const last = Math.min(columns, grid.children.length) - 1;
    const settle = parseFloat(css('--tools-entry-duration'));
    startTimer = setTimeout(() => viewport.classList.add('is-ready'), last * stagger + settle);
  });
  const observer = new IntersectionObserver(([entry]) => {
    viewport.classList.toggle('is-in-view', entry.isIntersecting);
  });
  observer.observe(viewport);
};

export const initRecommendations = autoplay => {
  const panel = document.querySelector('.proof__panel');
  if (!panel || !window.PortfolioEditor) return;
  const { readRecommendation, showRecommendation } = window.PortfolioEditor;
  const reference = readRecommendation(panel);
  const slides = window.PORTFOLIO_CONTENT?.recommendations;
  const indicators = [...panel.querySelectorAll('.proof__indicator')];
  const progress = panel.querySelector('.proof__progress');
  const visiblePortion = .35;
  let current = 0;
  let previous = 0;
  let frame = 0;
  let elapsed = 0;
  let inView = false;

  const select = index => {
    showRecommendation(panel, reference, slides, index);
    current = index;
    progress.value = elapsed = 0;
    previous = 0;
  };
  select(0);
  indicators.forEach((button, index) => button.addEventListener('click', () => select(index)));
  if (!autoplay) return;

  const tick = now => {
    if (previous) elapsed += now - previous;
    previous = now;
    if (elapsed >= progress.max) {
      select((current + 1) % indicators.length);
      previous = now;
    } else {
      progress.value = elapsed;
    }
    frame = requestAnimationFrame(tick);
  };
  const update = () => {
    if (inView && !document.hidden) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    }
  };
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= visiblePortion;
    update();
  }, { threshold: visiblePortion });
  observer.observe(panel);
  document.addEventListener('visibilitychange', update);
};

const frameExpertise = el => {
  const screen = el.closest('.hero__screen');
  const elements = [...el.querySelectorAll('.expertise-lead, .expertise-copy > p'), ...el.querySelectorAll('.expertise-chip')];
  const parts = elements.map(element => ({ element, type: expertiseTyping(element) }));
  let active = false;
  let timers = [];
  const update = () => {
    const next = screen.classList.contains('has-expertise');
    if (next === active) return;
    active = next;
    timers.forEach(clearTimeout);
    timers = [];
    screen.classList.remove('has-specialization-cue');
    screen.classList.toggle('has-specialization-text', next);
    if (!next) {
      parts.forEach(({ element, type }) => {
        element.classList.remove('is-visible');
        type(0);
      });
      return;
    }
    const stagger = parseFloat(css('--hero-expertise-chip-stagger'));
    const visibleParts = parts.filter(({ element }) => element.getClientRects().length);
    const lastIndex = Math.max(0, visibleParts.length - 1);
    const exitStagger = 1 - parseFloat(css('--hero-specialization-exit-window'));
    visibleParts.forEach(({ element, type }, index) => {
      element.style.setProperty('--hero-specialization-exit-delay', lastIndex ? exitStagger * (1 - index / lastIndex) : 0);
      timers.push(setTimeout(() => {
        element.classList.add('is-visible');
        type(1);
      }, stagger * index));
    });
    const revealTime = Math.max(parseFloat(css('--expertise-duration')) * 1000, parseFloat(css('--skills-type-duration')));
    timers.push(setTimeout(() => screen.classList.add('has-specialization-cue'), revealTime + lastIndex * stagger));
  };
  ready(el);
  screen.addEventListener('frame-expertise-change', update);
  update();
};

const specializationPortrait = (screen, panel) => {
  const intro = screen.querySelector('.hero__intro');
  const source = intro?.querySelector('.hero__portrait');
  if (!source || !panel) return null;

  const slot = source.closest('.hero__portrait-slot') || source;
  const portrait = new Image();
  portrait.className = 'expertise-portrait';
  portrait.alt = '';
  panel.append(portrait);
  const desktop = matchMedia('(min-width: 1101px)');
  let deltaX = 0;
  let deltaY = 0;
  let progress = 0;

  const place = () => {
    const remainder = 1 - progress;
    portrait.style.setProperty('--specialization-portrait-x', `${deltaX * remainder}px`);
    portrait.style.setProperty('--specialization-portrait-y', `${deltaY * remainder}px`);
    screen.classList.toggle('has-portrait-journey', progress > 0);
  };

  const measure = () => {
    panel.classList.toggle('has-specialization-portrait', desktop.matches);
    if (!desktop.matches) {
      screen.classList.remove('has-portrait-journey');
      return;
    }
    const url = source.currentSrc || source.src;
    if (portrait.src !== url) portrait.src = url;
    portrait.style.inlineSize = `${source.offsetWidth}px`;
    portrait.style.blockSize = `${source.offsetHeight}px`;
    const sourceStyle = getComputedStyle(source);
    portrait.style.objectPosition = sourceStyle.objectPosition;
    const introRect = intro.getBoundingClientRect();
    const screenRect = screen.getBoundingClientRect();
    const introShift = parseFloat(getComputedStyle(intro).translate.split(' ')[1]) || 0;
    deltaX = introRect.left - screenRect.left + slot.offsetLeft - panel.offsetLeft - portrait.offsetLeft;
    deltaY = introRect.top - screenRect.top - introShift + slot.offsetTop - panel.offsetTop - portrait.offsetTop;
    place();
  };
  source.addEventListener('load', measure);

  return {
    desktop,
    measure,
    update(nextProgress) {
      if (!desktop.matches) return;
      progress = nextProgress;
      place();
    },
  };
};

const frameSequence = (screen, lenis) => {
  const section = screen.closest('section');
  const image = screen.querySelector('.hero__frame');
  const total = Number(screen.dataset.frameCount);
  const expertiseFrame = Number(screen.dataset.expertiseFrame);
  const specializationExitFrame = Number(screen.dataset.specializationExitFrame) || expertiseFrame;
  const distance = parseFloat(css('--hero-scroll-distance'));
  const holdDistance = parseFloat(css('--hero-specialization-hold-distance'));
  const exitStart = distance + holdDistance;
  const arrivalOffset = distance * (expertiseFrame - 1) / (total - 1);
  const fadeEndOffset = distance * (specializationExitFrame - 1) / (total - 1);
  const specialization = screen.querySelector('.hero__expertise');
  const portrait = specializationPortrait(screen, specialization);
  const fadeDistance = parseFloat(css('--hero-fade-distance'));
  const sideBlocks = screen.querySelectorAll('.hero__intro, .hero__stats');
  const stats = screen.querySelector('.hero__stats');
  const chat = screen.querySelector('.hero__chat');
  const loaded = new Set([1]);
  const originalSource = image.dataset.portfolioFrameSource || image.src;
  const finalSource = image.dataset.finalFrame;
  const expertiseSource = image.dataset.expertiseStill;
  const mobile = window.matchMedia('(max-width: 768px)');
  const fixedImage = image.hasAttribute('data-portfolio-still') && !image.dataset.portfolioFrameSource;
  const queue = new Set(fixedImage ? [] : [expertiseFrame, total, ...Array.from({ length: total - 2 }, (_, i) => i + 2)]);
  let target = 1;
  let rendered = 1;
  let inFlight = 0;
  let updatePending = false;
  let previousOffset = 0;
  let previousScrollY = window.scrollY;
  let direction = 1;
  let portraitProgress = 0;
  let travelStart = { offset: 0, progress: 0 };
  let travelEnd = arrivalOffset;

  const frameURL = number => {
    if (number === 1 && image.dataset.desktopPreviewFrame && matchMedia('(min-width: 1101px)').matches) {
      return new URL(image.dataset.desktopPreviewFrame, document.baseURI).href;
    }
    const local = number === total ? finalSource : number === expertiseFrame ? expertiseSource : '';
    return local ? new URL(local, document.baseURI).href : new URL(`${number}.jpg`, originalSource).href;
  };
  const draw = () => {
    if (mobile.matches || image.hasAttribute('data-portfolio-still') || !loaded.has(target)) return;
    const source = frameURL(target);
    if (target === rendered && image.src === source) return;
    image.src = source;
    rendered = target;
  };

  const loadFrames = () => {
    if (mobile.matches || image.hasAttribute('data-portfolio-still')) return;
    while (inFlight < 4 && queue.size) {
      const number = queue.has(target) ? target : queue.values().next().value;
      queue.delete(number);
      inFlight += 1;
      const frame = new Image();
      frame.onload = () => {
        loaded.add(number);
        draw();
        finish();
      };
      frame.onerror = () => finish();
      const finish = () => {
        inFlight -= 1;
        loadFrames();
      };
      frame.src = frameURL(number);
    }
  };

  const update = () => {
    updatePending = false;
    if (mobile.matches) return;
    const sectionTop = section.getBoundingClientRect().top;
    const exitDistance = screen.offsetHeight;
    const offset = Math.max(0, -sectionTop);
    screen.classList.toggle('has-scrolled', offset > 0);
    screen.style.setProperty('--hero-opacity', Math.max(0, 1 - offset / fadeDistance));
    screen.style.setProperty('--hero-side-progress', Math.min(1, offset / window.innerHeight));
    screen.style.setProperty('--hero-item-scroll', Math.min(1, offset / Math.min(window.innerHeight, arrivalOffset)));
    const progress = Math.min(1, offset / distance);
    target = 1 + Math.round(progress * (total - 1));
    screen.style.setProperty('--hero-expertise-shade-opacity', Math.max(0, 1 - (target - expertiseFrame) / 16));
    const exit = Math.min(1, Math.max(0, (offset - exitStart) / exitDistance));
    screen.style.setProperty('--hero-exit-progress', exit);
    screen.classList.toggle('has-specialization-exited', exit === 1);
    const scrollY = window.scrollY;
    if (Math.abs(scrollY - previousScrollY) >= 1) {
      const nextDirection = scrollY < previousScrollY ? -1 : 1;
      if (nextDirection !== direction) {
        direction = nextDirection;
        travelStart = { offset: Math.min(previousOffset, exitStart), progress: portraitProgress };
        travelEnd = direction < 0 ? 0 : Math.max(arrivalOffset, Math.min(exitStart, travelStart.offset + holdDistance));
      }
      previousScrollY = scrollY;
    }
    previousOffset = offset;
    const travelDistance = travelEnd - travelStart.offset;
    const portion = travelDistance ? Math.min(1, Math.max(0, (offset - travelStart.offset) / travelDistance)) : 1;
    const travel = direction < 0 ? portion : portion * portion * (3 - 2 * portion);
    portraitProgress = travelStart.progress + ((direction < 0 ? 0 : 1) - travelStart.progress) * travel;
    portrait?.update(portraitProgress);
    const usesPortrait = portrait?.desktop.matches;
    const wasActive = screen.classList.contains('has-expertise');
    const returning = direction < 0 && offset < exitStart;
    const fadeEnd = Math.min(fadeEndOffset, Math.max(0, travelStart.offset - holdDistance));
    const fadeDistanceOnReturn = travelStart.offset - fadeEnd;
    const returnProgress = returning && fadeDistanceOnReturn > 0
      ? Math.min(1, Math.max(0, (travelStart.offset - offset) / fadeDistanceOnReturn))
      : 0;
    const returnFog = returnProgress ** 2;
    screen.style.setProperty('--hero-specialization-return', returnFog);
    screen.classList.toggle('is-specialization-returning', returning);
    const hasArrived = target >= expertiseFrame + (usesPortrait ? 3 : 0)
      && (!usesPortrait || portraitProgress === 1);
    const expertiseActive = offset >= exitStart || (returning ? wasActive && returnFog < 1 : hasArrived);
    if (wasActive !== expertiseActive) {
      screen.classList.toggle('has-expertise', expertiseActive);
      screen.dispatchEvent(new Event('frame-expertise-change'));
    }
    draw();
    loadFrames();
  };

  const measureBlocks = () => {
    portrait?.measure();
    if (mobile.matches) return;
    for (const block of sideBlocks) {
      const center = block.offsetTop + block.offsetHeight / 2;
      block.style.setProperty('--hero-side-shift', `${-center}px`);
    }
    if (stats && chat) {
      const right = screen.getBoundingClientRect().right - stats.getBoundingClientRect().right;
      chat.style.setProperty('--hero-chat-width', `${stats.offsetWidth}px`);
      chat.style.setProperty('--hero-chat-right', `${Math.max(0, right)}px`);
      const gap = parseFloat(css('--hero-chat-stats-gap')) || 0;
      chat.style.setProperty('--hero-chat-top', `${Math.max(0, stats.offsetTop - chat.offsetHeight - gap)}px`);
    }
    update();
  };
  const observer = new ResizeObserver(measureBlocks);
  observer.observe(screen);
  sideBlocks.forEach(block => observer.observe(block));
  window.addEventListener('resize', measureBlocks);
  ready(screen);
  window.addEventListener('scroll', () => {
    if (mobile.matches || updatePending) return;
    updatePending = true;
    requestAnimationFrame(update);
  }, { passive: true });
  const switchMode = () => {
    section.classList.toggle('is-sequenced', !mobile.matches);
    if (mobile.matches) {
      screen.classList.remove('has-scrolled', 'has-expertise', 'has-specialization-exited', 'is-specialization-returning');
      previousOffset = 0;
      previousScrollY = window.scrollY;
      direction = 1;
      portraitProgress = 0;
      travelStart = { offset: 0, progress: 0 };
      travelEnd = arrivalOffset;
      screen.style.removeProperty('--hero-exit-progress');
      screen.style.removeProperty('--hero-specialization-return');
      screen.dispatchEvent(new Event('frame-expertise-change'));
      if (!image.hasAttribute('data-portfolio-still')) image.src = originalSource;
      return;
    }
    measureBlocks();
  };
  holdScrollExit(lenis, () => {
    if (mobile.matches || !specialization) return null;
    const end = window.scrollY + section.getBoundingClientRect().top + exitStart;
    return { start: end, end };
  }, () => screen.classList.contains('has-specialization-cue') &&
    !specialization.querySelector('.is-visible.is-typing'));
  mobile.addEventListener('change', switchMode);
  switchMode();
};

const frameApproach = (image) => {
  ready(image);
  const start = () => {
    image.classList.add('is-entering');
    image.addEventListener('animationend', () => {
      image.classList.remove('is-entering');
      image.classList.add('has-arrived');
    }, { once: true });
  };
  const loader = document.querySelector('.site-loader');
  if (!loader || loader.classList.contains('is-leaving')) start();
  else document.addEventListener('loader-leaving', start, { once: true });
};

const waveformArrive = (el) => {
  ready(el);
  afterLoader(() => setTimeout(() => {
    el.classList.add('is-entering');
    el.querySelector('.hero__waveform-media').addEventListener('animationend', () => {
      el.classList.remove('is-entering');
      el.classList.add('has-arrived');
    }, { once: true });
  }, parseFloat(css('--hero-wave-delay'))));
};

const chatLoop = (chat) => {
  const rows = Array.from(chat.querySelectorAll('li'), row => {
    const text = row.querySelector('p');
    const content = text.textContent;
    row.classList.add('is-pending');
    text.textContent = '';
    return { row, text, content };
  });
  const lineDelay = parseFloat(css('--hero-chat-line-delay'));
  const revealDuration = parseFloat(css('--hero-chat-reveal-duration'));
  const scrollSpeed = parseFloat(css('--hero-chat-scroll-speed'));
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const waitAtTop = async () => {
    while (window.scrollY > 0) await wait(200);
  };

  const lift = () => {
    if (!chat.isConnected) return;
    if (window.scrollY > 0) {
      setTimeout(() => requestAnimationFrame(lift), 200);
      return;
    }
    const target = Math.max(0, chat.scrollHeight - chat.clientHeight);
    if (target - chat.scrollTop > 1) chat.scrollTop += (target - chat.scrollTop) * scrollSpeed;
    else chat.scrollTop = target;
    requestAnimationFrame(lift);
  };

  const play = async () => {
    requestAnimationFrame(lift);
    while (chat.isConnected) {
      for (const { row, text, content } of rows) {
        await waitAtTop();
        row.classList.remove('is-pending');
        row.classList.add('is-entering');
        text.textContent = content;
        await wait(revealDuration);
        row.classList.remove('is-entering');
        await wait(lineDelay);
      }
      await waitAtTop();
      chat.classList.add('is-resetting');
      await wait(revealDuration);
      for (const { row, text } of rows) {
        row.classList.add('is-pending');
        text.textContent = '';
      }
      chat.scrollTop = 0;
      chat.classList.remove('is-resetting');
    }
  };
  ready(chat);
  afterLoader(play);
};

const clientsMarquee = (track) => {
  const duplicate = track.firstElementChild.cloneNode(true);
  duplicate.setAttribute('aria-hidden', 'true');
  duplicate.querySelectorAll('img').forEach(image => image.alt = '');
  track.appendChild(duplicate);
  ready(track);
  if (!('IntersectionObserver' in window)) {
    track.classList.add('is-playing');
    return;
  }
  const observer = new IntersectionObserver(entries => {
    track.classList.toggle('is-playing', entries.some(entry => entry.isIntersecting));
  });
  observer.observe(track);
};

const clientStrip = track => {
  ready(track);
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;

  const viewport = track.parentElement;
  const group = track.firstElementChild;
  const copy = group.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  track.append(copy);
  track.classList.add('is-pending');
  viewport.classList.add('is-animated');

  const addPauseButton = () => {
    const english = document.documentElement.lang === 'en';
    const pause = document.createElement('button');
    pause.type = 'button';
    pause.className = 'client-strip__pause';
    pause.textContent = english ? 'Pause' : 'Пауза';
    pause.addEventListener('click', () => {
      const paused = track.classList.toggle('is-paused');
      pause.textContent = paused ? (english ? 'Resume' : 'Продолжить') : (english ? 'Pause' : 'Пауза');
    });
    viewport.closest('.client-strip').querySelector('.client-strip__intro').append(pause);
  };

  const enter = async () => {
    track.classList.remove('is-pending');
    const columns = Number(getComputedStyle(viewport).getPropertyValue('--client-strip-columns'));
    const duration = parseFloat(css('--client-strip-entry-time'));
    const step = parseFloat(css('--client-strip-entry-step'));
    const animations = [...group.children].slice(0, columns).map((card, index) => {
      const distance = viewport.clientWidth - (card.offsetLeft - group.offsetLeft);
      return card.animate([{ translate: `${distance}px 0` }, { translate: '0 0' }], {
        duration, delay: index * step, easing: css('--ease-out'), fill: 'backwards',
      });
    });
    await Promise.allSettled(animations.map(animation => animation.finished));
    track.classList.add('is-looping');
    addPauseButton();
  };

  const observer = new IntersectionObserver(([entry]) => {
    track.classList.toggle('is-in-view', entry.isIntersecting);
    if (entry.intersectionRatio >= .18 && track.classList.contains('is-pending')) enter();
  }, { threshold: .18 });
  observer.observe(viewport);
};

const experienceHover = (list) => {
  ready(list);
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const image = list.closest('.experience').querySelector('.experience__preview');
  const rows = list.querySelectorAll('.experience__row[data-preview-src]');
  const size = parseFloat(css('--experience-preview-size'));
  const edge = parseFloat(css('--experience-preview-edge'));
  const offset = parseFloat(css('--experience-preview-offset'));
  const follow = parseFloat(css('--experience-preview-follow'));
  const delay = parseFloat(css('--experience-preview-delay'));
  let active = null;
  let frame = 0;
  let revealTimer = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;
  let pointerX = 0;
  let pointerY = 0;

  rows.forEach(row => { new Image().src = row.dataset.previewSrc; });

  const aim = event => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    targetX = Math.max(edge, Math.min(event.clientX - size / 2, window.innerWidth - size - edge));
    targetY = Math.max(edge, Math.min(event.clientY - size - offset, window.innerHeight - size - edge));
  };
  const followCursor = () => {
    x += (targetX - x) * follow;
    y += (targetY - y) * follow;
    image.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (active) frame = requestAnimationFrame(followCursor);
    else frame = 0;
  };
  const hide = () => {
    active = null;
    clearTimeout(revealTimer);
    image.classList.remove('is-visible');
  };

  rows.forEach(row => {
    row.addEventListener('pointerenter', event => {
      active = row;
      aim(event);
      if (!frame) {
        x = targetX;
        y = targetY;
        image.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        frame = requestAnimationFrame(followCursor);
      }
      image.classList.remove('is-visible');
      clearTimeout(revealTimer);
      revealTimer = setTimeout(() => {
        if (active !== row) return;
        image.src = row.dataset.previewSrc;
        image.classList.add('is-visible');
      }, delay);
    });
    row.addEventListener('pointermove', aim);
    row.addEventListener('pointerleave', () => { if (active === row) hide(); });
  });
  window.addEventListener('scroll', () => {
    if (active && !active.contains(document.elementFromPoint(pointerX, pointerY))) hide();
  }, { passive: true });
};

const careerTimeline = (el, lenis) => {
  const pin = el.querySelector('.career__pin');
  const stage = el.querySelector('.career__stage');
  const track = el.querySelector('.career__track');
  const cards = [...track.children];
  const cardText = cards.map(card => Array.from(card.querySelectorAll('h4, p'), expertiseTyping));
  const lastCard = cards.length - 1;
  const lastStep = cards.length;
  const stride = '(var(--career-card-width) + var(--career-card-gap))';
  let shown = -1;
  let entered = false;

  const render = step => {
    stage.classList.toggle('has-scroll-cue', step < lastStep);
    const current = Math.min(step, lastCard);
    if (shown === current) return;
    const previous = shown;
    shown = current;
    const firstOffset = current === 0 ? ' + var(--career-first-offset)' : '';
    track.style.setProperty('--career-shift', `calc(${lastCard - current} * ${stride}${firstOffset})`);
    track.style.setProperty('--career-mobile-shift', `calc(${-current} * ${stride})`);
    cards.forEach((card, index) => {
      const visible = index <= current;
      card.classList.toggle('is-visible', visible);
      if (entered && visible !== (index <= previous)) {
        cardText[index].forEach(animate => animate(visible ? 1 : 0));
      }
    });
  };

  const position = () => {
    const offset = parseFloat(getComputedStyle(pin).top);
    const start = window.scrollY + el.getBoundingClientRect().top - offset;
    const stepSize = (el.offsetHeight - pin.offsetHeight) / lastStep;
    return { start, stepSize, progress: (window.scrollY - start) / stepSize };
  };
  const sync = () => render(Math.min(lastStep, Math.max(0, Math.floor(position().progress + .01))));
  const step = direction => {
    const { start, stepSize, progress } = position();
    if (progress < -.01 || progress > lastStep + .01) return false;
    const next = direction > 0 ? Math.floor(progress + .01) + 1 : Math.ceil(progress - .01) - 1;
    if (next < 0 || next > lastStep) return false;
    const y = start + next * stepSize;
    if (lenis) lenis.scrollTo(y, { immediate: true });
    else window.scrollTo(0, y);
    render(next);
    return true;
  };

  el.style.setProperty('--career-steps', lastStep);
  render(0);
  el.classList.add('is-interactive');
  sync();
  watchExpertiseThreshold(pin, active => {
    entered = active;
    stage.classList.toggle('is-visible', active);
    cardText.slice(0, shown + 1).forEach(lines => lines.forEach(animate => animate(active ? 1 : 0)));
  });
  window.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync, { passive: true });

  const gesturePause = 140;
  let lastWheel = -Infinity;
  let wheelDirection = 0;
  let consumedWheel = false;
  window.addEventListener('wheel', event => {
    if (event.ctrlKey || event.defaultPrevented || !event.cancelable || document.querySelector('dialog[open]')) return;
    const direction = Math.sign(Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY);
    if (!direction) return;
    if (!consumedWheel || direction !== wheelDirection || event.timeStamp - lastWheel > gesturePause) {
      consumedWheel = step(direction);
    }
    lastWheel = event.timeStamp;
    wheelDirection = direction;
    if (consumedWheel) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, { capture: true, passive: false });

  let touch;
  el.addEventListener('touchstart', event => {
    const finger = event.touches[0];
    touch = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY, consumed: false } : null;
  }, { passive: true });
  el.addEventListener('touchmove', event => {
    if (!touch || event.touches.length !== 1 || !event.cancelable) return;
    const finger = event.touches[0];
    const dx = touch.x - finger.clientX;
    const dy = touch.y - finger.clientY;
    const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    const { progress } = position();
    const canStep = delta > 0 ? progress >= -.01 && progress < lastStep - .01 : progress > .01 && progress <= lastStep + .01;
    if (!touch.consumed && !canStep) return;
    event.preventDefault();
    event.stopPropagation();
    if (!touch.consumed && Math.abs(delta) >= 24) touch.consumed = step(Math.sign(delta));
  }, { passive: false });
  ready(el);
};

const showcaseFlight = el => {
  const runway = el.querySelector('.showcase__runway');
  const cards = [...el.querySelectorAll('.showcase__card:not([hidden])')];
  const hold = parseFloat(css('--showcase-scroll-hold'));
  const distance = parseFloat(css('--showcase-scroll-flight'));
  let cardsReady = false;
  let frame;
  let lastProgress;
  const updateCards = cards.map(card => {
    const text = [...card.querySelectorAll('h3, p, dt, dd')].map(expertiseTyping);
    let inView = false;
    let visible = false;
    const sync = () => {
      const next = cardsReady && inView;
      if (next === visible) return;
      visible = next;
      card.classList.toggle('is-visible', visible);
      text.forEach(type => type(visible ? 1 : 0));
    };
    watchExpertiseThreshold(card, active => {
      inView = active;
      sync();
    });
    return sync;
  });

  el.classList.add('is-animated');
  ready(el);
  const update = () => {
    frame = undefined;
    const scroll = -runway.getBoundingClientRect().top / window.innerHeight;
    const progress = Math.max(0, Math.min(1, (scroll - hold) / distance));
    if (progress === lastProgress) return;
    lastProgress = progress;
    el.style.setProperty('--showcase-flight', progress * progress * (3 - 2 * progress));
    const next = progress === 1;
    if (next === cardsReady) return;
    cardsReady = next;
    updateCards.forEach(sync => sync());
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
};

const radarCover = cover => {
  const image = 'c54c1eb0daf12e95232be303599d4226bc4a3641beb71d0a2779f92749c775cf.png';
  let inView = false;
  const update = () => {
    const matches = getComputedStyle(cover).backgroundImage.includes(image);
    cover.classList.toggle('has-radar-motion', matches);
    cover.classList.toggle('is-radar-playing', matches && inView);
  };
  ready(cover);
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    update();
  });
  observer.observe(cover);
  window.addEventListener('resize', () => requestAnimationFrame(update), { passive: true });
};

const prismCover = cover => {
  ready(cover);
  const image = 'b8018e22cbc4c2638ece00fc47e0b18a96666f9918de3b91fe409def22d68dde.jpg';
  if (!getComputedStyle(cover).backgroundImage.includes(image)) return;

  const canvas = document.createElement('canvas');
  // Half-size coordinates map directly to the 2128 × 1500 cover.
  canvas.width = 1064;
  canvas.height = 750;
  canvas.className = 'prism-chart-loop';
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('2d');
  if (!context) return;
  cover.append(canvas);

  const center = [506, 351];
  const contour = [[425, 322], [486, 313], [525, 245], [589, 283], [528, 350],
    [555, 392], [512, 392], [463, 426], [446, 375]];
  const outline = new Path2D();
  outline.moveTo(...contour[0]);
  contour.slice(1).forEach(point => outline.lineTo(...point));
  outline.closePath();
  const distances = [0];
  contour.forEach(([x, y], index) => {
    const [nextX, nextY] = contour[(index + 1) % contour.length];
    distances.push(distances[index] + Math.hypot(nextX - x, nextY - y));
  });
  const perimeter = distances.at(-1);
  const period = parseFloat(css('--prism-chart-period'));
  const light = css('--prism-chart-light');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clear = () => context.clearRect(390, 230, 240, 235);
  let inView = false;
  let frame = null;
  let previousTime;
  let elapsed = 0;

  const draw = time => {
    elapsed += previousTime === undefined ? 0 : Math.min(time - previousTime, 50);
    previousTime = time;
    const phase = (elapsed % period) / period;
    const head = phase * perimeter;
    clear();

    context.save();
    context.clip(outline);
    const radius = 12 + phase * 152;
    const wave = context.createRadialGradient(...center, Math.max(0, radius - 36), ...center, radius);
    wave.addColorStop(0, 'transparent');
    wave.addColorStop(0.65, light);
    wave.addColorStop(1, 'transparent');
    context.globalAlpha = Math.sin(Math.PI * phase) * 0.26;
    context.fillStyle = wave;
    context.fill(outline);
    context.restore();

    context.strokeStyle = context.fillStyle = light;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    for (const [length, width, opacity] of [[74, 3.2, 0.24], [36, 1.65, 0.92]]) {
      context.globalAlpha = opacity;
      context.lineWidth = width;
      context.setLineDash([length, perimeter - length]);
      context.lineDashOffset = length - head;
      context.stroke(outline);
    }

    contour.forEach(([x, y], index) => {
      const gap = Math.abs(head - distances[index]);
      const flash = Math.max(0, 1 - Math.min(gap, perimeter - gap) / 30) ** 2;
      context.globalAlpha = flash * 0.9;
      context.beginPath();
      context.arc(x, y, 1.4 + flash * 1.5, 0, Math.PI * 2);
      context.fill();
    });
    frame = requestAnimationFrame(draw);
  };
  const sync = () => {
    if (inView && !reducedMotion.matches) {
      if (frame === null) frame = requestAnimationFrame(draw);
      return;
    }
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    previousTime = undefined;
    clear();
  };
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }, { threshold: 0.08 });
  observer.observe(cover);
  reducedMotion.addEventListener('change', sync);
};

export const PRESETS = {
  'radar-cover': radarCover,
  'prism-cover': prismCover,
  'contacts-marks': el => { initContactMarks(el); ready(el); },
  'showcase-flight': showcaseFlight,
  'career-timeline': careerTimeline,
  'brand-hover': brandHover,
  'brand-scroll': brandScroll,
  'expertise-type': expertiseType,
  'expertise-cards': expertiseCards,
  'frame-sequence': frameSequence,
  'frame-approach': frameApproach,
  'waveform-arrive': waveformArrive,
  'frame-expertise': frameExpertise,
  'chat-loop': chatLoop,
  'clients-marquee': clientsMarquee,
  'client-strip': clientStrip,
  'tools-marquee': el => toolsMarquee(el),
  'experience-hover': experienceHover,
  'fade': (el) => {
    gsap.set(el, { autoAlpha: 0, y: yPx() }); ready(el);
    gsap.to(el, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: num(el, 'revealDelay', 0), scrollTrigger: trigger(el) });
  },
  'lines': (el) => {
    const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'line' }); ready(el);
    gsap.from(split.lines, { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: num(el, 'revealStagger', 0.08), delay: num(el, 'revealDelay', 0), scrollTrigger: trigger(el), onComplete: () => split.revert() });
  },
  'chars': (el) => {
    const split = SplitText.create(el, { type: 'lines,chars', mask: 'lines', linesClass: 'line' }); ready(el);
    gsap.from(split.chars, { yPercent: 110, duration: 1, ease: 'power4.out', stagger: num(el, 'revealStagger', 0.025), delay: num(el, 'revealDelay', 0), scrollTrigger: trigger(el), onComplete: () => split.revert() });
  },
  'clip': (el) => {
    gsap.set(el, { clipPath: 'inset(100% 0 0 0)' }); ready(el);
    gsap.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1, ease: css('--ease-sharp') || 'power4.inOut', delay: num(el, 'revealDelay', 0), scrollTrigger: trigger(el) });
  },
  'card': (el) => {
    const kids = Array.from(el.children);
    gsap.set(el, { autoAlpha: 0, y: yPx() * 2, scale: 0.98 }); gsap.set(kids, { autoAlpha: 0, y: yPx() * 0.6 }); ready(el);
    const tl = gsap.timeline({ scrollTrigger: trigger(el), delay: num(el, 'revealDelay', 0) });
    tl.to(el, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out' })
      .to(kids, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: num(el, 'revealStagger', 0.1) }, '-=0.5');
  },
  'stagger': (el) => {
    const kids = Array.from(el.children);
    gsap.set(kids, { autoAlpha: 0, y: yPx() }); ready(el);
    gsap.to(kids, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: num(el, 'revealStagger', 0.08), delay: num(el, 'revealDelay', 0), scrollTrigger: trigger(el) });
  },
  'scrub': (el) => {
    /* Прогресс прокрутки элемента через экран → CSS-переменная --p (0…1). Что с ней делать, решает правило секции */
    ready(el);
    gsap.fromTo(el, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1 } });
  },
};

const afterLoader = start => {
  if (document.querySelector('.site-loader')) {
    document.addEventListener('loader-finished', start, { once: true });
  } else {
    start();
  }
};

export const initIntroTyping = () => {
  const revealPortrait = async (intro, portrait) => {
    if (portrait.decode) await portrait.decode().catch(() => {});
    intro.classList.add('is-entering');
    const arrival = portrait.getAnimations().find(animation => animation.animationName === 'portrait-arrive');
    await arrival?.finished.catch(() => {});
    intro.classList.replace('is-entering', 'has-intro-arrived');
  };
  afterLoader(() => {
    document.querySelector('.hero__stats').classList.add('rules-entered');
    const intro = document.querySelector('.hero__intro');
    const portrait = intro.querySelector('.hero__portrait');
    intro.closest('.hero__screen').classList.add('has-intro-text');
    revealPortrait(intro, portrait);
    document.querySelectorAll('.hero__stats > div').forEach(element => {
      element.classList.add('is-entering');
      element.addEventListener('animationend', () => {
        element.classList.remove('is-entering');
        element.classList.add('has-arrived');
      }, { once: true });
    });
  });
  afterLoader(async () => {
    await document.fonts.ready;
    const ai = document.querySelector('.hero__title-ai');
    const width = Math.ceil(ai.querySelector('span').getBoundingClientRect().width);
    ai.style.setProperty('--hero-ai-width', `${width}px`);
    const delay = parseFloat(css('--hero-typing-duration')) + parseFloat(css('--hero-ai-delay'));
    setTimeout(() => {
      ai.classList.add('is-flying');
      setTimeout(() => ai.classList.add('is-impact'), parseFloat(css('--hero-ai-flight-duration')));
    }, delay);
  });
  if (!window.CSS?.highlights || !window.Highlight) return;
  const elements = document.querySelectorAll('.hero__title, .hero-greeting, .hero-bio, .hero__stats dt, .hero__stats dd');
  const highlight = new Highlight();
  const groups = Array.from(elements, el => {
    el.classList.add('is-typing');
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      if (walker.currentNode.textContent.trim() && !walker.currentNode.parentElement.closest('.hero__title-ai')) nodes.push(walker.currentNode);
    }
    const range = new Range();
    range.selectNodeContents(el);
    highlight.add(range);
    return { el, nodes, range };
  });
  CSS.highlights.set('hero-untyped', highlight);

  afterLoader(() => {
    const start = performance.now();
    const draw = now => {
      const progress = Math.max(0, (now - start) / parseFloat(css('--hero-typing-duration')));
      if (progress >= 1) {
        CSS.highlights.delete('hero-untyped');
        for (const { el } of groups) el.classList.remove('is-typing');
        document.documentElement.style.removeProperty('--typing-progress');
        return;
      }
      document.documentElement.style.setProperty('--typing-progress', progress);
      for (const { el, nodes, range } of groups) {
        // The counters replace their text as their values increase.
        if (el.tagName === 'DD') {
          nodes[0] = el.firstChild;
          range.setEnd(nodes[0], nodes[0].length);
        }
        let visible = Math.ceil(nodes.reduce((sum, node) => sum + node.length, 0) * progress);
        for (const node of nodes) {
          if (visible <= node.length) {
            range.setStart(node, visible);
            break;
          }
          visible -= node.length;
        }
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  });
};

export const initStatCount = () => {
  const counter = prepareStatCount(document.querySelectorAll('.hero__stats dd'));
  afterLoader(counter.start);
};

export const initMotion = (hasGsap, lenis) => {
  const expertise = document.querySelector('#expertise:not([data-expertise-layout="grid"]) > .skills-section');
  if (expertise) expertiseStory(expertise, lenis);
  if (hasGsap) gsap.config({ nullTargetWarn: false });
  const mobile = window.matchMedia('(max-width: 768px)').matches;
  const prism = document.querySelector('#portfolio-14f25b94-1233-486c-90a1-a85376dd58c1 .showcase__media');
  if (prism) prism.dataset.reveal = 'prism-cover';
  document.querySelectorAll('[data-reveal]').forEach(el => {
    if (el.closest('.has-skills-story .skills-section')) { ready(el); return; }
    const name = el.dataset.reveal;
    const fn = PRESETS[name];
    if (!fn) { console.warn(`motion: приёма "${name}" нет в реестре (docs/motion.md)`); ready(el); return; }
    if (mobile && el.closest('#hero') && fn !== frameSequence) {
      if (fn === frameApproach) el.classList.add('has-arrived');
      ready(el);
      return;
    }
    if (hasGsap || name === 'contacts-marks' || fn === radarCover || fn === prismCover || fn === showcaseFlight || fn === careerTimeline || fn === brandHover || fn === brandScroll || fn === frameSequence || fn === frameApproach || fn === waveformArrive || fn === chatLoop || fn === clientsMarquee || fn === clientStrip || fn === experienceHover || fn === expertiseType || fn === expertiseCards || name === 'tools-marquee' || fn === frameExpertise) fn(el, lenis);
    else ready(el);
  });
  if (hasGsap) ScrollTrigger.refresh();
};
