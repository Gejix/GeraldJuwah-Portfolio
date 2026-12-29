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
// Each card owns its tags. Derive sections from matching cards, including new categories.
const projects = one('#projects');
const collections = one('.collections');
const lab = one('#lab'), archive = one('#archive');
const filterButtons = many('.filters button');
const cards = many('#projects article');
const categories = new Set(filterButtons.map(b => b.dataset.group));
const earlierFirst = new Set(['machine-learning','data-analysis']);
function selectGroup(group) {
  if (!categories.has(group)) group = 'all';
  filterButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.group === group));
  });
  let count = 0;
  for (const card of cards) {
    card.hidden = group !== 'all' && !card.dataset.kind.split(' ').includes(group);
    if (!card.hidden) count++;
  }
  for (const section of [lab, archive]) {
    section.hidden = !section.querySelector('article:not([hidden])');
  }
  const first = earlierFirst.has(group) || lab.hidden ? archive : lab;
  if (collections.firstElementChild !== first) collections.prepend(first);
  one('#results').textContent = count + (count === 1 ? ' project' : ' projects');
  one('#lab-title').textContent = group === 'machine-learning' ? 'Applied machine learning in engineering' : 'Engineering AI';
  one('#old-title').textContent = group === 'machine-learning' ? 'My early machine learning projects' : 'Earlier projects';
  one('#archive .collection-head p').textContent = ({
    'machine-learning':'I started with classification problems, from predicting a booster landing to recognising patterns in recipes.',
    'data-analysis':'Explore the notebooks, Power BI reports and interactive charts behind my data work.',
    'development':'From my first browser apps to a desktop tool built with Python.',
    'design':'Interfaces, promotional pages and interactive graphics.',
    'marketing':'A product landing page and the sign-up flow for a newsletter.'
  })[group] || 'From my first web apps to data dashboards and predictive models.';
}
function readFilter() {
  const anchor = location.hash.slice(1);
  if (categories.has(anchor) || ['projects','portfolio','lab'].includes(anchor)) {
    selectGroup(anchor === 'lab' ? 'engineering-ai' : anchor);
    projects.scrollIntoView({behavior:'instant'});
  } else selectGroup('all');
}
filterButtons.forEach(button => button.addEventListener('click', () => {
  const group = button.dataset.group;
  const hash = group === 'all' ? '#projects' : '#' + group;
  if (location.hash !== hash) window.history.pushState(null,'',hash);
  selectGroup(group);
}));
one('.filters').hidden = false;
window.addEventListener('hashchange', readFilter);
readFilter();
const studies={
  cube:{
    title:'Panorama to Cubemap',tech:'JavaScript / Canvas / Web Workers',
    body:['A flat panorama distorts the view near the top and bottom. A cubemap projects the same scene onto six square faces so a viewer can look in any direction.',
    'The converter accepts several 360° images at once. Adjust the orientation, then let Web Workers process the pixels while you keep using the page.'],
    source:'https://github.com/Gejix/panorama-to-cubemap_multipleImage',demo:'https://gejix.github.io/panorama-to-cubemap_multipleImage/',label:'Open converter'
  }
};
const box=one('#case');
many('[data-project]').forEach(button=>button.hidden=false);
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
