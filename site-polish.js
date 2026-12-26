(() => {
  const setup = window.setupKilnNavigation;
  const pages = window.kilnPages, groups = window.kilnCatalog.groups;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let promptEvents;
  function setupCraftPrompt(root, stage) {
    promptEvents?.abort();
    const ring = root.querySelector('.craft-prompt');
    if (!ring) return;
    // Prototype buttons cover the illustration. Measure the fixed frame, never the animated SVG.
    const frame = ring.parentElement;
    const track = event => {
      const r = frame.getBoundingClientRect();
      const distance = Math.hypot(event.clientX - r.left - r.width / 2, event.clientY - r.top - r.width / 2);
      ring.classList.toggle('is-pointed', distance <= r.width / 2);
    };
    const clear = () => ring.classList.remove('is-pointed');
    promptEvents = new AbortController();
    const options = {signal: promptEvents.signal};
    stage.addEventListener('pointermove', track, options);
    stage.addEventListener('pointerleave', clear, options);
    stage.addEventListener('pointercancel', clear, options);
  }
  let entrances = [];
  const clearEntrances = () => { entrances.forEach(a => a.cancel()); entrances = []; };
  preference.addEventListener('change', e => { if (e.matches) clearEntrances(); });
  function feedback(areas, visuals, className) {
    visuals.forEach(el => el.classList.add(className));
    const update = () => {
      const on = areas.some(el => el.matches(':hover') || el === document.activeElement);
      visuals.forEach(el => el.classList.toggle('is-hovered', on));
    };
    for (const el of areas) for (const event of ['pointerenter','pointerleave','focus','blur']) el.addEventListener(event, update);
  }
  function button(stage, bounds, label, target, className) {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'hotspot ' + className; b.setAttribute('aria-label', label);
    b.dataset.destination = target;
    const [x,y,w,h] = bounds;
    Object.assign(b.style, {left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    b.onclick = () => { location.hash = target; };
    stage.append(b); return b;
  }
  const routes = {
    '742:7097': {淘泥:'742:7269',运泥:'742:7322',练泥:'742:8829',拉胚:'742:8774',修胚:'742:8719',印花:'742:8489',施釉:'742:8544',烧窑:'742:8599'},
    '742:11230': {开采:'742:11738',淘洗:'742:11792',陈腐:'742:11845',练泥:'742:13023',成型:'742:13077',装饰:'742:13130',施釉:'742:12907',烧窑:'742:12962'},
    '742:16063': {淘泥:'749:18482',运泥:'749:18705',拉胚:'749:18766',修胚:'749:18828',施釉:'751:18947',烧窑:'756:19063'},
    '745:16683': {淘泥:'1094:4839',运泥:'1094:4776',练泥:'1097:5273',拉胚:'1096:5018',修胚:'1096:5080',施釉:'1065:4483',烧窑:'1098:5469'}
  };
  const normalize = text => text.replace(/\s/g,'').replace('拉坯','拉胚').replace('修坯','修胚').replace('印坯','印花').replace('印胚','印花').replace('上釉','施釉');
  window.setupKilnNavigation = (id, stage) => {
    clearEntrances(); setup?.(id, stage);
    const page = pages[id], root = stage.firstElementChild;
    if (id === '742:8883') {
      root.style.overflow = 'hidden';
      for (const [i, pair] of [['742:8888','742:8889'],['742:8890','742:8891'],['742:8892','742:8893']].entries()) {
        const layers = pair.map(node => root.querySelector('[data-node-id="'+node+'"]'));
        if (layers.some(layer => !layer)) continue;
        const cloud = document.createElement('div');
        cloud.className = 'craft-cloud-layer craft-cloud-layer-' + i;
        root.insertBefore(cloud, layers[0]);
        layers.forEach(layer => cloud.append(layer));
      }
    }
    setupCraftPrompt(root, stage);
    const topicPage = groups.some(g => g.culture===id || g.history===id) || /文化与经济|衡山窑和|衡州窑青瓷/.test(page.name);
    if (topicPage) for (const [node, , actions, bounds] of page.interactions || []) {
      if (!bounds || bounds[0]>1000 || bounds[1]<240 || bounds[1]>930 || bounds[2]<200 || bounds[3]>180) continue;
      if (!actions.some(a => a.destinationId)) continue;
      const el = stage.querySelector('[data-node-id="'+node+'"]');
      const hit = stage.querySelector('[data-prototype-node="'+node+'"]');
      if (!el) continue;
      const visuals = el.matches('p') ? [el] : [...el.querySelectorAll('p')];
      if (visuals.length) feedback([el,hit].filter(Boolean),visuals,'topic-hover-target');
    }
    if (id === '742:4862') {
      const cards = [
        ['742:7072','742:7097','岳州窑'], ['742:7088','742:11230','长沙窑'],
        ['742:7090','745:16683','衡州窑'], ['742:7079','742:16063','衡山窑']
      ];
      cards.forEach(([node,target,label],i) => {
        const art = stage.querySelector('[data-node-id="'+node+'"]');
        const hit = button(stage,[i*480,244,480,638],label,target,'home-kiln-card');
        if (!art) return;
        feedback([hit],[art],'home-feature-art');
        const image = art.querySelector('img');
        if (image && !preference.matches) entrances.push(image.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:650,delay:80+i*80,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}));
      });
    }
    const popupParent = window.kilnCatalog.historyPopupParents?.[id] || (['742:10243','742:10469','742:10317','742:10393','742:10545'].includes(id) ? '1274:29959' : null);
    const hasClose = popupParent && page.interactions.some(r=>r[2].some(a=>a.destinationId===popupParent));
    if (popupParent && !hasClose) {
      const closePopup = () => { location.hash=popupParent; };
      for (const el of root.querySelectorAll('[role="link"],p,a')) if (el.textContent.trim()==='返回') {
        el.onclick=closePopup;
        el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();closePopup();}};
      }
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(!root.isConnected || root!==stage.firstElementChild) return;
        const scale=Math.min(innerWidth/1920,innerHeight/1080),base=stage.getBoundingClientRect();
        const icon=[...root.querySelectorAll('img')].find(img=>{
          const r=img.getBoundingClientRect(),x=(r.left-base.left)/scale,y=(r.top-base.top)/scale;
          return x>1550&&y>200&&y<650&&r.width/scale>50&&r.width/scale<150&&r.height/scale>50&&r.height/scale<150;
        });
        if(icon){const r=icon.getBoundingClientRect();const hit=button(stage,[(r.left-base.left)/scale,(r.top-base.top)/scale,r.width/scale,r.height/scale],'关闭窑址介绍',popupParent,'history-popup-close');hit.dataset.prototypeNode='history-popup-close';}
      }));
    }
    if (!/工艺技巧/.test(page.name) || page.width>1920 || groups.some(g=>g.history===id)) return;
    const map = routes[window.activeKilnEntry]; if (!map) return;
    let attempts=0;
    const linkSidebar = () => {
      if (!root.isConnected || stage.firstElementChild!==root) return;
      const scale = Math.min(innerWidth/1920,innerHeight/1080), base=stage.getBoundingClientRect();
      const labels = [...root.querySelectorAll('p')].filter(p=>{
        const r=p.getBoundingClientRect(); return map[normalize(p.textContent)] && (r.left-base.left)/scale>1650 && (r.top-base.top)/scale>250 && (r.top-base.top)/scale<930;
      });
      if (!labels.length && ++attempts<15) { requestAnimationFrame(linkSidebar); return; }
      for (const label of labels) {
        const text=normalize(label.textContent),r=label.getBoundingClientRect();
        const cx=(r.left+r.width/2-base.left)/scale,y=(r.top-base.top)/scale;
        const old=(page.interactions||[]).find(([, , aa,b])=>b && cx>=b[0]&&cx<=b[0]+b[2]&&y+10>=b[1]&&y+10<=b[1]+b[3]&&aa.some(a=>a.destinationId));
        const target=old?.[2].find(a=>a.destinationId)?.destinationId || map[text];
        if (!pages[target]) continue;
        const thumbnail=[...root.querySelectorAll('img')].filter(img=>{const q=img.getBoundingClientRect();return q.width/scale>40&&q.width/scale<160&&q.height/scale>40&&q.height/scale<170&&Math.abs(q.left+q.width/2-(r.left+r.width/2))<75*scale&&Math.abs(q.bottom-r.top)<50*scale;}).sort((a,b)=>Number(b.src.endsWith('.png'))-Number(a.src.endsWith('.png')))[0];
        const hit=button(stage,[cx-58,y-122,116,166],text,target,'craft-step-link');
        feedback([hit],[label,thumbnail].filter(Boolean),'craft-sidebar-visual');
      }
    };
    requestAnimationFrame(linkSidebar);
  };
})();
