const hero = document.querySelector('.hero');
const stickyDownload = document.querySelector('.download-button--sticky');
const features = [...document.querySelectorAll('.feature')];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (hero && stickyDownload) {
  let animationFrame = 0;
  const compactLayout = window.matchMedia('(max-width: 700px)');

  const updateScrollEffects = () => {
    // The stacked mobile layout has no room for the full desktop slide-in.
    const maxShift = compactLayout.matches ? 12 : 78;

    stickyDownload.classList.toggle('is-visible', window.scrollY >= hero.offsetHeight - 1);

    const viewportHeight = window.innerHeight;

    features.forEach((feature) => {
      const device = feature.querySelector('.feature-device');

      if (!device || reduceMotion.matches) {
        device?.style.setProperty('--device-shift', '0%');
        return;
      }

      const rect = feature.getBoundingClientRect();
      const rawProgress = (viewportHeight - rect.top) / (viewportHeight * 0.72);
      const progress = Math.min(1, Math.max(0, rawProgress));
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const bleedsLeft =
        feature.classList.contains('feature--fast') || feature.classList.contains('feature--ai');
      const direction = bleedsLeft ? -1 : 1;
      const shift = direction * (1 - easedProgress) * maxShift;

      device.style.setProperty('--device-shift', `${shift.toFixed(3)}%`);
    });

    animationFrame = 0;
  };

  const requestScrollEffects = () => {
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(updateScrollEffects);
    }
  };

  updateScrollEffects();
  window.addEventListener('scroll', requestScrollEffects, { passive: true });
  window.addEventListener('resize', requestScrollEffects);
  window.addEventListener('orientationchange', requestScrollEffects);
  reduceMotion.addEventListener('change', requestScrollEffects);
  compactLayout.addEventListener('change', requestScrollEffects);
}

const minimalDemo = document.querySelector('.minimal-demo');

if (minimalDemo) {
  let inView = false;

  const updatePlayback = () => {
    if (inView && !reduceMotion.matches && !minimalDemo.ended) {
      minimalDemo.play().catch(() => {});
    } else {
      minimalDemo.pause();
    }
  };

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updatePlayback();
  });

  observer.observe(minimalDemo);
  reduceMotion.addEventListener('change', updatePlayback);
}

const mcpNote = document.querySelector('.mcp-note');
const mcpPrivacy = document.querySelector('#mcp-privacy');

if (mcpNote && mcpPrivacy) {
  mcpNote.addEventListener('click', () => mcpPrivacy.showModal());
  mcpPrivacy.addEventListener('click', (event) => {
    const { left, right, top, bottom } = mcpPrivacy.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      mcpPrivacy.close();
    }
  });
}
