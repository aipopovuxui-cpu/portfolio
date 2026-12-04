(() => {
  if (new URLSearchParams(location.search).has('static') ||
      ['projects', 'contacts'].includes(document.documentElement.dataset.siteLanding) ||
      /^#(?:eis-project|case-card-[2-5]|portfolio-)/.test(location.hash) ||
      matchMedia('(max-width: 768px)').matches ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const loader = document.querySelector('#loader-layout').content.firstElementChild.cloneNode(true);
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
