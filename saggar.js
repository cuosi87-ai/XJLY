(() => {
  const previous = window.setupKilnNavigation;
  let dispose = () => {};
  window.setupKilnNavigation = (id, stage) => {
    dispose();
    previous?.(id, stage);
    const page = window.kilnPages[id];
    const yuezhou = window.kilnCatalog.yuezhouIds.includes(id);
    if (yuezhou && (/工艺技巧/.test(page.name) || ['742:8654','742:8690'].includes(id))) {
      const hasLabel = [...stage.querySelectorAll('p')].some(p => p.textContent.replace(/\s/g,'').includes('·岳州窑'));
      if (!hasLabel) {
        const label = document.createElement('p');
        label.textContent = '· 岳州窑';
        label.className = 'yuezhou-kiln-label';
        Object.assign(label.style, {position:'absolute',left:'349px',top:'88px',margin:0,
          fontFamily:'"Ma Shan Zheng:Regular"',fontSize:'46.996px',lineHeight:'normal',color:'#606a51'});
        stage.append(label);
      }
    }
    if (id !== '742:8690') return;
    const byId = n => stage.querySelector('[data-node-id="'+n+'"]');
    const bowls = [byId('742:8709'), byId('742:8713')];
    const pots = [byId('742:8711'), byId('742:8710')];
    const lid = byId('742:8712');
    if (!lid || bowls.some(b => !b) || pots.some(p => !p)) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const status = byId('742:8718');
    status.setAttribute('role','status');
    Object.assign(status.style,{left:'630px',top:'940px',width:'780px',textAlign:'center',fontSize:'28px'});
    byId('742:8717').hidden=true;

    // Positions in the 1920 × 1080 artwork. Both crops share the same opening.
    const spread = [{x:626,y:355}, {x:1026,y:355}];
    const stack = [{x:844,y:299}, {x:844,y:478}];
    const lidPose = {open:'translate(-116px,60px)', raised:'translate(-116px,-38px)', closed:'translate(-116px,205px)'};
    const clay = ['grayscale(1) contrast(.50) brightness(1.32) sepia(.36)',
      'grayscale(1) contrast(.48) brightness(1.49) sepia(.36)'];
    const shadow=byId('742:8703');
    shadow.hidden=true;
    const bases=pots.map(()=>{
      const base=document.createElement('div');
      Object.assign(base.style,{position:'absolute',width:'400px',height:'88px',pointerEvents:'none',
        background:'radial-gradient(ellipse,#4f371d61,transparent 70%)'});
      lid.parentElement.append(base);
      return base;
    });
    const angle = lid.firstElementChild;
    const loaded = [null,null];
    let phase, generation=0, drag=null;
    const animations = new Set();
    const wait = ms => new Promise(resolve=>setTimeout(resolve,reduced?0:ms));
    function motion(node, frames, duration) {
      Object.assign(node.style,frames[frames.length-1]);
      if(reduced)return Promise.resolve();
      const a=node.animate(frames,{duration,easing:'cubic-bezier(.4,0,.2,1)'});
      animations.add(a);
      return a.finished.catch(()=>{}).finally(()=>animations.delete(a));
    }
    function button(label,x,y,w,h,callback) {
      const b=document.createElement('button');
      b.type='button'; b.textContent=label; b.className='saggar-control';
      Object.assign(b.style,{position:'absolute',left:x+'px',top:y+'px',width:w+'px',height:h+'px',
        zIndex:12000,border:'1px solid #606a51',borderRadius:'12px',background:'#eeeadde8',
        color:'#506047',font:'26px "Inter:Regular",sans-serif',cursor:'pointer',touchAction:'none'});
      b.onclick=callback; stage.append(b);return b;
    }
    const action=button('合上匣钵盖',850,855,340,62,closeLid);
    const reset=button('重新体验',220,865,300,62,restart);
    const lidButton=button('',850,75,380,150,closeLid);
    lidButton.style.background='transparent';lidButton.style.border='none';
    lidButton.setAttribute('aria-label','合盖');
    lid.style.zIndex=110;
    pots.forEach((pot,i)=>{
      pot.style.left='0px';
      pot.style.top='0px';
      pot.style.zIndex=i?10:20;
      pot.style.pointerEvents='none';
      // Follow the inner edge of the chipped lip, keeping the photographed wall in front.
      const front=pot.firstElementChild.cloneNode(true);
      front.style.clipPath='polygon(0 88px,47px 88px,53px 96px,65px 104px,85px 111px,105px 118px,139px 125px,155px 126px,168px 130px,204px 130px,237px 127px,260px 123px,282px 117px,302px 108px,316px 96px,324px 84px,100% 84px,100% 100%,0 100%)';
      front.style.zIndex=2;
      front.setAttribute('aria-hidden','true');
      pot.append(front);
    });
    function point(e) {
      const r=stage.getBoundingClientRect();
      return {x:(e.clientX-r.left)*1920/r.width,y:(e.clientY-r.top)*1080/r.height};
    }
    const buttons=bowls.map((source,i)=>{
      const b=button('',212,i?539:223,342,292,e=>{if(e.detail===0)load(i)});
      b.style.background='transparent';b.style.border='none';
      b.setAttribute('aria-label',i?'装入盏':'装入碗');
      b.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0||drag||b.disabled)return;
        b.setPointerCapture(e.pointerId);
        drag={id:e.pointerId,start:point(e),source,b,moved:false};
      };
      b.onpointermove=e=>{
        if(drag?.id!==e.pointerId)return;
        const pos=point(e),dx=pos.x-drag.start.x,dy=pos.y-drag.start.y;
        if(!drag.moved&&Math.hypot(dx,dy)<10)return;
        drag.moved=true;
        source.style.translate=dx+'px '+dy+'px';
        source.style.zIndex=13000;
        b.style.cursor='grabbing';
      };
      b.onpointerup=e=>{
        if(drag?.id!==e.pointerId)return;
        const moved=drag.moved, pos=point(e);
        cancelDrag();
        if(!moved)return load(i);
        const target=spread.findIndex(p=>pos.x>=p.x&&pos.x<=p.x+369&&pos.y>=p.y-25&&pos.y<=p.y+326);
        if(target>=0)load(i,target,pos);
        else status.textContent='请将器物拖到匣钵内，或点击左侧器物装入';
      };
      b.onlostpointercapture=b.onpointercancel=cancelDrag;
      return b;
    });
    function cancelDrag(){
      if(!drag)return;
      drag.source.style.translate='';
      drag.source.style.zIndex='';
      drag.b.style.cursor='pointer';
      drag=null;
    }
    function setAction(text,enabled,callback){
      action.textContent=text;action.disabled=!enabled;action.onclick=callback;
      action.style.opacity=enabled?'1':'.45';
      lidButton.disabled=phase!=='ready';
      lidButton.hidden=lidButton.disabled;
    }
    async function load(i,target=i,pos) {
      if(phase!=='loading'||buttons[i].disabled)return;
      const token=generation;
      const slot=loaded[target]?1-target:target;
      const pot=pots[slot],source=bowls[i],vessel=source.cloneNode(true);
      loaded[slot]=vessel;
      buttons[i].disabled=true;
      source.style.visibility='hidden';
      vessel.removeAttribute('data-node-id');
      vessel.dataset.item=i;
      vessel.setAttribute('aria-hidden','true');
      vessel.classList.add('saggar-vessel');
      // Align the visible rim, accounting for transparent padding in each source.
      const left=i?56:36,top=i?47:27;
      Object.assign(vessel.style,{left:left+'px',top:top+'px',zIndex:1,pointerEvents:'none',
        filter:'drop-shadow(0 8px 9px #38210e66)'});
      stage.append(vessel);
      const center=spread[slot].x+194;
      const start=pos ? {x:center,y:spread[slot].y+50}
        : {x:source.offsetLeft+source.offsetWidth/2,y:source.offsetTop+source.offsetHeight/2};
      const dx=start.x-center,dy=start.y-(spread[slot].y+top+source.offsetHeight/2);
      status.textContent='正在装入'+(i?'盏':'碗')+'（'+loaded.filter(Boolean).length+'/2）';
      const lift=pos?54:108;
      vessel.style.zIndex=100;
      await motion(vessel,[
        {transform:place({x:spread[slot].x+dx,y:spread[slot].y+dy})},
        {transform:place({x:spread[slot].x,y:spread[slot].y-lift})}
      ],pos?140:450);
      if(token!==generation)return;
      pot.append(vessel);
      vessel.style.zIndex=1;
      await motion(vessel,[{transform:'translate(0,-'+lift+'px)'},{transform:'translate(0,0)'}],350);
      if(token!==generation)return;
      vessel.dataset.seated='true';
      const count=loaded.filter(v=>v?.dataset.seated).length;
      if(count===1){
        status.textContent='已装入'+(i?'盏':'碗')+'，请将另一件器物放入空匣钵（1/2）';
        return;
      }
      phase='stacking';
      status.textContent='两件器物已装好，正在叠放匣钵';
      setAction('叠放中…',false);
      await wait(800);
      if(token!==generation)return;
      await arrange(true);
      if(token!==generation)return;
      phase='ready';
      setAction('合上匣钵盖',true,closeLid);
      status.textContent='匣钵已叠好，点击盖子或下方按钮合盖';
    }
    function place(p){return 'translate('+p.x+'px,'+p.y+'px)'}
    function foot(p){return place({x:p.x-6,y:p.y+269})}
    function direction(frames,forward){
      if(forward)return frames;
      return frames.reverse().map(frame=>frame.offset===undefined?frame:{...frame,offset:1-frame.offset});
    }
    function arrange(stacking){
      const shade=bases.map((base,i)=>{
        const frames=[{transform:foot(spread[i]),opacity:1},
          {transform:foot(stack[1]),opacity:i?1:0,offset:.65},{transform:foot(stack[1]),opacity:i?1:0}];
        return motion(base,direction(frames,stacking),1100);
      });
      const cover=[{transform:lidPose.open},{transform:lidPose.raised,offset:.28},{transform:lidPose.raised}];
      const movingLid=motion(lid,direction(cover,stacking),1100);
      const movingPots=pots.map((pot,i)=>{
        const frames=[{transform:place(spread[i])},
          {transform:place(i?stack[1]:{x:626,y:172}),offset:.38},
          {transform:place({x:844,y:i?478:172}),offset:.7},
          {transform:place(stack[i])}];
        return motion(pot,direction(frames,stacking),1100);
      });
      return Promise.all([...shade,movingLid,...movingPots]);
    }
    async function moveLid(close){
      const frames=[{transform:lidPose.raised},{transform:'translate(-116px,5px)',offset:.35},{transform:lidPose.closed}];
      const tilt=[{rotate:'6deg'},{rotate:'0deg',offset:.35},{rotate:'0deg'}];
      await Promise.all([motion(lid,direction(frames,close),800),
        motion(angle,direction(tilt,close),800)]);
    }
    async function closeLid(){
      if(phase!=='ready')return;
      const token=generation;
      phase='closing';setAction('合盖中…',false);
      status.textContent='合盖保护器物，隔开火焰与窑灰';
      await moveLid(true);
      if(token!==generation)return;
      phase='closed';setAction('开始烧制',true,fire);
      status.textContent='匣钵已盖好，点击“开始烧制”';
    }
    async function fire(){
      if(phase!=='closed')return;
      const token=generation;
      phase='firing';setAction('烧制中…',false);
      status.textContent='烧制演示 · 窑温逐渐升高';
      await Promise.all([...pots,lid].map(el=>motion(el,[{filter:'none'},
        {filter:'drop-shadow(0 0 32px #da7624) brightness(1.12)',offset:.5},{filter:'none'}],3200)));
      if(token!==generation)return;
      loaded.forEach(v=>v.firstElementChild.style.filter='none');
      phase='cooled';status.textContent='烧制成功，匣钵已冷却，可以开盖取出碗和盏';
      setAction('开盖取出',true,openLid);
    }
    async function takeOut(vessel,slot){
      const token=generation;
      const i=Number(vessel.dataset.item),source=bowls[i];
      await motion(vessel,[{transform:'translate(0,0)'},{transform:'translate(0,-118px)'}],460);
      if(token!==generation)return;
      const dx=spread[slot].x+vessel.offsetLeft-source.offsetLeft;
      const dy=spread[slot].y+vessel.offsetTop-118-source.offsetTop;
      vessel.remove();
      source.firstElementChild.style.filter='none';
      source.style.visibility='visible';
      source.style.zIndex=100;
      await motion(source,[{transform:place({x:dx,y:dy})},{transform:place({x:dx*.6,y:dy-65}),offset:.35},
        {transform:'translate(0,0)'}],800);
      if(token===generation)source.style.zIndex='';
    }
    async function openLid(){
      if(phase!=='cooled')return;
      const token=generation;
      phase='opening';setAction('开盖中…',false);
      status.textContent='正在开盖，分开两层匣钵';
      await moveLid(false);
      if(token!==generation)return;
      await arrange(false);
      if(token!==generation)return;
      status.textContent='正在取出烧成的碗和盏';
      await takeOut(loaded[0],0);
      if(token!==generation)return;
      await takeOut(loaded[1],1);
      if(token!==generation)return;
      phase='finished';reset.hidden=true;
      setAction('再次体验',true,restart);
      status.textContent='出窑完成，左侧可查看碗和盏烧成后的釉色';
    }
    function stop(){
      generation++;
      cancelDrag();
      animations.forEach(a=>a.cancel());
      loaded.forEach(v=>v?.remove());
      loaded.fill(null);
    }
    function restart(){
      stop();
      phase='loading';reset.hidden=false;
      lid.style.transform=lidPose.open;angle.style.rotate='6deg';
      bowls.forEach((b,i)=>{
        bases[i].style.transform=foot(spread[i]);bases[i].style.opacity='1';
        b.style.transform='';b.style.zIndex='';
        b.firstElementChild.style.filter=clay[i];
        b.style.visibility='visible';buttons[i].disabled=false;
        pots[i].style.transform=place(spread[i]);
      });
      setAction('合上匣钵盖',false,closeLid);
      status.textContent='点击左侧素坯，或将碗和盏分别拖入匣钵（0/2）';
    }
    restart();
    dispose=()=>{stop();[action,reset,lidButton,...buttons,...bases].forEach(b=>b.remove());dispose=()=>{}};
  };
})();

