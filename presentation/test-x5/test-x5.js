import { prepareRollingLabel, staticMode } from '../main-page/chrome.js';
import { dampedScrollState, paintIndexRow } from '../main-page/scroll-motion.js';

const scrollArea = document.querySelector('.about-scroll');
const index = document.querySelector('.about-index');
const chapters = [...index.querySelectorAll('a')];
const slides = [...scrollArea.querySelectorAll('[data-step]')];
const back = document.querySelector('.about-back-to-top');
const cue = document.querySelector('.about-scroll-cue');
const mobile = matchMedia('(max-width: 1000px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const noMotion = () => staticMode || reducedMotion.matches;
const detail = document.querySelector('.detail');
const detailImage = detail.querySelector('img');
const picture = detail.querySelector('.detail-image');
let active = -1;
let positions = [];
let frame, lastFrame, trajectory;
let currentPage = 0;
const clamp = (x, max) => Math.min(max, Math.max(0, x));

chapters.forEach(link => {
  prepareRollingLabel(link);
});
document.body.classList.add('has-about-index');

function measure() {
  const box = scrollArea.getBoundingClientRect();
  scrollArea.style.setProperty('--about-page-height',box.height+'px');
  const limit = scrollArea.scrollHeight - scrollArea.clientHeight;
  const tops = slides.map(s => s.getBoundingClientRect().top + scrollArea.scrollTop - box.top);
  positions = slides.map((slide,i) => {
    const start = clamp(tops[i], limit);
    const end = clamp(start + slide.offsetHeight - box.height, limit);
    return {start, end:Math.max(start,end), chapter:Number(slide.dataset.step)-1};
  });
  cue.style.setProperty('--about-cue-center', Math.max(box.left - 70, 220)+'px');
  update();
}
function update() {
  lastFrame = 0;
  const y = scrollArea.scrollTop;
  const i = Math.max(0,positions.findLastIndex(s => s.start <= y+0.5));
  const a = positions[i], b = positions[i + 1];
  const ratio = b ? clamp((y-a.end)/Math.max(1,b.start-a.end),1) : 0;
  currentPage = ratio >= .5 ? i+1 : i;
  const pos = a.chapter + (b ? ratio*(b.chapter - a.chapter) : 0);
  const next = Math.round(pos);
  if (next !== active) {
    chapters.forEach((l,j) => {
      if (j === next) l.setAttribute('aria-current','location');
      else l.removeAttribute('aria-current');
      l.classList.toggle('is-rolling', j === next);
    });
    active = next;
    if (mobile.matches) {
      const link = chapters[next].getBoundingClientRect();
      index.scrollLeft += link.left + link.width/2 - index.getBoundingClientRect().left - index.clientWidth/2;
    }
  }
  chapters.forEach((l,j) => paintIndexRow(l.parentElement, j-(noMotion()?active:pos)));
  back.hidden = y <= 1;
  cue.hidden = active === chapters.length-1;
}
function stop() { cancelAnimationFrame(frame); frame = 0; }
function step(t) {
  const {start,from,to} = trajectory;
  const {offset,velocity} = dampedScrollState(t,start,from,to,0,.019);
  if (Math.abs(offset)<.15 && Math.abs(velocity)<.002) {
    scrollArea.scrollTop = to; frame=0; return;
  }
  scrollArea.scrollTop = to+offset;
  frame = requestAnimationFrame(step);
}
function go(page,smooth=true) {
  const to = positions[page].start;
  stop();
  if (!smooth || noMotion()) { scrollArea.scrollTop=to; update(); return; }
  trajectory = {start:performance.now(),from:scrollArea.scrollTop,to,page};
  frame=requestAnimationFrame(step);
}
function openAt(hash,smooth=false) {
  const i = slides.findIndex(s => '#'+s.id === hash);
  go(Math.max(0,i),smooth);
}
function navigate(event) {
  const link=event.target.closest('a');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.pushState(null,'',link.hash);
  openAt(link.hash,true);
}
index.addEventListener('click',navigate);
back.addEventListener('click',navigate);
index.addEventListener('focusin',e=>{
  if (e.target.matches('a:focus-visible')) openAt(e.target.hash);
});
scrollArea.addEventListener('pointerdown',stop);
scrollArea.addEventListener('scroll',()=>{ if (!lastFrame) lastFrame=requestAnimationFrame(update); },{passive:true});
addEventListener('hashchange',()=>openAt(location.hash));
// Each frame has one destination, even when two frames share a menu item.
function advance(direction) {
  const page = frame ? trajectory.page : currentPage;
  const next = clamp(page + direction, slides.length - 1);
  if (next !== page) go(next);
}
cue.addEventListener('click', () => advance(1));
let lastTime = -Infinity, lastDirection = 0;
addEventListener('wheel', event => {
  if (detail.open || document.fullscreenElement || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  if (event.cancelable) event.preventDefault();
  const direction = Math.sign(event.deltaY);
  // Treat the momentum events of a trackpad swipe as one gesture.
  const discrete = event.deltaMode !== 0 || Math.abs(event.deltaY) === 100 || Math.abs(event.deltaY) === 120;
  const fresh = direction !== lastDirection || event.timeStamp - lastTime > (discrete ? 55 : 145);
  lastTime = event.timeStamp;
  lastDirection = direction;
  if (fresh) advance(direction);
}, {passive:false});
addEventListener('keydown',e=>{
  if (detail.open || document.fullscreenElement || e.altKey || e.ctrlKey || e.metaKey) return;
  if (currentPage===0 && e.target.matches('.film-controls input')) return;
  if (e.key===' ' && e.target.closest('button')) return;
  const dir = {ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1,' ':e.shiftKey?-1:1}[e.key];
  if (dir) { e.preventDefault(); advance(dir); }
  if (e.key==='Home'||e.key==='End') {e.preventDefault(); go(e.key==='Home'?0:slides.length-1);}
});
function resize() {
  const prev = frame ? trajectory.page : currentPage;
  stop();
  measure();
  go(prev, false);
}
measure();
openAt(location.hash);
const observer = new ResizeObserver(measure);
observer.observe(scrollArea);
slides.forEach(s=>observer.observe(s));
addEventListener('resize',resize);
document.fonts.ready.then(()=>{measure(); if(!scrollArea.scrollTop || location.hash)openAt(location.hash);});
reducedMotion.addEventListener('change', ()=>{stop(); update();});
document.querySelectorAll('.enlarge').forEach(link=>link.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey) return;
  event.preventDefault();
  stop();
  detailImage.src=link.href;
  detailImage.alt=link.firstElementChild.alt;
  detail.querySelector('.detail-bar span').textContent=link.closest('section').querySelector('h2').textContent;
  picture.classList.remove('is-zoomed');
  detail.showModal();
  picture.scrollTo(0,0);
}));
detail.querySelector('button').addEventListener('click',()=>detail.close());
picture.addEventListener('click', e=>{
  if(e.target!==detailImage){ detail.close(); return; }
  const pos=detailImage.getBoundingClientRect();
  const x=(e.clientX-pos.left)/pos.width, y=(e.clientY-pos.top)/pos.height;
  if(picture.classList.toggle('is-zoomed')){
    picture.scrollLeft=x*detailImage.clientWidth-picture.clientWidth/2;
    picture.scrollTop=y*detailImage.clientHeight-picture.clientHeight/2;
  }
});
const contactInvitation = scrollArea.querySelector('.about-contact-invitation');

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

