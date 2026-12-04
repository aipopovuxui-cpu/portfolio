(() => {
  const url = new URL(location.href);
  const requested = url.searchParams.get('lang');
  const validLanguage = value => value === 'en' || value === 'ru';
  const preference = 'portfolio.language';
  let saved;
  try {
    saved = localStorage.getItem(preference);
    if (validLanguage(requested)) localStorage.setItem(preference, requested);
  } catch {
    // The URL still selects the language when storage is disabled.
  }
  const language = validLanguage(requested) ? requested : validLanguage(saved) ? saved : 'ru';
  document.documentElement.lang = language;
  const english = window.PORTFOLIO_ENGLISH || {};
  const cyrillic = /[А-Яа-яЁё]/u;
  const normalize = value => value.trim().replace(/\s+/gu, ' ');
  const translate = value => {
    if (language !== 'en' || !cyrillic.test(value)) return value;
    const key = normalize(value);
    if (!Object.hasOwn(english, key)) return value;
    return value.match(/^\s*/u)[0] + english[key] + value.match(/\s*$/u)[0];
  };

  const panel = document.querySelector('.site-menu__panel');
  if (panel) {
    const switcher = document.createElement('nav');
    switcher.className = 'site-language';
    switcher.setAttribute('aria-label', language === 'en' ? 'Language' : 'Язык');
    for (const [locale, title] of [['ru', 'RU'], ['en', 'ENG']]) {
      const link = document.createElement('a');
      const destination = new URL('./', url);
      destination.searchParams.set('lang', locale);
      link.href = destination.href;
      link.textContent = title;
      link.hreflang = locale;
      link.lang = locale;
      link.setAttribute('aria-label', locale === 'ru' ? 'Русский' : 'English');
      if (locale === language) link.setAttribute('aria-current', 'true');
      if (switcher.childElementCount) {
        const separator = document.createElement('span');
        separator.textContent = '/';
        separator.setAttribute('aria-hidden', 'true');
        switcher.append(separator);
      }
      switcher.append(link);
    }
    panel.append(switcher);
  }

  if (language !== 'en') return;
  const attributes = ['aria-label', 'alt', 'title', 'placeholder', 'content'];
  const skip = 'script, style, noscript, .site-language';
  const translateNode = node => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!node.parentElement?.closest(skip)) {
        const next = translate(node.data);
        if (next !== node.data) node.data = next;
      }
    } else if (node.nodeType === Node.ELEMENT_NODE && !node.closest(skip)) {
      for (const name of attributes) {
        const value = node.getAttribute(name);
        if (value === null) continue;
        const next = translate(value);
        if (next !== value) node.setAttribute(name, next);
      }
    }
  };
  const walk = root => {
    translateNode(root);
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(skip)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: node => node.nodeType === Node.ELEMENT_NODE && node.matches(skip)
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    });
    while (walker.nextNode()) translateNode(walker.currentNode);
  };
  walk(document.documentElement);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'childList') record.addedNodes.forEach(walk);
      else translateNode(record.target);
    }
  }).observe(document.documentElement, {
    subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes,
  });
})();
