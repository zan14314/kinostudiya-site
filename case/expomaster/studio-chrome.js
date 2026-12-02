const menuButton = document.querySelector('.header-burger');
const mobileNav = document.getElementById('mobileNav');
const mobileViewport = window.matchMedia('(max-width: 1100px)');
const privacyModal = document.getElementById('privacy-modal');
const privacyLink = document.querySelector('[data-open-privacy]');
const privacyClose = document.querySelector('[data-close-privacy]');
let privacyTrigger = privacyLink;

function setMenu(open) {
  mobileNav.classList.toggle('open', open);
  mobileNav.setAttribute('aria-hidden', String(!open));
  menuButton.setAttribute('aria-expanded', String(open));
}

function setPrivacy(open, trigger = privacyLink) {
  if (open) {
    privacyTrigger = trigger;
    setMenu(false);
  }
  privacyModal.style.display = open ? 'block' : 'none';
  privacyModal.setAttribute('aria-hidden', String(!open));
  document.body.classList.toggle('studio-overlay-open', open);
  document.querySelectorAll('body > :not(script, #privacy-modal)').forEach((section) => {
    section.inert = open;
  });
  (open ? privacyClose : privacyTrigger).focus();
}

// The site's cookie prompt calls this when its privacy link is activated.
window.openPrivacy = () => setPrivacy(true, document.getElementById('cookie-policy') ?? privacyLink);

menuButton.addEventListener('click', () => {
  setMenu(!mobileNav.classList.contains('open'));
});

mobileNav.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    setMenu(false);
  }
});

mobileViewport.addEventListener('change', (event) => {
  if (!event.matches) {
    setMenu(false);
  }
});

privacyLink.addEventListener('click', (event) => {
  event.preventDefault();
  setPrivacy(true);
});

privacyClose.addEventListener('click', () => setPrivacy(false));
privacyModal.addEventListener('click', (event) => {
  if (event.target === privacyModal) {
    setPrivacy(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (privacyModal.getAttribute('aria-hidden') === 'false') {
      setPrivacy(false);
    } else if (mobileNav.classList.contains('open')) {
      setMenu(false);
      menuButton.focus();
    }
  }
});
