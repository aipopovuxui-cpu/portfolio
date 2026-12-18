function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

export function createProblemFlow({ title, branches, result, impact }) {
  const figure = element('figure', 'problem-flow');
  const caption = element('figcaption', 'problem-flow__start');
  caption.setAttribute('aria-label', title);
  const count = element('span', 'problem-flow__count', '1');
  count.setAttribute('aria-hidden', 'true');
  caption.append(count, element('span', 'problem-flow__caption', 'технологический расчёт'));

  const steps = element('ol', 'problem-flow__steps');
  branches.forEach(([label, detail, question], index) => {
    const item = element('li', 'problem-flow__step');
    const stepNumber = element('span', 'problem-flow__number', String(index + 1).padStart(2, '0'));
    const copy = element('div', 'problem-flow__copy');
    copy.append(
      element('p', 'problem-flow__detail', detail),
      element('p', 'problem-flow__question', question),
    );
    item.append(stepNumber, element('h3', 'problem-flow__title', label), copy);
    steps.append(item);
  });

  const outcome = element('div', 'problem-flow__outcome');
  outcome.append(element('h3', 'problem-flow__title', result), element('p', '', impact));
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
  const control = document.createElement('button');
  control.type = 'button';
  control.className = 'problem-flow__toggle';
  control.textContent = 'Пауза';
  control.setAttribute('aria-label', 'Приостановить анимацию схемы');
  figure.append(control);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let paused = false;
  let animations = [];
  const syncMotion = () => {
    control.hidden = reducedMotion.matches || animations.length === 0;
    for (const animation of animations) {
      if (visible && !paused && !reducedMotion.matches) animation.play();
      else animation.pause();
    }
  };
  control.addEventListener('click', () => {
    paused = !paused;
    control.textContent = paused ? 'Продолжить' : 'Пауза';
    control.setAttribute('aria-label', paused ? 'Продолжить анимацию схемы' : 'Приостановить анимацию схемы');
    syncMotion();
  });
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
    const pulses = [];
    const path = (points, kind, color) => {
      const line = document.createElementNS(namespace, 'path');
      line.setAttribute('class', 'problem-flow__' + kind + ' problem-flow__' + kind + '--' + color);
      line.setAttribute('d', points.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y).join(' '));
      return line;
    };
    const wire = (points, color) => connectors.append(path(points, 'line', color));
    const arrow = ([x, y], dx, dy, color) => {
      const base = 6;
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
        const route = [coordinate(input, .5, 1), to];
        const color = target === result ? 'return' : 'input';
        wire(route, color);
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
      arrow(destination, 0, 1, 'return');
      const blueFinish = Math.max(...inputPins.map((input, index) => {
        const joint = [sourceRail, input[1]];
        wire([joint, input], 'input');
        arrow(input, 1, 0, 'input');
        const delay = index * 75;
        return delay + pulse([origin, joint, input], 'input', delay);
      }));
      const returnRoutes = outputPins.map(output => {
        const joint = [returnRail, output[1]];
        wire([output, joint], 'return');
        return [output, joint, destination];
      });
      const redFinish = blueFinish + 160 + Math.max(...returnRoutes.map(travelTime));
      returnRoutes.forEach(route => pulse(route, 'return', redFinish - travelTime(route)));
    }
    const previousTime = animations[0]?.currentTime ?? 0;
    for (const animation of animations) animation.cancel();
    svg.replaceChildren(connectors, ...pulses.map(({ line }) => line));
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
