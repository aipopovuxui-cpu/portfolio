const graphemes = new Intl.Segmenter('ru');

export function prepareTextReveal(elements) {
  for (const element of elements) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    const letters = [];
    for (const node of nodes) {
      if (!node.data.trim()) continue;
      const text = document.createDocumentFragment();
      for (const { segment } of graphemes.segment(node.data)) {
        if (!segment.trim()) {
          text.append(segment);
          continue;
        }
        const letter = document.createElement('span');
        letter.className = 'about-type-letter';
        letter.textContent = segment;
        letters.push(letter);
        text.append(letter);
      }
      node.replaceWith(text);
    }
    letters.forEach((letter, index) => {
      letter.style.setProperty('--about-type-start', index / Math.max(1, letters.length - 1));
    });
  }
}

export function observeEntry(elements, { root, threshold, rootMargin, enter, exit }) {
  const visible = new Set();
  const observer = new IntersectionObserver(records => {
    let order = 0;
    for (const { target, intersectionRatio } of records) {
      if (intersectionRatio === 0 && visible.delete(target)) {
        exit?.(target);
      } else if (intersectionRatio >= threshold && !visible.has(target)) {
        visible.add(target);
        enter(target, order++);
      }
    }
  }, { root, rootMargin, threshold: [0, threshold] });
  elements.forEach(element => observer.observe(element));
}
