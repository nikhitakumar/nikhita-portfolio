(() => {
  const main = document.querySelector('main');
  if (!main || !document.querySelector('.case-hero')) return;

  // h2s are always listed; h3s are listed too when their h2 has data-toc="children".
  const headings = [];
  let listH3 = false;
  main.querySelectorAll('.case-content h2, .case-content h3').forEach((heading) => {
    if (heading.tagName === 'H2') { listH3 = heading.dataset.toc === 'children'; headings.push(heading); }
    else if (listH3) headings.push(heading);
  });
  if (headings.filter((h) => h.tagName === 'H2').length < 4) return;

  main.classList.add('case-study');

  const slugify = (value) => value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const usedIds = new Set([...document.querySelectorAll('[id]')].map((element) => element.id));
  headings.forEach((heading) => {
    if (heading.id) {
      usedIds.add(heading.id);
      return;
    }

    const baseId = slugify(heading.textContent) || 'section';
    let id = baseId;
    let number = 2;
    while (usedIds.has(id)) {
      id = `${baseId}-${number}`;
      number += 1;
    }
    heading.id = id;
    usedIds.add(id);
  });

  const toc = document.createElement('nav');
  const list = document.createElement('ol');
  toc.className = 'case-toc';
  toc.setAttribute('aria-label', 'On this page');

  const links = headings.map((heading) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = `#${heading.id}`;
    link.textContent = heading.textContent.replace(/\s+/g, ' ').trim();
    if (heading.tagName === 'H3') item.className = 'is-sub';
    item.append(link);
    list.append(item);
    return { heading, link };
  });

  toc.append(list);
  const overview = main.querySelector('.case-at-a-glance, .case-details');
  overview?.insertAdjacentElement('afterend', toc);

  const setCurrentLink = (id) => {
    links.forEach(({ heading, link }) => {
      const isCurrent = heading.id === id;
      link.classList.toggle('is-current', isCurrent);
      if (isCurrent) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  // Current section = the last heading that has scrolled past 30% of the viewport.
  let lockedId = null;
  const updateCurrent = () => {
    if (lockedId) { setCurrentLink(lockedId); return; }
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) { setCurrentLink(headings[headings.length - 1].id); return; }
    const line = window.innerHeight * 0.3;
    let current = headings[0];
    headings.forEach((heading) => { if (heading.getBoundingClientRect().top <= line) current = heading; });
    setCurrentLink(current.id);
  };
  let queued = false;
  window.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; updateCurrent(); });
  }, { passive: true });
  window.addEventListener('resize', updateCurrent);

  // Clicking a link: jump to the heading and keep it in place while tall images above it load.
  const releaseLock = () => { lockedId = null; updateCurrent(); };
  links.forEach(({ heading, link }) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      lockedId = heading.id;
      setCurrentLink(heading.id);
      history.replaceState(null, '', `#${heading.id}`);
      const align = () => heading.scrollIntoView({ block: 'start' });
      align();
      const observer = new ResizeObserver(() => { if (lockedId === heading.id) align(); });
      observer.observe(document.body);
      setTimeout(() => {
        observer.disconnect();
        const stop = () => { window.removeEventListener('wheel', stop); window.removeEventListener('touchstart', stop); window.removeEventListener('keydown', stop); releaseLock(); };
        window.addEventListener('wheel', stop, { passive: true });
        window.addEventListener('touchstart', stop, { passive: true });
        window.addEventListener('keydown', stop);
      }, 1500);
    });
  });

  updateCurrent();
})();
