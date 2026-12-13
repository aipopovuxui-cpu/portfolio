export function prepareStatCount(elements, { onComplete } = {}) {
  const stats = Array.from(elements, el => {
    const label = el.textContent.trim();
    const value = parseInt(label, 10);
    return { el, value, suffix: label.slice(String(value).length) };
  }).filter(({ value }) => Number.isFinite(value));

  function draw(progress) {
    for (const { el, value, suffix } of stats) {
      const text = Math.floor(value * progress) + suffix;
      if (el.textContent !== text) el.textContent = text;
    }
  }

  let frame = 0;
  draw(0);

  return {
    start() {
      if (!stats.length) return;
      const started = performance.now();
      const tick = now => {
        const progress = Math.min(1, Math.max(0, (now - started) / 2000));
        draw(progress);
        if (progress < 1) {
          frame = requestAnimationFrame(tick);
        } else {
          frame = 0;
          onComplete?.();
        }
      };
      frame = requestAnimationFrame(tick);
    },
    finish() {
      cancelAnimationFrame(frame);
      frame = 0;
      draw(1);
    },
  };
}
