(() => {
  const params = new URLSearchParams(location.search);
  if (params.has('static') ||
      ['projects', 'contacts'].includes(document.documentElement.dataset.siteLanding) ||
      /^#(?:eis-project|case-card-[2-5]|portfolio-)/.test(location.hash) ||
      matchMedia('(max-width: 768px)').matches ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const loader = document.querySelector('#loader-layout').content.firstElementChild.cloneNode(true);
  let language = params.get('lang');
  if (language !== 'ru' && language !== 'en') {
    try {
      language = localStorage.getItem('portfolio.language');
    } catch {
      language = 'ru';
    }
  }
  if (language === 'en') {
    const layout = loader.querySelector('.site-loader__layout');
    layout.lang = 'en';
    layout.setAttribute('aria-label', "Igor Popov, Let's work together");
    layout.querySelector('.site-loader__role').replaceChildren(
      "Let's", document.createElement('br'), 'work', document.createElement('br'), 'together',
    );
  }
  const progressBar = loader.querySelector('.site-loader__progress');
  document.body.append(loader);
  const startedAt = performance.now();
  const holdDuration = 3000;

  const finish = () => {
    if (!loader.isConnected) return;
    loader.remove();
    document.dispatchEvent(new Event('loader-finished'));
  };

  const updateProgress = now => {
    const progress = Math.min(1, (now - startedAt) / holdDuration);
    progressBar.style.setProperty('--scroll-progress-value', progress);
    const value = String(Math.floor(progress * 100));
    if (progressBar.getAttribute('aria-valuenow') !== value) {
      progressBar.setAttribute('aria-valuenow', value);
    }
    if (progress < 1) {
      requestAnimationFrame(updateProgress);
      return;
    }
    loader.classList.add('is-leaving');
    document.dispatchEvent(new Event('loader-leaving'));
    loader.addEventListener('transitionend', finish, { once: true });
    setTimeout(finish, 1200);
  };
  requestAnimationFrame(updateProgress);
})();
