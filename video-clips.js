// Looping prototype clips: muted, pausable, and a still image for reduced-motion visitors.
(() => {
  const clips = [...document.querySelectorAll('.case-clip')];
  if (!clips.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  clips.forEach((clip) => {
    const video = clip.querySelector('video');
    if (!video) return;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.removeAttribute('autoplay');

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'case-clip-toggle';
    clip.append(button);

    const render = () => {
      const playing = !video.paused;
      button.textContent = playing ? 'Pause' : 'Play';
      button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${video.getAttribute('aria-label') || 'prototype clip'}`);
    };
    button.addEventListener('click', () => { video.paused ? video.play() : video.pause(); });
    video.addEventListener('play', render);
    video.addEventListener('pause', render);
    render();

    if (reduce.matches) return; // show the poster image until the visitor presses Play

    // Only play while on screen, to save battery and keep the page calm.
    let userPaused = false;
    button.addEventListener('click', () => { userPaused = !video.paused ? false : true; });
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !userPaused) video.play().catch(() => {});
      else if (!entry.isIntersecting) video.pause();
    }, { threshold: 0.35 }).observe(video);
  });
})();