// The film is a single continuous shot. Keep playback local to the first slide.
function setupFilm(player) {
  const film = player.querySelector('video');
  const controls = player.querySelector('.film-controls');
  const toggle = controls.querySelector('.film-toggle');
  const expand = controls.querySelector('.film-expand');
  const range = controls.querySelector('input');
  const elapsed = controls.querySelector('.film-time');
  const total = controls.querySelector('.film-end');
  const stamp = s => Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2,'0');
  let onscreen = false, pausedByUser = false, requested = false, raf = 0;
  function paintTime() {
    const length = film.duration || Number(range.max);
    const current = film.currentTime;
    range.value = current;
    range.style.setProperty('--played', (100*current/length)+'%');
    const label = stamp(current);
    if(elapsed.textContent !== label) {
      elapsed.textContent = label;
      range.setAttribute('aria-valuetext', label + ' из ' + stamp(length));
    }
  }
  function tick() {
    paintTime();
    if (!film.paused) raf = requestAnimationFrame(tick);
  }
  function reflect() {
    const playing = !film.paused;
    toggle.classList.toggle('is-playing', playing);
    toggle.setAttribute('aria-label', playing ? 'Пауза' : 'Воспроизвести');
    cancelAnimationFrame(raf);
    tick();
  }
  function sync() {
    const visible = (onscreen || document.fullscreenElement === player) && !document.hidden;
    const playNow = visible && !pausedByUser && (!noMotion() || requested);
    if (film.autoplay !== playNow) film.autoplay = playNow;
    if (!playNow) {
      if (!film.paused) film.pause();
    } else if (film.paused) {
      film.play().catch(reflect);
    }
  }
  function switchPlayback() {
    requested = true;
    pausedByUser = !film.paused;
    sync();
  }
  function metadata() {
    if (!Number.isFinite(film.duration)) return;
    range.max = film.duration;
    total.textContent = stamp(film.duration);
    paintTime();
  }
  function fallback() {
    if (player.querySelector('.film-download')) return;
    controls.hidden = true;
    film.controls = true;
    if(film.error || film.networkState === 3) {
      const link = document.createElement('a');
      link.className = 'film-download';
      link.textContent = 'Открыть ролик в MP4 ↗';
      link.href = film.querySelector('source').src;
      player.append(link);
    }
  }
  film.addEventListener('loadedmetadata', metadata);
  film.addEventListener('error', fallback, {once:true});
  film.querySelector('source').addEventListener('error', fallback, {once:true});
  if (film.error || film.networkState === 3) { fallback(); return; }
  film.controls = false;
  film.muted = true;
  film.loop = true;
  const box = film.getBoundingClientRect();
  const root = scrollArea.getBoundingClientRect();
  onscreen = Math.min(box.bottom,root.bottom)-Math.max(box.top,root.top) >= .55*box.height;
  controls.hidden = false;
  metadata();
  toggle.addEventListener('click', switchPlayback);
  film.addEventListener('click', switchPlayback);
  film.addEventListener('play', reflect);
  film.addEventListener('pause', reflect);
  film.addEventListener('seeked', paintTime);
  film.addEventListener('canplay',sync,{once:true});
  reflect();
  sync();
  range.addEventListener('input', () => { film.currentTime = Number(range.value); paintTime(); });
  expand.addEventListener('click', async () => {
    if(document.fullscreenElement) await document.exitFullscreen();
    else if(player.requestFullscreen) await player.requestFullscreen();
    else if(film.webkitEnterFullscreen) film.webkitEnterFullscreen();
    else window.open(film.currentSrc, '_blank', 'noopener');
  });
  document.addEventListener('fullscreenchange', () => {
    expand.setAttribute('aria-label',document.fullscreenElement ? 'Выйти из полноэкранного режима' : 'На весь экран');
    sync();
  });
  document.addEventListener('visibilitychange',sync);
  reducedMotion.addEventListener('change',()=>{ requested=false;sync(); });
  new IntersectionObserver(([entry])=>{
    onscreen = entry.intersectionRatio >= .55;
    sync();
  },{root:scrollArea,threshold:[0,.55]}).observe(film);
}
setupFilm(document.querySelector('.film-player'));
