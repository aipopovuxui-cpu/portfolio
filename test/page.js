// Keep fragment links and SVG masks on the test page while media and case links use the site root.
const testPage = new URL(location.href);
testPage.hash = '';
for (const path of document.querySelectorAll('.skills-story__line[mask]')) {
  const match = /^url\((#[^)]+)\)$/.exec(path.getAttribute('mask'));
  if (match) path.setAttribute('mask', `url("${new URL(match[1], testPage).href}")`);
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (event.defaultPrevented || !link || !link.hash) return;
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target === '_blank') {
    const href = link.getAttribute('href');
    link.href = new URL(href, testPage);
    setTimeout(() => link.setAttribute('href', href), 0);
    return;
  }
  event.preventDefault();
  location.hash = link.hash;
});

document.addEventListener('keydown', event => {
  if (event.code !== 'KeyG' || event.defaultPrevented || event.repeat ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
      event.target.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
  document.documentElement.toggleAttribute('data-test-grid-off');
});
