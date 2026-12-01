const projectImageExtensions = {
  cisco: ['png', 'png', 'png', 'png', 'png', 'png', 'png'],
  inventory: ['png', 'jpg', 'png', 'png', 'jpg', 'jpg', 'png', 'jpg', 'jpg', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png'],
  'innovation-mobile': ['jpg', 'jpg', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'jpg', 'jpg', 'jpg', 'jpg', 'jpg', 'jpg'],
  grocery: ['jpg', 'jpg', 'jpg', 'jpg', 'jpg', 'jpg', 'png', 'png', 'png'],
  datera: ['png', 'jpg', 'jpg', 'jpg', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png', 'png']
};

let lightboxItems = [];
let lightboxIndex = 0;

function renderLightbox() {
  const lightbox = document.querySelector('.image-lightbox');
  if (!lightbox || !lightboxItems.length) return;

  const image = lightboxItems[lightboxIndex];
  const enlarged = lightbox.querySelector('img');
  const previous = lightbox.querySelector('.image-lightbox-previous');
  const next = lightbox.querySelector('.image-lightbox-next');
  const status = lightbox.querySelector('.image-lightbox-status');
  enlarged.src = image.currentSrc || image.src;
  enlarged.alt = image.alt;
  const isTall = image.naturalWidth && image.naturalHeight / image.naturalWidth > 1.5;
  enlarged.classList.toggle('is-tall', Boolean(isTall));
  enlarged.closest('.image-lightbox-stage')?.scrollTo(0, 0);
  const hint = lightbox.querySelector('.image-lightbox-hint');
  hint.hidden = !isTall;
  hint.classList.remove('is-away');
  const hasMultiple = lightboxItems.length > 1;
  previous.hidden = next.hidden = status.hidden = !hasMultiple;
  previous.disabled = lightboxIndex === 0;
  next.disabled = lightboxIndex === lightboxItems.length - 1;
  status.textContent = `${lightboxIndex + 1} / ${lightboxItems.length}`;
}

function moveLightbox(direction) {
  lightboxIndex = Math.min(lightboxItems.length - 1, Math.max(0, lightboxIndex + direction));
  renderLightbox();
}

function closeLightbox(lightbox) {
  if (!lightbox) return;
  if (lightbox.open) {
    lightbox.close();
  } else {
    lightbox.remove();
    lightboxItems = [];
    lightboxIndex = 0;
  }
}

function openLightbox(image) {
  let lightbox = document.querySelector('.image-lightbox');

  if (!lightbox) {
    lightbox = document.createElement('dialog');
    lightbox.className = 'image-lightbox';
    lightbox.innerHTML = '<button class="image-lightbox-close" type="button" aria-label="Close enlarged image">×</button><div class="image-lightbox-stage"><button class="image-lightbox-previous" type="button" aria-label="Previous enlarged image">←</button><img alt=""><button class="image-lightbox-next" type="button" aria-label="Next enlarged image">→</button></div><span class="image-lightbox-status" aria-live="polite"></span><span class="image-lightbox-hint" hidden>Scroll to see the full page <b aria-hidden="true">↓</b></span>';
    document.body.append(lightbox);
    lightbox.querySelector('.image-lightbox-close').addEventListener('click', () => closeLightbox(lightbox));
    lightbox.querySelector('.image-lightbox-stage').addEventListener('scroll', (event) => {
      lightbox.querySelector('.image-lightbox-hint').classList.toggle('is-away', event.target.scrollTop > 24);
    }, { passive: true });
    lightbox.querySelector('.image-lightbox-previous').addEventListener('click', () => moveLightbox(-1));
    lightbox.querySelector('.image-lightbox-next').addEventListener('click', () => moveLightbox(1));
    lightbox.addEventListener('click', (event) => {
      if (event.target.closest('.image-lightbox-close')) {
        closeLightbox(lightbox);
        return;
      }
      const stage = lightbox.querySelector('.image-lightbox-stage');
      if (event.target === lightbox || event.target === stage) {
        closeLightbox(lightbox);
        return;
      }
      if (event.target.tagName === 'IMG') {
        const imageRect = event.target.getBoundingClientRect();
        const naturalWidth = event.target.naturalWidth;
        const naturalHeight = event.target.naturalHeight;
        if (naturalWidth && naturalHeight) {
          const scale = Math.min(imageRect.width / naturalWidth, imageRect.height / naturalHeight);
          const drawnWidth = naturalWidth * scale;
          const drawnHeight = naturalHeight * scale;
          const drawnLeft = imageRect.left + (imageRect.width - drawnWidth) / 2;
          const drawnTop = imageRect.top + (imageRect.height - drawnHeight) / 2;
          const insideImage = event.clientX >= drawnLeft && event.clientX <= drawnLeft + drawnWidth && event.clientY >= drawnTop && event.clientY <= drawnTop + drawnHeight;
          if (!insideImage) closeLightbox(lightbox);
        }
      }
    });
    lightbox.addEventListener('cancel', () => closeLightbox(lightbox));
    lightbox.addEventListener('close', () => {
      lightbox.remove();
      lightboxItems = [];
      lightboxIndex = 0;
    });
  }

  const viewport = image.closest('.case-carousel-viewport');
  lightboxItems = viewport ? [...viewport.querySelectorAll('img[data-lightbox]')] : [image];
  lightboxIndex = Math.max(0, lightboxItems.indexOf(image));
  renderLightbox();
  lightbox.showModal();
}

function makeCarousel(gallery, figures) {
  if (figures.length < 2) return;

  gallery.classList.add('is-carousel');
  const viewport = document.createElement('div');
  const track = document.createElement('div');
  const controls = document.createElement('div');
  const status = document.createElement('span');
  const frame = document.createElement('div');
  const previous = document.createElement('button');
  const next = document.createElement('button');
  const dots = [];
  let current = 0;

  viewport.className = 'case-carousel-viewport';
  viewport.tabIndex = 0;
  viewport.setAttribute('aria-label', `${gallery.getAttribute('aria-label') || 'Project visuals'} carousel`);
  track.className = 'case-carousel-track';
  frame.className = 'case-carousel-frame';
  previous.className = 'case-carousel-arrow case-carousel-arrow-previous';
  next.className = 'case-carousel-arrow case-carousel-arrow-next';
  previous.type = next.type = 'button';
  previous.textContent = '‹';
  next.textContent = '›';
  previous.setAttribute('aria-label', 'Previous image');
  next.setAttribute('aria-label', 'Next image');
  controls.className = 'case-carousel-controls';
  status.className = 'case-carousel-status';

  figures.forEach((figure) => {
    figure.classList.add('case-carousel-slide');
    track.append(figure);
  });

  // Size the viewport to the current slide so smaller images leave no empty space.
  const fit = () => {
    const slide = figures[current];
    if (slide && slide.offsetHeight) viewport.style.height = `${slide.offsetHeight}px`;
  };
  const update = () => {
    fit();
    track.style.transform = `translateX(-${current * 100}%)`;
    status.textContent = `${current + 1} / ${figures.length}`;
    previous.hidden = current === 0;
    next.hidden = current === figures.length - 1;
    dots.forEach((dot, index) => {
      dot.classList.toggle('is-current', index === current);
      dot.setAttribute('aria-current', index === current ? 'true' : 'false');
    });
  };
  const move = (direction) => {
    current = Math.min(figures.length - 1, Math.max(0, current + direction));
    update();
  };

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  figures.forEach((figure, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'case-carousel-dot';
    dot.setAttribute('aria-label', `Show image ${index + 1} of ${figures.length}`);
    dot.addEventListener('click', () => { current = index; update(); });
    dots.push(dot);
  });
  viewport.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  });
  controls.append(...dots, status);
  const resizeObserver = new ResizeObserver(fit);
  figures.forEach((figure) => resizeObserver.observe(figure));
  viewport.append(track);
  frame.append(viewport, previous, next);
  gallery.replaceChildren(frame, controls);
  update();
};

