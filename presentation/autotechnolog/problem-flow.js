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
    const source = element('span', 'problem-flow__link problem-flow__link--source');
    const outcome = element('span', 'problem-flow__link problem-flow__link--outcome');
    source.setAttribute('aria-hidden', 'true');
    outcome.setAttribute('aria-hidden', 'true');
    item.append(source, outcome, stepNumber, element('h3', 'problem-flow__title', label), copy);
    steps.append(item);
  });

  const outcome = element('div', 'problem-flow__outcome');
  outcome.append(element('h3', 'problem-flow__title', result), element('p', '', impact));
  figure.append(caption, steps, outcome);
  return figure;
}
