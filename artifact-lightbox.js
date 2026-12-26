(() => {
  const setup = window.setupKilnNavigation;
  const viewer = document.createElement('dialog'); viewer.id = 'artifact-viewer';
  viewer.setAttribute('aria-label','器物放大查看');
  const figure = document.createElement('figure'); figure.className = 'artifact-enlargement';
  const inner = document.createElement('div'); inner.className = 'artifact-enlargement-inner'; figure.append(inner);
  const closeButton = document.createElement('button'); closeButton.type = 'button'; closeButton.className = 'artifact-close';
  closeButton.textContent = '×'; closeButton.setAttribute('aria-label','关闭放大查看');
  viewer.append(figure,closeButton); document.body.append(viewer);
  let trigger = null, dimensions = null;
  function close(restoreFocus = true) {
    if (viewer.open) viewer.close();
    inner.replaceChildren(); dimensions = null;
    if (restoreFocus && trigger?.isConnected) trigger.focus({preventScroll:true});
    trigger = null;
  }
  closeButton.onclick = () => close();
  viewer.addEventListener('click', e => { if (e.target===viewer) close(); });
  viewer.addEventListener('keydown', e => {
    if (e.key==='Escape') { e.preventDefault(); e.stopPropagation(); close(); }
  });
  viewer.addEventListener('cancel', e => { e.preventDefault(); close(); });
  function size() {
    if (!dimensions) return;
    const {width,height,pageScale} = dimensions;
    const scale = Math.min(innerWidth*.78/width,innerHeight*.8/height,pageScale*2.5);
    Object.assign(figure.style,{width:width*scale+'px',height:height*scale+'px'});
    Object.assign(inner.style,{width:width+'px',height:height+'px',transform:'scale('+scale+')'});
  }
  window.addEventListener('resize',size);
  function enlarge(source,button) {
    const r = source.getBoundingClientRect(), pageScale = Math.min(innerWidth/1920,innerHeight/1080);
    const width=r.width/pageScale,height=r.height/pageScale;
    const clone=source.cloneNode(true), originals=[source,...source.querySelectorAll('*')], copies=[clone,...clone.querySelectorAll('*')];
    originals.forEach((el,i)=>{
      const style=getComputedStyle(el), copy=copies[i];
      copy.removeAttribute('id'); copy.removeAttribute('class'); copy.removeAttribute('tabindex');
      copy.removeAttribute('role'); copy.removeAttribute('data-node-id');
      for (const property of style) copy.style.setProperty(property,style.getPropertyValue(property));
      if (el.getAnimations().some(a=>a.effect.getKeyframes().some(frame=>frame.opacity!==undefined))) copy.style.opacity='1';
      copy.style.animation='none'; copy.style.transition='none'; copy.style.pointerEvents='none';
    });
    // Preserve each photo's crop and mask, rather than exposing the whole source scan.
    Object.assign(clone.style,{position:'relative',left:'0px',top:'0px',right:'auto',bottom:'auto',margin:'0',width:width+'px',height:height+'px',transform:'none',translate:'none',scale:'none',rotate:'none',opacity:'1'});
    inner.replaceChildren(clone); trigger=button; dimensions={width,height,pageScale}; size();
    if (!viewer.open) viewer.showModal();
    closeButton.focus({preventScroll:true});
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) figure.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'});
  }
  window.setupKilnNavigation = (id,stage) => {
    close(false); setup?.(id,stage);
    const page=window.kilnPages[id];
    const catalog=window.kilnCatalog;
    const kilnPage=['yuezhouIds','changshaIds','hengshanIds','hengzhouIds'].some(key=>catalog[key]?.includes(id));
    const name=page.name.replace(/\s/g,'');
    const sectionPage=catalog.groups.some(group=>['entry','craft','objects','history','culture'].some(key=>group[key]===id));
    if (!kilnPage || sectionPage || catalog.historyPopupParents?.[id] || /^(瓷韵器物|器物)/.test(name) ||
        !/碗|盏|盘|碟|杯|盅|壶|罐|钵|盆|洗|鼓|灯|盒|奁|唾盂|佛塔|砚|虎子|烛台|瓶|炉|坛|盖|斧|匣体|火照|不常见类型/.test(name)) return;
    const root=stage.firstElementChild;
    document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if (!root.isConnected || root!==stage.firstElementChild) return;
      const scale=Math.min(innerWidth/1920,innerHeight/1080),base=stage.getBoundingClientRect(),seen=new Set();
      for(const image of root.querySelectorAll('img')) {
        if(!/\.(png|jpe?g|webp)(?:$|\?)/i.test(image.getAttribute('src')||'')) continue;
        let slot=image.closest('[data-node-id]');
        if (!slot || getComputedStyle(slot).display==='contents') slot=image.parentElement;
        if(!slot || seen.has(slot)) continue;
        const r=slot.getBoundingClientRect(),x=(r.left-base.left)/scale,y=(r.top-base.top)/scale,w=r.width/scale,h=r.height/scale;
        if(w<60||h<60||w>800||h>780||y<130||y+h>920||x<0||x+w>1850) continue;
        seen.add(slot);
        const button=document.createElement('button');button.type='button';button.className='hotspot artifact-enlarge-hit';
        button.setAttribute('aria-label','放大查看器物');button.setAttribute('aria-haspopup','dialog');
        button.dataset.artifactSlot=slot.getAttribute('data-node-id')||'';
        Object.assign(button.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
        button.onclick=()=>enlarge(slot,button);stage.append(button);
      }
    })));
  };
})();
