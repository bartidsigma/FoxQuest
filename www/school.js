// School Hub. Zadania szkolne to zwykłe wpisy w db.tasks (z polami sub/kind), więc XP, kalendarz i sync działają bez drugiej bazy.
(()=>{
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const DAYS=T('Mon,Tue,Wed,Thu,Fri,Sat,Sun','Poniedziałek,Wtorek,Środa,Czwartek,Piątek,Sobota,Niedziela').split(',');
const KINDS={homework:T('Homework','Praca domowa'),test:T('Test','Sprawdzian'),quiz:T('Quiz','Kartkówka'),project:T('Project','Projekt'),talk:T('Presentation','Prezentacja'),other:T('Other','Inne')};
const opts=o=>Object.entries(o).map(([k,v])=>`<option value="${k}">${escapeHtml(v)}</option>`).join('');
const nav=document.querySelector('[data-view="calendar"]'),btn=nav.cloneNode(false);
btn.dataset.view='school';btn.innerHTML='<span class="ico">✎</span>'+T('School','Szkoła');nav.after(btn);btn.onclick=()=>showView('school');
const v=document.createElement('section');v.className='view';v.id='view-school';
v.innerHTML=`<div class="page-head"><h1>${T('School','Szkoła')}</h1></div>
<section class="panel"><h2>${T('SUBJECTS','PRZEDMIOTY')}</h2><form id="sf" class="sc"><input name="name" required maxlength="40" placeholder="${T('Subject name','Nazwa przedmiotu')}"><input name="color" type="color" value="#00e5ff"><input name="info" maxlength="80" placeholder="${T('Teacher, room…','Nauczyciel, sala…')}"><button class="btn primary">${T('Save','Zapisz')}</button></form><ul class="task-list" id="sl"></ul></section>
<section class="panel"><h2>${T('TIMETABLE','PLAN LEKCJI')}</h2><form id="lf" class="sc"><select name="sub" required></select><select name="day">${opts(Object.fromEntries(DAYS.map((d,i)=>[i,d])))}</select><input name="start" type="time" required><input name="dur" type="number" min="5" max="240" value="45" aria-label="min"><button class="btn primary">${T('Save','Zapisz')}</button></form><div class="week" id="tt"></div></section>
<section class="panel"><h2>${T('SCHOOL TASKS','ZADANIA SZKOLNE')}</h2><form id="hf" class="sc"><input name="name" required maxlength="100" placeholder="${T('Title','Tytuł')}"><select name="sub"></select><select name="kind">${opts(KINDS)}</select><input name="due" type="date" required><select name="pri">${opts({1:T('Low priority','Niski priorytet'),2:T('Medium','Średni'),3:T('High','Wysoki')})}</select><input name="est" type="number" min="0" placeholder="${T('Minutes','Minuty')}"><input name="note" maxlength="300" placeholder="${T('Description / link','Opis / link')}"><button class="btn primary">${T('Add','Dodaj')}</button></form><ul class="task-list" id="hl"></ul></section>`;
$('view-calendar').before(v);
const edit={sf:null,lf:null};
const item=(color,title,small,actions)=>{const li=document.createElement('li');li.className='task';li.style.borderLeft='4px solid '+color;
 const n=document.createElement('div');n.className='task-name';n.textContent=title;const s=document.createElement('small');s.textContent=small;n.append(s);li.append(n);
 for(const [label,fn] of actions){const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=label;b.onclick=fn;li.append(b)}return li};
const commit=()=>{save();renderAll()};
const load=(id,rec)=>{edit[id]=rec.id;for(const e of $(id).elements)if(e.name)e.value=rec[e.name]??'';$(id).scrollIntoView({block:'center'})};
function render(){
 const subs=db.subjects||[],ls=db.lessons||[],by=id=>subs.find(s=>s.id===id)||{name:'—',color:'#31536a'},empty=t=>Object.assign(document.createElement('li'),{className:'empty',textContent:t});
 for(const f of ['lf','hf']){const s=$(f).elements.sub,old=s.value;s.innerHTML=(f==='hf'?`<option value="">${T('No subject','Bez przedmiotu')}</option>`:'')+opts(Object.fromEntries(subs.map(x=>[x.id,x.name])));if([...s.options].some(o=>o.value===old))s.value=old}
 $('sl').replaceChildren(...subs.map(s=>item(s.color,s.name,s.info||'',[['✎',()=>load('sf',s)],['✕',()=>{if(!confirm(T('Delete subject and its lessons?','Usunąć przedmiot i jego lekcje?')))return;db.subjects=subs.filter(x=>x!==s);db.lessons=ls.filter(l=>l.sub!==s.id);commit()}]])));
 if(!subs.length)$('sl').append(empty(T('Add your first subject.','Dodaj pierwszy przedmiot.')));
 const now=new Date(),today=(now.getDay()+6)%7;
 $('tt').replaceChildren(...DAYS.map((name,i)=>{const col=document.createElement('div');col.className='day';col.innerHTML='<h3></h3><ul></ul>';
  const d=new Date();d.setDate(d.getDate()+(i-today+7)%7);const date=day(d);col.firstChild.textContent=name+' '+d.getDate()+'.'+(d.getMonth()+1);
  col.lastChild.append(...ls.filter(l=>+l.day===i).sort((a,b)=>a.start.localeCompare(b.start)).map(l=>{const off=(l.skip||[]).includes(date),s=by(l.sub);
   return item(s.color,s.name,`${l.start} · ${l.dur} min${off?' · '+T('CANCELLED','ODWOŁANA'):''}`,[[off?'↺':'⊘',()=>{l.skip=off?l.skip.filter(x=>x!==date):[...(l.skip||[]),date];commit()}],['✎',()=>load('lf',l)],['✕',()=>{db.lessons=ls.filter(x=>x!==l);commit()}]])}));
  return col}));
 const hw=db.tasks.filter(t=>t.kind&&!t.done).sort((a,b)=>(a.due||'').localeCompare(b.due||'')||b.pri-a.pri);
 $('hl').replaceChildren(...hw.map(t=>item(by(t.sub).color,t.name,[KINDS[t.kind],by(t.sub).name,t.due,t.est&&t.est+' min',t.note].filter(Boolean).join(' · '),[['✓',()=>{t.done=day();commit()}],['✕',()=>{db.tasks.splice(db.tasks.indexOf(t),1);commit()}]])));
 if(!hw.length)$('hl').append(empty(T('No school tasks.','Brak zadań szkolnych.')));
}
const submit=(id,fn)=>$(id).onsubmit=e=>{e.preventDefault();fn(Object.fromEntries(new FormData(e.target)));e.target.reset();commit()};
const upsert=(key,id,data)=>{const list=db[key]=db[key]||[],old=list.find(x=>x.id===edit[id]);old?Object.assign(old,data):list.push({id:uid(),...data});edit[id]=null};
submit('sf',d=>upsert('subjects','sf',d));
submit('lf',d=>upsert('lessons','lf',d));
submit('hf',d=>db.tasks.push({...d,pri:+d.pri,done:null}));
const base=renderAll;renderAll=function(){base();render()};renderAll();
})();
