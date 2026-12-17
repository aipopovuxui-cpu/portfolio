(() => {
  const { address, apply, canLink, caseBlocks, children, mainSections, pages, projectDestination, projectMedia, readRecommendation, resolve, showRecommendation, textSlots, url } = window.PortfolioEditor;
  const element = id => document.getElementById(id);
  const randomId = () => window.PortfolioGitHub?.randomId() ?? crypto.randomUUID();
  const frame = element('preview');
  const stage = element('preview-stage');
  const caseToolbar = element('case-add-toolbar');
  const fields = element('fields');
  const sources = new Map();
  const sectionLists = {
    'index.html': [
      ['.site-header', 'Шапка'], ['#site-menu', 'Меню'], ['#hero', 'Первый экран'],
      ['#hero-specialization', 'Моя специализация'], ['#work-focus', 'Фокус работы'],
      ['#patent-popup', 'Окно авторского патента'],
      ['#expertise', 'Экспертиза'], ['#section-4', 'Мои проекты'],
      ['#tools', 'Инструменты'], ['#professional-experience', 'Профессиональный опыт'],
      ['#client-recommendations', 'Клиенты и рекомендации'], ['#design-values', 'Что для меня важно'],
      ['#section-2', 'Дополнительный опыт'], ['#section-3', 'Другие проекты'], ['#section-5', 'Контакты'],
    ],
    'eis-sob.html': [
      ['.site-header', 'Шапка'], ['#site-menu', 'Меню'], ['.case-sidebar', 'Плашка кейса'],
      ['.case-story', 'Содержимое кейса'], ['.case-results', 'Показатели после запуска'], ['.case-mark', 'Знак справа'],
    ],
  };
  const sectionsFor = name => sectionLists[name] || sectionLists['eis-sob.html'];
  const siteRoot = new URL('../', location.href);
  const caseTemplate = () => import(new URL('js/case-template.mjs?v=presentation-home', siteRoot));
  const groups = [
    ['Типографика', [['font-family', 'Шрифт'], ['font-size', 'Кегль'], ['font-weight', 'Насыщенность'],
      ['line-height', 'Межстрочный интервал'], ['letter-spacing', 'Межбуквенный интервал'], ['text-align', 'Выравнивание']]],
    ['Поверхность', [['color', 'Цвет текста', true], ['background-color', 'Фон плашки', true],
      ['border-color', 'Цвет рамки', true], ['border-width', 'Толщина рамки'], ['border-style', 'Стиль рамки'],
      ['border-radius', 'Скругление'], ['opacity', 'Непрозрачность']]],
    ['Размеры', [['width', 'Ширина'], ['max-width', 'Максимальная ширина'], ['height', 'Высота'],
      ['min-height', 'Минимальная высота'], ['object-fit', 'Заполнение медиа']]],
  ];
  const typographyOptions = {
    'font-family': ['Onest', 'Arial', 'Georgia', 'Verdana', 'Trebuchet MS', 'system-ui'],
    'font-size': [12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 96].map(size => `${size}px`),
    'font-weight': ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
    'line-height': ['normal', '1', '1.1', '1.2', '1.3', '1.4', '1.5', '1.75', '2', '20px', '24px', '28px', '32px', '36px', '40px', '48px'],
    'letter-spacing': ['normal', '-2px', '-1px', '-0.5px', '0px', '0.5px', '1px', '2px'],
    'text-align': ['start', 'left', 'center', 'right', 'end', 'justify'],
  };
  const spacingGroups = [
    ['Внутренние отступы', [['padding-top', 'Сверху'], ['padding-right', 'Справа'],
      ['padding-bottom', 'Снизу'], ['padding-left', 'Слева']]],
    ['Внешние отступы', [['margin-top', 'Сверху'], ['margin-right', 'Справа'],
      ['margin-bottom', 'Снизу'], ['margin-left', 'Слева'], ['gap', 'Между элементами']]],
  ];
  const mediaGroups = [
    ['Размеры и форма', [['width', 'Ширина'], ['height', 'Высота'], ['max-width', 'Максимальная ширина'],
      ['max-height', 'Максимальная высота'], ['border-radius', 'Скругление'], ['aspect-ratio', 'Пропорции']]],
    ['Кадрирование', [['object-position', 'Положение в рамке']]],
  ];
  const caseImage = node => Boolean(node?.matches('.case-story img'));
  const typeNames = { text: 'Текст', heading: 'Заголовок', card: 'Плашка', img: 'Картинка',
    video: 'Видео', link: 'Ссылка', project: 'Проект', divider: 'Разделитель' };
  const tagNames = {
    section: 'Раздел', article: 'Плашка', div: 'Контейнер', span: 'Блок', ul: 'Список', ol: 'Список',
    li: 'Пункт списка', img: 'Изображение', video: 'Видео', source: 'Источник', header: 'Шапка', dialog: 'Окно',
    figure: 'Обложка', a: 'Ссылка', button: 'Кнопка', nav: 'Навигация', aside: 'Боковая плашка', p: 'Текст',
    dd: 'Значение', dt: 'Подпись', h1: 'Заголовок', h2: 'Заголовок', h3: 'Заголовок', h4: 'Заголовок', hr: 'Разделитель',
  };
  let content, revision, saved, baseTree, tokens;
  let page = 'index.html';
  let section = '#hero';
  let chosen = '';
  let tab = 'content';
  let mode = 'element';
  let operation = false;
  let previewTimer;
  let scrollToSelection = false;
  let previewScroll = 0;
  let openBlockType = 'text';
  let previewWidth = 1440;
  let device = 'desktop';
  let refreshDeviceFields = false;
  let draggedSection = '';
  let moving = false;
  let stopPreviewLottie = () => {};
  let caseBlockFile;
  let recommendation = 0;
  const history = [];
  let undoInput = null;
  const profile = (name, create = false) => create
    ? (content.variants ||= {})[name] ||= { edits: {}, tokens: {} }
    : content.variants?.[name];

  const imageDialog = element('image-dialog');
  const imageDraft = element('image-draft');
  const imageFile = element('image-file');
  const imageDrop = element('image-drop');
  const imageSave = element('image-save');
  const imageMessage = element('image-message');
  const imageDeleteDialog = element('image-delete-dialog');
  const imageDeleteNo = element('image-delete-no');
  const imageDeleteYes = element('image-delete-yes');
  const imageDeleteMessage = element('image-delete-message');
  let hoveredItem;
  let imageTarget;
  let imageSelection;
  let imageObjectURL;
  let imageSaving = false;
  let imageDeleteTarget;
  let hoveredCaseBlock;
  const selection = new Set();
  let textFragment;
  const textTarget = '.case-story :is(h1, h2, h3, h4, h5, h6, p, li, dt, dd, figcaption, blockquote, a.portfolio-added)';
  const collapsedGroups = new Set();
  const groupsForPage = () => content.caseGroups?.[page] || [];

  function groupSelection() {
    if (operation || selection.size < 2) return;
    const nodes = [...selection].map(key => resolve(baseTree, key)).filter(Boolean);
    if (nodes.some(node => node.closest('.portfolio-group') || node.matches('li, dt, dd, td, th, tr')) ||
        nodes.some(node => nodes.some(other => other !== node && node.contains(other)))) {
      element('editor-message').textContent = 'Выберите отдельные блоки без вложенных элементов. Список или таблицу можно выбрать целиком.';
      return;
    }
    nodes.sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
    const id = 'portfolio-group-' + randomId();
    record();
    ((content.caseGroups ||= {})[page] ||= []).push({ id, members: nodes.map(address),
      gap: parseFloat(tokens.get('--case-column-gap')) || 40 });
    revealAddedBlock(id);
  }

  function groupMemberAfter(reference, key) {
    const group = groupsForPage().find(item => item.members.includes(reference));
    if (group) group.members.splice(group.members.indexOf(reference) + 1, 0, key);
  }
  const imageTrigger = button('Сменить картинку', () => {
    if (!hoveredItem || hoveredItem.kind === 'text' || operation) return;
    imageTarget = { ...hoveredItem, page, device };
    resetImageDraft();
    imageDialog.showModal();
  }, 'image-replace-trigger');
  imageTrigger.hidden = true;
  const deleteTrigger = button('', () => {
    if (!hoveredItem || operation) return;
    const isText = hoveredItem.kind === 'text';
    const divider = hoveredItem.kind === 'divider';
    imageDeleteTarget = { key: hoveredItem.deleteKey, page, isText, divider };
    element('image-delete-title').textContent = divider ? 'Удалить разделитель?' : isText ? 'Удалить текст?' : 'Удалить картинку?';
    element('image-delete-description').textContent = divider ? 'Разделитель исчезнет из обеих версий.' : isText
      ? 'Текст исчезнет из десктопной и мобильной версий.'
      : 'Картинка исчезнет из десктопной и мобильной версий.';
    imageDeleteMessage.textContent = '';
    imageDeleteDialog.showModal();
  }, 'image-delete-trigger');
  deleteTrigger.setAttribute('aria-label', 'Удалить картинку');
  deleteTrigger.title = 'Удалить картинку';
  deleteTrigger.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
  deleteTrigger.hidden = true;
  const copyTrigger = button('', () => {
    if (hoveredItem && !operation) copySelected(hoveredItem.key);
  }, 'image-delete-trigger case-copy-trigger');
  copyTrigger.title = 'Копировать ниже';
  copyTrigger.setAttribute('aria-label', copyTrigger.title);
  copyTrigger.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
  copyTrigger.hidden = true;
  const orderControls = make('div', '', 'case-order-controls');
  orderControls.setAttribute('role', 'group');
  orderControls.setAttribute('aria-label', 'Порядок блоков кейса');
  const up = button('↑', () => moveCaseBlock(-1));
  const down = button('↓', () => moveCaseBlock(1));
  up.title = 'Переместить блок вверх';
  down.title = 'Переместить блок вниз';
  for (const control of [up, down]) control.setAttribute('aria-label', control.title);
  orderControls.append(up, down);
  orderControls.hidden = true;
  stage.append(imageTrigger, deleteTrigger, copyTrigger, orderControls);

  function caseMoveTarget(node) {
    if (!node?.matches('.case-story *')) return;
    const parent = node.parentElement;
    const blocks = caseBlocks(parent);
    const visible = blocks.filter(({ node }) => node.getClientRects().length);
    const index = visible.findIndex(item => item.node === node);
    if (index === -1) return;
    return { block: visible[index], above: visible[index - 1], below: visible[index + 1], blocks, parent };
  }

  function updateCaseControls(doc, target, place) {
    const exact = target.closest(textTarget + ', .case-story :is(img, video, hr, .portfolio-animation)');
    const item = caseMoveTarget(exact);
    const hovered = item?.above || item?.below ? exact : target.closest('.case-story > *');
    hoveredCaseBlock = caseMoveTarget(hovered);
    if (!hoveredCaseBlock) return;
    up.disabled = !hoveredCaseBlock.above;
    down.disabled = !hoveredCaseBlock.below;
    const rect = hovered.getBoundingClientRect();
    place(orderControls, rect.right, Math.max(48, rect.top));
    orderControls.hidden = (up.disabled && down.disabled) || rect.bottom <= 0 || rect.top >= doc.defaultView.innerHeight;
  }

  function moveCaseBlock(direction, target = hoveredCaseBlock) {
    if (!target || operation) return;
    const { block, above, below, blocks, parent } = target;
    const neighbor = direction < 0 ? above : below;
    if (!neighbor) return;
    if (!parent.matches('.case-story')) {
      const group = groupsForPage().find(item => item.id === parent.id);
      record();
      if (group && group.members.includes(neighbor.key)) {
        const from = group.members.indexOf(block.key);
        const to = group.members.indexOf(neighbor.key);
        [group.members[from], group.members[to]] = [group.members[to], group.members[from]];
      } else {
        const key = address(parent);
        const edits = content.edits[page] ||= {};
        const order = blocks.map(item => item.key);
        const from = order.indexOf(block.key);
        const to = order.indexOf(neighbor.key);
        [order[from], order[to]] = [order[to], order[from]];
        (edits[key] ||= {}).childOrder = order;
      }
      hideImageTrigger();
      rebuildTree();
      changed();
      return true;
    }
    const order = blocks.map(({ key }) => key);
    const from = order.indexOf(block.key);
    const to = order.indexOf(neighbor.key);
    [order[from], order[to]] = [order[to], order[from]];
    const targetPage = page;
    hideImageTrigger();
    return runOperation(async () => {
      await saveCaseOrder(targetPage, order);
      record();
      (content.caseOrder ||= {})[targetPage] = order;
      if (page === targetPage) {
        preview();
        frame.addEventListener('load', () => {
          if (frame.contentDocument.documentElement.dataset.editorPage === targetPage) {
            resolve(frame.contentDocument, block.key)?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
          }
        }, { once: true });
      }
    }, 'Сохраняю порядок блоков…');
  }

  function hideImageTrigger() {
    hoveredItem = undefined;
    hoveredCaseBlock = undefined;
    imageTrigger.hidden = true;
    deleteTrigger.hidden = true;
    copyTrigger.hidden = true;
    orderControls.hidden = true;
  }
  stage.addEventListener('pointerleave', hideImageTrigger);

  function dividerAt(event) {
    return event.target.closest('.case-story hr') || [...event.target.closest('.case-story')?.querySelectorAll('hr:not([hidden])') || []].find(node => {
      if (!node.matches('.case-story hr:not([hidden])')) return false;
      const bounds = node.getBoundingClientRect();
      return event.clientX >= bounds.left && event.clientX <= bounds.right &&
        bounds.width > 0 && Math.abs(event.clientY - (bounds.top + bounds.height / 2)) <= 9;
    });
  }

  function bindImageReplacement(doc) {
    hideImageTrigger();
    const view = doc.defaultView;
    const showControls = event => {
      hideImageTrigger();
      if ((event.type === 'pointermove' && event.buttons) || event.ctrlKey || event.metaKey ||
          moving || operation || imageDialog.open || imageDeleteDialog.open) return;
      const stageBox = stage.getBoundingClientRect();
      const viewBox = frame.getBoundingClientRect();
      const scale = viewBox.width / frame.offsetWidth;
      const place = (control, left, top) => {
        control.style.left = `${viewBox.left - stageBox.left + left * scale}px`;
        control.style.top = `${viewBox.top - stageBox.top + top * scale}px`;
      };
      const dividerHit = dividerAt(event);
      updateCaseControls(doc, dividerHit || event.target, place);
      const image = event.target.closest('img');
      const text = !image && event.target.closest('.case-story :is(p, h1, h2, h3, h4, h5, h6, blockquote, li, dt, dd, figcaption)');
      const background = image ? null : event.target.closest('figure, .case-story__placeholder, .showcase__media, [style*="background-image"]');
      const hasBackground = background && view.getComputedStyle(background).backgroundImage.includes('url(');
      const emptyMedia = background?.matches('.case-story__placeholder, .showcase__media:not(:has(img, video))');
      const caseMedia = event.target.closest('.case-story :is(video, .portfolio-animation, hr, a.portfolio-added)');
      const target = dividerHit || image || (text?.textContent.trim() && text) || caseMedia ||
        ((hasBackground || emptyMedia) && background);
      const key = target && address(target);
      if (!key || !resolve(baseTree, key)) return;
      const targetBox = target.getBoundingClientRect();
      const top = Math.max(0, targetBox.top);
      const bottom = Math.min(view.innerHeight, targetBox.bottom);
      if (top >= bottom) return;
      const wrapper = image && target.parentElement.closest('.case-photo, .showcase__media');
      const deleteWrapper = wrapper?.matches('.case-photo') && target.parentElement === wrapper && wrapper.children.length === 1;
      const isText = target === text;
      const divider = target.matches('hr');
      hoveredItem = {
        key, kind: divider ? 'divider' : isText ? 'text' : image ? 'src' : 'background',
        deleteKey: deleteWrapper ? address(wrapper) : key,
        fullWidth: caseImage(image),
      };
      place(imageTrigger, targetBox.left + targetBox.width / 2, (top + bottom) / 2);
      imageTrigger.textContent = image || hasBackground ? 'Сменить картинку' : 'Прикрепить картинку';
      imageTrigger.hidden = !(image || hasBackground || emptyMedia);
      deleteTrigger.title = divider ? 'Удалить разделитель' : isText ? 'Удалить текст' : 'Удалить картинку';
      deleteTrigger.setAttribute('aria-label', deleteTrigger.title);
      deleteTrigger.style.left = `${Math.min(stageBox.width, viewBox.left - stageBox.left + targetBox.right * scale) - 8}px`;
      deleteTrigger.style.top = `${viewBox.top - stageBox.top + top * scale + 8}px`;
      deleteTrigger.hidden = !(image || hasBackground || isText || divider);
      copyTrigger.style.left = `${parseFloat(deleteTrigger.style.left) - (deleteTrigger.hidden ? 0 : 40)}px`;
      copyTrigger.style.top = deleteTrigger.style.top;
      copyTrigger.hidden = !target.closest('.case-story');
    };
    doc.addEventListener('pointermove', event => { if (event.pointerType !== 'touch') showControls(event); }, { passive: true });
    doc.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') showControls(event); }, { passive: true });
    doc.addEventListener('scroll', hideImageTrigger, { capture: true, passive: true });
  }

  imageDeleteNo.addEventListener('click', () => imageDeleteDialog.close());
  imageDeleteDialog.addEventListener('cancel', event => { if (operation) event.preventDefault(); });
  element('image-delete-form').addEventListener('submit', async event => {
    event.preventDefault();
    if (operation || !imageDeleteTarget) return;
    const { key, page: targetPage, isText, divider } = imageDeleteTarget;
    operation = imageDeleteNo.disabled = imageDeleteYes.disabled = true;
    imageDeleteMessage.textContent = divider ? 'Удаляю разделитель…' : isText ? 'Удаляю текст…' : 'Удаляю картинку…';
    status();
    try {
      const snapshot = savedSnapshotForPage(targetPage);
      setRemoval(snapshot, targetPage, key, true);
      ({ revision } = await api('content', { revision, content: snapshot }));
      saved = JSON.stringify(snapshot);
      record();
      setRemoval(content, targetPage, key, true);
      imageDeleteDialog.close();
      hideImageTrigger();
      renderInspector();
      changed();
    } catch (error) {
      imageDeleteMessage.textContent = error.message;
    } finally {
      operation = imageDeleteNo.disabled = imageDeleteYes.disabled = false;
      status();
    }
  });

  function resetImageDraft() {
    if (imageObjectURL) URL.revokeObjectURL(imageObjectURL);
    imageObjectURL = undefined;
    imageSelection = undefined;
    imageDraft.removeAttribute('src');
    imageDraft.hidden = true;
    imageFile.value = '';
    imageSave.disabled = true;
    imageMessage.textContent = '';
    delete imageDrop.dataset.dragging;
  }

  async function selectReplacement(file) {
    if (!file || imageSaving) return;
    resetImageDraft();
    if (!/\.(?:jpe?g|png|webp|avif|gif)$/i.test(file.name) || file.size > 20_000_000) {
      imageMessage.textContent = 'Выберите изображение JPG, PNG, WebP, AVIF или GIF до 20 МБ.';
      return;
    }
    const source = imageObjectURL = URL.createObjectURL(file);
    imageDraft.src = source;
    try {
      await imageDraft.decode();
      if (source !== imageObjectURL) return;
      const width = String(imageDraft.naturalWidth);
      const height = String(imageDraft.naturalHeight);
      imageSelection = { file, width, height };
      imageDraft.hidden = false;
      imageSave.disabled = false;
    } catch {
      if (source === imageObjectURL) imageMessage.textContent = 'Не удалось открыть изображение.';
    }
  }

  async function imageFileDimensions(file) {
    const image = new Image();
    const source = URL.createObjectURL(file);
    try {
      image.src = source;
      await image.decode();
      return { width: String(image.naturalWidth), height: String(image.naturalHeight) };
    } finally {
      URL.revokeObjectURL(source);
    }
  }

  async function replaceUploadedImage(media, dimensions, { key, kind, fullWidth, targetPage, targetDevice }) {
    const mediaDevice = projectMedia(resolve(baseTree, key), targetPage) ? 'desktop' : targetDevice;
    const sizing = ['width', 'min-width', 'max-width', 'height', 'min-height', 'max-height', 'aspect-ratio', 'object-fit', 'object-position'];
    const applyReplacement = draft => {
      const variants = draft.variants ||= {};
      const variant = variants[mediaDevice] ||= { edits: {}, tokens: {} };
      const edits = variant.edits[targetPage] ||= {};
      const edit = edits[key] ||= {};
      const attrs = edit.attrs ||= {};
      if (media.src) attrs[kind] = media.src;
      else delete attrs[kind];
      if (fullWidth) {
        delete attrs.width;
        delete attrs.height;
        Object.assign(attrs, dimensions);
        for (const property of sizing) delete edit.style?.[property];
      }
    };
    const snapshot = savedSnapshotForPage(targetPage);
    applyReplacement(snapshot);
    ({ revision } = await api('content', { revision, content: snapshot }));
    saved = JSON.stringify(snapshot);
    record();
    applyReplacement(content);
    const image = page === targetPage && device === targetDevice && resolve(frame.contentDocument, key);
    if (image && media.src && (!fullWidth || dimensions)) {
      const src = window.PortfolioGitHub?.mediaURL(media.src) || new URL(media.src, siteRoot).href;
      if (kind === 'background') image.style.backgroundImage = `url(${JSON.stringify(src)})`;
      else if (kind === 'poster') image.poster = src;
      else {
        if (fullWidth) {
          for (const property of sizing) image.style.removeProperty(property);
          for (const [name, value] of Object.entries(dimensions)) image.setAttribute(name, value);
        }
        image.removeAttribute('srcset');
        image.src = src;
      }
    } else changed();
    renderInspector();
    if (!window.PortfolioGitHub) return 'Изображение сохранено.';

    const result = await api('publish-image', { revision, edit: applyReplacement });
    content = window.PortfolioGitHub.mergeDraft(snapshot, content, result.state.content);
    ({ revision } = result.state);
    saved = JSON.stringify(result.state.content);
    rebuildTree();
    watchPublication(result);
    return 'Изображение отправлено на GitHub Pages.';
  }

  imageFile.addEventListener('change', () => void selectReplacement(imageFile.files[0]));
  imageDrop.addEventListener('dragover', event => {
    event.preventDefault();
    if (!imageSaving) imageDrop.dataset.dragging = '';
  });
  imageDrop.addEventListener('dragleave', event => {
    if (!imageDrop.contains(event.relatedTarget)) delete imageDrop.dataset.dragging;
  });
  imageDrop.addEventListener('drop', event => {
    event.preventDefault();
    delete imageDrop.dataset.dragging;
    void selectReplacement(event.dataTransfer.files[0]);
  });
  element('close-image-dialog').addEventListener('click', () => { if (!imageSaving) imageDialog.close(); });
  imageDialog.addEventListener('cancel', event => { if (imageSaving) event.preventDefault(); });
  imageDialog.addEventListener('close', resetImageDraft);
  element('image-form').addEventListener('submit', async event => {
    event.preventDefault();
    if (!imageSelection || imageSaving || operation) return;
    const { file, width, height } = imageSelection;
    const { key, kind, fullWidth, page: targetPage, device: targetDevice } = imageTarget;
    imageSaving = operation = true;
    imageFile.disabled = imageSave.disabled = true;
    imageMessage.textContent = 'Сохраняю изображение…';
    status();
    try {
      const media = await api('upload?name=' + encodeURIComponent(file.name), file, true);
      await replaceUploadedImage(media, { width, height }, { key, kind, fullWidth, targetPage, targetDevice });
      hideImageTrigger();
      imageDialog.close();
    } catch (error) {
      imageMessage.textContent = error.message;
    } finally {
      imageSaving = operation = false;
      imageFile.disabled = false;
      imageSave.disabled = !imageSelection;
      status();
    }
  });

  function fitPreview() {
    if (!stage.clientWidth || !stage.clientHeight) return;
    const scale = Math.min(1, stage.clientWidth / previewWidth);
    frame.style.width = previewWidth + 'px';
    frame.style.setProperty('--preview-scale', scale);
    const story = frame.contentDocument?.querySelector('.case-story');
    caseToolbar.hidden = !story || frame.contentDocument.documentElement.dataset.editorPage !== page;
    if (!caseToolbar.hidden) {
      const box = story.getBoundingClientRect();
      const left = frame.getBoundingClientRect().left - stage.getBoundingClientRect().left + box.left * scale;
      caseToolbar.style.setProperty('--case-toolbar-left', `${Math.max(0, left)}px`);
      caseToolbar.style.setProperty('--case-toolbar-width', `${box.width * scale}px`);
    }
    frame.style.height = Math.max(0, Math.floor((stage.clientHeight - caseToolbar.offsetHeight) / scale)) + 'px';
    if (frame.contentDocument?.getElementById('patent-popup')?.hasAttribute('data-editor-open')) selectedFrame(false);
  }
  new ResizeObserver(fitPreview).observe(stage);

  function make(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  async function api(path, body, raw = false) {
    if (window.PortfolioGitHub) return window.PortfolioGitHub.request(path, body);
    const response = await fetch('/api/' + path, body === undefined ? {} : {
      method: 'POST', headers: { 'Content-Type': raw ? 'application/octet-stream' : 'application/json' },
      body: raw ? body : JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok) throw Object.assign(new Error(result.error), { status: response.status });
    return result;
  }

  function loggedIn(visible) {
    element('sign-in').hidden = visible;
    element('workspace').hidden = !visible;
    if (!visible) {
      clearTimeout(previewTimer);
      frame.removeAttribute('srcdoc');
      element('login').reset();
      element('login').elements.username.focus();
    }
  }

  function errorNotice(error) {
    if (error.status === 401) {
      loggedIn(false);
      element('login-error').textContent = error.message;
    } else {
      element('editor-message').textContent = error.message;
    }
  }

  const dirty = () => content && JSON.stringify(content) !== saved;
  function status(message) {
    element('status').textContent = message || (dirty() ? 'Есть несохранённые правки' : 'Правки сохранены');
    element('save').disabled = operation || !dirty();
    element('undo').disabled = operation || !history.length;
    element('publish').disabled = operation;
    element('logout').disabled = operation;
  }

  async function runOperation(work, label) {
    if (operation) return;
    operation = true;
    status(label);
    element('editor-message').textContent = '';
    try { await work(); } catch (error) { errorNotice(error); } finally {
      operation = false;
      status();
    }
  }

  async function save() {
    if (!dirty()) return;
    const snapshot = structuredClone(content);
    ({ revision } = await api('content', { revision, content: snapshot }));
    saved = JSON.stringify(snapshot);
  }

  async function publishNewCopies() {
    await save();
    if (!window.PortfolioGitHub) return;
    const snapshot = JSON.parse(saved);
    const result = await api('publish-copies', { revision });
    if (!result) return;
    content = window.PortfolioGitHub.mergeDraft(snapshot, content, result.state.content);
    ({ revision } = result.state);
    saved = JSON.stringify(result.state.content);
    rebuildTree();
    refreshPages();
    watchPublication(result);
  }

  async function saveSectionOrder() {
    const snapshot = JSON.parse(saved);
    if (content.sectionOrder) snapshot.sectionOrder = [...content.sectionOrder];
    else delete snapshot.sectionOrder;
    ({ revision } = await api('content', { revision, content: snapshot }));
    saved = JSON.stringify(snapshot);
  }

  function savedSnapshotForPage(targetPage) {
    const snapshot = JSON.parse(saved);
    const project = content.cases?.[targetPage];
    if (project && !snapshot.cases?.[targetPage]) {
      (snapshot.cases ||= {})[targetPage] = project;
      const card = content.blocks.find(block => block.id === project.cardId);
      if (card) snapshot.blocks.push(card);
    }
    return snapshot;
  }

  async function saveCaseOrder(targetPage, order) {
    const snapshot = savedSnapshotForPage(targetPage);
    if (order) (snapshot.caseOrder ||= {})[targetPage] = order;
    else if (snapshot.caseOrder) {
      delete snapshot.caseOrder[targetPage];
      if (!Object.keys(snapshot.caseOrder).length) delete snapshot.caseOrder;
    }
    ({ revision } = await api('content', { revision, content: snapshot }));
    saved = JSON.stringify(snapshot);
  }

  const sourcePath = name => name === 'index.html' ? 'presentation/' : name;

  function downloadSource(name) {
    return fetch(new URL(sourcePath(name), siteRoot)).then(response => {
      if (!response.ok) throw new Error('Не удалось открыть ' + name);
      return response.text();
    });
  }

  function parse(source) {
    const doc = new DOMParser().parseFromString(source, 'text/html');
    doc.querySelectorAll('script, template').forEach(node => node.remove());
    return doc;
  }

  function rebuildTree() {
    baseTree = parse(sources.get(page));
    const layoutEdits = Object.fromEntries(Object.entries(content.edits[page] || {})
      .filter(([, edit]) => edit.childOrder).map(([key, { childOrder }]) => [key, { childOrder }]));
    apply(baseTree, page, { blocks: content.blocks, edits: { [page]: layoutEdits }, caseOrder: content.caseOrder, caseGroups: content.caseGroups });
  }

  function preview() {
    clearTimeout(previewTimer);
    if (!sources.has(page)) return;
    if (!scrollToSelection) previewScroll = frame.contentDocument?.scrollingElement?.scrollTop || 0;
    const doc = parse(sources.get(page));
    apply(doc, page, content, device);
    if (page === 'index.html') refreshPages(page, doc);
    const panel = doc.querySelector('.proof__panel');
    if (panel) showRecommendation(panel, readRecommendation(panel), content.recommendations, mode === 'recommendations' ? recommendation : 0);
    doc.querySelectorAll('video[data-src], video source[data-src]').forEach(node => {
      if (!node.hasAttribute('src')) node.setAttribute('src', node.getAttribute('data-src'));
    });
    const base = doc.querySelector('base') || doc.createElement('base');
    base.href = siteRoot.href;
    doc.head.prepend(base);
    doc.documentElement.dataset.editorPage = page;
    doc.documentElement.dataset.editorDevice = device;
    if (device === 'desktop') {
      const expertise = doc.querySelector('#expertise');
      if (expertise && expertise.dataset.expertiseLayout !== 'grid') {
        expertise.classList.add('has-skills-story', 'is-story-preview');
        expertise.querySelector('.skills-story__portrait')?.classList.add('is-front-facing');
      }
    }
    const guide = doc.createElement('style');
    guide.textContent = '[data-editor-selected]{outline:2px solid #ff0051;outline-offset:-2px} ' +
      'html,body{cursor:auto!important} dialog[data-editor-open]{position:fixed;inset:10% 5% auto;z-index:9999;visibility:visible;opacity:1} ' +
      'img{pointer-events:auto!important} ' +
      '.hero__expertise{pointer-events:auto} ' +
      '#patent-popup[data-editor-open] :is(.patent-popup__panel,.patent-popup__card){pointer-events:auto} ' +
      '@media(min-width:701px){#patent-popup[data-editor-open] .patent-popup__panel{inset-block-start:max(16px,calc(var(--patent-card-y) - var(--patent-panel-height) - var(--patent-panel-card-gap)))}} ' +
      'html[data-editor-moving] [data-editor-selected],html[data-editor-moving] [data-editor-selected] *{cursor:grab!important;touch-action:none;user-select:none}';
    doc.head.append(guide);
    doc.documentElement.classList.add('is-static');
    doc.querySelectorAll('[data-reveal]').forEach(node => node.classList.add('is-ready'));
    const html = doc.documentElement.outerHTML;
    frame.srcdoc = '<!doctype html>' + (window.PortfolioGitHub?.preview(html) ?? html);
  }

  function titleFor(node) {
    if (!node) return 'Выберите элемент';
    if (node.matches('.portfolio-group')) return `Группа · ${node.children.length} эл.`;
    const patent = {
      'patent-popup': 'Окно авторского патента', 'patent-popup__panel': 'Плашка окна',
      'patent-popup__image': 'Область документа', 'patent-popup__content': 'Текстовая колонка',
      'patent-popup__agency': 'Ведомство', 'patent-popup__description': 'Описание патента',
      'patent-popup__card': 'Розовая карточка',
    };
    if (node.closest('#patent-popup') && patent[node.classList[0]]) return patent[node.classList[0]];
    const tag = tagNames[node.localName] || node.localName;
    const own = textSlots(node).map(slot => slot.data.trim()).join(' ');
    const labelIds = node.getAttribute('aria-labelledby')?.trim().split(/\s+/) || [];
    const labelled = labelIds.map(id => node.ownerDocument.getElementById(id)?.textContent.trim()).filter(Boolean).join(' / ');
    if (node.matches('.hero-focus-segment')) {
      const year = node.closest('.hero-focus-year')?.querySelector('p')?.textContent.trim();
      return [year, labelled].filter(Boolean).join(' / ');
    }
    const label = own || node.getAttribute('alt') || node.getAttribute('aria-label') ||
      labelled ||
      node.querySelector(':scope > h2, :scope > h3, :scope > h4')?.textContent.trim() ||
      node.getAttribute('src')?.split('/').at(-1) || node.classList[0] || node.id;
    return label ? `${tag} · ${label.replace(/\s+/g, ' ').slice(0, 74)}` : tag;
  }

  function selectedFrame(scroll) {
    const doc = frame.contentDocument;
    if (!doc?.body) return;
    doc.documentElement.toggleAttribute('data-editor-moving', moving);
    doc.querySelectorAll('[data-editor-selected]').forEach(node => node.removeAttribute('data-editor-selected'));
    const target = mode === 'recommendations' ? doc.querySelector('.proof__panel') : mode === 'element' && resolve(doc, chosen);
    doc.querySelectorAll('[data-editor-open]').forEach(node => {
      node.removeAttribute('open');
      node.removeAttribute('data-editor-open');
      node.classList.remove('is-visible');
    });
    if (selection.size) {
      for (const key of selection) resolve(doc, key)?.setAttribute('data-editor-selected', '');
      if (scroll) target?.scrollIntoView({ block: 'center', behavior: 'instant' });
      return;
    }
    if (!target) return;
    const popup = target.closest('dialog, .patent-popup');
    if (popup) {
      if (popup.id === 'patent-popup') {
        if (scroll) doc.scrollingElement.scrollTop = 0;
        const trigger = doc.querySelector('.hero__stat--outlined').getBoundingClientRect();
        popup.style.setProperty('--patent-card-x', trigger.left + 'px');
        popup.style.setProperty('--patent-card-y', trigger.top + 'px');
      }
      if (popup.matches('dialog')) popup.setAttribute('open', '');
      popup.setAttribute('data-editor-open', '');
      popup.classList.add('is-visible');
    }
    target.setAttribute('data-editor-selected', '');
    if (scroll && !popup) target.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  function captureTextSelection(doc) {
    const selected = doc.getSelection();
    if (!selected?.rangeCount || selected.isCollapsed) return false;
    const range = selected.getRangeAt(0);
    const node = range.startContainer.nodeType === Node.ELEMENT_NODE
      ? range.startContainer : range.startContainer.parentElement;
    const element = node?.closest(textTarget);
    if (!element?.contains(range.endContainer) || !range.toString().trim()) return false;
    const key = address(element);
    if (!resolve(baseTree, key)) return false;
    const prefix = doc.createRange();
    prefix.selectNodeContents(element);
    prefix.setEnd(range.startContainer, range.startOffset);
    const start = prefix.toString().length;
    const quote = range.toString();
    selection.clear();
    chosen = key;
    section = '.case-story';
    mode = 'element';
    textFragment = { start, end: start + quote.length, quote };
    renderNavigation();
    renderInspector();
    return true;
  }

  function caseKeyboard(event) {
    if (event.key === 'Control' || event.key === 'Meta') hideImageTrigger();
    if (!['ArrowUp', 'ArrowDown'].includes(event.key) || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey || operation || moving || selection.size > 1 || textFragment ||
        mode !== 'element' || section !== '.case-story' ||
        event.target.closest?.('input, textarea, select, [contenteditable], dialog, [role="dialog"]')) return;
    const direction = event.key === 'ArrowUp' ? -1 : 1;
    let node = resolve(frame.contentDocument, chosen);
    let target = caseMoveTarget(node);
    while (target && !target.above && !target.below) {
      node = node.parentElement;
      target = caseMoveTarget(node);
    }
    if (!(direction < 0 ? target?.above : target?.below)) return;
    event.preventDefault();
    moveCaseBlock(direction, target);
  }

  frame.addEventListener('load', () => {
    const doc = frame.contentDocument;
    if (doc?.documentElement?.dataset.editorPage !== page || doc.documentElement.dataset.editorDevice !== device) return;
    stopPreviewLottie();
    if (doc.querySelector('[data-lottie-src]')) {
      void import(new URL('js/portfolio-lottie.js', siteRoot)).then(({ playPortfolioLottie }) => {
        if (frame.contentDocument === doc) stopPreviewLottie = playPortfolioLottie(doc);
      }).catch(() => {});
    }
    fitPreview();
    if (!scrollToSelection && doc.scrollingElement) doc.scrollingElement.scrollTop = previewScroll;
    selectedFrame(scrollToSelection);
    scrollToSelection = false;
    renderItems();
    if (refreshDeviceFields) {
      refreshDeviceFields = false;
      renderInspector();
    } else if (mode === 'element') {
      const target = resolve(doc, chosen);
      if (target) {
        const computed = frame.contentWindow.getComputedStyle(target);
        fields.querySelectorAll('[data-style-property]').forEach(input => {
          const property = input.dataset.styleProperty;
          if (property !== 'width' || !target.matches('.hero-focus-segment')) {
            input.placeholder = computed.getPropertyValue(property);
          }
          input.title = 'На предпросмотре: ' + computed.getPropertyValue(property);
        });
      }
    }
    bindDragging(doc);
    bindImageReplacement(doc);
    bindProjectCards(doc);
    doc.addEventListener('keydown', caseKeyboard);
    doc.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch' && event.target.closest(textTarget)) hideImageTrigger();
    });
    doc.addEventListener('dragstart', event => {
      if (event.target.closest('.case-story')) event.preventDefault();
    });
    doc.addEventListener('mouseup', event => {
      if (!moving && !event.ctrlKey && !event.metaKey) captureTextSelection(doc);
    });
    doc.addEventListener('click', event => {
      if (event.target.closest('[data-editor-project-actions]')) return;
      if (moving) { event.preventDefault(); return; }
      const clicked = dividerAt(event) || event.target.closest('svg')?.parentElement || event.target;
      if (clicked.closest('video[data-editor-selected]')) return;
      event.preventDefault();
      if (!event.ctrlKey && !event.metaKey && captureTextSelection(doc)) return;
      const indicator = clicked.closest('.proof__indicator');
      if (indicator) {
        openRecommendations([...doc.querySelectorAll('.proof__indicator')].indexOf(indicator));
        return;
      }
      if (clicked.matches('[data-portfolio-copy-row]')) return;
      const item = event.ctrlKey || event.metaKey
        ? clicked.closest('.case-story :is(img, video, hr, h1, h2, h3, h4, h5, h6, p, blockquote, li, figcaption, a.portfolio-added)') || clicked
        : clicked;
      const key = address(item);
      if (!key || !resolve(baseTree, key)) return;
      const match = sectionsFor(page).findLast(([selector]) => clicked.closest(selector));
      if (match) section = match[0];
      selectItem(key, false, event.ctrlKey || event.metaKey);
    }, true);
  });

  function bindProjectCards(doc) {
    if (page !== 'index.html') return;
    const cards = [...doc.querySelectorAll('#section-4 .showcase__card')];
    const style = doc.createElement('style');
    style.textContent = [
      '.showcase__card:has(>[data-editor-project-actions]){position:relative}',
      '[data-editor-project-actions]{position:absolute;inset:12px 12px auto auto;z-index:5;display:flex;gap:4px;padding:4px;border-radius:10px;background:#24242c;opacity:0;pointer-events:none}',
      '.showcase__card:is(:hover,:focus-within)>[data-editor-project-actions],[data-editor-project-actions][data-hidden]{opacity:1;pointer-events:auto}',
      '[data-editor-project-actions] button{display:grid;place-items:center;width:36px;height:36px;border:0;border-radius:6px;background:transparent;color:#fff;cursor:pointer}',
      '[data-editor-project-actions] button:is(:hover,:focus-visible),[data-editor-project-actions] button[aria-pressed="true"]{background:#40303d;color:#ff5184}',
      '[data-editor-project-actions] button:disabled{opacity:.4;cursor:default}',
      '@media(hover:none){[data-editor-project-actions]{opacity:1;pointer-events:auto}}',
    ].join('');
    doc.head.append(style);
    const icons = {
      eye: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
      hidden: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><path d="m3 3 18 18"/>',
      copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
      up: '<path d="M12 20V4m-6 6 6-6 6 6"/>',
      down: '<path d="M12 4v16m-6-6 6 6 6-6"/>',
    };
    cards.forEach((card, index) => {
      const key = address(card);
      const toolbar = doc.createElement('div');
      toolbar.dataset.editorProjectActions = '';
      toolbar.setAttribute('role', 'group');
      toolbar.setAttribute('aria-label', 'Управление карточкой проекта');
      const hidden = card.hasAttribute('data-portfolio-project-hidden');
      toolbar.toggleAttribute('data-hidden', hidden);
      const action = (icon, label, handle, disabled = false) => {
        const control = doc.createElement('button');
        control.type = 'button';
        control.title = label;
        control.setAttribute('aria-label', label);
        control.disabled = disabled;
        control.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[icon] + '</svg>';
        control.addEventListener('click', event => {
          event.stopPropagation();
          if (!operation) handle();
        });
        toolbar.append(control);
        return control;
      };
      const eye = action(hidden ? 'hidden' : 'eye', hidden ? 'Показать карточку на сайте' : 'Скрыть карточку на сайте', () => {
        record();
        const edits = content.edits[page] ||= {};
        (edits[key] ||= {}).projectHidden = !hidden;
        card.toggleAttribute('data-portfolio-project-hidden', !hidden);
        toolbar.toggleAttribute('data-hidden', !hidden);
        eye.setAttribute('aria-pressed', String(!hidden));
        eye.title = !hidden ? 'Показать карточку на сайте' : 'Скрыть карточку на сайте';
        eye.setAttribute('aria-label', eye.title);
        eye.querySelector('svg').innerHTML = icons[!hidden ? 'hidden' : 'eye'];
        preview();
        status();
      });
      eye.setAttribute('aria-pressed', String(hidden));
      action('copy', 'Копировать карточку в конец списка', () => copySelected(key));
      const move = direction => {
        const order = cards.map(address);
        const neighbor = index + direction;
        [order[index], order[neighbor]] = [order[neighbor], order[index]];
        record();
        const edits = content.edits[page] ||= {};
        (edits['["section-4"]'] ||= {}).projectOrder = order;
        choose(key, false);
        scrollToSelection = true;
        preview();
        status();
      };
      action('up', 'Переместить карточку выше', () => move(-1), index === 0);
      action('down', 'Переместить карточку ниже', () => move(1), index === cards.length - 1);
      card.append(toolbar);
    });
  }

  function button(label, handler, className) {
    const node = make('button', label, className);
    node.type = 'button';
    node.addEventListener('click', handler);
    return node;
  }

  function renderNavigation() {
    const sectionButtons = element('sections');
    const available = sectionsFor(page).filter(([selector]) => baseTree.querySelector(selector));
    const order = page === 'index.html' ? mainSections(baseTree, content.sectionOrder).map(node => '#' + node.id) : [];
    const labels = new Map(available);
    const fixed = available.filter(([selector]) => !order.includes(selector));
    sectionButtons.replaceChildren(...[...fixed, ...order.map(selector => [selector, labels.get(selector)])].map(([selector, label]) => {
      const control = button(label, () => {
        section = selector;
        if (selector === '#patent-popup') tab = 'content';
        const node = baseTree.querySelector(section);
        choose(address(node), true);
      });
      if (mode === 'element' && section === selector) control.setAttribute('aria-current', 'true');
      if (!order.includes(selector)) return control;
      const row = make('div', '', 'section-order-row');
      const handle = button('⠿', () => {});
      handle.className = 'section-order-handle';
      handle.draggable = true;
      handle.title = 'Перетащить. С клавиатуры Alt + ↑ или ↓';
      handle.setAttribute('aria-label', 'Переместить раздел «' + label + '»');
      handle.setAttribute('aria-keyshortcuts', 'Alt+ArrowUp Alt+ArrowDown');
      const move = (from, to, focus = false) => {
        if (operation || from === to) return;
        const next = order.map(id => id === from ? to : id === to ? from : id);
        record();
        content.sectionOrder = next.map(id => id.slice(1));
        renderNavigation();
        if (focus) element('sections').querySelectorAll('.section-order-handle')[next.indexOf(from)]?.focus();
        changed();
        void runOperation(saveSectionOrder, 'Сохраняю порядок разделов…');
      };
      handle.addEventListener('keydown', event => {
        if (!event.altKey || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        const down = event.key === 'ArrowDown';
        const target = order[order.indexOf(selector) + (down ? 1 : -1)];
        if (target) move(selector, target, true);
      });
      handle.addEventListener('dragstart', event => {
        draggedSection = selector;
        event.dataTransfer.setData('text/plain', selector);
        event.dataTransfer.effectAllowed = 'move';
      });
      const clearDrop = () => {
        draggedSection = '';
        sectionButtons.querySelectorAll('[data-drop]').forEach(node => node.removeAttribute('data-drop'));
      };
      handle.addEventListener('dragend', clearDrop);
      row.addEventListener('dragover', event => {
        if (!draggedSection || draggedSection === selector) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        row.setAttribute('data-drop', '');
      });
      row.addEventListener('dragleave', event => {
        if (!row.contains(event.relatedTarget)) row.removeAttribute('data-drop');
      });
      row.addEventListener('drop', event => {
        if (!draggedSection) return;
        event.preventDefault();
        const from = draggedSection;
        clearDrop();
        move(from, selector);
      });
      row.append(handle, control);
      return row;
    }));
    if (page === 'index.html') {
      const reviews = button('Рекомендации 1–3', () => openRecommendations(recommendation));
      if (mode === 'recommendations') reviews.setAttribute('aria-current', 'true');
      sectionButtons.append(reviews);
    }
    element('global').setAttribute('aria-current', String(mode === 'global'));
    renderItems();
  }

  function renderItems() {
    const root = baseTree?.querySelector(section);
    const list = element('elements');
    list.replaceChildren();
    if (!root || mode === 'recommendations') return;
    const term = element('search').value.trim().toLowerCase();
    const branches = new Map();
    for (const node of [root, ...root.querySelectorAll('*')]) {
      if (node.matches('br, path, svg *, canvas, template, script, noscript, picture, use, line, [data-portfolio-copy-row]') ||
          (node !== root && sectionsFor(page).some(([selector]) => selector !== section &&
            node.closest(selector) && root.contains(node.closest(selector))))) continue;
      const key = address(node);
      if (!key) continue;
      const title = titleFor(resolve(frame.contentDocument || baseTree, key) || node) +
        (content.edits[page]?.[key]?.removed ? ' (удалено)' : '');
      const groupContent = branches.get(node.parentElement?.closest('.portfolio-group'));
      const parent = groupContent || list;
      if (node.matches('.portfolio-group')) {
        const branch = make('details', '', 'case-group-tree');
        branch.open = Boolean(term) || !collapsedGroups.has(key);
        branch.addEventListener('toggle', () => {
          if (term) return;
          if (branch.open) collapsedGroups.delete(key);
          else collapsedGroups.add(key);
        });
        const summary = make('summary', title);
        const groupButton = button('⚙', event => {
          event.preventDefault();
          choose(key, true);
        }, 'case-group-settings');
        groupButton.title = 'Настройки группы';
        groupButton.setAttribute('aria-label', groupButton.title);
        const childrenList = make('div', '', 'case-group-children');
        if (key === chosen) groupButton.setAttribute('aria-current', 'true');
        summary.append(groupButton);
        branch.append(summary, childrenList);
        parent.append(branch);
        branches.set(node, childrenList);
        continue;
      }
      if (term && !title.toLowerCase().includes(term)) continue;
      const control = button(title, event => selectItem(key, true, event.ctrlKey || event.metaKey));
      control.title = title;
      if (mode === 'element' && (selection.size ? selection.has(key) : key === chosen)) control.setAttribute('aria-current', 'true');
      parent.append(control);
    }
  }

  function selectItem(key, scroll, multi) {
    const item = resolve(baseTree, key);
    if (!multi || !item?.matches('.case-story *') || item.matches('.portfolio-group')) return choose(key, scroll);
    textFragment = undefined;
    frame.contentDocument?.getSelection()?.removeAllRanges();
    if (selection.has(key)) selection.delete(key);
    else selection.add(key);
    chosen = selection.has(key) ? key : [...selection].at(-1) || '';
    mode = 'element';
    section = '.case-story';
    moving = false;
    renderNavigation();
    renderInspector();
    selectedFrame(scroll);
  }

  function choose(key, scroll) {
    selection.clear();
    textFragment = undefined;
    frame.contentDocument?.getSelection()?.removeAllRanges();
    const wasRecommendations = mode === 'recommendations';
    if (mode !== 'element') tab = 'content';
    moving = false;
    mode = 'element';
    chosen = key;
    if (tab === 'content' && resolve(baseTree, key)?.matches('img, video, source')) tab = 'media';
    element('editor-message').textContent = '';
    renderNavigation();
    renderInspector();
    selectedFrame(scroll);
    if (wasRecommendations) preview();
  }

  function changed() {
    status();
    clearTimeout(previewTimer);
    previewTimer = setTimeout(preview, 160);
  }

  function record(group = false) {
    const active = group && document.activeElement?.matches('textarea, input') ? document.activeElement : null;
    if (active && undoInput === active) return;
    undoInput = active;
    history.push(structuredClone(content));
    if (history.length > 10) history.shift();
  }

  async function undo() {
    if (operation || !history.length) return;
    const currentPage = page;
    const currentSelection = chosen;
    const currentSection = section;
    const currentMode = mode;
    const currentOrder = JSON.stringify(content.sectionOrder);
    const currentCaseOrders = content.caseOrder || {};
    content = history.pop();
    undoInput = null;
    const nextPage = pages.includes(currentPage) || Object.hasOwn(content.cases || {}, currentPage) ? currentPage : pages[0];
    await openPage(nextPage);
    if (currentPage === nextPage && resolve(baseTree, currentSelection)) {
      section = currentSection;
      choose(currentSelection, false);
    }
    if (currentMode === 'global') element('global').click();
    if (currentMode === 'recommendations' && page === 'index.html') openRecommendations(recommendation, false);
    if (JSON.stringify(content.sectionOrder) !== currentOrder) {
      await runOperation(saveSectionOrder, 'Сохраняю порядок разделов…');
    }
    for (const targetPage of new Set([...Object.keys(currentCaseOrders), ...Object.keys(content.caseOrder || {})])) {
      const order = content.caseOrder?.[targetPage];
      if (JSON.stringify(order) !== JSON.stringify(currentCaseOrders[targetPage])) {
        await runOperation(() => saveCaseOrder(targetPage, order), 'Сохраняю порядок блоков…');
      }
    }
    status('Действие отменено');
  }

  function updateEdit(group, name, value, targetPage = page, key = chosen, targetDevice = device, remember = true) {
    const media = group === 'attrs' && ['background', 'src', 'poster', 'width', 'height'].includes(name);
    const scoped = group === 'style' || media;
    if (media && projectMedia(resolve(baseTree, key), targetPage)) targetDevice = 'desktop';
    let store = scoped ? profile(targetDevice)?.edits : content.edits;
    if (store?.[targetPage]?.[key]?.[group]?.[name] === value) return;
    if (remember) record(true);
    if (!store) store = profile(targetDevice, true).edits;
    const edits = store[targetPage] ||= {};
    const edit = edits[key] ||= {};
    const values = edit[group] ||= {};
    if (value === undefined) delete values[name];
    else values[name] = value;
    if (!Object.keys(values).length) delete edit[group];
    if (!Object.keys(edit).length) delete edits[key];
    if (!Object.keys(edits).length) delete store[targetPage];
    changed();
  }

  function field(parent, label, options = {}) {
    const { value = '', placeholder = '', onInput, multiline = false, name, color = false, event = 'input' } = options;
    const row = make('div', '', 'field-row');
    const wrapper = make('label', label);
    const input = make(multiline ? 'textarea' : 'input');
    input.value = value;
    input.placeholder = placeholder;
    if (name) input.name = name;
    if (onInput) input.addEventListener(event, () => onInput(input.value));
    wrapper.append(input);
    row.append(wrapper);
    if (color) {
      const swatch = make('input', '', 'swatch');
      swatch.type = 'color';
      swatch.setAttribute('aria-label', label + ' · палитра');
      swatch.value = toHex(value || placeholder);
      swatch.addEventListener('input', () => {
        input.value = swatch.value;
        onInput(input.value);
      });
      input.addEventListener('input', () => { swatch.value = toHex(input.value || input.placeholder); });
      row.append(swatch);
    }
    parent.append(row);
    return input;
  }

  const colorCanvas = document.createElement('canvas').getContext('2d');
  function toHex(value) {
    colorCanvas.fillStyle = '#000000';
    colorCanvas.fillStyle = value || '#000000';
    const result = colorCanvas.fillStyle;
    if (result.startsWith('#')) return result.slice(0, 7);
    return '#' + (result.match(/\d+/g) || [0, 0, 0]).slice(0, 3).map(part => Number(part).toString(16).padStart(2, '0')).join('');
  }

  function select(parent, label, options) {
    const wrapper = make('label', label);
    const control = make('select');
    control.append(...options.map(([value, title]) => {
      const option = make('option', title);
      option.value = value;
      return option;
    }));
    wrapper.append(control);
    parent.append(wrapper);
    return control;
  }

  const caseAddDialog = element('case-add-dialog');
  const caseAddForm = element('case-add-form');
  const caseAddFields = element('case-add-fields');
  const caseAddMessage = element('case-add-message');
  const caseAddSave = element('case-add-save');
  const caseBlockTypes = {
    img: ['Картинка', '.jpg,.jpeg,.png,.webp,.avif,.gif'],
    video: ['Видео', '.mp4,.webm'],
    gif: ['GIF', '.gif'],
    lottie: ['Lottie', '.json,.lottie'],
  };
  const caseTextProperties = [
    ['font-family', 'Шрифт'], ['font-size', 'Кегль'], ['font-weight', 'Насыщенность'],
    ['line-height', 'Межстрочный интервал'], ['letter-spacing', 'Межбуквенный интервал'],
    ['text-align', 'Выравнивание'], ['font-style', 'Начертание', ['normal', 'italic']],
    ['text-decoration-line', 'Подчёркивание', ['none', 'underline', 'line-through']],
    ['color', 'Цвет текста'], ['background-color', 'Цвет фона'],
  ];

  function openCaseAdd(kind) {
    if (operation || !baseTree.querySelector('.case-story')) return;
    caseAddForm.dataset.kind = kind;
    caseAddFields.replaceChildren();
    caseAddMessage.textContent = '';
    caseBlockFile = undefined;
    element('case-add-title').textContent = kind === 'text' ? 'Text Editor' : kind === 'animation' ? 'Добавить GIF / Lottie' : 'Добавить: ' + caseBlockTypes[kind][0];
    if (kind === 'text') {
      field(caseAddFields, 'Текст', { name: 'text', multiline: true }).required = true;
      const format = make('div', '', 'case-add-format');
      caseAddFields.append(format);
      for (const [property, label, values = typographyOptions[property]] of caseTextProperties) {
        const input = field(format, label, { name: property });
        if (!values) continue;
        const list = make('datalist');
        list.id = 'case-add-options-' + property;
        for (const value of values) {
          const option = make('option');
          option.value = value;
          list.append(option);
        }
        input.setAttribute('list', list.id);
        format.append(list);
      }
    } else {
      const format = kind === 'animation' && select(caseAddFields, 'Формат', [['gif', 'GIF'], ['lottie', 'Lottie']]);
      if (format) format.name = 'format';
      const drop = make('div', '', 'case-add-drop');
      const label = make('label', 'Выберите файл или перетащите его сюда');
      const file = make('input');
      file.type = 'file';
      const chooseFile = selected => {
        const type = format ? format.value : kind;
        const extension = selected?.name.match(/\.[^.]+$/)?.[0].toLowerCase();
        caseBlockFile = selected && caseBlockTypes[type][1].split(',').includes(extension) ? selected : undefined;
        caseAddMessage.textContent = caseBlockFile?.name || (selected ? 'Выберите файл нужного формата.' : '');
        caseAddSave.disabled = !caseBlockFile;
      };
      const refreshAccept = () => {
        file.accept = caseBlockTypes[format ? format.value : kind][1];
        file.value = '';
        chooseFile();
      };
      file.addEventListener('change', () => chooseFile(file.files[0]));
      format && format.addEventListener('change', refreshAccept);
      drop.addEventListener('dragover', event => { event.preventDefault(); drop.dataset.dragging = ''; });
      drop.addEventListener('dragleave', () => delete drop.dataset.dragging);
      drop.addEventListener('drop', event => {
        event.preventDefault();
        delete drop.dataset.dragging;
        chooseFile(event.dataTransfer.files[0]);
      });
      label.append(file);
      drop.append(label);
      caseAddFields.append(drop);
      if (kind !== 'video') field(caseAddFields, 'Описание изображения или анимации', { name: 'alt' });
      refreshAccept();
    }
    caseAddSave.disabled = kind !== 'text';
    caseAddDialog.showModal();
  }

  caseToolbar.querySelectorAll('[data-case-add]').forEach(control => {
    control.addEventListener('click', () => openCaseAdd(control.dataset.caseAdd));
  });
  element('add-case-divider').addEventListener('click', () => {
    if (operation) return;
    const story = baseTree.querySelector('.case-story');
    if (!story) return;
    let target = resolve(baseTree, chosen);
    if (target?.matches('.portfolio-group')) target = target.lastElementChild;
    const reference = target?.closest('ul, ol, dl, figure, table') || target;
    const after = reference && reference !== story && story.contains(reference);
    const id = 'portfolio-' + randomId();
    record();
    content.blocks.push({ id, page, type: 'divider', anchor: address(after ? reference : story), position: after ? 'after' : 'end' });
    if (after) groupMemberAfter(address(reference), JSON.stringify([id]));
    revealAddedBlock(id);
  });
  element('case-add-close').addEventListener('click', () => { if (!operation) caseAddDialog.close(); });
  caseAddDialog.addEventListener('cancel', event => { if (operation) event.preventDefault(); });
  caseAddForm.addEventListener('submit', async event => {
    event.preventDefault();
    const kind = caseAddForm.dataset.kind;
    if (operation || (kind !== 'text' && !caseBlockFile)) return;
    const values = new FormData(caseAddForm);
    const type = kind === 'animation' ? values.get('format') : kind;
    const story = baseTree.querySelector('.case-story');
    if (!story) return;
    const id = 'portfolio-' + randomId();
    const block = { id, page, type: type === 'gif' ? 'img' : type, anchor: address(story), position: 'end' };
    const styles = {};
    if (type === 'text') {
      block.text = values.get('text').trim();
      if (!block.text) { caseAddMessage.textContent = 'Введите текст.'; return; }
      for (const [property, label] of caseTextProperties) {
        let value = values.get(property).trim();
        if (!value) continue;
        if (['font-size', 'letter-spacing'].includes(property) && /^-?\d+(\.\d+)?$/.test(value)) value += 'px';
        if (!CSS.supports(property, value)) {
          caseAddMessage.textContent = 'Проверьте поле «' + label + '».';
          return;
        }
        styles[property] = value;
      }
    }
    operation = true;
    caseAddSave.disabled = true;
    caseAddMessage.textContent = 'Сохраняю…';
    status();
    try {
      if (type !== 'text') {
        const file = caseBlockFile;
        if (block.type === 'img') Object.assign(block, await imageFileDimensions(file));
        const uploaded = await api('upload?name=' + encodeURIComponent(file.name), file, true);
        block.src = uploaded.src;
        block.alt = values.get('alt')?.trim() || '';
      }
      const addBlock = draft => {
        draft.blocks.push(block);
        if (Object.keys(styles).length) (draft.edits[block.page] ||= {})[JSON.stringify([id])] = { style: styles };
      };
      const snapshot = savedSnapshotForPage(block.page);
      addBlock(snapshot);
      ({ revision } = await api('content', { revision, content: snapshot }));
      saved = JSON.stringify(snapshot);
      record();
      addBlock(content);
      caseAddDialog.close();
      if (page === block.page) {
        section = '.case-story';
        tab = 'content';
        rebuildTree();
        choose(JSON.stringify([id]), false);
        scrollToSelection = true;
        preview();
      }
    } catch (error) {
      caseAddMessage.textContent = error.message;
    } finally {
      operation = false;
      caseAddSave.disabled = false;
      status();
    }
  });

  function group(parent, label) {
    const section = make('section', '', 'form-group');
    section.append(make('h3', label));
    parent.append(section);
    return section;
  }

  function uploadField(parent, label, accept, onUpload, message = element('editor-message')) {
    const wrapper = make('label', label);
    const control = make('input');
    control.type = 'file';
    control.accept = accept;
    control.addEventListener('change', async () => {
      const file = control.files[0];
      if (!file) return;
      control.disabled = true;
      message.textContent = 'Загружаю файл…';
      try {
        const media = await api('upload?name=' + encodeURIComponent(file.name), file, true);
        const result = await onUpload(media, file);
        if (result !== true) message.textContent = 'Файл загружен. Сохраните правки, чтобы использовать его на сайте.';
      } catch (error) {
        if (error.status === 401) errorNotice(error);
        else message.textContent = error.message;
      } finally {
        control.value = '';
        control.disabled = false;
      }
    });
    wrapper.append(control);
    parent.append(wrapper);
  }

  function linkField(parent, label, name, original, existing, key, accept) {
    const targetPage = page;
    const targetDevice = device;
    if (accept && projectMedia(resolve(baseTree, key), targetPage)) {
      existing = content.variants?.desktop?.edits?.[targetPage]?.[key]?.attrs?.[name] ?? content.edits?.[targetPage]?.[key]?.attrs?.[name];
    }
    const sizedImage = name === 'src' && caseImage(resolve(baseTree, key));
    const publishImageURL = accept === 'image/*' && window.PortfolioGitHub;
    const setter = (value, dimensions) => {
      updateEdit('attrs', name, value.trim() || undefined, targetPage, key, targetDevice);
      if (sizedImage) {
        for (const property of ['width', 'height']) {
          updateEdit('attrs', property, dimensions?.[property], targetPage, key, targetDevice, false);
        }
      }
    };
    const input = field(parent, label, { value: existing, placeholder: original || 'https://…', onInput: value => {
      const valid = !value.trim() || url(value, name === 'href');
      input.setCustomValidity(valid ? '' : 'Проверьте адрес.');
      if (valid && !publishImageURL) setter(value);
    } });
    input.addEventListener('change', () => {
      if (!input.reportValidity() || !publishImageURL) return;
      const src = input.value.trim();
      if (src === (existing || '')) return;
      void runOperation(async () => {
        let dimensions;
        if (src) {
          const image = new Image();
          image.src = publishImageURL.mediaURL(src);
          await image.decode();
          if (sizedImage) dimensions = { width: String(image.naturalWidth), height: String(image.naturalHeight) };
        }
        await replaceUploadedImage({ src }, dimensions, { key, kind: name, fullWidth: sizedImage, targetPage, targetDevice });
      }, 'Сохраняю изображение…');
    });
    if (accept) uploadField(parent, name === 'src' ? 'Заменить файл' : 'Загрузить файл', accept, async (media, file) => {
      if (media.video !== accept.startsWith('video/')) throw new Error('Выберите файл подходящего типа.');
      if (accept === 'image/*') {
        if (operation) throw new Error('Дождитесь завершения текущего действия.');
        operation = true;
        status('Сохраняю изображение…');
        try {
          const result = await replaceUploadedImage(media, await imageFileDimensions(file), { key, kind: name, fullWidth: sizedImage, targetPage, targetDevice });
          if (!window.PortfolioGitHub) element('editor-message').textContent = result;
          return true;
        } finally {
          operation = false;
          status();
        }
      }
      input.value = media.src;
      setter(media.src, sizedImage ? await imageFileDimensions(file) : undefined);
    });
  }

  function contentFields(node, edit) {
    const slots = textSlots(node);
    slots.forEach((slot, index) => field(fields, slots.length === 1 ? 'Текст' : 'Фрагмент текста ' + (index + 1), {
      multiline: true, value: edit.text?.[index] ?? slot.data.trim(),
      onInput: value => updateEdit('text', index, value === slot.data.trim() ? undefined : value),
    }));
    if (canLink(node)) linkField(fields, 'Адрес ссылки', 'href', node.getAttribute('href'), edit.attrs?.href, chosen);
    if (node.matches('img')) field(fields, 'Описание изображения', {
      value: edit.attrs?.alt ?? node.getAttribute('alt') ?? '',
      onInput: value => updateEdit('attrs', 'alt', value),
    });
    field(fields, 'Доступное название', {
      value: edit.attrs?.['aria-label'] ?? '', placeholder: node.getAttribute('aria-label') || '',
      onInput: value => updateEdit('attrs', 'aria-label', value || undefined),
    });
    if (!slots.length) fields.prepend(make('p', 'Чтобы править текст внутри блока, выберите нужный элемент в списке или на странице.', 'field-note'));
  }

  function styleFields(styleGroups, edit, container = fields, compact = false) {
    const target = resolve(frame.contentDocument || baseTree, chosen);
    const computed = target?.isConnected && frame.contentWindow?.getComputedStyle(target);
    for (const [name, properties] of styleGroups) {
      const area = group(container, name);
      const grid = compact ? make('div', '', 'layout-sides') : area;
      if (compact) area.append(grid);
      for (const [property, label, color] of properties) {
        const share = property === 'width' && target?.matches('.hero-focus-segment');
        const input = field(grid, label, {
          value: edit.style?.[property] || '',
          placeholder: share ? target.style.width : computed?.getPropertyValue(property),
          color,
          event: property === 'line-height' ? 'change' : 'input',
          onInput: value => {
            let next = value.trim();
            if (next && /^-?\d+(\.\d+)?$/.test(next) && /^(font-size|letter-spacing|padding-|margin-|gap|border-(width|radius)|(?:(?:min|max)-)?(?:width|height))/.test(property)) next += 'px';
            if (property === 'line-height') {
              next = next.replace(/^(\d+),(\d+)$/, '$1.$2');
              if (/^\d+(\.\d+)?$/.test(next) && Number(next) >= 4) next += 'px';
            }
            input.setCustomValidity(next && !CSS.supports(property, next) ? 'Проверьте значение.' : '');
            if (input.validity.valid) {
              if (property === 'line-height') input.value = next;
              updateEdit('style', property, next || undefined);
            }
          },
        });
        input.classList.add('current-style');
        input.dataset.styleProperty = property;
        if (computed) input.title = 'На предпросмотре: ' + computed.getPropertyValue(property);
        input.addEventListener('change', () => input.reportValidity());
        const choices = typographyOptions[property];
        if (choices) {
          const list = make('datalist');
          list.id = 'style-options-' + property;
          for (const value of choices) {
            const option = make('option');
            option.value = value;
            list.append(option);
          }
          input.setAttribute('list', list.id);
          area.append(list);
        }
      }
    }
  }

  function designFields(node, edit) {
    fields.append(make('p', 'Выберите значение из списка или введите своё. Для межстрочного интервала можно указать 36px или коэффициент 1,4. Пустое поле возвращает исходный стиль.', 'field-note'));
    styleFields(caseImage(node) ? groups.slice(0, -1) : groups, edit);
    linkField(fields, 'Фоновое изображение', 'background', '', edit.attrs?.background, chosen, 'image/*');
  }

  function mediaFields(node, edit) {
    const video = node.matches('video') || node.parentElement?.matches('video');
    const source = group(fields, video ? 'Видеофайл' : 'Изображение');
    linkField(source, video ? 'Адрес видео' : 'Адрес изображения', 'src',
      node.getAttribute('data-src') || node.getAttribute('src') || node.getAttribute('srcset'),
      edit.attrs?.src, chosen, video ? 'video/mp4,video/webm' : 'image/*');
    if (node.matches('video')) {
      linkField(source, 'Обложка видео', 'poster', node.getAttribute('poster'), edit.attrs?.poster, chosen, 'image/*');
    }
    if (node.matches('source')) return;
    if (caseImage(node)) {
      source.append(make('p', 'Изображение занимает всю ширину центральной колонки. Высота зависит от пропорций файла.', 'field-note'));
      styleFields([['Форма', [['border-radius', 'Скругление']]]], edit, fields, true);
      return;
    }
    source.append(button('На всю ширину блока', () => {
      record();
      updateEdit('style', 'width', '100%', page, chosen, device, false);
      updateEdit('style', 'max-width', '100%', page, chosen, device, false);
      renderInspector();
    }));
    styleFields(mediaGroups, edit, fields, true);
    const fit = select(fields, 'Как вписать в рамку', [
      ['', 'Исходное значение'], ['cover', 'Заполнить с обрезкой'], ['contain', 'Показать целиком'],
      ['fill', 'Растянуть'], ['none', 'Исходный размер'], ['scale-down', 'Уменьшить, если не помещается'],
    ]);
    fit.value = edit.style?.['object-fit'] || '';
    fit.addEventListener('change', () => updateEdit('style', 'object-fit', fit.value || undefined));
  }

  const axes = () => (profile(device)?.edits[page]?.[chosen]?.style?.translate?.match(/-?\d+/g) || ['0', '0']).map(Number);
  const movement = (x, y) => `${Math.round(x)}px ${Math.round(y)}px`;

  function moveElement(x, y) {
    updateEdit('style', 'translate', x || y ? movement(x, y) : undefined);
    const xField = element('layout-x');
    const yField = element('layout-y');
    if (xField) xField.value = Math.round(x);
    if (yField) yField.value = Math.round(y);
  }

  function layoutFields(edit, onlyOffset = false) {
    const area = group(fields, 'Смещение элемента');
    area.append(make('p', 'X сдвигает вправо или влево, Y — вниз или вверх. Смещение сохраняет место элемента в вёрстке.', 'field-note'));
    const grid = make('div', '', 'layout-axes');
    area.append(grid);
    const [originalX, originalY] = axes();
    const x = field(grid, 'X, px', { value: originalX });
    const y = field(grid, 'Y, px', { value: originalY });
    [[x, 'layout-x'], [y, 'layout-y']].forEach(([input, id]) => {
      input.id = id;
      input.type = 'number';
      input.step = '1';
      input.addEventListener('change', () => moveElement(Number(x.value), Number(y.value)));
    });
    const actions = make('div', '', 'layout-actions');
    for (const [arrow, dx, dy, label] of [
      ['←', -10, 0, 'Влево на 10 px'], ['↑', 0, -10, 'Вверх на 10 px'],
      ['↓', 0, 10, 'Вниз на 10 px'], ['→', 10, 0, 'Вправо на 10 px'],
    ]) {
      const nudge = button(arrow, () => moveElement(Number(x.value) + dx, Number(y.value) + dy));
      nudge.setAttribute('aria-label', label);
      actions.append(nudge);
    }
    actions.append(button('Сбросить X/Y', () => moveElement(0, 0)));
    area.append(actions);
    const drag = button(moving ? 'Закончить перемещение' : 'Перетащить в предпросмотре', () => {
      moving = !moving;
      selectedFrame(false);
      renderInspector();
    });
    drag.setAttribute('aria-pressed', String(moving));
    area.append(drag);
    if (!onlyOffset) styleFields(spacingGroups, edit, fields, true);
  }

  function bindDragging(doc) {
    let drag;
    doc.addEventListener('pointerdown', event => {
      const target = doc.querySelector('[data-editor-selected]');
      if (!moving || event.button !== 0 || !target?.contains(event.target)) return;
      event.preventDefault();
      clearTimeout(previewTimer);
      const [x, y] = axes();
      drag = { target, pointer: event.pointerId, startX: event.clientX, startY: event.clientY, x, y, nextX: x, nextY: y };
      target.setPointerCapture(event.pointerId);
    }, true);
    doc.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.pointer) return;
      drag.nextX = drag.x + event.clientX - drag.startX;
      drag.nextY = drag.y + event.clientY - drag.startY;
      drag.target.style.translate = movement(drag.nextX, drag.nextY);
    });
    const finish = event => {
      if (!drag || event.pointerId !== drag.pointer) return;
      if (moving) moveElement(drag.nextX, drag.nextY);
      drag = null;
    };
    doc.addEventListener('pointerup', finish);
    doc.addEventListener('pointercancel', finish);
  }

  function globalFields() {
    fields.append(make('p', 'Палитра, шрифты и размеры для всей выбранной версии. Для отдельной плашки выберите элемент в предпросмотре.', 'field-note'));
    const search = field(fields, 'Найти настройку', { placeholder: 'Например, color или gap' });
    const list = make('div', '', 'form-fields');
    fields.append(list);
    const render = () => {
      list.replaceChildren();
      const query = search.value.toLowerCase().trim();
      for (const [name, baseline] of tokens) {
        if (query && !name.includes(query)) continue;
        field(list, name.slice(2), {
          value: profile(device)?.tokens[name] || '', placeholder: baseline,
          color: CSS.supports('color', baseline) && !baseline.startsWith('var('),
          onInput: value => {
            if ((profile(device)?.tokens[name] || '') === value.trim()) return;
            record(true);
            if (value.trim()) profile(device, true).tokens[name] = value.trim();
            else if (profile(device)) delete profile(device).tokens[name];
            changed();
          },
        });
      }
    };
    search.addEventListener('input', render);
    render();
  }

  function addFields(node) {
    const form = make('form', '', 'form-fields');
    const type = select(form, 'Что добавить', Object.entries(typeNames).filter(([value]) =>
      (value !== 'project' || page === 'index.html') && (value !== 'divider' || node.closest('.case-story'))));
    type.value = openBlockType;
    if (!type.value) type.value = 'text';
    const options = make('div', '', 'form-fields');
    form.append(options);
    const add = make('button', 'Добавить', 'primary');
    add.type = 'submit';
    form.append(add);
    fields.append(form);
    let selectedUpload;
    const rebuild = () => {
      openBlockType = type.value;
      selectedUpload = null;
      options.replaceChildren();
      const project = type.value === 'project';
      const hasMedia = project || ['img', 'video'].includes(type.value);
      if (project) {
        field(options, 'Название проекта', { name: 'title' }).required = true;
        field(options, 'Категория', { name: 'tag' });
      }
      if (type.value === 'card') field(options, 'Заголовок плашки', { name: 'title' }).required = true;
      if (['project', 'card', 'text', 'heading', 'link'].includes(type.value)) {
        const input = field(options, project || type.value === 'card' ? 'Описание' : 'Текст', {
          name: 'text', multiline: !['heading', 'link'].includes(type.value),
        });
        input.required = !['project', 'card'].includes(type.value);
      }
      if (hasMedia) {
        if (project) select(options, 'Обложка', [['img', 'Изображение'], ['video', 'Видео']]).name = 'mediaType';
        const source = field(options, 'Адрес файла', { name: 'src', placeholder: 'https://… или загрузите файл' });
        source.required = !project;
        uploadField(options, 'Загрузить файл', project ? 'image/*,video/mp4,video/webm' :
          type.value === 'video' ? 'video/mp4,video/webm' : 'image/*', media => {
          source.value = media.src;
          selectedUpload = media;
          if (form.elements.mediaType) form.elements.mediaType.value = media.video ? 'video' : 'img';
        });
        if (type.value !== 'video') field(options, 'Описание изображения', { name: 'alt' });
      }
      if (project || type.value === 'link') {
        field(options, project ? 'Ссылка на детали проекта' : 'Адрес ссылки', { name: 'href', placeholder: 'https://…' }).required = !project;
        if (project) {
          field(options, 'Подпись кнопки', { name: 'button', placeholder: 'Детали проекта' });
          for (let index = 1; index <= 3; index++) {
            const matches = group(options, 'Показатель ' + index);
            field(matches, 'Значение', { name: 'value' + index, placeholder: '↓ 30%' });
            field(matches, 'Подпись', { name: 'label' + index });
          }
        }
      }
      if (!project) {
        const positions = [['after', 'После элемента'], ['before', 'Перед элементом']];
        if (node.matches('section, article, main, div, aside, header, figure, li, dialog, nav')) {
          positions.unshift(['end', 'В конец блока'], ['start', 'В начало блока']);
        }
        select(options, 'Расположение', positions).name = 'position';
      }
    };
    type.addEventListener('change', rebuild);
    rebuild();
    form.addEventListener('submit', event => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      const values = Object.fromEntries(Object.entries(data).map(([key, value]) => [key, value.trim()]));
      if ((values.src && !url(values.src)) || (values.href && !url(values.href, true))) {
        element('editor-message').textContent = 'Проверьте адрес файла или ссылки.';
        return;
      }
      const project = type.value === 'project';
      const video = project ? values.mediaType === 'video' : type.value === 'video';
      if (selectedUpload && selectedUpload.src === values.src && selectedUpload.video !== video) {
        element('editor-message').textContent = 'Выберите файл нужного типа.';
        return;
      }
      const id = 'portfolio-' + randomId();
      const metrics = [1, 2, 3].map(index => ({ label: values['label' + index], value: values['value' + index] }))
        .filter(metric => metric.label && metric.value);
      const { title, text, tag, src, alt, href, button: label } = values;
      record();
      content.blocks.push({ id, page, type: type.value, anchor: project ? address(baseTree.querySelector('.showcase__list')) : chosen,
        position: project ? 'end' : values.position, title, text, tag, src, alt, href, button: label, video, metrics });
      if (project) section = '#section-4';
      tab = 'content';
      rebuildTree();
      choose(JSON.stringify([id]), false);
      scrollToSelection = true;
      preview();
      status();
    });
  }

  function renderInspector() {
    fields.replaceChildren();
    const node = resolve(baseTree, chosen);
    const global = mode === 'global';
    const media = node?.matches('img, video, source');
    const reviewing = mode === 'recommendations';
    const activeGroup = node?.matches('.portfolio-group') && groupsForPage().find(item => item.id === node.id);
    const multiple = selection.size > 1;
    if (tab === 'media' && !media && !global) tab = 'content';
    const scoped = global || ['style', 'layout', 'media'].includes(tab);
    const scope = element('device-scope');
    scope.toggleAttribute('data-specific', scoped && !reviewing);
    scope.textContent = scoped && !reviewing
      ? (device === 'mobile' ? 'Только мобильная версия · до 768 px' : 'Только десктопная версия · от 769 px')
      : 'Общее содержимое обеих версий';
    element('selected').textContent = textFragment ? 'Выделенный текст' : multiple ? `Выбрано элементов: ${selection.size}` : reviewing ? 'Рекомендации' : global ? 'Общие стили' : titleFor(node);
    for (const control of document.querySelectorAll('[data-tab]')) {
      control.hidden = Boolean(textFragment) || multiple || Boolean(activeGroup) || reviewing || global || (control.dataset.tab === 'media' && !media);
      control.setAttribute('aria-pressed', String(control.dataset.tab === tab));
    }
    if (textFragment) {
      scope.textContent = 'Только выделенный фрагмент · обе версии';
      fragmentFields();
      return;
    }
    if (multiple) {
      const control = button('▣ Сгруппировать', groupSelection, 'primary');
      control.setAttribute('aria-label', 'Сгруппировать');
      fields.append(control);
      return;
    }
    if (activeGroup) {
      scope.textContent = 'Общий отступ для обеих версий';
      const gap = field(fields, 'Отступ между элементами, px', {
        value: String(activeGroup.gap), event: 'change', onInput: value => {
          const next = Number(value);
          if (!value.trim() || !Number.isFinite(next) || next < 0 || next === activeGroup.gap) return;
          record();
          activeGroup.gap = next;
          changed();
        },
      });
      gap.type = 'number';
      gap.min = '0';
      gap.step = 'any';
      fields.append(button('Разгруппировать', () => {
        record();
        content.caseGroups[page] = groupsForPage().filter(item => item.id !== activeGroup.id);
        if (!content.caseGroups[page].length) delete content.caseGroups[page];
        rebuildTree();
        choose(activeGroup.members[0], false);
        changed();
      }));
      return;
    }
    if (reviewing) return recommendationFields();
    if (global) return globalFields();
    if (!node) return;
    fields.append(button('Копировать', () => copySelected()));
    if (page === 'index.html' && section === '#section-4' && tab === 'add') {
      fields.append(button('Создать кейс со своей страницей', () => openCaseForm(), 'primary'));
    }
    const store = scoped ? profile(device)?.edits : content.edits;
    const edit = store?.[page]?.[chosen] || {};
    if (tab === 'style') designFields(node, edit);
    else if (tab === 'layout' && node.matches('.hero-focus-segment')) fields.append(make('p', 'Интервалы между сегментами распределяются внутри полосы.', 'field-note'));
    else if (tab === 'layout' && node.parentElement.matches('.portfolio-group')) fields.append(make('p', 'Отступы между элементами задаются в настройках группы.', 'field-note'));
    else if (tab === 'layout') layoutFields(edit, caseImage(node));
    else if (tab === 'media') mediaFields(node, edit);
    else if (tab === 'add') addFields(node);
    else contentFields(node, edit);
    if (Object.keys(edit).some(key => key !== 'removed') && tab !== 'add') {
      const resetLabel = scoped ? 'Сбросить правки этой версии' : 'Сбросить правки содержимого';
      fields.append(button(resetLabel, () => {
        record();
        if (edit.removed) store[page][chosen] = { removed: true };
        else delete store[page][chosen];
        if (!Object.keys(store[page]).length) delete store[page];
        renderInspector();
        changed();
      }));
    }
    if (tab !== 'add') {
      const removed = content.edits[page]?.[chosen]?.removed;
      fields.append(button(removed ? 'Восстановить элемент' : 'Удалить элемент в обеих версиях', () => {
        record();
        setRemoval(content, page, chosen, !removed);
        renderInspector();
        changed();
      }, removed ? '' : 'danger'));
    }
  }

  function fragmentFields() {
    const key = chosen;
    const { start, end, quote } = textFragment;
    const rangeKey = start + ':' + end;
    const savedStyle = () => content.edits[page]?.[key]?.fragments?.[rangeKey]?.style || {};
    fields.append(make('p', quote.slice(0, 160), 'field-note'));
    const properties = [
      ['font-family', 'Шрифт'], ['font-size', 'Кегль'], ['font-weight', 'Насыщенность'],
      ['font-style', 'Начертание'], ['text-decoration-line', 'Подчёркивание'],
      ['letter-spacing', 'Межбуквенный интервал'], ['color', 'Цвет', true], ['background-color', 'Фон', true],
    ];
    const node = resolve(frame.contentDocument, key);
    const computed = node && frame.contentWindow.getComputedStyle(node);
    for (const [property, label, color] of properties) {
      const input = field(fields, label, {
        value: savedStyle()[property] || '', placeholder: computed?.getPropertyValue(property), color, event: 'change',
        onInput: value => {
          let next = value.trim();
          if (next && ['font-size', 'letter-spacing'].includes(property) && /^-?\d+(\.\d+)?$/.test(next)) next += 'px';
          input.setCustomValidity(next && !CSS.supports(property, next) ? 'Проверьте значение.' : '');
          if (!input.reportValidity()) return;
          const styles = { ...savedStyle() };
          if (next) styles[property] = next;
          else delete styles[property];
          updateEdit('fragments', rangeKey, Object.keys(styles).length ? { start, end, quote, style: styles } : undefined, page, key);
        },
      });
      const examples = { 'font-style': ['normal', 'italic'], 'text-decoration-line': ['none', 'underline', 'line-through'] };
      const values = typographyOptions[property] || examples[property];
      if (values) {
        const options = make('datalist');
        options.id = 'fragment-' + property;
        for (const value of values) {
          const option = make('option');
          option.value = value;
          options.append(option);
        }
        input.setAttribute('list', options.id);
        fields.append(options);
      }
    }
    fields.append(button('Сбросить стиль фрагмента', () => {
      updateEdit('fragments', rangeKey, undefined, page, key);
      renderInspector();
    }), button('К настройкам блока', () => choose(key, false)));
  }

  function setRemoval(draft, targetPage, key, removed) {
    const edits = draft.edits[targetPage] ||= {};
    const item = edits[key] ||= {};
    if (removed) item.removed = true;
    else delete item.removed;
    if (!Object.keys(item).length) delete edits[key];
    if (!Object.keys(edits).length) delete draft.edits[targetPage];
  }

  function openRecommendations(index, scroll = true) {
    mode = 'recommendations';
    recommendation = index;
    moving = false;
    section = '#client-recommendations';
    scrollToSelection = scroll;
    renderNavigation();
    renderInspector();
    preview();
  }

  function recommendationFields() {
    const original = parse(sources.get(page));
    apply(original, page, { edits: content.edits });
    const reference = readRecommendation(original.querySelector('.proof__panel'));
    const list = make('div', '', 'layout-actions');
    for (let index = 0; index < 3; index++) {
      const control = button('Рекомендация ' + (index + 1), () => openRecommendations(index, false));
      control.setAttribute('aria-pressed', String(index === recommendation));
      list.append(control);
    }
    fields.append(list);
    const active = recommendation;
    for (const [name, label] of [['quote', 'Текст рекомендации'], ['author', 'Автор'], ['role', 'Должность и компания']]) {
      const current = content.recommendations?.[active]?.[name] ?? reference[name];
      field(fields, label, { value: current, multiline: name === 'quote', onInput: value => {
        if ((content.recommendations?.[active]?.[name] ?? reference[name]) === value) return;
        record(true);
        const slides = content.recommendations ||= [{}, {}, {}];
        if (value === reference[name]) delete slides[active][name];
        else slides[active][name] = value;
        changed();
      } });
    }
  }

  function revealAddedBlock(id) {
    rebuildTree();
    choose(JSON.stringify([id]), false);
    scrollToSelection = true;
    preview();
    status();
  }

  const projectHeading = card => card.querySelector('.showcase__case-title')?.textContent.trim() || '';
  const shortProjectName = title => title.split(/\s*[—–]\s*|\s+-\s+/u, 1)[0].trim();

  function createCaseCopy(card, sourceFile) {
    const block = content.blocks.find(block => block.id === card.id);
    const file = `case-copy-${card.id.replace(/^portfolio-/, '')}.html`;
    const cases = content.cases ||= {};
    if (!block || Object.hasOwn(cases, file)) return false;

    const original = cases[sourceFile];
    const root = original?.copyRoot || sourceFile;
    const heading = projectHeading(card);
    const name = original?.copyName || shortProjectName(heading) || original?.title || 'Проект';
    const number = Math.max(0, ...Object.values(cases).map(project => project.copyNumber || 0)) + 1;
    const title = `Копия ${number}`;
    const blocks = content.blocks.filter(block => block.page === sourceFile);
    const ids = new Map([...blocks, ...(content.caseGroups?.[sourceFile] || [])]
      .map(item => [item.id, 'portfolio-' + randomId()]));
    const clone = value => {
      let json = JSON.stringify(value);
      for (const [id, replacement] of ids) json = json.replaceAll(id, replacement);
      return JSON.parse(json);
    };
    const stores = [content.edits, content.caseOrder, content.caseGroups,
      ...Object.values(content.variants || {}).map(variant => variant.edits)];
    for (const store of stores) {
      if (Object.hasOwn(store || {}, sourceFile)) store[file] = clone(store[sourceFile]);
    }
    content.blocks.push(...blocks.map(block => ({ ...clone(block), page: file })));
    cases[file] = { ...original, title, cardId: card.id, copyRoot: root, copyName: name, copyNumber: number,
      copyHeading: heading, sourcePage: original?.sourcePage || (pages.includes(sourceFile) ? sourceFile : undefined) };
    const caseEdits = content.edits[file] ||= {};
    const titleEdit = caseEdits['["case-title"]'] ||= {};
    (titleEdit.text ||= {})[0] = title;
    for (const variant of Object.values(content.variants || {})) {
      const edit = variant.edits?.[file]?.['["case-title"]'];
      if (edit?.text) edit.text[0] = title;
    }

    const linkKey = address(card.querySelector('.showcase__button[href]'));
    const snapshot = parse(block.html);
    snapshot.querySelector('.showcase__button[href]').setAttribute('href', file);
    block.html = snapshot.body.firstElementChild.outerHTML;
    const home = content.edits['index.html'] ||= {};
    ((home[linkKey] ||= {}).attrs ||= {}).href = file;
    for (const variant of Object.values(content.variants || {})) {
      const attrs = variant.edits?.['index.html']?.[linkKey]?.attrs;
      if (attrs?.href) attrs.href = file;
    }
    return true;
  }

  function restoreUnlinkedCaseCopies() {
    const homepage = parse(sources.get('index.html'));
    apply(homepage, 'index.html', content);
    const base = new URL('index.html', siteRoot);
    const fileFor = card => card && projectDestination(card, base, content)?.pathname.split('/').pop();
    const linked = new Set(Object.values(content.cases || {}).map(project => project.cardId));
    let upgraded = false;
    for (const block of [...content.blocks]) {
      if (block.page !== 'index.html' || block.position !== 'project-end' || linked.has(block.id)) continue;
      const card = homepage.getElementById(block.id);
      if (!card || card.hasAttribute('data-portfolio-removed')) continue;
      const file = fileFor(card);
      if (file && file === fileFor(resolve(homepage, block.anchor))) upgraded = createCaseCopy(card, file) || upgraded;
    }
    return upgraded;
  }

  function normalizeCopyNames() {
    let number = 0;
    let changed = false;
    for (const [file, project] of Object.entries(content.cases || {})) {
      if (!project.copyRoot) continue;
      const previous = project.title;
      const automatic = previous === `${project.copyName} ${project.copyNumber}` || /^Копия \d+$/.test(previous);
      const next = ++number;
      if (project.copyNumber !== next) changed = true;
      project.copyNumber = next;
      if (automatic) project.title = `Копия ${next}`;
      if (previous === project.title) continue;
      const stores = [content.edits, ...Object.values(content.variants || {}).map(variant => variant.edits)];
      for (const store of stores) {
        const text = store[file]?.['["case-title"]']?.text;
        if (text?.[0] === previous) text[0] = project.title;
      }
      changed = true;
    }
    return changed;
  }

  function copySelected(anchor = chosen) {
    const sourceDocument = parse(sources.get(page));
    apply(sourceDocument, page, { ...content, variants: undefined });
    const source = resolve(sourceDocument, anchor);
    if (!source?.parentElement) return;
    const viewportNode = resolve(frame.contentDocument, anchor);
    const css = viewportNode && frame.contentWindow.getComputedStyle(viewportNode);
    const layout = {};
    const properties = ['grid-row-start', 'grid-row-end', 'grid-column-start', 'grid-column-end', 'align-self', 'justify-self', 'order'];
    if (css && ['absolute', 'fixed', 'sticky'].includes(css.position)) properties.push('position', 'top', 'right', 'bottom', 'left');
    for (const property of properties) {
      const value = css?.getPropertyValue(property);
      if (value && value !== 'auto') layout[property] = value;
    }
    const sourceElements = [source, ...source.querySelectorAll('*')].filter(node => !node.matches('[data-portfolio-copy-row]') && address(node));
    const snapshot = source.cloneNode(true);
    snapshot.hidden = false;
    snapshot.removeAttribute('data-portfolio-removed');
    snapshot.style.removeProperty('display');
    const id = 'portfolio-' + randomId();
    const key = JSON.stringify([id]);
    record();
    const projectCard = page === 'index.html' && source.matches('#section-4 .showcase__card');
    const position = projectCard ? 'project-end' : source.closest('.case-story') ? 'below' : 'after';
    snapshot.removeAttribute('data-portfolio-project-hidden');
    if (projectCard) (content.edits[page] ||= {})[key] = { projectHidden: false };
    content.blocks.push({ type: 'copy', id, page, anchor, position, html: snapshot.outerHTML, layout });
    if (position === 'below') groupMemberAfter(anchor, key);
    rebuildTree();
    const copy = resolve(baseTree, key);
    let caseCreated = false;
    if (copy) {
      const copyElements = [copy, ...copy.querySelectorAll('*')].filter(node => address(node));
      if (sourceElements.length === copyElements.length) {
        for (const store of [content.edits, ...Object.values(content.variants || {}).map(variant => variant.edits)]) {
          const edits = store[page];
          if (!edits) continue;
          sourceElements.forEach((node, index) => {
            const edit = edits[address(node)];
            if (!edit || copyElements[index].localName !== node.localName) return;
            if (store !== content.edits || projectCard) {
              const cloned = structuredClone(edit);
              if (projectCard) delete cloned.projectHidden;
              edits[address(copyElements[index])] = cloned;
            }
            else if (node.matches('button') && edit.attrs?.href) {
              edits[address(copyElements[index])] = { attrs: { href: edit.attrs.href } };
            }
          });
        }
      }
      const destination = projectCard && projectDestination(source, new URL('index.html', siteRoot), content);
      if (destination) caseCreated = createCaseCopy(copy, destination.pathname.split('/').pop());
    }
    choose(key, false);
    scrollToSelection = true;
    preview();
    status();
    if (caseCreated && window.PortfolioGitHub) void runOperation(publishNewCopies, 'Публикую копию кейса…');
  }

  function refreshPages(active = page, homepage) {
    const picker = element('page-select');
    const defaults = ['Главная', 'ЕИС СОБ', 'АВТОТЕХНОЛОГ', 'FINANCE', 'CARGO PLUS', 'RADAR', 'PRISM'];
    if (!homepage && sources.has('index.html')) {
      homepage = parse(sources.get('index.html'));
      apply(homepage, 'index.html', content, device);
    }
    const byPage = new Map();
    const base = new URL('index.html', siteRoot);
    for (const card of homepage?.querySelectorAll('#section-4 .showcase__card') || []) {
      const destination = projectDestination(card, base, content);
      if (!destination || card.hasAttribute('data-portfolio-removed')) continue;
      const file = destination.pathname.split('/').pop();
      const entry = byPage.get(file) || { hidden: true, label: '' };
      const hidden = card.hidden || card.hasAttribute('data-portfolio-project-hidden');
      if (entry.hidden && (!entry.label || !hidden)) {
        const heading = projectHeading(card);
        const project = content.cases?.[file];
        entry.label = heading === project?.copyHeading ? project.title : shortProjectName(heading);
      }
      entry.hidden &&= hidden;
      byPage.set(file, entry);
    }
    const files = [...pages, ...Object.keys(content.cases || {})];
    picker.replaceChildren(...files.map((file, index) => {
      const entry = byPage.get(file);
      const hidden = entry?.hidden ?? (content.hiddenProjects?.[file] === true);
      const defaultLabel = defaults[index] || content.cases[file]?.title || file;
      const label = entry?.label && !entry.label.startsWith(`${defaultLabel}.`) ? entry.label : defaultLabel;
      const option = make('option', hidden ? `👁̸ ${label}` : label);
      option.value = file;
      if (hidden) option.setAttribute('aria-label', `${label}, скрыт на сайте`);
      return option;
    }));
    picker.value = files.includes(active) ? active : files[0];
    const selected = content.cases?.[picker.value];
    element('edit-case').hidden = !selected || Boolean(selected.copyRoot);
  }

  let opening = 0;
  async function openPage(nextPage) {
    const request = ++opening;
    if (Object.hasOwn(content.cases || {}, nextPage)) {
      const template = await caseTemplate();
      if (!sources.has('eis-sob.html')) sources.set('eis-sob.html', await downloadSource('eis-sob.html'));
      const project = content.cases[nextPage];
      if (pages.includes(project.sourcePage) && project.sourcePage !== 'index.html' && !sources.has(project.sourcePage)) {
        sources.set(project.sourcePage, await downloadSource(project.sourcePage));
      }
      sources.set(nextPage, template.renderCase(sources.get('eis-sob.html'), project, sources.get(project.sourcePage)));
    } else if (!sources.has(nextPage)) {
      sources.set(nextPage, await downloadSource(nextPage));
    }
    if (request !== opening) return;
    page = nextPage;
    refreshPages();
    sessionStorage.setItem('portfolio.editor.page', page);
    section = page === 'index.html' ? '#hero' : '.case-sidebar';
    element('open-site').href = new URL(sourcePath(page), siteRoot).href;
    element('search').value = '';
    rebuildTree();
    choose(address(baseTree.querySelector(section)), false);
    scrollToSelection = true;
    preview();
  }

  function openCaseForm(name) {
    const dialog = element('case-form-dialog');
    const form = element('case-form');
    const area = element('case-fields');
    const message = element('case-form-message');
    const submit = element('case-submit');
    const existing = content.cases?.[name] || {};
    area.replaceChildren();
    message.textContent = '';
    element('case-form-title').textContent = name ? 'Параметры кейса' : 'Новый кейс';
    submit.textContent = name ? 'Применить' : 'Создать кейс';
    const title = field(area, 'Название кейса', { name: 'title', value: existing.title });
    title.required = true;
    if (!name) {
      const slug = field(area, 'Адрес страницы', { name: 'slug', placeholder: 'Например, avtotekhnolog' });
      slug.maxLength = 70;
      slug.pattern = '[a-z0-9]+(?:-[a-z0-9]+)*';
      area.append(make('p', 'Латинские строчные буквы, цифры и дефисы. Пустое поле создаст адрес автоматически.', 'field-note'));
    }
    field(area, 'Категория', { name: 'category', value: existing.category });
    field(area, 'Подзаголовок левой плашки', { name: 'subtitle', value: existing.subtitle });
    field(area, 'Краткое описание для карточки и страницы', { name: 'summary', value: existing.summary, multiline: true });
    const facts = group(area, 'Информация для левой плашки');
    for (const [key, label] of [['client', 'Заказчик'], ['period', 'Период'], ['role', 'Роль'], ['team', 'Команда'], ['task', 'Задача'], ['skills', 'Навыки, по одному на строку']]) {
      field(facts, label, { name: key, value: existing[key], multiline: key === 'skills' || key === 'task' });
    }
    const results = group(area, 'Показатели после запуска');
    field(results, 'Заголовок блока', { name: 'resultsTitle', value: existing.resultsTitle });
    for (const index of [1, 2, 3]) {
      const value = `metric${index}Value`;
      const label = `metric${index}Label`;
      field(results, `Значение ${index}`, { name: value, value: existing[value], placeholder: '↓ 67%' });
      field(results, `Подпись ${index}`, { name: label, value: existing[label] });
    }
    const cover = group(area, 'Обложка');
    const mediaType = select(cover, 'Тип файла', [['img', 'Изображение'], ['video', 'Видео']]);
    mediaType.name = 'kind';
    mediaType.value = existing.video ? 'video' : 'img';
    const src = field(cover, 'Адрес файла', { name: 'src', value: existing.src, placeholder: 'https://… или загрузите файл' });
    uploadField(cover, 'Загрузить обложку', 'image/*,video/mp4,video/webm', media => {
      src.value = media.src;
      mediaType.value = media.video ? 'video' : 'img';
    }, message);
    field(cover, 'Описание изображения', { name: 'alt', value: existing.alt });
    field(area, 'Текст кейса по абзацам', { name: 'details', value: existing.details, multiline: true });
    area.append(make('p', 'После создания можно добавлять разделы, изображения и видео через вкладку «Добавить».', 'field-note'));

    form.onsubmit = async event => {
      event.preventDefault();
      if (submit.disabled) return;
      submit.disabled = true;
      try {
        const template = await caseTemplate();
        const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
        if (!values.title || (values.src && !template.caseMedia(values.src))) {
          message.textContent = 'Укажите название и проверьте адрес обложки.';
          return;
        }
        if (template.caseMetricFields.some(([value, label]) => Boolean(values[value]) !== Boolean(values[label]))) {
          message.textContent = 'У каждого показателя должны быть значение и подпись.';
          return;
        }
        const file = name || `case-${values.slug || randomId().slice(0, 8)}.html`;
        if (!template.isCaseFile(file) || pages.includes(file) || (!name && Object.hasOwn(content.cases || {}, file))) {
          message.textContent = 'Выберите другой адрес страницы.';
          return;
        }
        const project = Object.fromEntries(template.caseFields.map(key => [key, values[key] || '']));
        project.video = values.kind === 'video';
        const card = content.blocks.find(block => block.id === existing.cardId);
        project.cardId = card?.id || 'portfolio-' + randomId();
        const mainSource = sources.get('index.html') || await downloadSource('index.html');
        sources.set('index.html', mainSource);
        record();
        Object.assign(content.cases ||= {}, { [file]: project });
        const data = {
          id: project.cardId, page: 'index.html', type: 'project',
          anchor: address(parse(mainSource).querySelector('.showcase__list')),
          position: 'end', title: project.title, text: project.summary, tag: project.category,
          src: project.src, alt: project.alt, video: project.video, href: file,
        };
        if (card) Object.assign(card, data);
        else content.blocks.push(data);
        // Путь карточки стабилен, даже когда параметры или обложка кейса изменены.
        dialog.close();
        tab = 'content';
        refreshPages(file);
        status();
        await openPage(file);
        element('editor-message').textContent = 'Кейс и карточка готовы. Нажмите «Сохранить», чтобы записать изменения.';
      } catch (error) {
        if (dialog.open) message.textContent = error.message;
        else errorNotice(error);
      } finally {
        submit.disabled = false;
      }
    };
    dialog.showModal();
    title.focus();
  }

  async function initialize(state) {
    ({ content, revision } = state);
    history.length = 0;
    undoInput = null;
    saved = JSON.stringify(content);
    const [stylesheet, homepage] = await Promise.all([downloadSource('styles/tokens.css'), downloadSource('index.html')]);
    sources.set('index.html', homepage);
    const renamed = normalizeCopyNames();
    if (restoreUnlinkedCaseCopies() || renamed) await save();
    tokens = new Map([...stylesheet.matchAll(/^\s*(--[a-z0-9-]+):\s*([^;\n]+);/gm)]
      .filter(([, , value]) => !value.includes('url(')).map(([, name, value]) => [name, value]));
    loggedIn(true);
    setDevice(sessionStorage.getItem('portfolio.editor.device') === 'mobile' ? 'mobile' : 'desktop');
    const lastPage = sessionStorage.getItem('portfolio.editor.page');
    refreshPages(lastPage);
    await openPage(element('page-select').value);
    status();
    if (window.PortfolioGitHub && Object.values(content.cases || {}).some(project => project.copyRoot)) {
      void runOperation(publishNewCopies, 'Публикую новые копии…');
    }
  }

  element('login').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('button');
    submit.disabled = true;
    element('login-error').textContent = '';
    try {
      await api('login', Object.fromEntries(new FormData(form)));
      await initialize(await api('content'));
    } catch (error) {
      loggedIn(false);
      element('login-error').textContent = error.message;
    } finally {
      submit.disabled = false;
    }
  });
  element('page-select').addEventListener('change', event => openPage(event.target.value).catch(errorNotice));
  element('new-case').addEventListener('click', () => openCaseForm());
  element('edit-case').addEventListener('click', () => openCaseForm(page));
  element('close-case-form').addEventListener('click', () => element('case-form-dialog').close());
  element('search').addEventListener('input', renderItems);
  element('global').addEventListener('click', () => {
    selection.clear();
    textFragment = undefined;
    mode = 'global';
    moving = false;
    element('editor-message').textContent = '';
    renderNavigation();
    renderInspector();
    selectedFrame(false);
  });
  for (const control of document.querySelectorAll('[data-tab]')) {
    control.addEventListener('click', () => {
      tab = control.dataset.tab;
      moving = false;
      selectedFrame(false);
      openBlockType = section === '#section-4' ? 'project' : 'text';
      renderInspector();
    });
  }
  function setDevice(next) {
    device = next;
    previewWidth = device === 'mobile' ? 390 : 1440;
    sessionStorage.setItem('portfolio.editor.device', device);
    for (const item of document.querySelectorAll('[data-width]')) {
      item.setAttribute('aria-pressed', String(item.dataset.width === device));
    }
    fitPreview();
  }
  for (const control of document.querySelectorAll('[data-width]')) {
    control.addEventListener('click', () => {
      if (device === control.dataset.width) return;
      moving = false;
      setDevice(control.dataset.width);
      renderInspector();
      refreshDeviceFields = true;
      preview();
    });
  }
  element('save').addEventListener('click', () => runOperation(publishNewCopies, 'Сохраняю…'));
  element('undo').addEventListener('click', () => undo().catch(errorNotice));
  element('publish').addEventListener('click', () => runOperation(async () => {
    const workspace = element('workspace');
    workspace.inert = true;
    let result;
    try {
      await save();
      try {
        result = await api('publish', { revision });
      } catch (error) {
        if (!error.mergeHead) throw error;
        if (!window.confirm('Одни и те же поля изменились в черновике и на GitHub. Опубликовать ваши значения для этих полей? Остальные правки GitHub сохранятся.')) {
          element('editor-message').textContent = 'Публикация отменена. Черновик сохранён.';
          return;
        }
        result = await api('publish', { revision, resolveAgainst: error.mergeHead });
      }
      if (result.state) {
        ({ content, revision } = result.state);
        saved = JSON.stringify(content);
        history.length = 0;
        undoInput = null;
        await openPage(pages.includes(page) || Object.hasOwn(content.cases || {}, page) ? page : 'index.html');
      }
    } finally {
      workspace.inert = false;
    }
    watchPublication(result);
  }, 'Публикую…'));

  function watchPublication(result) {
    const message = element('editor-message');
    const link = make('a', 'Открыть публикацию ↗');
    link.href = result.live;
    link.target = '_blank';
    link.rel = 'noopener';
    const publication = document.createTextNode('Версия отправлена на GitHub Pages. Проверяю развёртывание. ');
    message.replaceChildren(publication, link);
    const deployUrl = result.commit && new URL('https://github.com/aipopovuxui-cpu/portfolio/actions?query=branch%3Amain');
    if (deployUrl) {
      const deployLink = make('a', 'Ход развёртывания ↗');
      deployLink.href = deployUrl.href;
      deployLink.target = '_blank';
      deployLink.rel = 'noopener';
      message.append(' · ', deployLink);
    }
    void (async () => {
      for (let attempt = 0; attempt < 24 && publication.isConnected; attempt++) {
        const check = new URL(result.live);
        check.searchParams.set('publication', Date.now());
        try {
          const response = await fetch(check, { cache: 'no-store' });
          if (response.ok && result.version &&
              (await response.text()).includes('data/portfolio-content.js?v=' + result.version + '"')) {
            publication.data = 'Версия опубликована. ';
            return;
          }
        } catch { /* GitHub Pages may still be deploying. */ }
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
      publication.data = 'Версия отправлена. Развёртывание ещё не подтверждено. ';
    })();
  }
  element('logout').addEventListener('click', () => {
    if (dirty() && !confirm('Выйти без сохранения правок?')) return;
    runOperation(async () => { await api('logout', {}); content = null; loggedIn(false); }, 'Выход…');
  });
  window.addEventListener('beforeunload', event => {
    if (dirty()) event.preventDefault();
  });
  document.addEventListener('focusout', () => { undoInput = null; });
  document.addEventListener('keydown', event => {
    caseKeyboard(event);
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's' && !element('workspace').hidden) {
      event.preventDefault();
      runOperation(save, 'Сохраняю…');
    }
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'z' &&
        !element('workspace').hidden && !element('case-form-dialog').open && history.length) {
      event.preventDefault();
      undo().catch(errorNotice);
    }
  });
  api('content').then(initialize).catch(error => {
    if (error.status !== 401) element('login-error').textContent = error.message;
  });
})();
