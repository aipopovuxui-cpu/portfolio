import { staticMode } from '../main-page/chrome.js?v=3'
import {project as p} from './project.js?v=published-case-1'

const $ = (q, root = document) => root.querySelector(q)
const $$ = (q, root = document) => [...root.querySelectorAll(q)]
const [problem, overview, ...rest] = p.sections
const results = rest.pop()
const screens = overview.items[0].carousel
const stages = rest.map((section,i)=>({
  id: 'step-'+(i+1),
  name: section.title.split('. ')[1], text:section.items[0].text
}))
const img = idx => {
  const {src,alt,width,height}=screens[idx]
  return `<img src="${src}" width="${width}" height="${height}" alt="${alt}" loading="lazy" decoding="async">`
}
const full = idx => `<figure class="full"><div class="shot">${img(idx)}</div></figure>`
const scene = (idx,file) => `<div class="shot scene"><div class="angled">
  <img alt="${screens[idx].alt}" src="/presentation/assets/img/projects/automate/${file}.webp" loading="lazy"></div></div>`
const crop = (idx,box) => {
  const [x,y,w,h]=box
  return `<div class="shot crop blue"><span class="cut" style="aspect-ratio:${w}/${h};--w:${192000/w}%;--x:${-100*x/w}%;--y:${-100*y/h}%">${img(idx)}</span></div>`
}
const visibleSteps = [0, 1, 2, 3, 4, 6]
const header = i => `<div class="section-copy">
  <h2>Этап ${visibleSteps.indexOf(i) + 1}: ${stages[i].name}</h2><p>${stages[i].text}</p></div>`
