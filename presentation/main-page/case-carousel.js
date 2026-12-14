function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function carousel(images, phones = false, theme, playbackRate = 1) {
  const gallery = element('div', '', 'case-carousel case-media-backdrop');
  if (theme === 'technical') gallery.classList.add('case-media-backdrop--technical');
  if (theme === 'dotted') gallery.classList.add('case-dotted-background');
  gallery.dataset.playbackRate = playbackRate;
  gallery.setAttribute('role', 'group');
  gallery.classList.toggle('case-carousel--phones', phones);
  gallery.setAttribute('aria-label', theme === 'technical' ? 'Экраны Автотехнолога' : phones ? 'Мобильные экраны D-Freight' : 'Экраны веб-кабинета D-Freight');

  const track = element('div', '', 'case-carousel__track');
  const strip = [...images.slice(-2), ...images, ...images.slice(0, 3)];
  strip.forEach((image, index) => {
    const slide = element('div', '', 'case-carousel__slide');
    if (index < 2 || index >= images.length + 2) slide.setAttribute('aria-hidden', 'true');
    const img = document.createElement('img');
    Object.assign(img, { src: image.src, alt: image.alt, width: image.width, height: image.height, decoding: 'async' });
    slide.append(img);
    track.append(slide);
  });

  const toggle = element('button', '', 'case-carousel__toggle');
  toggle.type = 'button';
  toggle.hidden = true;
  gallery.append(track, toggle);
  return gallery;
}
