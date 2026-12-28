// Focus Mode. Czas liczymy ze znacznika endAt, a nie z licznika tyknięć: po uśpieniu aplikacji wynik nadal jest dobry.
(()=>{
const nav=document.querySelector('[data-view="calendar"]'),btn=nav.cloneNode(false);
btn.dataset.view='focus';btn.innerHTML='<span class="ico">◉</span>Focus';nav.after(btn);btn.onclick=()=>showView('focus');
const v=document.createElement('section');v.className='view';v.id='view-focus';
v.innerHTML=`<div class="page-head"><h1>Focus</h1></div><section class="panel" style="text-align:center"><div id="fc-name" class="sub"></div><div id="fc-time" style="font:800 clamp(52px,14vw,96px) 'Exo 2';color:var(--cyan);text-shadow:0 0 24px #00e5ff66">25:00</div><div class="progress"><span id="fc-bar"></span></div>
<form id="fc-form" class="sc"><input id="fc-min" type="number" min="1" max="600" value="25" required aria-label="${T('Minutes','Minuty')}"><input id="fc-title" maxlength="80" placeholder="${T('Session name (optional)','Nazwa sesji (opcjonalnie)')}"><select id="fc-task"></select><button class="btn primary">Start</button></form>
<div class="form-row" id="fc-presets" style="justify-content:center">${[15,25,45,60].map(m=>`<button type="button" class="chip" data-m="${m}">${m} min</button>`).join('')}</div>
<div class="form-row" id="fc-ctl" style="justify-content:center"><button class="btn" id="fc-pause"></button><button class="btn primary" id="fc-end">${T('Finish','Zakończ')}</button><button class="btn" id="fc-cancel">${T('Cancel','Anuluj')}</button></div></section>
<section class="panel"><h2>${T('STATISTICS','STATYSTYKI')}</h2><p id="fc-stats"></p><ul class="task-list" id="fc-log"></ul></section>`;
$('view-calendar').before(v);
const left=a=>a.paused?a.left:Math.max(0,a.endAt-Date.now());
function finish(a){const secs=Math.round((a.total-left(a))/1000);db.focus=db.focus||[];
 // to samo id na każdym urządzeniu, więc sesja nie zapisze się dwa razy
 if(secs>=60&&!db.focus.some(s=>s.id===a.id))db.focus.push({id:a.id,name:a.name,date:day(),secs,done:left(a)===0});
 db.focusActive=null;save();renderAll()}
function tick(){const a=db.focusActive;if(a&&left(a)===0)return finish(a);
 const ms=a?left(a):(+$('fc-min').value||0)*60000,s=Math.ceil(ms/1000);
 $('fc-time').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
 $('fc-bar').style.width=a?(1-ms/a.total)*100+'%':'0%'}
function render(){const a=db.focusActive,log=db.focus||[];
 $('fc-form').hidden=$('fc-presets').hidden=!!a;$('fc-ctl').hidden=!a;$('fc-name').textContent=a?a.name:'';
 $('fc-pause').textContent=a?.paused?T('Resume','Wznów'):T('Pause','Pauza');
 const sel=$('fc-task'),old=sel.value;sel.replaceChildren(new Option(T('No task','Bez zadania'),''),...db.tasks.filter(t=>!t.done).map(t=>new Option(t.name)));sel.value=old;
 const monday=new Date();monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
 const min=list=>Math.round(list.reduce((n,s)=>n+s.secs,0)/60)+' min';
 $('fc-stats').textContent=`${T('Today','Dziś')}: ${min(log.filter(s=>s.date===day()))} · ${T('This week','Ten tydzień')}: ${min(log.filter(s=>s.date>=day(monday)))} · ${T('Total','Łącznie')}: ${min(log)} · ${T('Completed','Ukończone')}: ${log.filter(s=>s.done).length} · ${T('Average','Średnio')}: ${log.length?Math.round(log.reduce((n,s)=>n+s.secs,0)/log.length/60):0} min`;
 $('fc-log').replaceChildren(...log.slice(-15).reverse().map(s=>{const li=document.createElement('li');li.className='task';li.textContent=`${s.date} · ${Math.round(s.secs/60)} min · ${s.name||'Focus'}${s.done?' ✓':''}`;return li}));tick()}
$('fc-presets').onclick=e=>{if(e.target.dataset.m){$('fc-min').value=e.target.dataset.m;tick()}};
$('fc-min').oninput=tick;
$('fc-form').onsubmit=e=>{e.preventDefault();const total=+$('fc-min').value*60000;db.focusActive={id:'f'+Date.now(),name:$('fc-title').value.trim()||$('fc-task').value,total,endAt:Date.now()+total,left:total,paused:false};save();renderAll()};
$('fc-pause').onclick=()=>{const a=db.focusActive;if(a.paused)a.endAt=Date.now()+a.left;else a.left=left(a);a.paused=!a.paused;save();renderAll()};
$('fc-end').onclick=()=>finish(db.focusActive);
$('fc-cancel').onclick=()=>{db.focusActive=null;save();renderAll()};
const base=renderAll;renderAll=function(){base();render();renderFoxScene(db.moods[day()])};
renderAll();setInterval(()=>{if(db.focusActive)tick()},500);
})();
