(() => {
  const {groups,rows}=window.kilnCatalog;
  const groupFor=id=>{
    if(window.kilnCatalog.yuezhouIds?.includes(id))return groups.find(g=>g.entry==='742:7097');
    if(window.kilnCatalog.hengzhouIds?.includes(id))return groups[2];
    if(window.kilnCatalog.hengshanIds?.includes(id))return groups[1];
    if(window.kilnCatalog.changshaIds?.includes(id))return groups[0];
    const row=rows.find(r=>r[0]===id);
    if(!row)return null;
    return row[2]>40000?groups[2]:row[3]>=37000?groups[1]:groups[0];
  };
  function connect(element,target){
    if(!element||!window.kilnPages[target])return;
    element.style.cursor='pointer';
    element.tabIndex=0;
    element.setAttribute('role','link');
    element.onclick=()=>location.hash=target;
    element.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();location.hash=target;}
    };
  }
  window.setupKilnNavigation=(id,stage)=>{
    const group=groupFor(id);
    window.activeKilnEntry=group?.entry||'742:7097';
    if(id==='742:4862'){
      for(const node of ['742:7081','742:7083','742:7084','742:7088','1172:9371','1172:8847'])connect(stage.querySelector('[data-node-id="'+node+'"]'),'742:11230');
      connect(stage.querySelector('[data-node-id="742:7074"]'),'742:16063');
      connect(stage.querySelector('[data-node-id="1158:8831"]'),'742:16063');
      connect(stage.querySelector('[data-node-id="1166:8837"]'),'745:16683');
      return;
    }
    if(!group)return;
    const heroLinks={
      '742:16063':[['742:16139',group.craft],['742:16137',group.objects],['742:16138',group.history],['742:16140',group.culture]],
      '745:16683':[['745:16748',group.craft],['745:16747',group.objects],['745:16743',group.history],['745:16761',group.culture]]
    };
    for(const [node,target] of heroLinks[id]||[]){
      connect(stage.querySelector('[data-node-id="'+node+'"]'),target);
    }
    const routes={'匠心工艺':group.craft,'工艺技巧':group.craft,'瓷韵器物':group.objects,'窑火薪传':group.history,'瓷史文脉':group.culture};
    const row=rows.find(r=>r[0]===id);
    const craftRow=rows.find(r=>r[0]===group.craft);
    let back=group.entry;
    if(id===group.entry)back='742:4862';
    else if(row[3]===craftRow[3]&&row[2]>craftRow[2])back=group.craft;
    for(const element of stage.querySelectorAll('p,span,a,div[data-node-id]')){
      const text=element.textContent.replace(/\s+/g,'');
      if(text==='返回')connect(element,back);
      if(id===group.entry&&routes[text])connect(element,routes[text]);
    }
  };
  const menu=document.createElement('details');
  menu.id='page-directory';
  const summary=document.createElement('summary');
  summary.textContent='页面目录';
  menu.append(summary);
  const panel=document.createElement('nav');
  panel.setAttribute('aria-label','各窑口页面目录');
  const cover=document.createElement('a');cover.textContent='封面';cover.href='#742:591';panel.append(cover);
  for(const group of [...groups].sort((a,b)=>(b.name==='岳州窑')-(a.name==='岳州窑'))){
    const section=document.createElement('details');
    const title=document.createElement('summary');
    title.textContent=group.name;section.append(title);
    for(const [label,key] of [['窑口首页','entry'],['匠心工艺','craft'],['瓷韵器物','objects'],['窑火薪传','history'],['瓷史文脉','culture']]){
      const link=document.createElement('a');link.textContent=label;link.href='#'+group[key];section.append(link);
    }
    const all=document.createElement('details');
    const heading=document.createElement('summary');heading.textContent='全部画板';all.append(heading);
    const counts={};
    for(const row of rows.filter(r=>groupFor(r[0])===group).sort((a,b)=>a[3]-b[3]||a[2]-b[2])){
      if(!window.kilnPages[row[0]])continue;
      const link=document.createElement('a');
      counts[row[1]]=(counts[row[1]]||0)+1;
      link.textContent=row[1]+(counts[row[1]]>1?' · '+counts[row[1]]:'');
      link.href='#'+row[0];all.append(link);
    }
    section.append(all);panel.append(section);
  }
  panel.addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false;});
  menu.append(panel);document.body.append(menu);
})();
