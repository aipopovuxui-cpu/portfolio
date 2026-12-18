function flowElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

export function createProblemFlow({ title, branches, result, impact, arrangement, captionText = 'технологический расчёт' }) {
  const figure = flowElement('figure', 'problem-flow');
  if (arrangement) figure.dataset.arrangement = arrangement;
  const caption = flowElement('figcaption', 'problem-flow__start');
  caption.setAttribute('aria-label', title);
  const count = flowElement('span', 'problem-flow__count', '1');
  count.setAttribute('aria-hidden', 'true');
  caption.append(count, flowElement('span', 'problem-flow__caption', captionText));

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
      if (visible && !reducedMotion.matches) animation.play();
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

    const routed = figure.dataset.arrangement && routeCase({figure, start, nodes, result, coordinate, wire, port, arrow, pulse});
    if (!routed && getComputedStyle(steps).display === 'grid') {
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
    } else if (!routed) {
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
  observer.observe(figure.dataset.arrangement === 'journey' ? figure : steps);
}

// Both arrangements use the same path, port and animated pulse primitives.
function routeCase({figure, start, nodes, result, coordinate, wire, port, arrow, pulse}) {
  const size=figure.getBoundingClientRect().width
  const path=(route, color, dx, dy, delay)=>{
    wire(route,color)
    port(route[0],color)
    port(route.at(-1),color)
    arrow(route.at(-1),dx,dy,color)
    return delay+pulse(route,color,delay)
  }
  if(figure.dataset.arrangement==='analysis' && size>=720){
    const from=coordinate(start,.5,1), to=coordinate(result,.5,0)
    const fork=from[1]+24, merge=to[1]-24
    const parallel=nodes.map((node,i)=>{
      const end=coordinate(node,.5,0)
      return path([from,[from[0],fork],[end[0],fork],end],'input',0,1,80*i)
    })
    const delay=Math.max(...parallel)+140
    nodes.forEach((node,i)=>{
      const p=coordinate(node,.5,1)
      path([p,[p[0],merge],[to[0],merge],to],'return',0,1,delay+80*i)
    })
    return true
  }
  if(figure.dataset.arrangement!=='journey')return false
  let delay=0
  const at=coordinate
  const wide=size>=720
  const chain=[start,...nodes,result]
  for(let i=1;i<chain.length;i++){
    const prev=chain[i-1],next=chain[i]
    if(i===4){
      const a=at(nodes[2],1,.5),b=at(nodes[1],1,.5)
      const track=size-(wide?5:3)
      delay=path([a,[track,a[1]],[track,b[1]],b],'return',-1,0,delay)+140
    }
    const route=!wide||i===3?[at(prev,.5,1),at(next,.5,0)]:
      i<3?[at(prev,1,.5),at(next,0,.5)]:[at(prev,0,.5),at(next,1,.5)]
    const vertical=!wide||i===3
    delay=path(route,'input',vertical?0:(i<3?1:-1),vertical?1:0,delay)+100
  }
  return true
}
