(() => {
  const menu=document.getElementById('page-directory'),panel=menu.querySelector('nav');
  const input=document.createElement('input');
  input.type='search';input.placeholder='搜索窑口或页面';input.setAttribute('aria-label','搜索页面目录');
  panel.prepend(input);
  const links=[...panel.querySelectorAll('a')],sections=[...panel.querySelectorAll('details')];
  const saved=new Map();
  input.addEventListener('input',()=>{
    const query=input.value.trim().toLocaleLowerCase();
    if(query&&!saved.size)sections.forEach(s=>saved.set(s,s.open));
    links.forEach(link=>{
      const section=link.closest('details');
      const group=section?.parentElement.closest('details')||section;
      const label=(group?.querySelector('summary')?.textContent||'')+' '+link.textContent;
      link.hidden=!!query&&!label.toLocaleLowerCase().includes(query);
    });
    [...sections].reverse().forEach(section=>{
      section.hidden=!!query&&![...section.querySelectorAll('a')].some(a=>!a.hidden);
      section.open=query?!section.hidden:(saved.get(section)??section.open);
    });
    if(!query)saved.clear();
  });
  input.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();menu.open=false;menu.querySelector('summary').focus();}
  });
  function markCurrent(){
    const current=location.hash||'#742:591';
    links.forEach(link=>{if(link.getAttribute('href')===current)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
  }
  window.addEventListener('hashchange',markCurrent);markCurrent();
})();
