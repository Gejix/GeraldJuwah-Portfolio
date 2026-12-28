'use strict';
const one = selector => document.querySelector(selector);
const many = selector => [...document.querySelectorAll(selector)];
const menu = one('#menu'), nav = one('#nav');
function showMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('show', open);
}
menu.onclick = () => showMenu(!nav.classList.contains('show'));
document.addEventListener('click',event=>{ if(!menu.contains(event.target)) showMenu(false); });
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('show')){showMenu(false); menu.focus();}});
function showAll() {
  one('.filters [data-group="all"]').click();
}
one('.work-title a').addEventListener('click', showAll);
window.addEventListener('hashchange', () => {
  if (location.hash === '#archive' && one('#archive').hidden) showAll();
});
many('.filters button').forEach(button=>button.onclick = ()=>{
  const group=button.dataset.group;
  many('.filters button').forEach(choice=>choice.setAttribute('aria-pressed', String(button===choice)));
  many('[data-kind]').forEach(work=>work.hidden= group!=='all'&&!work.dataset.kind.split(' ').includes(group));
  one('.more-projects').hidden = !one('.more-projects [data-kind]:not([hidden])');
});
const studies={
  cube:{
    title:'Panorama to Cubemap',tech:'JavaScript / Canvas / Web Workers',
    body:['A flat panorama distorts the view near the top and bottom. A cubemap projects the same scene onto six square faces so a viewer can look in any direction.',
    'The converter accepts several 360° images at once. Adjust the orientation, then let Web Workers process the pixels while you keep using the page.'],
    source:'https://github.com/Gejix/panorama-to-cubemap_multipleImage',demo:'https://gejix.github.io/panorama-to-cubemap_multipleImage/',label:'Open converter'
  }
};
const box=one('#case');
many('[data-project]').forEach(button=>button.onclick=()=>{
  const data=studies[button.dataset.project];
  one('#caseTitle').textContent=data.title;
  one('#caseTech').textContent=data.tech;
  one('#caseBody').replaceChildren(...data.body.map(text=>Object.assign(document.createElement('p'),{textContent:text})));
  one('#caseLinks').replaceChildren(...[[data.source,'GitHub source','solid'],[data.demo,data.label,'outline']].map(([href,text,kind])=>Object.assign(document.createElement('a'),{className:'btn '+kind,href,textContent:text})));
  box.showModal();
});
one('.close').onclick=()=>box.close();
box.onclick=event=>{if(event.target===box)box.close()};
one('#copyEmail').onclick=async()=>{
  const email=one('.email a');
  try {await navigator.clipboard.writeText(email.textContent); one('#copied').textContent='Email copied';}
  catch{const range=document.createRange();range.selectNodeContents(email);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);one('#copied').textContent='Email selected. Use your copy command.';}
};
