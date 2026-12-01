(() => {
  const button = document.createElement('button');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  button.type = 'button';
  button.className = 'back-to-top-button';
  button.setAttribute('aria-label', 'Back to top');
  button.setAttribute('title', 'Back to top');
  button.hidden = true;
  button.innerHTML = '<span aria-hidden="true">↑</span>';
  document.body.append(button);

  // Hide the floating button once the footer is on screen, so it never covers the footer links.
  const footer = document.querySelector('.site-footer');
  let footerVisible = false;
  if (footer && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      footerVisible = entry.isIntersecting;
      updateVisibility();
    }).observe(footer);
  }

  // On phones the button only shows while scrolling up, so it doesn't sit over text while reading down the page.
  const phone = window.matchMedia('(max-width: 820px)');
  let lastY = window.scrollY;
  let scrollingUp = true;
  const updateVisibility = () => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) > 6) { scrollingUp = y < lastY; lastY = y; }
    const shouldShow = y > 500 && !footerVisible && (!phone.matches || scrollingUp);
    button.hidden = !shouldShow;
    button.classList.toggle('is-visible', shouldShow);
  };

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  window.addEventListener('scroll', updateVisibility, { passive: true });
  updateVisibility();
})();
