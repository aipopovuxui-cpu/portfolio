import { staticMode } from '../main-page/chrome.js?v=3';
import { projects } from '../main-page/project-data.js?v=51-autotechnolog-skills';
import { createProblemFlow } from './problem-flow.js?v=3';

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

document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const problem = document.querySelector('#problem');
  const problemMap = projects.automate.sections.flatMap(section => section.items).find(item => item.problemMap)?.problemMap;
  if (problem && problemMap) problem.append(createProblemFlow(problemMap));

  const cover = $('.belt');
  if (!cover) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  cover.insertAdjacentHTML('beforeend', telemetry);

  const coverVideo=$('video',cover)
  function playCover(){
    if(reduce.matches)coverVideo.pause()
    else if (!staticMode) coverVideo.play().catch(()=>{})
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
}, { once: true });
