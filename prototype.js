(() => {
  window.wirePrototype = (page,stage,navigate) => {
    const byNode=new Map();
    const reactions=[...(page.interactions||[])];
    if(page===window.kilnPages['742:7097']){
      for(const [node,target,bounds] of [
        ['742:7221','1274:29959',[828,521,473,372]],
        ['742:7224','742:10697',[1368,491,345,415]],
        ['742:7227','742:4862',[1705,952,190,79]]
      ]){
        const cx=bounds[0]+bounds[2]/2,cy=bounds[1]+bounds[3]/2;
        const configured=reactions.some(([,trigger,actions,b])=>trigger&&actions.length&&b&&cx>=b[0]&&cx<=b[0]+b[2]&&cy>=b[1]&&cy<=b[1]+b[3]);
        if(!configured)reactions.push([node,{type:'ON_CLICK'},[{type:'NODE',destinationId:target}],bounds]);
      }
    }
    for(const [node,trigger,actions,bounds] of reactions){
      if(!trigger||!bounds||!actions.length)continue;
      if(!byNode.has(node))byNode.set(node,{node,bounds,events:[]});
      byNode.get(node).events.push({trigger,actions});
    }
    const regions=[...byNode.values()].sort((a,b)=>b.bounds[2]*b.bounds[3]-a.bounds[2]*a.bounds[3]);
    for(const {node,bounds,events} of regions){
      const [x,y,w,h]=bounds;
      if(w<=0||h<=0)continue;
      const button=document.createElement('button');
      button.type='button';button.className='hotspot';
      button.setAttribute('data-prototype-node',node);
      const target=events[0].actions[0]?.destinationId;
      button.setAttribute('aria-label',window.kilnPages[target]?.name||'查看详情');
      Object.assign(button.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
      const run=event=>{
        const action=event.actions.find(a=>a.type==='NODE'&&a.destinationId);
        if(action)navigate(action.destinationId,action.transition);
      };
      const click=events.find(e=>['ON_CLICK','ON_TAP'].includes(e.trigger.type));
      const drag=events.find(e=>e.trigger.type==='ON_DRAG');
      const hover=events.find(e=>e.trigger.type==='MOUSE_ENTER');
      let origin=null,dragged=false;
      if(click)button.addEventListener('click',()=>{if(!dragged)run(click);dragged=false;});
      if(drag){
        button.style.touchAction='none';
        if(!click&&!hover)button.addEventListener('click',()=>{if(!dragged)run(drag);dragged=false;});
        button.addEventListener('pointerdown',e=>{origin=[e.clientX,e.clientY];dragged=false;button.setPointerCapture(e.pointerId);});
        button.addEventListener('pointerup',e=>{
          if(origin&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>12){dragged=true;run(drag);}
          origin=null;
        });
        button.addEventListener('pointercancel',()=>{origin=null;dragged=false;});
      }
      if(hover){
        // Wait for actual pointer movement so replacing a page cannot auto-chain hover routes.
        let hovered=false;
        button.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'&&!hovered){hovered=true;run(hover);}});
        if(!click)button.addEventListener('click',()=>run(hover));
      }
      stage.append(button);
    }
  };
})();