const stage = (i,body,theme='') => `<section class="chapter ${theme}" id="${stages[i].id}">
  ${header(i)}${body}
</section>`
const meta = (k,v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`

const dialTicks = Array.from({length: 25}, (_, index) => {
  const angle = 145 + index * 250 / 24
  const length = index % 4 === 0 ? 6 : 3.5
  return `<line x1="${87 - length}" y1="58" x2="87" y2="58" transform="rotate(${angle} 54 58)"/>`
}).join('')
const telemetry = `<svg class="belt-telemetry" viewBox="0 0 232 108" role="img"
    aria-label="Запуск расчёта. Демонстрация отсчёта времени до касания планшета">
  <rect class="telemetry-frame" x=".5" y=".5" width="231" height="107"/>
  <path class="telemetry-rule" d="M104.5 0v108m0-29.5H232"/>
  <g class="telemetry-ticks">${dialTicks}</g>
  <line class="telemetry-needle" x1="54" y1="58" x2="77" y2="58"/>
  <circle class="telemetry-hub" cx="54" cy="58" r="3.3"/>
  <circle class="telemetry-pin" cx="54" cy="58" r="1.45"/>
  <text class="telemetry-scale" x="27" y="94">0</text>
  <text class="telemetry-scale" x="81" y="94" text-anchor="end">5</text>
  <text class="telemetry-title" x="116" y="21">ЗАПУСК РАСЧЁТА</text>
  <text class="telemetry-value" x="116" y="64">0.1</text>
  <text class="telemetry-unit" x="170" y="64" lang="en">sec</text>
  <g class="telemetry-status">
    <circle cx="119" cy="93" r="3"/>
    <text x="129" y="93" dominant-baseline="central">Ожидание</text>
  </g>
</svg>`

const rail=$('[data-overview]')
rail.innerHTML=`<ul class="project-tags" lang="en">${p.tags.map(t=>`<li>${t}</li>`).join('')}</ul>
  <h1 id="case-name">${p.title}</h1><p class="case-subtitle">${p.subtitle}</p>
  <dl class="case-facts">
    ${meta('Период:',p.period)}
    ${meta('Клиент:',p.client)}
    ${meta('Роль:',p.role)}
    ${meta('Компетенции:',p.skills.join(' / '))}
    ${meta('Проблема:',p.problem)}
  </dl>
  <section class="case-summary case-summary-card"><h2>Решение</h2><p>${p.solution}</p></section>`
const reading=$('.case-reading')
reading.insertAdjacentHTML('afterend',`<section class="case-metrics">
  <h2>${p.metricsTitle}</h2><dl>${p.metrics.map(([label,value])=>meta(label,value)).join('')}</dl>
  <button class="back-to-top case-back-to-top" type="button" aria-label="Вернуться к началу проекта" hidden></button></section>`)

const about=`<section id="about">
  <figure class="belt">
    <video src="${p.cover.videoSrc}" poster="${p.cover.src}" width="${p.cover.width}" height="${p.cover.height}" muted playsinline loop preload="metadata" tabindex="-1" aria-hidden="true"></video>
    <img class="belt-poster" src="${p.cover.src}" width="${p.cover.width}" height="${p.cover.height}" alt="${p.cover.alt}">
    <img class="belt-logo" src="/presentation/assets/img/projects/automate/severstal-logo.svg" width="200" height="63" alt="Северсталь">
    ${telemetry}
  </figure>
  <div class="lead">
    <h2 id="case-intro-title">${p.heading}</h2>
    <div class="lead-content">
      <img src="/presentation/assets/img/projects/automate/gripper-model-200.png" width="332" height="332" alt="Роботизированный захват держит карточку модели MI STanMI 200">
      <p>${p.intro.join(' ')}</p>
    </div>
  </div>
</section>`
const taskSection=`<section class="task-feature" aria-labelledby="task-title">
  <h2 id="task-title">Задача</h2>
  <p class="task-introduction">Автоматизировать и упростить технологические расчёты на производстве. Инженер собирает расчёт из готовых моделей, связывает их со справочниками и внешними системами и проверяет входные данные. После запуска он видит статус каждого шага, находит отклонения и проверяет их влияние на итог.</p>
</section>`
const problemSection=`<section class="problem-feature" id="problem" aria-labelledby="problem-title">
  <h2 id="problem-title">${problem.title}</h2>
  <p>${problem.items[0].text}</p>
  <img class="problem-photo" src="/presentation/assets/img/projects/automate/problem-steel-inspection.png" width="1023" height="347" alt="Сотрудница Северстали с планшетом рядом с рулоном стали" decoding="async">
</section>`
const solution=`<section class="solution-feature" id="solution" aria-labelledby="solution-title">
  <h2 id="solution-title">Решение: от модели до результата</h2>
  <video class="imac-demo" src="${p.introDemo.videoSrc}" width="${p.introDemo.width}" height="${p.introDemo.height}"
    poster="${p.introDemo.src}" muted playsinline loop preload="metadata" aria-label="${p.introDemo.alt}"></video>
</section>`
const person = i=>`<div class="shot portrait"><img loading="lazy" class="photo" src="/presentation/assets/img/projects/automate/engineer.webp" alt="Инженер собирает схему расчёта"><span class="display">${img(i)}</span></div>`
const catalog = stage(0,`<div class="mosaic">
  ${scene(0,'models')}
  ${crop(1,[1015,302,860,281])}
  <div class="emphasis"><span class="rings" aria-hidden="true"></span><p>Какие данные принимает модель и что возвращает?</p></div>
  </div>`,'light')
const workflow = stage(1,`<div class="workbench">
  <div class="options"><button data-mode="2" aria-pressed="false">Базовая схема</button><button data-mode="3" aria-pressed="true">Сложная схема</button></div>
  <div class="operator">${person(3)}</div>
</div>`)
const inputs = stage(2,`<div class="config blue">
  <div class="port"><div class="shot panel"><span>${img(4)}</span></div></div>
  <div class="wire" aria-hidden="true"></div>
  <div class="port"><div class="shot panel"><span>${img(5)}</span></div></div></div>`,'light')
const launch = stage(3,`<div class="mosaic flip">
  ${scene(6,'start')}
  ${crop(6,[1140,183,747,242])}
  <div class="emphasis"><div class="statusline" aria-hidden="true"><i></i><i></i><i></i></div><p>На каком узле остановился расчёт?</p></div>
</div>`,'dark')
const charts = stage(4,`<div class="mosaic">
  ${scene(7,'graphs')}
  ${crop(7,[880,328,482,358])}
  <div class="shot outline"><span class="report">${img(7)}</span></div>
</div>`)
const handoff = stage(6,full(9),'dark')
const outcome = `<section class="chapter wrap" id="outcome">
  <div class="section-copy"><h2>${results.title}</h2>
  <div><p>${results.items[0].text}</p><p>${results.items[1].text}</p></div></div>
  <div class="summary blue">
    <img class="outcome-photo" src="/presentation/assets/img/projects/automate/severstal-production-result.png" width="1600" height="973" alt="Инженер Северстали с ноутбуком в производственном цехе" loading="lazy" decoding="async">
  <h3>${p.metricsTitle}</h3>
  <dl>${p.metrics.map(([label,value])=>meta(label,value)).join('')}</dl></div>
</section>`

$('.case-article').innerHTML = [about,problemSection,taskSection,solution,catalog,workflow,inputs,launch,charts,handoff,outcome].join('')

const reduce = matchMedia('(prefers-reduced-motion: reduce)')

const cover=$('.belt'),lead=$('.lead'),problemBlock=$('#problem'),taskBlock=$('.task-feature'),solutionBlock=$('#solution'),layout=$('.case-layout')
const sidebar=$('.case-sidebar')
const problemMap = problem.items.find(item => item.problemMap)?.problemMap
if (problemMap) problemBlock.append(createProblemFlow(problemMap))
const compact=matchMedia('(max-width: 1000px), (max-height: 680px), (max-width: 1150px) and (max-height: 760px)')
function placeCover(){
  const target=compact.matches?layout:$('#about')
  if(cover.parentElement===target)return
  if(target.moveBefore)target.moveBefore(cover,target.firstElementChild)
  else target.prepend(cover)
  cover.after(lead)
  if(compact.matches) {
    lead.after(problemBlock, taskBlock, solutionBlock)
    layout.append(sidebar)
  } else {
    target.after(problemBlock, taskBlock, solutionBlock)
    reading.before(sidebar)
  }
}
placeCover()
compact.addEventListener('change',placeCover)
const coverVideo=$('video',cover)
function playCover(){
  if(staticMode || reduce.matches)coverVideo.pause()
  else coverVideo.play().catch(()=>{})
}
playCover()
reduce.addEventListener('change',playCover)

const telemetryPanel = $('.belt-telemetry', cover)
const telemetryValue = $('.telemetry-value', telemetryPanel)
const telemetryNeedle = $('.telemetry-needle', telemetryPanel)
const telemetryStatus = $('.telemetry-status text', telemetryPanel)
// At 60 fps, frame 24 is where the crane meets the tablet and the LED lights up.
const contactTime = 24 / 60
const resumeTime = contactTime + 2
let previousMediaTime = 0
let completedVideoLoop = false
let telemetryFrame
const useVideoFrames = typeof coverVideo.requestVideoFrameCallback === 'function'

function updateTelemetry(mediaTime) {
  if (mediaTime < previousMediaTime) completedVideoLoop = true
  previousMediaTime = mediaTime
  const finished = mediaTime >= contactTime && mediaTime < resumeTime
  const timeBeforeLoop = completedVideoLoop ? coverVideo.duration - resumeTime : 0
  const elapsed = mediaTime >= resumeTime
    ? mediaTime - resumeTime
    : timeBeforeLoop + Math.min(mediaTime, contactTime)
  const seconds = Math.max(.001, elapsed)
  const reading = Math.max(.1, seconds).toFixed(1)
  if (telemetryValue.textContent !== reading) telemetryValue.textContent = reading

  // Combine two rates so the needle moves irregularly. A fixed elapsed time also freezes its angle.
  const swing = 15 * Math.sin(seconds * 22) + 7 * Math.sin(seconds * 39)
  const angle = Math.min(395, Math.max(145, 145 + seconds * 50 + swing))
  const rotation = `rotate(${angle.toFixed(2)}deg)`
  if (telemetryNeedle.style.transform !== rotation) telemetryNeedle.style.transform = rotation
  if (telemetryPanel.hasAttribute('data-finished') !== finished) {
    telemetryPanel.toggleAttribute('data-finished', finished)
    telemetryStatus.textContent = finished ? 'Завершена' : 'Ожидание'
  }
}

function scheduleTelemetry() {
  if (telemetryFrame !== undefined || reduce.matches || coverVideo.paused) return
  const draw = (_, frame) => {
    telemetryFrame = undefined
    updateTelemetry(frame?.mediaTime ?? coverVideo.currentTime)
    scheduleTelemetry()
  }
  telemetryFrame = useVideoFrames
    ? coverVideo.requestVideoFrameCallback(draw)
    : requestAnimationFrame(draw)
}

coverVideo.addEventListener('playing', scheduleTelemetry)
reduce.addEventListener('change', () => {
  if (!reduce.matches) return
  if (telemetryFrame !== undefined) {
    if (useVideoFrames) coverVideo.cancelVideoFrameCallback(telemetryFrame)
    else cancelAnimationFrame(telemetryFrame)
    telemetryFrame = undefined
  }
  previousMediaTime = 0
  completedVideoLoop = false
  updateTelemetry(0)
})
scheduleTelemetry()
const jump=$('.case-back-to-top')
function backVisibility(){jump.hidden=window.scrollY<=1 && reading.scrollTop<=1}
jump.onclick=()=>{
  const behavior=reduce.matches?'instant':'smooth'
  reading.scrollTo({top:0,behavior})
  window.scrollTo({top:0,behavior})
}
for(const t of [window,reading])t.addEventListener('scroll',backVisibility,{passive:true})
backVisibility()
window.addEventListener('wheel',e=>{
  if(compact.matches || reading.contains(e.target) || e.ctrlKey ||
     Math.abs(e.deltaX)>Math.abs(e.deltaY))return
  if(sidebar.contains(e.target)&&sidebar.scrollHeight>sidebar.clientHeight)return
  reading.scrollTop+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?reading.clientHeight:1)
},{passive:true})
$$('[data-mode]').forEach(button=>button.onclick=()=>{
  $$('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el===button))
  $('.operator').innerHTML=person(+button.dataset.mode)
})
const demo = $('.imac-demo')
let demoVisible = false
function syncDemo() {
  if (demoVisible && !document.hidden && !staticMode && !reduce.matches) demo.play().catch(()=>{})
  else demo.pause()
}
const watchDemo = new IntersectionObserver(([entry])=>{
  demoVisible = entry.isIntersecting
  syncDemo()
})
watchDemo.observe(demo)
document.addEventListener('visibilitychange',syncDemo)
reduce.addEventListener('change',syncDemo)
if(location.hash) {
  const target=document.getElementById(location.hash.slice(1))
  if(target) document.fonts.ready.then(()=>target.scrollIntoView({behavior:'instant'}))
}

function flowElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function createProblemFlow({ title, branches, result, impact }) {
  const figure = flowElement('figure', 'problem-flow');
  const caption = flowElement('figcaption', 'problem-flow__start');
  caption.setAttribute('aria-label', title);
  const count = flowElement('span', 'problem-flow__count', '1');
  count.setAttribute('aria-hidden', 'true');
  caption.append(count, flowElement('span', 'problem-flow__caption', 'технологический расчёт'));

  const steps = flowElement('ol', 'problem-flow__steps');
  branches.forEach(([label, detail, question], index) => {
    const item = flowElement('li', 'problem-flow__step');
    const stepNumber = flowElement('span', 'problem-flow__number', String(index + 1).padStart(2, '0'));
    const copy = flowElement('div', 'problem-flow__copy');
    copy.append(
      flowElement('p', 'problem-flow__detail', detail),
      flowElement('p', 'problem-flow__question', question),
    );
    item.append(stepNumber, flowElement('h3', 'problem-flow__title', label), copy);
    steps.append(item);
  });

  const outcome = flowElement('div', 'problem-flow__outcome');
  outcome.append(flowElement('h3', 'problem-flow__title', result), flowElement('p', '', impact));
  figure.append(caption, steps, outcome);
  connectProblemFlow(figure, caption, steps, outcome);
  return figure;
}

function connectProblemFlow(figure, start, steps, result) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('class', 'problem-flow__wires');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  figure.append(svg);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let animations = [];
  const syncMotion = () => {
    for (const animation of animations) {
      if (visible && !staticMode && !reducedMotion.matches) animation.play();
      else animation.pause();
    }
  };
  reducedMotion.addEventListener('change', syncMotion);

  const nodes = [...steps.children];
  const draw = () => {
    const frame = figure.getBoundingClientRect();
    if (!frame.width || !frame.height || !nodes.length) return;
    svg.setAttribute('viewBox', '0 0 ' + frame.width + ' ' + frame.height);

    const coordinate = (node, x, y) => {
      const box = node.getBoundingClientRect();
      return [box.left - frame.left + box.width * x, box.top - frame.top + box.height * y];
    };
    const connectors = document.createDocumentFragment();
    const ports = document.createDocumentFragment();
    const pulses = [];
    const path = (points, kind, color) => {
      const line = document.createElementNS(namespace, 'path');
      line.setAttribute('class', 'problem-flow__' + kind + ' problem-flow__' + kind + '--' + color);
      line.setAttribute('d', points.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y).join(' '));
      return line;
    };
    const wire = (points, color) => connectors.append(path(points, 'line', color));
    const port = ([x, y], color) => {
      const dot = document.createElementNS(namespace, 'circle');
      dot.setAttribute('class', 'problem-flow__port problem-flow__port--' + color);
      dot.setAttribute('cx', x);
      dot.setAttribute('cy', y);
      dot.setAttribute('r', '4');
      ports.append(dot);
    };
    const arrow = ([targetX, targetY], dx, dy, color) => {
      const x = targetX - dx * 8;
      const y = targetY - dy * 8;
      const base = 5;
      connectors.append(path([
        [x - dx * base - dy * base, y - dy * base + dx * base],
        [x, y],
        [x - dx * base + dy * base, y - dy * base - dx * base],
      ], 'arrow', color));
    };
    const travelTime = points => {
      const distance = points.slice(1).reduce((total, [x, y], i) =>
        total + Math.hypot(x - points[i][0], y - points[i][1]), 0);
      return Math.max(170, distance / 1.1);
    };
    const pulse = (points, color, delay) => {
      const line = path(points, 'pulse', color);
      const duration = travelTime(points);
      line.setAttribute('pathLength', '100');
      pulses.push({ line, delay, duration });
      return duration;
    };

    if (getComputedStyle(steps).display === 'grid') {
      const targets = [...nodes, result];
      let delay = 0;
      targets.forEach((target, index) => {
        const input = index ? targets[index - 1] : start;
        const to = coordinate(target, .5, 0);
        const from = coordinate(input, .5, 1);
        const middle = (from[1] + to[1]) / 2;
        const route = [from, [from[0], middle], [to[0], middle], to];
        const color = target === result ? 'return' : 'input';
        wire(route, color);
        port(from, color);
        port(to, color);
        arrow(to, 0, 1, color);
        delay += pulse(route, color, delay) + 115;
      });
    } else {
      const origin = coordinate(start, .5, 1);
      const sourceRail = origin[0];
      const inputPins = nodes.map(node => coordinate(node, 0, .5));
      const outputPins = nodes.map(node => coordinate(node, 0, .65));
      const returnRail = inputPins[0][0] - frame.width * .118;
      const destination = [returnRail, coordinate(result, 0, 0)[1]];
      wire([origin, [sourceRail, inputPins.at(-1)[1]]], 'input');
      wire([[returnRail, outputPins[0][1]], destination], 'return');
      port(origin, 'input');
      port(destination, 'return');
      arrow(destination, 0, 1, 'return');
      const blueFinish = Math.max(...inputPins.map((input, index) => {
        const joint = [sourceRail, input[1]];
        wire([joint, input], 'input');
        port(input, 'input');
        arrow(input, 1, 0, 'input');
        const delay = index * 75;
        return delay + pulse([origin, joint, input], 'input', delay);
      }));
      const returnRoutes = outputPins.map(output => {
        const joint = [returnRail, output[1]];
        wire([output, joint], 'return');
        port(output, 'return');
        return [output, joint, destination];
      });
      const redFinish = blueFinish + 160 + Math.max(...returnRoutes.map(travelTime));
      returnRoutes.forEach(route => pulse(route, 'return', redFinish - travelTime(route)));
    }
    const previousTime = animations[0]?.currentTime ?? 0;
    for (const animation of animations) animation.cancel();
    svg.replaceChildren(connectors, ...pulses.map(({ line }) => line), ports);
    const cycle = Math.max(...pulses.map(({ delay, duration }) => delay + duration)) + 950;
    animations = pulses.map(({ line, delay, duration }) => {
      const first = delay / cycle;
      const last = (delay + duration) / cycle;
      const animation = line.animate([
        { offset: 0, opacity: 0, strokeDashoffset: 9 },
        { offset: first, opacity: 0, strokeDashoffset: 9 },
        { offset: first + (last - first) * .1, opacity: 1, strokeDashoffset: -2 },
        { offset: last - (last - first) * .1, opacity: 1, strokeDashoffset: -89 },
        { offset: last, opacity: 0, strokeDashoffset: -100 },
        { offset: 1, opacity: 0, strokeDashoffset: -100 },
      ], { duration: cycle, iterations: Infinity, easing: 'linear' });
      animation.currentTime = previousTime % cycle;
      return animation;
    });
    syncMotion();
  };

  const resize = new ResizeObserver(draw);
  [figure, start, ...nodes, result].forEach(node => resize.observe(node));
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }, { threshold: .12 });
  observer.observe(steps);
}