document.querySelectorAll('[data-project-images]').forEach((gallery) => {
  const project = gallery.dataset.projectImages;
  const extensions = projectImageExtensions[project] || [];
  const start = Math.max(1, Number(gallery.dataset.imageStart || 1));
  const count = Math.max(1, Number(gallery.dataset.imageCount || 1));

  extensions.slice(start - 1, start - 1 + count).forEach((extension, offset) => {
    const figure = document.createElement('figure');
    const image = document.createElement('img');
    const index = start - 1 + offset;
    const number = String(index + 1).padStart(2, '0');

    image.src = `assets/projects/${project}/${number}.${extension}`;
    image.alt = `${gallery.dataset.projectName || project} project visual ${index + 1}`;
    image.loading = index < 1 ? 'eager' : 'lazy';
    image.decoding = 'async';
    image.dataset.lightbox = 'true';
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', `Enlarge ${image.alt}`);
    if (gallery.dataset.tall === 'true') figure.classList.add('is-tall');
    figure.append(image);
    gallery.append(figure);
  });

  const figures = [...gallery.children];
  const columns = Math.max(1, Number(gallery.dataset.columns || 1));
  const needsCarousel = figures.length > 1;
  if (needsCarousel) makeCarousel(gallery, figures);
});

document.querySelectorAll('img:not([data-lightbox])').forEach((image) => {
  // Images inside links (project cards, work rows) open the case study instead of enlarging.
  if (image.closest('a')) return;
  // Portraits aren't meant to be enlarged.
  if (image.matches('.about-photo, [src*="profile"]')) return;
  image.dataset.lightbox = 'true';
  image.tabIndex = 0;
  image.setAttribute('role', 'button');
  image.setAttribute('aria-label', `Enlarge ${image.alt || 'image'}`);
});

document.addEventListener('click', (event) => {
  const image = event.target.closest('img[data-lightbox]');
  if (!image) return;
  event.preventDefault();
  openLightbox(image);
});

document.addEventListener('keydown', (event) => {
  const open = document.querySelector('.image-lightbox[open]');
  if (open && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
    event.preventDefault();
    moveLightbox(event.key === 'ArrowLeft' ? -1 : 1);
    return;
  }
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const image = event.target.closest('img[data-lightbox]');
  if (!image) return;
  event.preventDefault();
  openLightbox(image);
});
