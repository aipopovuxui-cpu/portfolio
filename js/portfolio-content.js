/* Редакторские правки применяются до запуска анимаций сайта. */
(() => {
  const script = document.currentScript;
  const pages = ['index.html', 'eis-sob.html', 'case-2.html', 'case-3.html', 'case-4.html', 'case-5.html', 'case-6.html'];
  const allowedStyles = new Set([
    'font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'text-align', 'font-style', 'text-decoration-line',
    'color', 'background-color', 'border-color', 'border-width', 'border-style', 'border-radius',
    'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'gap', 'width', 'max-width',
    'min-width', 'min-height', 'max-height', 'height', 'aspect-ratio', 'object-fit', 'object-position', 'opacity', 'translate',
  ]);
  const skip = 'script, style, link, svg, canvas, noscript, template, [data-editor-project-actions]';
  const inlineLink = '[data-portfolio-inline-link]';
  const inlineStyle = '[data-portfolio-inline-style]';
  const copyRow = '[data-portfolio-copy-row]';
  const transparent = inlineLink + ', ' + copyRow + ', ' + inlineStyle;
  const children = element => {
    const nodes = [...element.children].flatMap(child => child.matches(transparent) ? children(child) : [child])
      .filter(child => !child.matches(skip + ', .portfolio-added'));
    if (element.matches('.case-story') && nodes[0]?.hasAttribute('data-portfolio-case-index')) {
      nodes.sort((a, b) => Number(a.dataset.portfolioCaseIndex) - Number(b.dataset.portfolioCaseIndex));
    }
    return nodes;
  };
  const textSlots = element => [...(element.querySelector(':scope > ' + inlineLink) || element).childNodes]
    .filter(node => node.nodeType === 3 && node.data.trim());
  const canLink = node => node.matches('a, button[type="button"]') ||
    (node.matches('p, span, small, strong, em, li, dt, dd, h1, h2, h3, h4, h5, h6, blockquote') &&
      !node.closest('a, button, [role="link"]') && !node.querySelector('a, button, input, [role="link"]'));
  const create = (doc, tag, className, text) => {
    const element = doc.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  };

  function address(element) {
    if (element.matches(inlineStyle)) return element.dataset.portfolioInlineStyle;
    if (element.dataset?.portfolioAddress) return element.dataset.portfolioAddress;
    if (element.matches(inlineLink)) element = element.parentElement;
    const path = [];
    while (!element.id && element !== element.ownerDocument.body) {
      let parent = element.parentElement;
      while (parent?.matches(transparent)) parent = parent.parentElement;
      if (!parent || element.matches(skip)) return '';
      path.unshift(children(parent).indexOf(element));
      element = parent;
    }
    return JSON.stringify([element.id, ...path]);
  }

  function resolve(doc, key) {
    try {
      const original = doc.querySelector(`[data-portfolio-address=${CSS.escape(key)}]`);
      if (original) return original;
      const [id, ...path] = JSON.parse(key);
      return path.reduce((element, index) => element && children(element)[index], id ? doc.getElementById(id) : doc.body);
    } catch {
      return null;
    }
  }

  function url(value, link = false) {
    if (typeof value !== 'string' || !value.trim() || /[\\\u0000-\u0020]/.test(value.trim())) return '';
    const source = value.trim();
    if (/^https?:\/\/[^/]/i.test(source) || (link && /^(mailto:|tel:)/i.test(source))) {
      try { return new URL(source).href; } catch { return ''; }
    }
    return /^(?:#|\.\/|assets\/|[\w-]+\.html(?:[?#]|$))/i.test(source) ? source : '';
  }

  function validStyle(property, value) {
    return (allowedStyles.has(property) || /^--[a-z][a-z0-9-]*$/.test(property)) &&
      typeof value === 'string' && !/[;{}<>]|\burl\s*\(/i.test(value);
  }

  const caseImageLayout = new Set([
    'width', 'min-width', 'max-width', 'height', 'min-height', 'max-height',
    'margin-left', 'margin-right', 'aspect-ratio', 'object-fit', 'object-position',
  ]);
  function editableStyle(element, property, value) {
    if (!validStyle(property, value)) return false;
    if (property === 'translate' && element.matches('.hero-focus-segment')) return false;
    if (!caseImageLayout.has(property)) return true;
    if (element.matches('.case-story :is(img, picture, figure:has(img))')) return false;
    return property === 'aspect-ratio' || !element.matches('.case-story .case-story__placeholder');
  }

  function style(element, property, value) {
    if (editableStyle(element, property, value)) element.style.setProperty(property, value.trim());
  }

  const background = source => `url("${source.replaceAll('"', '%22')}")`;

  function imageDimensions(element, attrs) {
    for (const key of ['width', 'height']) {
      if (typeof attrs[key] === 'string' && /^[1-9]\d*$/.test(attrs[key])) element.setAttribute(key, attrs[key]);
      else element.removeAttribute(key);
    }
  }

  function media(doc, type, value, alt = '', defer = false) {
    const source = url(value);
    if (!source) return null;
    const element = create(doc, type);
    if (defer) element.dataset.portfolioSrc = source;
    else element.src = source;
    if (type === 'img') {
      element.alt = alt;
      element.loading = 'lazy';
    } else {
      element.controls = true;
      element.playsInline = true;
      element.preload = 'none';
    }
    return element;
  }

  function createBlock(doc, block) {
    const { type, id, title, text, tag, src, alt, href, button, metrics = [] } = block;
    const mediaType = block.video ? 'video' : 'img';
    let element;
    switch (type) {
      case 'copy':
        element = readCopy(doc, block.html);
        if (element) element.classList.add('portfolio-copy');
        break;
      case 'project': {
        element = create(doc, 'article', 'showcase__card');
        const copy = create(doc, 'div', 'showcase__copy');
        if (tag) copy.append(create(doc, 'p', 'showcase__tag', tag));
        copy.append(create(doc, 'h3', 'showcase__case-title', title));
        if (text) copy.append(create(doc, 'p', 'showcase__description', text));
        if (metrics.length) {
          const list = create(doc, 'dl', 'showcase__metrics');
          for (const metric of metrics) {
            const item = create(doc, 'div');
            item.append(create(doc, 'dt', '', metric.label), create(doc, 'dd', '', metric.value));
            list.append(item);
          }
          copy.append(list);
        }
        if (url(href, true)) {
          const link = create(doc, 'a', 'showcase__button', button || 'Детали проекта');
          link.href = url(href, true);
          copy.append(link);
        }
        const asset = media(doc, mediaType, src, alt);
        element.append(copy);
        if (asset) {
          const figure = create(doc, 'figure', 'showcase__media');
          figure.append(asset);
          element.append(figure);
        }
        break;
      }
      case 'img':
      case 'video':
        element = media(doc, type, src, alt, type === 'img' && block.page !== 'index.html');
        if (element && type === 'img') imageDimensions(element, block);
        break;
      case 'lottie': {
        if (!url(src)) return null;
        element = create(doc, 'figure', 'portfolio-animation');
        const canvas = create(doc, 'canvas', 'portfolio-lottie');
        canvas.dataset.lottieSrc = url(src);
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', alt || 'Анимация Lottie');
        element.append(canvas);
        break;
      }
      case 'heading':
        element = create(doc, 'h3', '', text);
        break;
      case 'divider':
        element = create(doc, 'hr', 'portfolio-divider');
        break;
      case 'text':
        element = create(doc, 'p', '', text);
        break;
      case 'card':
        element = create(doc, 'article', 'portfolio-added-card');
        if (title) element.append(create(doc, 'h3', '', title));
        if (text) element.append(create(doc, 'p', '', text));
        break;
      case 'link':
        if (!url(href, true)) return null;
        element = create(doc, 'a', '', text);
        element.href = url(href, true);
        break;
    }
    if (!element || !/^portfolio-[a-z0-9-]+$/.test(id)) return null;
    element.id = id;
    element.classList.add('portfolio-added');
    return element;
  }

  function readCopy(doc, html) {
    if (typeof html !== 'string') return null;
    const template = doc.createElement('template');
    template.innerHTML = html;
    template.content.querySelectorAll('script, style, template, iframe, frame, object, embed, base, link, meta, foreignObject, animate, set').forEach(node => node.remove());
    const root = template.content.firstElementChild;
    if (!root) return null;
    for (const node of [root, ...root.querySelectorAll('*')]) {
      for (const attribute of [...node.attributes]) {
        const name = attribute.name.toLowerCase();
        if (/^on|^data-editor/.test(name) || /^(?:id|name|autofocus|srcdoc|action|formaction|ping|srcset|data-reveal|data-portfolio-copy-row|data-portfolio-original|data-portfolio-address|data-portfolio-case-index|data-portfolio-inline-style)$/.test(name)) {
          node.removeAttributeNode(attribute);
        } else if (/^(?:href|xlink:href|src|data-src|data-portfolio-src|poster)$/.test(name) && !url(attribute.value, name.endsWith('href'))) {
          node.removeAttributeNode(attribute);
        }
      }
      if (node.style) {
        const properties = [...node.style];
        for (const property of properties) {
          if (!validStyle(property, node.style.getPropertyValue(property))) node.style.removeProperty(property);
        }
      }
      node.classList.remove('portfolio-added', 'portfolio-copy');
    }
    return root;
  }

  function attachCopy(doc, anchor, element, layout = {}) {
    let row = anchor.parentElement;
    if (!row?.matches(copyRow)) {
      row = doc.createElement('span');
      row.dataset.portfolioCopyRow = '';
      anchor.before(row);
      row.append(anchor);
      anchor.dataset.portfolioOriginal = '';
      for (const property of ['grid-row-start', 'grid-row-end', 'grid-column-start', 'grid-column-end', 'align-self', 'justify-self', 'order',
        'position', 'top', 'right', 'bottom', 'left']) {
        const value = layout[property];
        if (typeof value === 'string' && !/[;{}<>]/.test(value)) row.style.setProperty(property, value);
      }
    }
    anchor.after(element);
  }

  const recommendationFields = { quote: '.proof__quote p', author: '.proof__author', role: '.proof__job' };
  function readRecommendation(panel) {
    return Object.fromEntries(Object.entries(recommendationFields).map(([name, selector]) =>
      [name, panel?.querySelector(selector)?.textContent.trim() || '']));
  }

  function showRecommendation(panel, reference, slides, index) {
    const current = { ...reference, ...slides?.[index] };
    for (const [name, selector] of Object.entries(recommendationFields)) {
      const element = panel.querySelector(selector);
      if (element && element.textContent !== current[name]) element.textContent = current[name];
    }
    panel.querySelectorAll('.proof__indicator').forEach((indicator, item) =>
      indicator.setAttribute('aria-pressed', String(index === item)));
  }

  function applyEdit(element, edit) {
    const slots = textSlots(element);
    for (const [index, value] of Object.entries(edit.text || {})) {
      const node = slots[index];
      if (node && typeof value === 'string') {
        const start = node.data.match(/^\s*/)[0];
        const end = node.data.match(/\s*$/)[0];
        node.data = start + value + end;
      }
    }
    for (const [property, value] of Object.entries(edit.style || {})) style(element, property, value);
    const attrs = edit.attrs || {};
    for (const name of ['alt', 'aria-label', 'title']) {
      if (typeof attrs[name] === 'string') element.setAttribute(name, attrs[name]);
    }
    if (element.matches('img, video, source') && url(attrs.src)) {
      if (element.matches('.case-story img')) imageDimensions(element, attrs);
      element.setAttribute(element.hasAttribute('data-src') ? 'data-src' : 'src', url(attrs.src));
      element.removeAttribute('srcset');
      if (element.matches('.hero__frame')) element.dataset.portfolioStill = '';
    }
    if (element.matches('video') && url(attrs.poster)) element.poster = url(attrs.poster);
    if (url(attrs.background)) element.style.backgroundImage = background(url(attrs.background));
    if (edit.removed) {
      element.hidden = true;
      element.dataset.portfolioRemoved = '';
      element.style.setProperty('display', 'none', 'important');
    }
    const destination = url(attrs.href, true);
    if (!destination || !canLink(element)) return;
    if (element.matches('a')) element.setAttribute('href', destination);
    else if (element.matches('button')) {
      element.removeAttribute('data-project-open');
      element.addEventListener('click', event => {
        event.preventDefault();
        event.stopImmediatePropagation();
        element.ownerDocument.defaultView?.location.assign(destination);
      }, true);
    } else {
      const anchor = create(element.ownerDocument, 'a');
      anchor.setAttribute('data-portfolio-inline-link', '');
      anchor.href = destination;
      anchor.append(...element.childNodes);
      element.append(anchor);
    }
  }

  function bindMedia(element, profiles, preview) {
    const pictureSource = element.matches('picture > source');
    const video = element.closest('video');
    const originalLazy = element.getAttribute('data-src');
    const originalSource = element.getAttribute('src') || element.dataset.portfolioSrc || null;
    const dimensions = { width: element.getAttribute('width'), height: element.getAttribute('height') };
    const originalSet = element.getAttribute('srcset');
    const originalPoster = element.getAttribute('poster');
    const hero = element.matches('.hero__frame');
    const originalStill = element.hasAttribute('data-portfolio-still');
    const hasSource = Object.values(profiles).some(edit => url(edit?.attrs?.src));
    const hasPoster = video === element && Object.values(profiles).some(edit => url(edit?.attrs?.poster));
    const update = (name, value) => {
      if (element.getAttribute(name) === value) return false;
      if (value === null) element.removeAttribute(name);
      else element.setAttribute(name, value);
      return true;
    };
    if (hero && hasSource && !originalStill && !preview) element.dataset.portfolioFrameSource = element.src;
    return device => {
      const attrs = profiles[device]?.attrs || {};
      if (hasPoster) update('poster', url(attrs.poster) || originalPoster);
      if (!hasSource) return;
      const source = url(attrs.src);
      const lazy = originalLazy && !preview && element.hasAttribute('data-src');
      let changed;
      if (pictureSource) {
        changed = update('srcset', source || originalSet);
      } else if (lazy) {
        changed = update('data-src', source || originalLazy);
      } else {
        if (element.matches('.case-story img')) imageDimensions(element, source ? attrs : dimensions);
        changed = update('src', source || originalSource || originalLazy);
        if (element.matches('img')) update('srcset', source ? null : originalSet);
      }
      if (hero) element.toggleAttribute('data-portfolio-still', Boolean(source) || originalStill);
      if (changed && video && !lazy && !preview) {
        video.load();
        if (video.autoplay) video.play().catch(() => {});
      }
    };
  }

  const projectMedia = (element, page) => Boolean(element?.closest(page === 'index.html' ? '#section-4 .showcase__card' : '.case-layout'));
  const mediaAttributes = ['src', 'poster', 'background', 'width', 'height'];

  function bindVariants(doc, page, variants, preview) {
    if (!variants) return;
    const targets = new Map();
    for (const device of ['desktop', 'mobile']) {
      const profile = variants[device];
      if (!profile) continue;
      const register = (element, edit) => {
        if (!element) return;
        if (!targets.has(element)) targets.set(element, {});
        targets.get(element)[device] = edit;
      };
      register(doc.documentElement, { style: profile.tokens });
      for (const [key, edit] of Object.entries(profile.edits?.[page] || {})) register(resolve(doc, key), edit);
    }
    const bindings = [...targets].map(([element, profiles]) => {
      if (projectMedia(element, page)) {
        const attrs = { ...profiles.mobile?.attrs };
        for (const name of mediaAttributes) {
          delete attrs[name];
          if (Object.hasOwn(profiles.desktop?.attrs || {}, name)) attrs[name] = profiles.desktop.attrs[name];
        }
        profiles.mobile = { ...profiles.mobile, attrs };
      }
      const rules = {};
      const baseline = new Map();
      for (const [device, edit] of Object.entries(profiles)) {
        const values = new Map(Object.entries(edit?.style || {}).filter(([key, value]) => editableStyle(element, key, value)));
        const image = url(edit?.attrs?.background);
        if (image) values.set('background-image', background(image));
        rules[device] = values;
        for (const key of values.keys()) {
          if (!baseline.has(key)) baseline.set(key, [element.style.getPropertyValue(key), element.style.getPropertyPriority(key)]);
        }
      }
      const media = element.matches('img, video, source') ? bindMedia(element, profiles, preview) : null;
      return device => {
        for (const [key, [original, priority]] of baseline) {
          const value = rules[device]?.get(key);
          if (value !== undefined) element.style.setProperty(key, value);
          else if (original) element.style.setProperty(key, original, priority);
          else element.style.removeProperty(key);
        }
        media?.(device);
      };
    });
    const paint = device => bindings.forEach(binding => binding(device));
    if (preview) paint(preview);
    else if (doc.defaultView) {
      const mobile = doc.defaultView.matchMedia('(max-width: 768px)');
      const refresh = () => paint(mobile.matches ? 'mobile' : 'desktop');
      refresh();
      mobile.addEventListener('change', refresh);
    }
  }

  function mainSections(doc, order = []) {
    const main = doc.querySelector('main');
    const sections = main ? children(main).filter(node => node.matches('section[id]')) : [];
    const byId = new Map(sections.map(node => [node.id, node]));
    const sorted = [];
    for (const id of order) {
      if (byId.has(id)) sorted.push(byId.get(id));
      byId.delete(id);
    }
    return [...sorted, ...byId.values()];
  }

  function caseBlocks(story) {
    if (!story) return [];
    return [...story.children].flatMap(node => {
      const target = node.matches(transparent) ? node.firstElementChild : node;
      return target && !target.matches(skip) ? [{ node, key: address(target) }] : [];
    });
  }

  function applyCaseOrder(doc, order, linkedBlocks) {
    const story = doc.querySelector('.case-story');
    if (!story || !order?.length) return;
    const blocks = caseBlocks(story);
    const byKey = new Map(blocks.map(block => [block.key, block.node]));
    const ranked = order.filter(key => byKey.has(key));
    const known = new Set(ranked);
    // Keep source addresses stable when the physical DOM order changes.
    children(story).forEach((node, index) => { node.dataset.portfolioCaseIndex = index; });
    let next = 0;
    story.append(...blocks.map(({ node, key }) => known.has(key) ? byKey.get(ranked[next++]) : node));
    for (const { anchor, element, position } of linkedBlocks) {
      if (anchor.parentElement === story && element.parentElement === story && !known.has(address(element))) {
        if (position === 'before') anchor.before(element);
        else anchor.after(element);
      }
    }
  }

  function stableCaseAddresses(story) {
    const stable = new Map([story, ...story.querySelectorAll('*')]
      .filter(node => !node.matches(transparent))
      .map(node => [address(node), node]).filter(([key]) => key));
    for (const [key, node] of stable) node.setAttribute('data-portfolio-address', key);
    return stable;
  }

  function applyCaseGroups(doc, groups) {
    const story = doc.querySelector('.case-story');
    if (!story || !groups?.length) return;
    const stable = stableCaseAddresses(story);
    for (const { id, members, gap } of groups) {
      if (!/^portfolio-group-[a-z0-9-]+$/.test(id) || !Array.isArray(members) ||
          !Number.isFinite(gap) || gap < 0) continue;
      const items = members.map(key => stable.get(key)).filter(node => node && node !== story && !node.closest('.portfolio-group'));
      if (items.length < 2 || items.some(node => items.some(other => node !== other && node.contains(other)))) continue;
      const parents = new Set(items.map(node => node.parentElement));
      const first = [...items].sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)[0];
      const anchor = parents.size === 1 && !first.parentElement.matches('ul, ol, dl, table, tbody, tr, picture')
        ? first : first.closest('.case-story > *');
      const group = create(doc, 'div', 'portfolio-group');
      group.id = id;
      group.style.setProperty('--portfolio-group-gap', `${gap}px`);
      anchor.before(group);
      group.append(...items);
      for (const node of items) {
        node.style.setProperty('margin-block', '0', 'important');
        node.style.setProperty('translate', 'none', 'important');
      }
      for (const parent of parents) {
        if (parent !== story && !parent.children.length && !parent.textContent.trim()) {
          parent.hidden = true;
          parent.dataset.portfolioGroupSource = '';
        }
      }
    }
  }

  function applyChildOrders(doc, edits) {
    const story = doc.querySelector('.case-story');
    const orders = edits.filter(([, edit]) => Array.isArray(edit.childOrder));
    if (!story || !orders.length) return;
    stableCaseAddresses(story);
    for (const [key, { childOrder }] of orders) {
      const parent = resolve(doc, key);
      if (!parent || !story.contains(parent)) continue;
      const blocks = caseBlocks(parent);
      const byKey = new Map(blocks.map(block => [block.key, block.node]));
      const ranked = childOrder.filter(item => byKey.has(item));
      const known = new Set(ranked);
      let next = 0;
      parent.append(...blocks.map(block => known.has(block.key) ? byKey.get(ranked[next++]) : block.node));
    }
  }

  function applyInlineStyles(doc, edits) {
    for (const [key, edit] of edits) {
      if (!edit.fragments) continue;
      const element = resolve(doc, key);
      if (!element) continue;
      for (const fragment of Object.values(edit.fragments)) {
        const { start, end, quote, style: styles } = fragment || {};
        if (!Number.isInteger(start) || !Number.isInteger(end) || end <= start ||
            !quote || element.textContent.slice(start, end) !== quote) continue;
        const walker = doc.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        const parts = [];
        let offset = 0;
        while (walker.nextNode()) {
          const node = walker.currentNode;
          const from = Math.max(0, start - offset);
          const to = Math.min(node.length, end - offset);
          if (to > from) parts.push({ node, from, to });
          offset += node.length;
          if (offset >= end) break;
        }
        for (const { node, from, to } of parts) {
          const range = doc.createRange();
          range.setStart(node, from);
          range.setEnd(node, to);
          const span = doc.createElement('span');
          span.dataset.portfolioInlineStyle = key;
          for (const [name, value] of Object.entries(styles || {})) style(span, name, value);
          range.surroundContents(span);
        }
      }
    }
  }

  function apply(doc, page, content, previewDevice) {
    for (const [property, value] of Object.entries(content.tokens || {})) style(doc.documentElement, property, value);
    const edits = Object.entries(content.edits?.[page] || {});
    const originalElements = edits.map(([key, edit]) => [resolve(doc, key), edit]);
    const blocks = (content.blocks || []).filter(block => block.page === page);
    const anchors = blocks.map(block => resolve(doc, block.anchor));
    const sectionAttachments = new Map();
    const startTail = new Map();
    const afterTail = new Map();
    const linkedBlocks = [];
    const attachBlock = (block, index) => {
      const projectCopy = block.type === 'copy' && block.position === 'project-end' && page === 'index.html';
      const anchor = projectCopy ? doc.querySelector('#section-4 .showcase__list') : anchors[index] || resolve(doc, block.anchor);
      if (!anchor) return false;
      const element = createBlock(doc, block);
      if (!element) return true;
      if (projectCopy) {
        if (element.matches('.showcase__card')) anchor.append(element);
      } else if (block.type === 'copy') {
        if (block.position === 'below' || element.matches('hr')) {
          element.dataset.portfolioCopyBelow = '';
          if (block.position === 'before') anchor.before(element);
          else anchor.after(element);
          linkedBlocks.push({ anchor, element, position: block.position });
        } else {
          const previous = afterTail.get(anchor) || anchor;
          attachCopy(doc, previous, element, block.layout);
          afterTail.set(anchor, element);
        }
        if (element.closest('.case-story')) {
          for (const node of [element, ...element.querySelectorAll('[style]')]) {
            for (const property of caseImageLayout) {
              const value = node.style?.getPropertyValue(property);
              if (value && !editableStyle(node, property, value)) node.style.removeProperty(property);
            }
          }
        }
      } else if (block.position === 'before') {
        anchor.before(element);
      } else if (block.position === 'after') {
        (afterTail.get(anchor) || anchor).after(element);
        afterTail.set(anchor, element);
      } else if (block.position === 'start') {
        if (startTail.has(anchor)) startTail.get(anchor).after(element);
        else anchor.prepend(element);
        startTail.set(anchor, element);
      } else {
        anchor.append(element);
      }
      if (block.type === 'divider' && ['before', 'after'].includes(block.position)) {
        linkedBlocks.push({ anchor, element, position: block.position });
      }
      if (element.parentElement?.matches('main') && ['before', 'after'].includes(block.position)) {
        const section = anchor.matches('section[id]') ? anchor : sectionAttachments.get(anchor);
        if (section) sectionAttachments.set(element, section);
      }
      return true;
    };
    let remaining = blocks.map((_, index) => index);
    while (remaining.length) {
      const next = remaining.filter(index => !attachBlock(blocks[index], index));
      if (next.length === remaining.length) break;
      remaining = next;
    }
    edits.forEach(([key, edit], index) => {
      const element = originalElements[index][0] || resolve(doc, key);
      if (element) applyEdit(element, edit);
    });
    bindVariants(doc, page, content.variants, previewDevice);
    doc.querySelectorAll('img[data-portfolio-src]:not([src])').forEach(image => {
      image.src = image.dataset.portfolioSrc;
    });
    applyCaseOrder(doc, content.caseOrder?.[page], linkedBlocks);
    const groups = content.caseGroups?.[page];
    applyCaseGroups(doc, groups);
    if (groups?.some(group => content.caseOrder?.[page]?.includes(JSON.stringify([group.id])))) {
      applyCaseOrder(doc, content.caseOrder[page], []);
    }
    applyChildOrders(doc, edits);
    applyInlineStyles(doc, edits);
    if (page === 'index.html') {
      const pageEdits = content.edits?.[page] || {};
      const cards = [...doc.querySelectorAll('#section-4 .showcase__card')];
      const order = pageEdits['["section-4"]']?.projectOrder;
      if (Array.isArray(order)) {
        const byKey = new Map(cards.map(card => [address(card), card]));
        const ranked = [...new Set(order)].map(key => byKey.get(key)).filter(Boolean);
        const placed = new Set(ranked);
        const slots = cards.map(card => {
          const slot = doc.createComment('project-card');
          card.replaceWith(slot);
          return slot;
        });
        [...ranked, ...cards.filter(card => !placed.has(card))].forEach((card, index) => slots[index].replaceWith(card));
      }
      for (const card of cards) {
        const href = card.querySelector('.showcase__button[href]')?.getAttribute('href');
        const file = href?.split(/[?#]/)[0].split('/').pop();
        const hidden = pageEdits[address(card)]?.projectHidden ?? (content.hiddenProjects?.[file] === true);
        card.toggleAttribute('data-portfolio-project-hidden', hidden);
        if (hidden && doc === document && script?.hasAttribute('data-apply')) {
          card.hidden = true;
          card.style.setProperty('display', 'none', 'important');
        }
      }
      if (doc === document && script?.hasAttribute('data-apply')) {
        const leadCard = doc.querySelector('#section-4 .showcase__lead .showcase__card');
        if (leadCard?.hidden) {
          const firstVisible = doc.querySelector('#section-4 .showcase__list .showcase__card:not([hidden])');
          if (firstVisible) leadCard.before(firstVisible);
        }
      }
    }
    if (page === 'index.html' && content.sectionOrder?.length) {
      const sections = mainSections(doc);
      const ordered = mainSections(doc, content.sectionOrder);
      const placement = node => node.closest('main > *');
      const groups = new Map(sections.map(section => [section, []]));
      const sectionByRoot = new Map(sections.map(section => [placement(section), section]));
      for (const child of doc.querySelectorAll('main > *')) {
        const section = sectionByRoot.get(child) || sectionAttachments.get(child);
        groups.get(section)?.push(child);
      }
      const markers = sections.map(node => {
        const marker = doc.createComment('section');
        placement(node).before(marker);
        return marker;
      });
      markers.forEach((marker, index) => marker.replaceWith(...groups.get(ordered[index])));
    }
  }

  function projectDestination(card, base, content) {
    const href = card.querySelector('.showcase__button[href]')?.getAttribute('href');
    if (!href || !card.id) return null;
    let destination;
    try { destination = new URL(href, base); } catch { return null; }
    const file = destination.pathname.split('/').pop();
    if (destination.origin !== base.origin || destination.pathname !== new URL(file, base).pathname ||
        (!pages.slice(1).includes(file) && !Object.hasOwn(content.cases || {}, file))) return null;
    destination.searchParams.set('project', card.id);
    return destination;
  }

  window.PortfolioEditor = { address, apply, canLink, caseBlocks, children, mainSections, pages, projectDestination, projectMedia, readRecommendation, resolve, showRecommendation, textSlots, url };
  if (script?.hasAttribute('data-apply')) {
    const name = location.pathname.split('/').at(-1);
    const content = window.PORTFOLIO_CONTENT || {};
    const page = pages.includes(name) || Object.hasOwn(content.cases || {}, name) ? name : pages[0];
    apply(document, page, content);
    if (page === 'index.html') {
      const base = new URL('index.html', location.href);
      for (const card of document.querySelectorAll('#section-4 .showcase__card')) {
        const destination = projectDestination(card, base, content);
        if (destination) card.querySelector('.showcase__button[href]').href = destination.href;
      }
    }
  }
})();
