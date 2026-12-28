// Planner, notatki i przegląd tygodnia. Wszystko liczone z istniejących danych, bez drugiej bazy.
(()=>{
const last=document.querySelector('[data-view="focus"]');
function view(id,label,icon,html){const b=last.cloneNode(false);b.dataset.view=id;b.innerHTML=`<span class="ico">${icon}</span>${label}`;last.after(b);b.onclick=()=>showView(id);
 const s=document.createElement('section');s.className='view';s.id='view-'+id;s.innerHTML=`<div class="page-head"><h1>${label}</h1></div>${html}`;$('view-calendar').before(s)}
view('review',T('Review','Przegląd'),'◔','<section class="panel"><ul class="task-list" id="rv"></ul></section>');
view('notes',T('Notes','Notatki'),'✐',`<section class="panel"><form id="nf" class="sc"><textarea name="text" required rows="3" style="grid-column:1/-1" placeholder="${T('Note…','Notatka…')}"></textarea><input name="cat" placeholder="${T('Category / project','Kategoria / projekt')}"><input name="tags" placeholder="${T('Tags','Tagi')}"><select name="link"></select><button class="btn primary">${T('Save','Zapisz')}</button></form><input id="nq" placeholder="${T('Search','Szukaj')}"><ul class="task-list" id="nl"></ul></section>`);
view('planner','Planner','▤','<section class="panel"><div class="week" id="pl"></div><p class="sub" id="pl-later"></p></section>');
const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e};
const chip=(label,fn)=>{const b=el('button',label,'chip');b.type='button';b.onclick=fn;return b};
const plus=n=>{const d=new Date();d.setDate(d.getDate()+n);return day(d)};
const commit=()=>{save();renderAll()};
let editing=null;
const addNote=n=>{db.notes=db.notes||[];db.notes.push({id:'m'+Date.now(),ts:day(),...n})};
$('nf').onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target)),old=(db.notes||[]).find(n=>n.id===editing);old?Object.assign(old,d):addNote(d);editing=null;e.target.reset();commit()};
$('nq').oninput=()=>notes();
$('quick-idea').append(chip(T('Save as note','Zapisz jako notatkę'),()=>{const text=$('quick-text').value.trim();if(!text)return;addNote({text});$('quick-text').value='';commit()}));
function notes(){const q=$('nq').value.toLowerCase();
 const list=(db.notes||[]).filter(n=>[n.text,n.cat,n.tags,n.link].join(' ').toLowerCase().includes(q)).reverse().map(n=>{const li=el('li','','task'),t=el('div',n.text,'task-name');t.style.whiteSpace='pre-wrap';t.append(el('small',[n.ts,n.cat,n.tags,n.link].filter(Boolean).join(' · ')));
  li.append(t,chip('✎',()=>{editing=n.id;for(const f of $('nf').elements)if(f.name)f.value=n[f.name]||''}),chip('✕',()=>{if(!confirm(T('Delete note?','Usunąć notatkę?')))return;db.notes=db.notes.filter(x=>x!==n);commit()}));return li});
 $('nl').replaceChildren(...(list.length?list:[el('li',T('No notes.','Brak notatek.'),'empty')]))}
function planner(){const today=day(),done=db.tasks.filter(t=>t.done===today),plan=planWeek(db.tasks,db.moods[today],today,done.reduce((a,t)=>a+(t.diff||2),0));
 $('pl').replaceChildren(...plan.days.map((items,i)=>{const col=el('div','','day'),ul=el('ul',''),d=new Date();d.setDate(d.getDate()+i);
  col.append(el('h3',i?d.toLocaleDateString(T('en-US','pl-PL'),{weekday:'short',day:'numeric'}):T('Today','Dziś')),ul);
  ul.append(...items.map(t=>{const li=el('li','','task'),n=el('div',(t.plan===plus(i)?'📌 ':'')+t.name,'task-name');n.append(el('small',[t.due,t.est&&t.est+' min'].filter(Boolean).join(' · ')));li.style.flexWrap='wrap';li.append(n);
   if(i)li.append(chip('◀',()=>{t.plan=plus(i-1);commit()}));if(i<6)li.append(chip('▶',()=>{t.plan=plus(i+1);commit()}));
   if(t.plan)li.append(chip('↺',()=>{delete t.plan;commit()}));li.append(chip('✓',()=>{t.done=today;commit()}));return li}));return col}));
 $('pl-later').textContent=plan.later.length?T('Does not fit this week: ','Nie mieści się w tym tygodniu: ')+plan.later.map(t=>t.name).join(', '):''}
function review(){const back=(new Date().getDay()+6)%7,start=plus(-back),prev=plus(-back-7),today=day();
 const cur=db.tasks.filter(t=>t.done>=start),old=db.tasks.filter(t=>t.done>=prev&&t.done<start),min=(a,b)=>Math.round((db.focus||[]).filter(s=>s.date>=a&&(!b||s.date<b)).reduce((n,s)=>n+s.secs,0)/60);
 const open=db.tasks.filter(t=>!t.done),late=open.filter(t=>t.due&&t.due<today),soon=open.filter(t=>t.due>=today&&t.due<=plus(7)).sort((a,b)=>a.due.localeCompare(b.due));
 const per={};cur.forEach(t=>per[t.done]=(per[t.done]||0)+1);const best=Object.entries(per).sort((a,b)=>b[1]-a[1])[0];
 const rows=[[T('Done this week','Zrobione w tym tygodniu'),`${cur.length} (${T('last week','poprzedni')}: ${old.length})`],
  ['Focus',`${min(start)} min (${T('last week','poprzedni')}: ${min(prev,start)} min)`],
  [T('School tasks done','Zadania szkolne zrobione'),cur.filter(t=>t.kind).length],[T('Unfinished','Niezrobione'),open.length],
  [T('Best day','Najlepszy dzień'),best?`${best[0]} (${best[1]})`:T('No data yet','Jeszcze brak danych')],
  [T('Next 7 days','Najbliższe 7 dni'),soon.map(t=>t.name+' '+t.due).join(', ')||'—']];
 if(late.length)rows.push([T('Suggestion','Propozycja'),T('Start with overdue: ','Zacznij od zaległych: ')+late.slice(0,3).map(t=>t.name).join(', ')]);
 if(soon.length&&!min(start))rows.push([T('Suggestion','Propozycja'),T('Plan a focus session for: ','Zaplanuj sesję Focus na: ')+soon[0].name]);
 $('rv').replaceChildren(...rows.map(([k,v])=>{const li=el('li','','task'),n=el('div',k,'task-name');n.append(el('small',String(v)));li.append(n);return li}))}
const base=renderAll;renderAll=function(){base();
 const s=$('nf').elements.link,v=s.value;s.replaceChildren(new Option(T('No link','Bez powiązania'),''),...[...(db.subjects||[]),...db.tasks.filter(t=>!t.done)].map(x=>new Option(x.name)));s.value=v;
 notes();planner();review()};
renderAll();
})();
