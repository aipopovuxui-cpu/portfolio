export function dampedScrollState(time, started, origin, target, velocity, damping = .011) {
  const elapsed = Math.max(0, time - started);
  const offset = origin - target;
  const rate = velocity + damping * offset;
  const decay = Math.exp(-damping * elapsed);
  return {
    offset: (offset + rate * elapsed) * decay,
    velocity: (velocity - damping * rate * elapsed) * decay,
  };
}

export function paintIndexRow(row, offset) {
  const distance = Math.abs(offset);
  row.style.setProperty('--offset', offset);
  row.style.setProperty('--emphasis', Math.max(0, 1 - distance));
  row.style.setProperty('--indent', Math.max(0, 2 - distance) * 10 + 'px');
}
