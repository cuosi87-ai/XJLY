(() => {
  const setup = window.setupKilnNavigation;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pages = window.kilnPages;
  const isCarousel = id => /^(瓷韵器物|器物)/.test((pages[id]?.name || '').replace(/\s/g, ''));
  let active = null, timer = null, zoom = null;
  let cover = null;
  const warmed = new Map();
  function preload(id) {
    const template = document.createElement('template');
    template.innerHTML = pages[id]?.html || '';
    for (const img of template.content.querySelectorAll('img[src]')) {
      const src = img.getAttribute('src');
      if (warmed.has(src)) continue;
      const image = new Image(); image.src = src;
      warmed.set(src, image.decode().catch(() => {}));
    }
  }
  window.prepareObjectTransition = (id, stage) => {
    cover?.remove(); cover = null;
    window.objectTransitionActive = false;
    const previous = stage.dataset.pageId;
    const root = stage.firstElementChild;
    if (!root || !isCarousel(previous) || !isCarousel(id)) return null;
    const viewport = document.getElementById('viewport').getBoundingClientRect();
    const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
    const clone = root.cloneNode(true);
    const oldImages = root.querySelectorAll('img'), newImages = clone.querySelectorAll('img');
    oldImages.forEach((img, i) => {
      const style = getComputedStyle(img);
      for (const key of ['scale', 'translate', 'rotate', 'opacity', 'filter']) newImages[i].style[key] = style[key];
    });
    clone.removeAttribute('data-object-autoplay-next');
    clone.querySelectorAll('[data-object-autoplay-hero]').forEach(img => {
      img.removeAttribute('data-object-autoplay-hero'); img.dataset.outgoingHero = 'true';
    });
    Object.assign(clone.style, {width: pages[previous].width + 'px', height: pages[previous].height + 'px', transformOrigin: '0 0', transform: 'scale(' + scale + ')', opacity: '1'});
    cover = document.createElement('div');
    const layer = cover;
    layer.className = 'object-transition-cover'; layer.setAttribute('aria-hidden', 'true');
    layer.inert = true;
    Object.assign(layer.style, {position: 'fixed', left: viewport.left + 'px', top: viewport.top + 'px', width: viewport.width + 'px', height: viewport.height + 'px', overflow: 'hidden', pointerEvents: 'none', zIndex: '14000'});
    layer.append(clone); document.body.append(layer);
    window.objectTransitionActive = true;
    return () => {
      window.objectTransitionActive = false;
      const incoming = stage.firstElementChild;
      Promise.all([...incoming.querySelectorAll('img')].map(img => img.decode().catch(() => {})))
        .then(() => document.fonts.ready)
        .then(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
        .then(() => {
          if (cover !== layer || stage.firstElementChild !== incoming) return;
          const fade = layer.animate([{opacity: 1}, {opacity: 0}], {duration: reducedMotion.matches ? 0 : 420, easing: 'ease-in-out', fill: 'forwards'});
          return fade.finished.catch(() => {});
        }).finally(() => { layer.remove(); if (cover === layer) cover = null; });
    };
  };
  const stop = () => {
    clearTimeout(timer); timer = null;
    zoom?.cancel(); zoom = null; active = null;
  };
  function tick() {
    timer = null;
    if (!active || document.hidden) return;
    if (!active.root.isConnected || location.hash.slice(1).replace('-', ':') !== active.id) { stop(); return; }
    const remaining = active.deadline - performance.now();
    if (remaining > 0) { timer = setTimeout(tick, remaining); return; }
    const next = active.next;
    // Keep the zoom in place until the outgoing frame has been captured.
    window.pendingPrototypeTransition = {type: 'DISSOLVE', duration: .35};
    location.hash = next;
  }
  function activity() {
    if (!active) return;
    active.deadline = performance.now() + 5000;
    if (!document.hidden && timer === null) timer = setTimeout(tick, 5000);
  }
  for (const event of ['pointermove', 'pointerdown', 'wheel', 'keydown', 'touchstart', 'scroll']) {
    document.addEventListener(event, activity, {passive: true, capture: true});
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearTimeout(timer); timer = null; zoom?.pause(); }
    else { zoom?.play(); activity(); }
  });
  reducedMotion.addEventListener('change', e => { if (e.matches) { zoom?.cancel(); zoom = null; } });
  window.setupKilnNavigation = (id, stage) => {
    stop(); setup?.(id, stage);
    if (!isCarousel(id)) return;
    const reactions = pages[id].interactions || [];
    const right = reactions.find(([, , actions, b]) => b && b[0] > 1100 && b[0] < 1350 && b[2] < 180 && actions.some(a => isCarousel(a.destinationId)));
    const center = reactions.find(([, , actions, b]) => b && b[2] >= 250 && Math.abs(b[0] + b[2] / 2 - 960) < 120 && actions.some(a => a.destinationId && !isCarousel(a.destinationId)));
    if (!right || !center) return;
    const slot = stage.querySelector('[data-node-id="' + center[0] + '"]');
    const photo = container => [...(container?.querySelectorAll('img') || [])].find(img => /\.(png|jpe?g|webp)(?:$|\?)/i.test(img.getAttribute('src') || ''));
    const image = photo(slot) || (slot?.parentElement !== stage.firstElementChild ? photo(slot?.parentElement) : null);
    if (!image) return;
    // Scale the complete photo slot so its internal scan crop stays stable.
    let zoomTarget = image.closest('[data-node-id]');
    if (!zoomTarget || zoomTarget === stage.firstElementChild ||
        getComputedStyle(zoomTarget).display === 'contents') zoomTarget = image.parentElement;
    zoomTarget.style.transformOrigin = '50% 55%';
    image.dataset.objectAutoplayPhoto = 'true';
    const next = right[2].find(a => isCarousel(a.destinationId)).destinationId;
    preload(next);
    const root = stage.firstElementChild;
    root.dataset.objectAutoplayNext = next;
    zoomTarget.dataset.objectAutoplayHero = 'true';
    active = {id, next, root, deadline: performance.now() + 5000};
    if (!reducedMotion.matches) {
      zoom = zoomTarget.animate([{scale: '1'}, {scale: '1.045'}], {duration: 5000, easing: 'linear', fill: 'forwards'});
    }
    activity();
  };
})();
