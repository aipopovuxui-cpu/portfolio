const menu = document.querySelector('.profile-menu');
const toggle = menu.querySelector('.profile-menu__toggle');
const panel = menu.querySelector('.profile-menu__panel');
const current = panel.querySelector('[aria-current]');
menu.querySelector('.profile-menu__current').textContent = current.textContent.trim();

const contacts = document.querySelector('.footer .footer__links');
menu.querySelector('.profile-menu__status').append(contacts.cloneNode(true));

function setOpen(open) {
  toggle.setAttribute('aria-expanded', String(open));
  panel.inert = !open;
  if (open) panel.scrollTop = 0;
}

toggle.addEventListener('click', () => setOpen(panel.inert));
panel.addEventListener('click', event => {
  if (event.target.closest('a')) setOpen(false);
});

function closeOutside(event) {
  if (!panel.inert && !menu.contains(event.target)) setOpen(false);
}
document.addEventListener('pointerdown', closeOutside);
document.addEventListener('focusin', closeOutside);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !panel.inert) {
    setOpen(false);
    toggle.focus({ preventScroll: true });
  }
});

// Keep scrolling inside the panel independent of the gallery's slide controls.
for (const type of ['wheel', 'pointerdown', 'keydown']) {
  menu.addEventListener(type, event => {
    if (event.key !== 'Escape') event.stopPropagation();
  });
}
