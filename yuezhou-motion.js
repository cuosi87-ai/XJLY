(() => {
  const setup = window.setupKilnNavigation;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let animations = [], currentRoot = null;
  const stop = () => { animations.forEach(a => a.cancel()); animations = []; };
  preference.addEventListener('change', event => { if (event.matches) stop(); });
  const ease = 'cubic-bezier(.22, 1, .36, 1)';
  function reveal(element, delay, distance, duration) {
    if (!element || preference.matches) return;
    const animation = element.animate([
      {opacity: 0, translate: '0 ' + distance + 'px'},
      {opacity: 1, translate: '0 0'}
    ], {duration, delay, easing: ease, fill: 'backwards'});
    animations.push(animation);
    if (element instanceof HTMLImageElement) {
      animation.pause();
      element.decode().catch(() => {}).then(() => {
        if (element.isConnected && currentRoot?.contains(element) && !preference.matches) animation.play();
        else animation.cancel();
      });
    }
  }
  window.setupKilnNavigation = (id, stage) => {
    stop(); setup?.(id, stage);
    currentRoot = stage.firstElementChild;
    if (window.objectTransitionActive) return;
    const catalog = window.kilnCatalog;
    const isKilnPage = catalog.rows.some(row => row[0] === id) || catalog.groups.some(group => group.entry === id);
    if (!isKilnPage || !currentRoot || preference.matches || ['742:591','742:4862','742:2735'].includes(id)) return;
    // One short entrance per visit; the settled page remains still and interactive.
    if (!currentRoot.getAnimations().length) {
      const transition = currentRoot.animate([{opacity: .35}, {opacity: 1}], {duration: 280, easing: 'ease-out'});
      animations.push(transition);
    }
    if (catalog.groups.some(group => group.entry === id)) {
      const ornaments = {
        '742:7097': ['742:7099', '742:7143'],
        '742:11230': ['742:11232', '742:11315'],
        '742:16063': ['1267:22908', '1267:22906'],
        '745:16683': ['1267:22927', '1267:22930']
      };
      if (ornaments[id]) {
        for (const [node, amplitude, duration] of [
          [ornaments[id][0], 3, 7000],
          [ornaments[id][1], -3.5, 8000]
        ]) {
          const decoration = stage.querySelector('[data-node-id="' + node + '"]');
          const image = decoration?.querySelector('img');
          if (!image) continue;
          decoration.style.pointerEvents = 'none';
          image.dataset.ambientDecoration = node;
          const sway = image.animate([
            {rotate: '0deg', translate: '0 0'},
            {rotate: amplitude + 'deg', translate: '0 -2px'},
            {rotate: '0deg', translate: '0 0'},
            {rotate: -amplitude + 'deg', translate: '0 2px'},
            {rotate: '0deg', translate: '0 0'}
          ].map(frame => ({...frame, easing: 'ease-in-out'})), {duration, iterations: Infinity, easing: 'linear'});
          animations.push(sway);
        }
      }
      for (const [index, illustration] of [...stage.querySelectorAll('.yuezhou-entry-illustration')].entries()) {
        // Animate the image inside, leaving the existing hover and hit regions intact.
        reveal(illustration?.querySelector('img'), 90 + index * 85, 10, 680);
      }
      return;
    }
    const name = window.kilnPages[id]?.name || '';
    const gallery = /瓷韵|器物|碗|盏|盘|壶|罐|钵|灯|盒|奁|唾盂|佛塔|砚台|虎子|烛台|瓶|炉|坛|盖/.test(name);
    if (!gallery) return;
    const galleryRoot = currentRoot;
    requestAnimationFrame(() => {
      if (galleryRoot !== currentRoot || currentRoot !== stage.firstElementChild || !currentRoot || preference.matches) return;
      const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
      const seen = new Set();
      const images = [...currentRoot.querySelectorAll('img')].filter(img => {
        if (!/\.(png|jpe?g|webp)(?:$|\?)/i.test(img.getAttribute('src') || '')) return false;
        const slot = img.closest('[data-node-id]');
        if (!slot || seen.has(slot)) return false;
        const r = slot.getBoundingClientRect(), root = currentRoot.getBoundingClientRect();
        const w = r.width / scale, h = r.height / scale, y = (r.top - root.top) / scale;
        if (w < 110 || h < 110 || w > 620 || h > 640 || y < 220 || y > 970) return false;
        seen.add(slot); return true;
      }).slice(0, 12);
      images.forEach((img, index) => reveal(img, Math.min(index * 45, 225), 5, 480));
    });
  };
})();
