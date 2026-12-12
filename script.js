function loadPhotosAfterPaint() {
  // Let the browser render the page before assigning the photo URLs.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.querySelectorAll('img[data-src]').forEach(photo => {
        photo.src = photo.dataset.src;
        photo.removeAttribute('data-src');
      });
    });
  });
}

function initializeSeasonSwitcher() {
  const schedule = document.querySelector('#schedule');
  const buttons = schedule.querySelectorAll('.season-toggle button');
  const photos = schedule.querySelectorAll('.season-photos');
  const panes = schedule.querySelectorAll('.season-pane');
  const row = document.querySelector('#seasonIndicatorRow');
  const indicator = document.querySelector('#seasonIndicator');
  let activeButton = schedule.querySelector('.season-toggle button.active');

  function positionIndicator() {
    const rowBounds = row.getBoundingClientRect();
    const buttonBounds = activeButton.getBoundingClientRect();
    const buttonCenter = buttonBounds.left + buttonBounds.width / 2;
    indicator.style.left = (buttonCenter - rowBounds.left) + 'px';
  }

  buttons.forEach(button => {
    button.addEventListener('click', () => {
      const season = button.dataset.season;
      activeButton.classList.remove('active');
      activeButton = button;
      activeButton.classList.add('active');
      photos.forEach(group => group.classList.toggle('active', group.id === 'photos-' + season));
      panes.forEach(pane => pane.classList.toggle('active', pane.id === season));
      positionIndicator();
    });
  });

  positionIndicator();
  window.addEventListener('resize', positionIndicator);
}

function initializeMobileMenu() {
  const toggle = document.querySelector('#navToggle');
  const panel = document.querySelector('#mobilePanel');

  function setOpen(isOpen) {
    panel.classList.toggle('open', isOpen);
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  }

  toggle.addEventListener('click', () => setOpen(!panel.classList.contains('open')));
  panel.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setOpen(false));
  });
}

function initializeSnowfall() {
  const field = document.querySelector('#snowfall');
  const flakeCount = 26;

  for (let index = 0; index < flakeCount; index++) {
    const flake = document.createElement('span');
    flake.className = 'flake';
    const size = (Math.random() * 2.6 + 1.6).toFixed(1) + 'px';
    flake.style.width = size;
    flake.style.height = size;
    flake.style.left = (Math.random() * 100).toFixed(1) + '%';
    flake.style.animationDuration = (Math.random() * 10 + 14).toFixed(1) + 's';
    flake.style.animationDelay = (Math.random() * -20).toFixed(1) + 's';
    flake.style.opacity = (Math.random() * 0.35 + 0.25).toFixed(2);
    field.appendChild(flake);
  }
}

function initializePhotoStrip() {
  const strip = document.querySelector('#statPhotoStrip');
  const photos = Array.from(strip.querySelectorAll('img'));
  const copies = photos.map(photo => {
    const copy = photo.cloneNode(true);
    copy.alt = '';
    return copy;
  });
  strip.append(...copies);

  const pixelsPerFrame = 1.35;
  const resumeDelay = 2000;
  let paused = false;
  let resumeTimer;

  function pause() {
    paused = true;
    clearTimeout(resumeTimer);
  }

  function scheduleResume() {
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      paused = false;
    }, resumeDelay);
  }

  strip.addEventListener('pointerdown', pause);
  strip.addEventListener('touchstart', pause, { passive: true });
  strip.addEventListener('pointerup', scheduleResume);
  strip.addEventListener('touchend', scheduleResume);
  strip.addEventListener('mouseenter', pause);
  strip.addEventListener('mouseleave', scheduleResume);

  function scrollFrame() {
    if (!paused && strip.clientWidth > 0) {
      const loopPoint = copies[0].offsetLeft - photos[0].offsetLeft;
      strip.scrollLeft += pixelsPerFrame;
      if (strip.scrollLeft >= loopPoint) {
        strip.scrollLeft -= loopPoint;
      }
    }
    requestAnimationFrame(scrollFrame);
  }

  requestAnimationFrame(scrollFrame);
}

loadPhotosAfterPaint();
initializeSeasonSwitcher();
initializeMobileMenu();

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  initializeSnowfall();
  initializePhotoStrip();
}
