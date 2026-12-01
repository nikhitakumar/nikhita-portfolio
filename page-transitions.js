// Cross-page transitions: the project title glides from its card into the case study heading.
// Browsers without View Transitions support simply load the page as usual.
(() => {
  const NAME = 'project-title';
  const fileOf = (url) => {
    try { return new URL(url, location.href).pathname.split('/').pop() || 'index.html'; }
    catch { return ''; }
  };
  const isCasePage = () => !!document.querySelector('.case-hero');

  // The card heading on index/work pages that links to a given case study file.
  const cardTitleFor = (file) => {
    const link = [...document.querySelectorAll('.project-card, .work-item a')]
      .find((a) => a.getAttribute('href') && fileOf(a.href) === file);
    const card = link?.closest('.project-card, .work-item');
    return card?.querySelector('h2, h3') || null;
  };
  const caseTitle = () => document.querySelector('.case-hero h1');

  const clear = () => document.querySelectorAll('[style*="view-transition-name"]')
    .forEach((el) => { el.style.viewTransitionName = ''; });

  // Leaving a page: name the element that should morph.
  window.addEventListener('pageswap', (event) => {
    if (!event.viewTransition || !event.activation?.entry) return;
    const target = fileOf(event.activation.entry.url);
    const el = isCasePage() ? caseTitle() : cardTitleFor(target);
    if (!el) return;
    el.style.viewTransitionName = NAME;
    event.viewTransition.finished.finally(clear);
  });

  // Arriving on a page: name the matching element on this side.
  window.addEventListener('pagereveal', (event) => {
    if (!event.viewTransition || !navigation?.activation?.from) return;
    const from = fileOf(navigation.activation.from.url);
    const el = isCasePage() ? caseTitle() : cardTitleFor(from);
    if (!el) return;
    el.style.viewTransitionName = NAME;
    event.viewTransition.finished.finally(clear);
  });
})();
