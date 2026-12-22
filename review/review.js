'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const escapeText = value => String(value ?? '').replace(/[&<>"']/g, c => (
  {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const org = 'https://github.com/Town-of-Provincetown/';
const site = 'https://town-of-provincetown.github.io/design-system/review/';
const storageKey = 'ptown.screen-notes.v1';
let report, notes = [], tab = 'screens', size = 'desktop', current, point, visible = [];
const dialog = $('dialog');
const views = s => Object.values(s.views);
const count = view => Object.values(view.counts || {}).reduce((a,b)=>a+b,0);
const revision = s => report.revisions[s.repo];
const source = (repo,path,sha) => org+encodeURIComponent(repo)+(path && sha ? '/blob/'+sha+'/'+path.split('/').map(encodeURIComponent).join('/') : '');
let images = {}, urls = new Map();
async function imageURL(path) {
  if (!urls.has(path)) {
    const bytes = Uint8Array.from(atob(images[path].split(',')[1]), c=>c.charCodeAt(0));
    urls.set(path,URL.createObjectURL(new Blob([bytes],{type:'image/webp'})));
  }
  return urls.get(path);
}
const lazy = new IntersectionObserver(items=>{
  for (const {target,isIntersecting} of items) if (isIntersecting) {
    lazy.unobserve(target);
    imageURL(target.dataset.image).then(url=>target.src=url).catch(()=>target.alt='Image unavailable');
  }
},{rootMargin:'400px'});
const ruleName = id => report.rules.find(r=>r.id===id)?.name || id;
const matches = (...words) => words.join(' ').toLowerCase().includes($('#search').value.toLowerCase().trim());
const link = (url,label) => `<a target="_blank" rel="noopener noreferrer" href="${escapeText(url)}">${escapeText(label)} ↗</a>`;
const option = (key,label) => new Option(label,key);
const screenName = s => s.app+' · '+s.title;
const perRepo = repo => !$('#repo').value || $('#repo').value===repo;
const noteList = () => notes.filter(n=>perRepo(n.repo) && matches(n.name,n.text,n.scope,n.repo));

function render() {
  if (!report) return;
  all('[data-tab]').forEach(b=>b.ariaPressed=String(tab===b.dataset.tab));
  all('[data-size]').forEach(b=>b.ariaPressed=String(size===b.dataset.size));
  $('#filter').hidden = tab!=='screens';
  $('#size').hidden = !['screens','rules'].includes(tab);
  $('#search').placeholder = {screens:'Search screens',rules:'Search checks',gaps:'Search routes or repositories',notes:'Search notes'}[tab];
  const list = report.screens.filter(s=>perRepo(s.repo));
  const results = $('#results');
  results.className = '';
  $('#info').textContent = '';
  let html = '';
  if (tab==='screens') {
    const filter = $('#filter').value;
    visible = list.filter(s=>s.views[size].image && matches(s.title,s.app,s.repo,s.id,s.mode)
      && (!filter || s.views[size].counts[filter]));
    $('#info').textContent = visible.length+' screens · '+report.sizes[size].join(' × ')+' px · Select a screen to review it';
    results.className = 'gallery '+size;
    html = visible.map(s=>{
      const view = s.views[size], n = count(view);
      const total = notes.filter(note=>note.id===s.id && note.size===size).length;
      return `<button class="card" data-open="${escapeText(s.id)}">
        <span class="thumb"><img data-image="${escapeText(view.image)}" alt=""></span>
        <span class="meta"><span class="eyebrow">${escapeText(s.app)}</span>
        <strong>${escapeText(s.title)}</strong><span class="pair">
        <small>${escapeText([s.mode,view.notice,total?total+' notes':''].filter(Boolean).join(' · ') || s.repo)}</small>
        ${n?`<span class="badge">${n} to check</span>`:'<small>No flags</small>'}</span></span></button>`;
    }).join('');
  }
  if (tab==='rules') {
    $('#info').textContent='Grouped by rule for this viewport. Check the image before deciding. Complex backgrounds and unmarked actions may be missed.';
    html = report.rules.filter(r=>matches(r.name,r.id,r.token)).map(r=>{
      const affected = list.filter(s=>s.views[size].counts?.[r.id]);
      return `<article class="sheet"><span class="eyebrow">${r.level==='block'?'Blocking check':'Suggested check'}</span>
        <h2>${escapeText(r.name)}</h2><p>${affected.length} screens across ${new Set(affected.map(s=>s.app)).size} apps
        ${r.token?' · '+escapeText(r.token)+' '+escapeText(report.tokens[r.token]):''}</p>
        ${affected.length?`<button data-rule="${escapeText(r.id)}">Compare affected screens</button>`:''}
        <details><summary>Check definition</summary><code>${escapeText(JSON.stringify(r))}</code>
        <p>Review findings with the team before changing a rule to block builds.</p></details></article>`;
    }).join('');
  }
  if (tab==='gaps') {
    $('#info').textContent='Named states and discovered routes. A capture can still show an offline or sign-in state. A study is a design example.';
    const gaps = [...report.gaps];
    for (const s of list) for (const [device,v] of Object.entries(s.views)) {
      if (v.error || v.notice) gaps.push([s.repo,screenName(s)+' · '+device,v.error || v.notice,s.source]);
    }
    html = Object.keys(report.revisions).concat(gaps.map(g=>g[0])).filter((r,i,a)=>a.indexOf(r)===i && perRepo(r)).map(repo=>{
      const states = list.filter(s=>s.repo===repo);
      const done = states.filter(s=>views(s).every(v=>v.image)).length;
      const rows = gaps.filter(g=>g[0]===repo && matches(...g));
      const sha = report.revisions[repo];
      if (!rows.length && !matches(repo)) return '';
      return `<article class="sheet"><div class="pair"><h2>${escapeText(repo)}</h2>
        ${link(org+encodeURIComponent(repo)+(sha?'/commit/'+sha:''),sha?.slice(0,8)||'Repository')}</div>
        <p>${done} of ${states.length} configured states captured at both widths</p>
        ${rows.length?`<details ${$('#search').value?'open':''}><summary>${rows.length} gaps and notices</summary>${rows.map(([,label,reason,path])=>
        `<div class="row">${link(source(repo,path,sha),label)}<small>${escapeText(reason)}</small></div>`).join('')}</details>`:''}</article>`;
    }).join('');
  }
  if (tab==='notes') {
    $('#info').textContent='Notes stay in this browser. Drafts open on public GitHub for you to review before posting. Omit personal or sensitive details.';
    const filtered = noteList();
    if (filtered.length) {
      html = `<div class="pair"><button id="export">Export filtered notes</button><span>${filtered.length} notes</span></div>`;
      for (const scope of new Set(filtered.map(n=>n.scope))) {
        const group = filtered.filter(n=>n.scope===scope);
        html += `<article class="sheet"><div class="pair"><h2>${escapeText(scope)}</h2>${draft(group)}</div>${group.map(noteHTML).join('')}</article>`;
      }
    }
  }
  lazy.disconnect();
  results.innerHTML = html || `<div class="sheet">${tab==='notes'?'No matching notes. Open a screen and save your first note.':'No matches. Try a different filter.'}</div>`;
  all('[data-image]').forEach(img=>lazy.observe(img));
}

function draft(group) {
  const scope = group[0].scope;
  const rule = report.rules.find(r=>scope==='Rule · '+r.name);
  const affected = rule ? report.screens.filter(s=>views(s).some(v=>v.counts?.[rule.id])).map(screenName) : [];
  const proposal = rule ? ['## Candidate check for review', '~~~json',JSON.stringify({...rule,level:'block'},null,2),'~~~'].join('\n') : '';
  const lines = group.map(n=>`- [${n.name}](${site}#${n.id}/${n.size}) · [${n.sha.slice(0,8)}](${source(n.repo,n.source,n.sha)}) · ${n.size} ${n.point?n.point.join('%, ')+'%':''}\n  ${n.text}`);
  const body = ['## Proposed change',scope,...lines,proposal,affected.length?'## Also check\n'+affected.join(', '):'',
    '## Verification','- [ ] Agree on scope and update shared tokens or components.','- [ ] Rerun screen review at both widths and compare.','- [ ] Add or promote a check in review/rules.json after approval.'].join('\n\n');
  const url = org+'design-system/issues/new?'+new URLSearchParams({title:'[Design] '+scope,body});
  return url.length<7500 ? link(url,'Draft GitHub issue') : 'Export the notes to share this long discussion.';
}
function noteHTML(n) {
  const same = report.revisions[n.repo]===n.sha;
  return `<div class="item"><small>${escapeText(n.name)} · ${n.size} ${same?'':'· earlier revision'}</small>
    <p>${escapeText(n.text)}</p><div class="pair"><button data-note="${n.key}">Show note</button><button data-delete="${n.key}">Remove</button></div></div>`;
}
function save() {
  try { localStorage.setItem(storageKey,JSON.stringify(notes)); return 'Saved in this browser. See My notes to share.'; }
  catch { return 'Session only. Export from My notes before closing.'; }
}
function locate(xy) {
  point = xy;
  $('#pin').hidden = !point;
  if (point) Object.assign($('#pin').style,{left:point[0]+'%',top:point[1]+'%'});
  $('#where').textContent = point?'Pinned at '+point.join('%, ')+'%. Tap again to move.':'Tap the image to pin a location or leave a general note.';
}
function show(s,xy=null) {
  if (!s) return;
  current = s;
  const v = s.views[size];
  $('#title').textContent=screenName(s);
  $('#source').innerHTML=link(source(s.repo,s.source,revision(s)),s.repo+' · '+revision(s).slice(0,8));
  $('#frame').className=size==='phone'?'narrow':'';
  $('#full').hidden=$('#frame').hidden=!v.image;
  $('#capture').removeAttribute('src');
  $('#full').removeAttribute('href');
  if (v.image) imageURL(v.image).then(url=>{
    if (current.views[size]===v) $('#capture').src=$('#full').href=url;
  }).catch(()=>$('#status').textContent='Image unavailable. Try reloading the review.');
  $('#capture').alt=screenName(s)+' on '+size;
  $('#status').textContent=[s.mode,v.notice,v.error,report.sizes[size].join(' × ')].filter(Boolean).join(' · ');
  $('#scope').replaceChildren(...[screenName(s),s.app+' · all screens','Town-wide',...report.rules.map(r=>'Rule · '+r.name)].map(x=>option(x,x)));
  $('#saved').textContent='';
  $('#message').value='';
  $('#checks').innerHTML=(v.findings||[]).map((f,i)=>`<button class="check" data-check="${i}">${escapeText(ruleName(f.rule))}<small>${escapeText(f.label)} · ${escapeText(f.detail)}</small></button>`).join('') || '<p>'+(v.image?'No automatic flags. Review layout and interaction manually.':'Capture unavailable.')+'</p>';
  if (count(v)>v.findings?.length) $('#checks').insertAdjacentHTML('beforeend','<p>Showing up to eight examples per rule.</p>');
  localNotes();
  locate(xy);
  all('[data-size]').forEach(b=>b.ariaPressed=String(size===b.dataset.size));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop=$('aside').scrollTop=0;
  history.replaceState(null,'','#'+s.id+'/'+size);
  window.woodblock?.notify('review/'+s.id+'/'+size,'replace');
}
function localNotes() {
  $('#local').innerHTML=notes.filter(n=>n.id===current.id && n.size===size).map(noteHTML).join('');
}
function move(step) {
  const rows = visible.includes(current)?visible:report.screens.filter(s=>s.views[size].image);
  show(rows[(rows.indexOf(current)+step+rows.length)%rows.length]);
}
$('#next').onclick=()=>move(1);
$('#prev').onclick=()=>move(-1);
$('#close').onclick=()=>dialog.close();
dialog.onclose=()=>{history.replaceState(null,'',location.pathname+location.search);window.woodblock?.notify('review','replace');render()};
$('#frame').onclick=e=>{
  const b=$('#frame').getBoundingClientRect();
  locate([Math.round((e.clientX-b.left)*100/b.width),Math.round((e.clientY-b.top)*100/b.height)]);
};
$('#form').onsubmit=e=>{
  e.preventDefault();
  const text=$('#message').value.trim();
  if (!text) return;
  notes.unshift({key:Date.now(),id:current.id,name:screenName(current),repo:current.repo,source:current.source,
    sha:revision(current),size,point,text,scope:$('#scope').value});
  $('#saved').textContent=save();
  $('#message').value='';
  localNotes();
  locate(null);
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if (!b || !report) return;
  const d=b.dataset;
  if (d.tab) { tab=d.tab; $('#search').value=''; render(); }
  if (d.size && size!==d.size) {
    size=d.size;
    render();
    if (dialog.open) {
      const msg=$('#message').value, scope=$('#scope').value;
      show(current); $('#message').value=msg; $('#scope').value=scope;
    }
  }
  if (d.open) show(report.screens.find(s=>s.id===d.open));
  if (d.rule) {tab='screens'; $('#filter').value=d.rule; $('#search').value=''; render();}
  if (d.check) {
    const f=current.views[size].findings[+d.check];
    locate(f.point);
    $('#scope').value='Rule · '+ruleName(f.rule);
    if (!$('#message').value) $('#message').value=f.label+' — '+f.detail;
  }
  if (d.note) {
    const n=notes.find(n=>n.key===+d.note);
    size=n.size;
    show(report.screens.find(s=>s.id===n.id),n.point);
  }
  if (d.delete && confirm('Remove this local note?')) {
    notes=notes.filter(n=>n.key!==+d.delete);save();render();if(dialog.open)localNotes();
  }
  if (b.id==='export') {
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(noteList(),null,2)],{type:'application/json'}));
    a.download='Provincetown-review-notes.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
});
function start(payload) {
  const incoming=JSON.parse(payload);
  const data=incoming.report;
  if (!data?.sizes?.desktop || !data.sizes.phone || !Array.isArray(data.rules) || !Array.isArray(data.gaps)
    || !data.screens?.length || !data.screens.every(s=>/^[a-zA-Z0-9-]+$/.test(s.id)
    && /^[a-f0-9]{40}$/.test(data.revisions[s.repo]) && typeof s.source==='string'
    && ['desktop','phone'].every(size=>{
      const v=s.views[size];
      return (typeof v.error==='string' && v.error) || (v.image && incoming.images[v.image]?.startsWith('data:image/webp;base64,'));
    }))) throw Error('Invalid report');
  for (const url of urls.values()) URL.revokeObjectURL(url);
  urls.clear();
  images=incoming.images;
  report=data;
  $('#welcome').hidden=true;
  $('#workspace').hidden=false;
  $('#repo').replaceChildren(option('','All repositories'));
  $('#filter').replaceChildren(option('','All checks'));
  $('#search').value='';
  tab='screens';
  try { notes=JSON.parse(localStorage.getItem(storageKey)||'[]'); } catch {}
  const captured=report.screens.filter(s=>views(s).every(v=>v.image));
  const notices=captured.filter(s=>views(s).some(v=>v.notice)).length;
  const missing=report.gaps.length+report.screens.length-captured.length;
  $('#summary').textContent=`${captured.length} states at both widths · ${notices} with notices · ${missing} coverage gaps · ${new Date(report.date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}`;
  for (const repo of Object.keys(report.revisions).sort()) $('#repo').add(option(repo,repo));
  for (const rule of report.rules) $('#filter').add(option(rule.id,rule.name));

  const [key,device]=location.hash.slice(1).split('/');
  if (device==='phone') size=device;
  render();
  show(report.screens.find(s=>s.id===key));
}
for (const el of all('.tools input,.tools select')) el.oninput=render;
$('#choose').onclick=$('#another').onclick=()=>$('#file').click();
const marker='<script type="application/json" id="town-report">';
function fail() {
  $('#error').textContent='Choose a Screen-review.html file from a completed Town scan.';
  $('#welcome').hidden=false;
}
$('#file').onchange=async event=>{
  const file=event.target.files[0];
  if (!file) return;
  event.target.value='';
  try {
    const raw=await file.text();
    const pos=raw.indexOf(marker);
    if (pos<0) throw Error('No review data');
    const body=raw.slice(pos+marker.length);
    start(body.slice(0,body.indexOf('<'+'/script>')));
  } catch { fail(); }
};
const embedded=$('#town-report');
if (embedded) {
  try { start(embedded.textContent); } catch { fail(); }
}
