(() => {
  const setup=window.setupKilnNavigation;
  const popupIds=new Set(['1302:800','1302:836','1302:891','1302:946']);
  let refresh=null;
  window.addEventListener('resize',()=>requestAnimationFrame(()=>refresh?.()));
  window.setupKilnNavigation=(id,stage)=>{
    refresh=null; setup?.(id,stage);
    if(!popupIds.has(id))return;
    const root=stage.firstElementChild;
    const left=root.querySelector('img[src$="259c7a1cc6daf9fa.svg"]');
    const right=root.querySelector('img[src$="c6e06c2bcc2d27a5.svg"]');
    if(!left||!right)return;
    const leftFrame=left.closest('[data-node-id]'),rightFrame=right.closest('[data-node-id]');
    const first=leftFrame.compareDocumentPosition(rightFrame)&Node.DOCUMENT_POSITION_FOLLOWING?leftFrame:rightFrame;
    const bridge=document.createElement('div');bridge.dataset.bookSeam='true';bridge.setAttribute('aria-hidden','true');
    Object.assign(bridge.style,{position:'absolute',background:'#e0e7e0',pointerEvents:'none'});
    first.parentElement.insertBefore(bridge,first);
    const place=()=>{
      if(!root.isConnected||stage.firstElementChild!==root)return;
      const scale=Math.min(innerWidth/1920,innerHeight/1080),a=left.getBoundingClientRect(),b=right.getBoundingClientRect(),base=stage.getBoundingClientRect();
      const x=(Math.min(a.right,b.left)-base.left)/scale-28;
      const end=(Math.max(a.right,b.left)-base.left)/scale+28;
      const top=(Math.max(a.top,b.top)-base.top)/scale+14;
      const bottom=(Math.min(a.bottom,b.bottom)-base.top)/scale-1;
      Object.assign(bridge.style,{left:x+'px',top:top+'px',width:(end-x)+'px',height:(bottom-top)+'px'});
    };
    refresh=place;
    Promise.all([left.decode().catch(()=>{}),right.decode().catch(()=>{})]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(place)));
  };
})();
