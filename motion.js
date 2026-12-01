(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const selector = [
    'main > .section:not(.projects)',
    '.project-card',
    '.work-item',
    '.case-visuals',
    '.role-highlights',
    '.approach-principles',
    '.journey-map',
    '.before-after',
    '.topology-diagram',
    '.pathway-diagram',
    '.related-work',
    '.experience-timeline > li',
    '.specialty-grid article',
    '.credentials-grid > div'
  ].join(', ');
  const elements = [...document.querySelectorAll(selector)];
  if (!elements.length) return;

  document.documentElement.classList.add('has-motion');
  elements.forEach((element, index) => {
    element.classList.add('reveal');
    if (element.matches('.project-card')) {
      element.style.setProperty('--reveal-delay', `${(index % 3) * 70}ms`);
    }
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -28px' });

  elements.forEach((element) => observer.observe(element));
})();
