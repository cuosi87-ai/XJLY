(() => {
  const setup = window.setupKilnNavigation;
  const back = document.createElement('button');
  back.id = 'craft-floating-back'; back.type = 'button'; back.textContent = '返回';
  back.hidden = true; document.body.append(back);
  let originalBack = null;
  const backFont = 50 * 96 / 72; // 50pt in CSS pixels at the design's scale.
  const viewport = document.getElementById('viewport');
  let pinnedHeading = [];
  const placeHeading = () => {
    const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
    const offset = viewport.scrollLeft / scale;
    for (const item of pinnedHeading) {
      item.element.style.left = (item.left + offset) + 'px';
    }
  };
  viewport.addEventListener('scroll', placeHeading, {passive: true});
  window.addEventListener('resize', placeHeading);
  const placeBack = () => {
    if (back.hidden) return;
    const rect = document.getElementById('viewport').getBoundingClientRect();
    const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
    Object.assign(back.style, {right: (innerWidth - rect.right + 30 * scale) + 'px', bottom: (innerHeight - rect.bottom + 30 * scale) + 'px', fontSize: (backFont * scale) + 'px'});
  };
  window.addEventListener('resize', placeBack);
  back.onclick = () => originalBack?.click();
  window.setupKilnNavigation = (id, stage) => {
    setup?.(id, stage);
    back.hidden = true; originalBack = null;
    pinnedHeading = [];
    const headings = {
      '742:8883': [['742:8902',727], ['742:8924',952]],
      '742:13209': [['742:13228',727], ['742:13248',952]],
      '742:15992': [['742:16009',727], ['742:16032',952]],
      '745:17815': [['745:17834',727], ['745:17857',984]]
    };
    // Use the Figma design coordinates, not a computed position read while
    // Tailwind is still generating the newly inserted page's layout rules.
    for (const [node,left] of headings[id] || []) {
      const element = stage.querySelector('[data-node-id="' + node + '"]');
      if (!element) continue;
      pinnedHeading.push({element, left});
      element.classList.add('craft-following-heading');
    }
    if (pinnedHeading.length) { placeHeading(); requestAnimationFrame(placeHeading); }
    const catalog = window.kilnCatalog;
    const isCraft = catalog.groups.some(g => g.craft === id);
    if (isCraft) {
      const originals = [...stage.querySelectorAll('a,p,[role="link"]')].filter(el => el.textContent.trim() === '返回');
      originalBack = originals.find(el => typeof el.onclick === 'function');
      if (originalBack) {
        const colors = {'742:7097':'#606a51','742:11230':'#7d4614','742:16063':'#4d6d63','745:16683':'#a37735'};
        back.style.color = colors[window.activeKilnEntry] || '#606a51';
        back.style.fontFamily = '"Ma Shan Zheng:Regular", cursive';
        for (const el of originals) {
          el.style.visibility = 'hidden'; el.tabIndex = -1;
          const node = el.getAttribute('data-node-id');
          if (node) stage.querySelectorAll('[data-prototype-node="' + node + '"]').forEach(h => {h.hidden = true; h.tabIndex = -1;});
        }
        back.hidden = false; placeBack(); requestAnimationFrame(placeBack);
      }
    }
    const layouts = {
    '742:7097': [
      ['742:7138', '742:7138', '742:8883', '匠心工艺'],
      ['742:7139', '742:7139', '742:7376', '瓷韵器物'],
      ['742:7141', '742:7141', '1274:29959', '窑火薪传'],
      ['742:7140', '742:7224', '742:10697', '瓷史文脉']
    ],
    '742:11230': [
      ['742:11313','742:11313','742:13209','匠心工艺'],
      ['1005:3867','742:11291','742:11320','瓷韵器物'],
      ['742:11302','742:11302','742:11366','窑火薪传'],
      ['742:11301','742:11301','742:11898','瓷史文脉']
    ],
    '742:16063': [
      ['742:16139','742:16139','742:15992','匠心工艺'],
      ['742:16137','742:16137','989:1763','瓷韵器物'],
      ['742:16138','742:16138','742:15024','窑火薪传'],
      ['742:16140','742:16140','743:16620','瓷史文脉']
    ],
    '745:16683': [
      ['745:16748','745:16748','745:17815','匠心工艺'],
      ['1267:22933','1267:22933','985:1145','瓷韵器物'],
      ['745:16743','745:16743','745:16795','窑火薪传'],
      ['745:16761','745:16761','747:18440','瓷史文脉']
    ]};
    const craftEntries = isCraft ? (window.kilnPages[id].interactions || []).flatMap(([node, , actions]) => {
      const element = stage.querySelector('[data-node-id="' + node + '"]');
      const action = actions.find(a => a.type === 'NODE' && a.destinationId);
      if (!element?.querySelector('img') || !action) return [];
      return [[node, node, action.destinationId, window.kilnPages[action.destinationId]?.name || '查看工艺']];
    }) : [];
    const entries = layouts[id] || craftEntries;
    if (!entries) return;
    for (const [node, trigger, target, label] of entries) {
      const illustration = stage.querySelector('[data-node-id="' + node + '"]');
      if (!illustration) continue;
      illustration.classList.add('yuezhou-entry-illustration');
      const hotspot = stage.querySelector('[data-prototype-node="' + trigger + '"]');
      for (const area of [illustration, hotspot].filter(Boolean)) {
        const update = () => illustration.classList.toggle('is-hovered',
          [illustration, hotspot].filter(Boolean).some(el => el.matches(':hover') || el === document.activeElement));
        area.addEventListener('pointerenter', update);
        area.addEventListener('pointerleave', update);
        area.addEventListener('focus', update);
        area.addEventListener('blur', update);
      }
      // The visual and its transparent click region share the same destination.
      illustration.setAttribute('role', 'link');
      illustration.setAttribute('aria-label', label);
      if (!hotspot) illustration.tabIndex = 0;
      illustration.addEventListener('click', () => { location.hash = target; });
      illustration.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); location.hash = target; }
      });
    }
  };
})();
