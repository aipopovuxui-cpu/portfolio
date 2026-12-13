export const staticMode = new URLSearchParams(location.search).has('static');
document.documentElement.classList.toggle('is-static', staticMode);
export function prepareRollingLabel(element) {
  const lines = [...element.childNodes]
    .map(node => node.nodeName === 'BR' ? '\n' : node.textContent)
    .join('').trim().split('\n').map(line => line.trim());
  const label = document.createElement('span');
  label.className = 'section-label';
  label.setAttribute('aria-hidden', 'true');
  element.setAttribute('aria-label', lines.join(' '));
  let letterIndex = 0;
  lines.forEach((line, lineIndex) => {
    if (lineIndex) label.append(document.createElement('br'));
    line.split(/\s+/).forEach((word, wordIndex) => {
      if (wordIndex) label.append(' ');
      const wordElement = document.createElement('span');
      wordElement.className = 'section-label__word';
      for (const character of word) {
        const mask = document.createElement('span');
        const glyph = document.createElement('span');
        mask.className = 'section-label__mask';
        glyph.className = 'section-label__glyph';
        glyph.dataset.character = character;
        glyph.style.setProperty('--letter-index', letterIndex++);
        glyph.textContent = character;
        mask.append(glyph);
        wordElement.append(mask);
      }
      label.append(wordElement);
    });
  });
  element.replaceChildren(label);
}

document.querySelectorAll('.sections a:not([aria-current])').forEach(prepareRollingLabel);

const clock = document.querySelector('.clock time');
const timeFormat = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});
function updateClock() {
  const now = new Date();
  clock.textContent = timeFormat.format(now);
  clock.dateTime = now.toISOString();
}
if (clock) {
  updateClock();
  setInterval(updateClock, 1000);
}
