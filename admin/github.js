(() => {
  const authServer = location.origin === 'https://popovdesigner.ru'
    ? document.querySelector('meta[name="portfolio-auth-server"]')?.content
    : undefined;
  const canSavePassword = Boolean(authServer && window.PasswordCredential && navigator.credentials?.store);
  const projectHost = location.hostname === 'aipopovuxui-cpu.github.io';
  if (!projectHost && !['popovdesigner.ru', 'www.popovdesigner.ru'].includes(location.hostname)) return;

  const repo = '/repos/aipopovuxui-cpu/portfolio';
  const dataPath = 'data/portfolio-content.js';
  const assignment = 'window.PORTFOLIO_CONTENT = ';
  const siteRoot = new URL(projectHost ? '/portfolio/' : '/', location.origin);
  const pages = ['index.html', 'eis-sob.html', 'case-2.html', 'case-3.html', 'case-4.html', 'case-5.html', 'case-6.html'];
  const assets = new Map();
  let token, draft, database;

  const error = (message, status) => Object.assign(new Error(message), { status });
  const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  const randomId = () => crypto.randomUUID?.() || hex(crypto.getRandomValues(new Uint8Array(16)));
  const assetId = async file => crypto.subtle
    ? hex(new Uint8Array(await crypto.subtle.digest('SHA-256', await file.arrayBuffer())))
    : randomId();

  function openDrafts() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('portfolio-editor', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('drafts');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function storage(write, value) {
    return new Promise((resolve, reject) => {
      const transaction = database.transaction('drafts', write ? 'readwrite' : 'readonly');
      const store = transaction.objectStore('drafts');
      const request = write ? (value ? store.put(value, 'portfolio') : store.delete('portfolio')) : store.get('portfolio');
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async function backend(path, body, session) {
    const response = await fetch(new URL(path, authServer), {
      method: 'POST', cache: 'no-store', redirect: 'error',
      headers: session ? { Authorization: 'Bearer ' + session } : { 'Content-Type': 'application/json' },
      ...(body && { body: JSON.stringify(body) }),
    });
    const result = await response.json();
    if (!response.ok) throw error(result.message, response.status);
    return result;
  }

  async function github(path, method = 'GET', body) {
    const endpoint = authServer ? new URL('/github' + path, authServer) : 'https://api.github.com' + path;
    const response = await fetch(endpoint, {
      method, cache: 'no-store', redirect: 'error',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
      ...(body ? { body: new Blob([JSON.stringify(body)], { type: 'application/json' }) } : {}),
    });
    const data = await response.json();
    if (!response.ok) {
      const message = response.status === 401 ? (authServer ? 'Сеанс истёк. Войдите снова.' : 'Проверьте токен GitHub.') :
        response.status === 403 ? 'GitHub отклонил запись. Проверьте право Contents: Read and write для portfolio.' :
        data.message || 'Запрос GitHub не выполнен.';
      throw error(message, response.status);
    }
    return data;
  }

  function decodeData(file) {
    const source = new TextDecoder().decode(Uint8Array.from(atob(file.content), char => char.charCodeAt(0)));
    if (!source.startsWith(assignment)) throw error('Не удалось прочитать данные портфолио.', 409);
    return { sha: file.sha, content: JSON.parse(source.slice(assignment.length).trim().replace(/;$/, '')) };
  }

  async function remoteData(ref) {
    return decodeData(await github(repo + '/contents/' + dataPath + '?ref=' + encodeURIComponent(ref)));
  }

  const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const same = (first, second) => JSON.stringify(first) === JSON.stringify(second);

  function mergeContent(base, local, current) {
    let conflicts = 0;
    const merge = (before, ours, theirs, path = []) => {
      if (same(ours, before)) return theirs;
      if (same(theirs, before) || same(ours, theirs)) return ours;
      if (path.length === 1 && path[0] === 'blocks' && [before, ours, theirs].every(Array.isArray)) {
        const byId = blocks => Object.fromEntries(blocks.map(block => [block.id, block]));
        return Object.values(merge(byId(before), byId(ours), byId(theirs), ['blocksById']));
      }
      if (path.length === 1 && path[0] === 'recommendations' && [before, ours, theirs].every(value =>
        value === undefined || (Array.isArray(value) && value.length === 3))) {
        return [0, 1, 2].map(index => merge(before?.[index], ours?.[index], theirs?.[index], [...path, index]) || {});
      }
      if ((before === undefined || isRecord(before)) && isRecord(ours) && isRecord(theirs)) {
        const keys = new Set([...Object.keys(theirs), ...Object.keys(ours), ...Object.keys(before || {})]);
        return Object.fromEntries([...keys].flatMap(key => {
          const own = record => record && Object.hasOwn(record, key) ? record[key] : undefined;
          const value = merge(own(before), own(ours), own(theirs), [...path, key]);
          return value === undefined ? [] : [[key, value]];
        }));
      }
      conflicts++;
      return ours;
    };
    return { content: merge(base, local, current), conflicts };
  }

  function cacheMedia(path, file) {
    if (!assets.has(path)) assets.set(path, URL.createObjectURL(file));
  }

  function copyPageData(target, file, source, sourceFile = file) {
    const assign = (ours, theirs) => {
      if (Object.hasOwn(theirs || {}, sourceFile)) ours[file] = structuredClone(theirs[sourceFile]);
      else delete ours[file];
    };
    for (const field of ['edits', 'caseOrder', 'caseGroups']) {
      if (target[field] || source[field]?.[sourceFile]) assign(target[field] ||= {}, source[field]);
    }
    for (const device of new Set([...Object.keys(target.variants || {}), ...Object.keys(source.variants || {})])) {
      const variants = target.variants ||= {};
      const profile = variants[device] ||= { edits: {}, tokens: {} };
      assign(profile.edits, source.variants?.[device]?.edits);
    }
    target.blocks = [...target.blocks.filter(block => block.page !== file),
      ...source.blocks.filter(block => block.page === sourceFile).map(block => ({ ...block, page: file }))];
  }

  function repairPrismDraft(base, local, current) {
    const radar = 'case-5.html';
    const prism = 'case-6.html';
    const storyTitle = (data, file) => data.edits?.[file]?.['["case-story-title"]']?.text?.[0] || '';
    const isPrism = (data, file) => /\bprism\b/i.test(storyTitle(data, file));
    const canonical = current.blocks.find(block => block.page === 'index.html' && block.html?.includes(`href="${prism}"`));
    if (!canonical || !isPrism(current, prism)) return false;
    const alias = Object.keys(local.cases || {}).find(file => local.cases[file].cardId === canonical.id);
    if (!alias && base.edits?.[prism] && local.edits?.[prism] && !isPrism(local, radar)) return false;

    let beforeRepair = structuredClone(local);
    copyPageData(base, radar, current);
    copyPageData(base, prism, current);
    copyPageData(local, radar, current);
    const draftPrism = alias && isPrism(beforeRepair, alias) ? alias :
      isPrism(beforeRepair, prism) ? prism : isPrism(beforeRepair, radar) ? radar : null;
    if (draftPrism === radar) {
      let json = JSON.stringify(beforeRepair);
      const blocks = beforeRepair.blocks.filter(block => block.page === radar);
      for (const { id } of [...blocks, ...(beforeRepair.caseGroups?.[radar] || [])]) {
        json = json.replaceAll(id, 'portfolio-' + randomId());
      }
      beforeRepair = JSON.parse(json);
    }
    copyPageData(local, prism, draftPrism ? beforeRepair : current, draftPrism || prism);
    const title = local.edits[prism]['["case-title"]'] ||= {};
    (title.text ||= {})[0] = 'PRISM';
    if (alias) {
      copyPageData(local, alias, { blocks: [] });
      delete local.cases[alias];
    }

    for (const data of [base, local]) {
      const card = data.blocks.find(block => block.id === canonical.id);
      if (card?.html) card.html = card.html.replace(/href="(?:case-5\.html|case-copy-[a-z0-9-]+\.html)"/g, `href="${prism}"`);
      for (const edits of [data.edits, ...Object.values(data.variants || {}).map(profile => profile.edits)]) {
        for (const [key, edit] of Object.entries(edits?.['index.html'] || {})) {
          if (key.startsWith(`["${canonical.id}"`) && edit.attrs?.href) edit.attrs.href = prism;
        }
      }
    }
    for (const project of Object.values(local.cases || {})) {
      if ((alias && project.copyRoot === alias) || (project.copyRoot === radar && /^prism$/i.test(project.copyName || ''))) {
        project.copyRoot = prism;
        if (project.sourcePage === radar || project.sourcePage === alias) project.sourcePage = prism;
      }
    }
    return true;
  }

  async function rebaseDraft(current) {
    const base = structuredClone(draft.baseContent || decodeData(await github(repo + '/git/blobs/' + draft.base)).content);
    const local = structuredClone(draft.content);
    const repaired = repairPrismDraft(base, local, current.content);
    if (draft.base === current.sha && !repaired) return;
    const merged = mergeContent(base, local, current.content);
    if (merged.conflicts && !repaired) return;
    draft = { ...draft, base: current.sha, baseContent: current.content, content: merged.content };
    await storage(true, draft);
  }

  async function login(credentials) {
    const { username, password, rememberPassword } = credentials;
    token = authServer ? (await backend('/login', { username, password })).session : password.trim();
    try {
      if (!authServer) {
        const remote = await github(repo);
        if (!remote.permissions?.push) throw error('Нужен доступ на запись в репозиторий portfolio.', 403);
      }
      const current = await remoteData('main');
      database ||= await openDrafts();
      draft = await storage(false) || {
        base: current.sha, baseContent: current.content, revision: current.sha, content: current.content, uploads: {},
      };
      await rebaseDraft(current);
      for (const [path, file] of Object.entries(draft.uploads)) cacheMedia(path, file);
      if (canSavePassword && rememberPassword) {
        void Promise.resolve()
          .then(() => navigator.credentials.store(new PasswordCredential({ id: username, password })))
          .catch(() => {});
      }
      document.getElementById('login').elements.password.value = '';
      return { ok: true };
    } catch (failure) {
      if (authServer) await backend('/logout', null, token).catch(() => {});
      token = undefined;
      throw failure;
    }
  }

  async function upload(path, file) {
    const name = new URLSearchParams(path.split('?')[1]).get('name') || '';
    const extension = name.split('.').at(-1).toLowerCase().replace(/^jpeg$/, 'jpg');
    const video = /^(mp4|webm)$/.test(extension);
    if (!/^(jpg|png|webp|avif|gif|mp4|webm|json|lottie)$/.test(extension))
      throw error('Выберите JPG, PNG, WebP, AVIF, GIF, MP4, WebM или Lottie.', 415);
    if (!file.size || file.size > (video ? 95_000_000 : 20_000_000))
      throw error('Файл пуст или превышает допустимый размер.', 413);
    const src = 'assets/uploads/' + await assetId(file) + '.' + extension;
    const next = { ...draft, uploads: { ...draft.uploads, [src]: file } };
    await storage(true, next);
    draft = next;
    cacheMedia(src, file);
    return { src, video };
  }

  function checkRevision(revision) {
    if (revision !== draft.revision) throw error('Сначала откройте актуальную версию правок.', 409);
  }

  async function publish(revision, resolveAgainst, retry = true, scopedEdit) {
    checkRevision(revision);
    const { object: head } = await github(repo + '/git/ref/heads/main');
    const current = await remoteData(head.sha);
    const base = draft.baseContent || (current.sha === draft.base ? current.content :
      decodeData(await github(repo + '/git/blobs/' + draft.base)).content);
    const local = scopedEdit ? structuredClone(base) : draft.content;
    if (scopedEdit && scopedEdit(local) === false) return null;
    let content = local;
    if (current.sha !== draft.base) {
      const merged = mergeContent(base, local, current.content);
      if (merged.conflicts && resolveAgainst !== current.sha) {
        const conflict = error('Одни и те же поля изменились в черновике и на GitHub. Черновик сохранён.', 409);
        conflict.mergeHead = current.sha;
        conflict.conflicts = merged.conflicts;
        throw conflict;
      }
      content = merged.content;
    }
    const { tree } = await github(repo + '/git/commits/' + head.sha);
    const source = assignment + JSON.stringify(content, null, 2).replaceAll('<', '\\u003c') + ';\n';
    const { sha } = await github(repo + '/git/blobs', 'POST', { content: source, encoding: 'utf-8' });
    const version = sha.slice(0, 12);
    const versioned = html => html.replace(/src="data\/portfolio-content\.js(?:\?v=[^"]*)?"/,
      'src="data/portfolio-content.js?v=' + version + '"');
    const readPage = async path => {
      const file = await github(repo + '/contents/' + path + '?ref=' + head.sha);
      return new TextDecoder().decode(Uint8Array.from(atob(file.content), char => char.charCodeAt(0)));
    };
    const html = await Promise.all(pages.map(readPage));
    const textEntry = (path, content) => ({ path, mode: '100644', type: 'blob', content });
    const entries = [{ path: dataPath, mode: '100644', type: 'blob', sha },
      ...pages.map((page, index) => textEntry(page, versioned(html[index])))];
    const { isCaseFile, renderCase } = await import(new URL('js/case-template.mjs?v=case-copies', siteRoot));
    for (const [path, project] of Object.entries(content.cases || {})) {
      if (!isCaseFile(path) || pages.includes(path)) throw error('Некорректный адрес кейса.', 400);
      const sourceIndex = pages.indexOf(project.sourcePage);
      entries.push(textEntry(path, versioned(renderCase(html[1], project, sourceIndex > 0 ? html[sourceIndex] : undefined))));
    }
    for (const [path, file] of Object.entries(draft.uploads)) {
      if (!source.includes(path)) continue;
      const view = new Uint8Array(await file.arrayBuffer());
      const parts = [];
      for (let index = 0; index < view.length; index += 0x8000)
        parts.push(String.fromCharCode(...view.subarray(index, index + 0x8000)));
      const { sha } = await github(repo + '/git/blobs', 'POST', { content: btoa(parts.join('')), encoding: 'base64' });
      entries.push({ path, mode: '100644', type: 'blob', sha });
    }
    const nextTree = await github(repo + '/git/trees', 'POST', { base_tree: tree.sha, tree: entries });
    let commit;
    if (nextTree.sha !== tree.sha) {
      commit = await github(repo + '/git/commits', 'POST', {
        message: 'Update portfolio content', tree: nextTree.sha, parents: [head.sha],
      });
      try {
        await github(repo + '/git/refs/heads/main', 'PATCH', { sha: commit.sha, force: false });
      } catch (failure) {
        if (!retry || ![409, 422].includes(failure.status)) throw failure;
        const latest = await github(repo + '/git/ref/heads/main');
        if (latest.object.sha === head.sha) throw failure;
        return publish(revision, resolveAgainst, false, scopedEdit);
      }
    }
    const merged = current.sha !== draft.base;
    const remaining = scopedEdit ? mergeContent(local, draft.content, content).content : content;
    const uploads = scopedEdit ? Object.fromEntries(Object.entries(draft.uploads).filter(([path]) => !source.includes(path))) : {};
    const next = { ...draft, base: sha, baseContent: content, content: remaining, uploads };
    await storage(true, scopedEdit && (!same(remaining, content) || Object.keys(uploads).length) ? next : null);
    draft = next;
    return { live: siteRoot.href, commit: commit?.sha, version, changed: Boolean(commit),
      ...(merged || scopedEdit ? { state: { content: structuredClone(remaining), revision: next.revision } } : {}) };
  }

  function addUnpublishedCopies(target) {
    const source = draft.content;
    const cards = new Map(source.blocks.filter(block => block.page === 'index.html').map(block => [block.id, block]));
    let added = false;
    for (const [file, project] of Object.entries(source.cases || {})) {
      const card = cards.get(project.cardId);
      if (!project.copyRoot || !card || Object.hasOwn(target.cases || {}, file)) continue;
      const key = JSON.stringify([card.id]);
      if (source.edits?.['index.html']?.[key]?.removed) continue;
      (target.cases ||= {})[file] = structuredClone(project);
      copyPageData(target, file, source);
      const existing = target.blocks.findIndex(block => block.id === card.id);
      if (existing === -1) target.blocks.push(structuredClone(card));
      else target.blocks[existing] = structuredClone(card);
      for (const [from, to] of [[source.edits, target.edits], ...Object.entries(source.variants || {}).map(([device, profile]) => {
        const variant = (target.variants ||= {})[device] ||= { edits: {}, tokens: {} };
        return [profile.edits, variant.edits];
      })]) {
        for (const [address, edit] of Object.entries(from?.['index.html'] || {})) {
          if (address === key || address.startsWith(key.slice(0, -1) + ',')) {
            (to['index.html'] ||= {})[address] = structuredClone(edit);
          }
        }
      }
      added = true;
    }
    return added;
  }

  window.PortfolioGitHub = {
    randomId,
    mediaURL(path) { return assets.get(path) || new URL(path, siteRoot).href; },
    mergeDraft(base, local, remote) { return mergeContent(base, local, remote).content; },
    preview(html) {
      for (const [path, blob] of assets) html = html.replaceAll(path, blob);
      return html;
    },
    async request(path, body) {
      if (path === 'login') return login(body);
      if (!token || !draft) throw error('Войдите в редактор.', 401);
      if (path === 'logout') {
        if (authServer) await backend('/logout', null, token);
        for (const blob of assets.values()) URL.revokeObjectURL(blob);
        assets.clear();
        token = draft = undefined;
        return { ok: true };
      }
      if (path.startsWith('upload?')) return upload(path, body);
      if (path === 'publish') return publish(body.revision, body.resolveAgainst);
      if (path === 'publish-image') return publish(body.revision, undefined, true, body.edit);
      if (path === 'publish-copies') {
        const pending = Object.entries(draft.content.cases || {}).some(([file, project]) =>
          project.copyRoot && !Object.hasOwn(draft.baseContent?.cases || {}, file));
        return pending ? publish(body.revision, undefined, true, addUnpublishedCopies) : null;
      }
      if (path === 'content' && !body) return { content: structuredClone(draft.content), revision: draft.revision };
      if (path === 'content') {
        checkRevision(body.revision);
        const next = { ...draft, content: body.content, revision: randomId() };
        await storage(true, next);
        draft = next;
        return { revision: next.revision };
      }
      throw error('Запрос не найден.', 404);
    },
  };

  const form = document.getElementById('login');
  if (authServer) {
    if (canSavePassword) {
      form.elements.rememberPassword.closest('label').hidden = false;
      void navigator.credentials.get({ password: true, mediation: 'silent' }).then(credential => {
        const { username, password } = form.elements;
        if (credential?.type === 'password' && credential.id === username.value && !password.value &&
            !document.getElementById('sign-in').hidden) password.value = credential.password;
      }).catch(() => {});
    }
    return;
  }
  form.elements.username.disabled = true;
  form.elements.username.closest('label').hidden = true;
  const input = form.elements.password;
  input.autocomplete = 'off';
  input.closest('label').firstChild.textContent = 'Токен GitHub ';
  const note = document.createElement('p');
  note.className = 'field-note';
  note.textContent = 'Нужен токен для репозитория portfolio с правом Contents: Read and write. Токен действует в этой вкладке до выхода.';
  const createToken = document.createElement('a');
  createToken.href = 'https://github.com/settings/personal-access-tokens/new';
  createToken.target = '_blank';
  createToken.rel = 'noopener noreferrer';
  createToken.textContent = 'Создать токен на GitHub';
  note.append(' ', createToken);
  input.closest('label').after(note);
})();
