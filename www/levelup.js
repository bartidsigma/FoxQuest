// Warstwa "level up": dokłada statystyki, XP i nowy układ, nie przepisując logiki z index.html.
const CATS={body:[T('Body','Ciało'),'#00e5ff'],mind:[T('Mind','Głowa'),'#ff2bd6'],know:[T('Knowledge','Wiedza'),'#a78bfa'],soul:[T('Spirit','Duch'),'#ffd166'],work:[T('Focus','Skupienie'),'#5df2b1']};
const xpOf=t=>t.xp||10, totalXp=()=>db.tasks.filter(t=>t.done).reduce((a,t)=>a+xpOf(t),0);
const el=(html)=>{const d=document.createElement('div');d.innerHTML=html;return d.firstElementChild};
// układ: energia na całą szerokość, pod nią postać, statystyki i questy
const home=$('view-home'), hero=home.querySelector('.hero'), energy=$('mood').closest('section'), quests=$('home-tasks').closest('section');
const stats=el('<section class="panel"><h2>'+T('STATS','STATYSTYKI')+'</h2><div id="radar"></div></section>');
const grid=el('<div class="lv-grid"></div>');grid.append(hero,stats,quests);
energy.classList.add('lv-energy');home.prepend(energy,grid);
grid.after(el('<section class="panel"><h2>'+T('YOUR WEEK','TWÓJ TYDZIEŃ')+'</h2><div class="week" id="week"></div><p class="sub" id="later"></p></section>'));
hero.querySelector('.hero-copy').append(el('<div><div class="progress"><span id="lv-bar"></span></div><p class="sub" id="lv-text"></p></div>'));
// kategoria i XP przy dodawaniu zadania
const pick=el('<select id="tc" aria-label="'+T('Category','Kategoria')+'">'+Object.entries(CATS).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')+'</select>');
const IMP=[T('Low importance','Mało ważne'),T('Important','Ważne'),T('Very important','Bardzo ważne')], DIFF=[T('Easy','Łatwe'),T('Medium','Średnie'),T('Hard','Trudne')], XP=[10,20,40];
const sel3=(id,names)=>el('<select id="'+id+'" aria-label="'+names[1]+'">'+names.map((n,i)=>`<option value="${i+1}"${i===1?' selected':''}>${n}</option>`).join('')+'</select>');
const imp=sel3('ti',IMP), diff=sel3('td2',DIFF);
$('tf').querySelector('button').before(pick,imp,diff);
$('tf').onsubmit=e=>{e.preventDefault();db.tasks.push({name:$('tn').value.trim(),due:$('td').value,cat:pick.value,imp:+imp.value,diff:+diff.value,xp:XP[diff.value-1],done:null});save();e.target.reset();renderAll()};
const baseRow=taskRow;
taskRow=function(t,del){const li=baseRow(t,del),c=CATS[t.cat];li.style.borderLeft='3px solid '+(c?c[1]:'#31536a');
 li.querySelector('small').append(` · ${c?c[0]+' · ':''}+${xpOf(t)} XP`);
 if(del!==false&&!t.done){const chip=(key,names,pre)=>{const b=el('<button type="button" class="chip"></button>');b.textContent=pre+names[(t[key]||2)-1];
   b.onclick=()=>{t[key]=(t[key]||2)%3+1;if(key==='diff')t.xp=XP[t[key]-1];save();renderAll()};return b};
  li.querySelector('small').append(' ',chip('imp',IMP,'★ '),' ',chip('diff',DIFF,'⚡ '))}
 return li};
// pięciokąt: każda oś to jedna kategoria, długość zależy od zdobytego w niej XP
function radar(){const keys=Object.keys(CATS),sum=keys.map(k=>db.tasks.filter(t=>t.done&&t.cat===k).reduce((a,t)=>a+xpOf(t),0)),max=Math.max(100,...sum);
 const at=(i,r)=>{const a=i*2*Math.PI/5-Math.PI/2;return [150+r*Math.cos(a),125+r*Math.sin(a)]};
 const poly=f=>keys.map((k,i)=>at(i,f(i)).map(n=>n.toFixed(1)).join(',')).join(' ');
 $('radar').innerHTML=`<svg viewBox="0 0 300 245" width="100%">${[30,60,90].map(r=>`<polygon points="${poly(()=>r)}" fill="none" stroke="#24405c"/>`).join('')}
<polygon points="${poly(i=>8+82*sum[i]/max)}" fill="#ff2bd644" stroke="#ff2bd6" stroke-width="2"/>
${keys.map((k,i)=>{const [x,y]=at(i,112);return `<text x="${x}" y="${y}" text-anchor="middle" font-size="11" fill="${CATS[k][1]}">${CATS[k][0]} ${sum[i]}</text>`}).join('')}</svg>`}
const baseRender=renderAll;
renderAll=function(){baseRender();
 const today=day(),m=db.moods[today],xp=totalXp(),lvl=1+Math.floor(xp/50);
 const done=db.tasks.filter(t=>t.done===today),plan=planWeek(db.tasks,m,today,done.reduce((a,t)=>a+(t.diff||2),0));
 const list=[...done,...plan.days[0]];
 $('home-tasks').replaceChildren(...list.map(t=>taskRow(t,false)));
 if(!list.length)$('home-tasks').innerHTML=`<li class="empty">${T('No quests for today.','Brak questów na dziś.')}</li>`;
 $('week').replaceChildren(...plan.days.map((items,i)=>{const d=new Date();d.setDate(d.getDate()+i);
  const col=el('<div class="day"><h3></h3><ul></ul></div>');col.querySelector('h3').textContent=i?d.toLocaleDateString(T('en-US','pl-PL'),{weekday:'short',day:'numeric'}):T('Today','Dziś');
  col.querySelector('ul').append(...(i?items:list).map(t=>taskRow(t,false)));return col}));
 $('later').textContent=plan.later.length?T('Later than this week: ','Poza tym tygodniem: ')+plan.later.map(t=>t.name).join(', '):'';
 $('today-progress').style.width=(list.length?done.length/list.length*100:0)+'%';$('progress-label').textContent=done.length+T(' of ',' z ')+list.length;
 $('level').textContent=String(lvl).padStart(2,'0');$('xp-label').textContent=xp+' XP';
 $('lv-bar').style.width=(xp%50)*2+'%';$('lv-text').textContent=`LV ${lvl} · ${50-xp%50} XP ${T('to next level','do kolejnego poziomu')}`;
 $('mood').style.setProperty('--v',(m??50)+'%');radar()};
const baseStats=renderStats;
renderStats=function(){baseStats();$('s-xp').textContent=totalXp()};
// podpisy nad polami: bez nich trzy listy obok siebie wyglądają tak samo
[['tn',T('Quest','Zadanie')],['td',T('Due date (optional)','Termin (opcjonalny)')],['tc',T('Category','Kategoria')],['ti',T('Importance','Waga')],['td2',T('Difficulty','Trudność')]].forEach(([id,name])=>{
 const field=$(id),label=document.createElement('label');field.before(label);label.append(name,field)});

// karta snu: przeciągasz księżyc po łuku (0–12 h), słupki pokazują ostatnie 7 nocy
grid.append(el('<section class="panel"><h2>'+T('SLEEP','SEN')+'</h2><div id="sleep"></div></section>'));
function drawSleep(){const h=db.sleep[day()],v=h??0,a=Math.PI*(1-v/12),x=150+110*Math.cos(a),y=140-110*Math.sin(a);
 const bars=[6,5,4,3,2,1,0].map((ago,i)=>{const d=new Date();d.setDate(d.getDate()-ago);const s=db.sleep[day(d)]||0,bh=Math.min(s,12)*5;
  return `<rect x="${32+i*36}" y="175" width="20" height="60" rx="10" fill="#ffffff12"/><rect x="${32+i*36}" y="${235-bh}" width="20" height="${bh}" rx="10" fill="#a78bfa"/><text x="${42+i*36}" y="250" text-anchor="middle" font-size="10" fill="#8fa3b8">${d.toLocaleDateString(T('en-US','pl-PL'),{weekday:'narrow'})}</text>`}).join('');
 $('sleep').innerHTML=`<svg viewBox="0 0 300 255" width="100%" style="touch-action:none;cursor:pointer" tabindex="0" role="slider" aria-label="${T('Hours of sleep','Godziny snu')}" aria-valuemin="0" aria-valuemax="12" aria-valuenow="${v}">
<path d="M40 140A110 110 0 0 1 260 140" fill="none" stroke="#ffffff1c" stroke-width="12" stroke-linecap="round"/>
${v?`<path d="M40 140A110 110 0 0 1 ${x} ${y}" fill="none" stroke="#a78bfa" stroke-width="12" stroke-linecap="round"/>`:''}
<circle cx="${x}" cy="${y}" r="17" fill="#f4f1ff" style="filter:drop-shadow(0 0 10px #a78bfa)"/><circle cx="${x-5}" cy="${y-4}" r="4" fill="#d5cdf5"/>
<text x="150" y="112" text-anchor="middle" font-size="44" fill="#fff">${h==null?'–':v} h</text>
<text x="150" y="138" text-anchor="middle" font-size="12" fill="#8fa3b8">${h==null?T('Drag the moon','Przeciągnij księżyc'):v>=8?T('Goal reached','Cel osiągnięty'):(8-v)+T(' h short of 8 h',' h brakuje do 8 h')}</text>${bars}</svg>`;
 const svg=$('sleep').firstElementChild;
 svg.onkeydown=e=>{const step={ArrowRight:.5,ArrowUp:.5,ArrowLeft:-.5,ArrowDown:-.5}[e.key];if(!step)return;e.preventDefault();db.sleep[day()]=Math.max(0,Math.min(12,v+step));save();drawSleep();$('sleep').firstElementChild.focus()}}
let dragging=false;
function moonDrag(e){const svg=$('sleep').firstElementChild,p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
 let a=Math.atan2(140-p.y,p.x-150);if(a<0)a=p.x<150?Math.PI:0;db.sleep[day()]=Math.round((1-a/Math.PI)*24)/2;drawSleep()}
// zdarzenia na kontenerze, bo SVG jest rysowany od nowa przy każdym ruchu; zapis dopiero po puszczeniu
$('sleep').onpointerdown=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('sleep').firstElementChild.getScreenCTM().inverse());if(p.y>165)return;dragging=true;$('sleep').setPointerCapture(e.pointerId);moonDrag(e)};
$('sleep').onpointermove=e=>{if(dragging)moonDrag(e)};
$('sleep').onpointerup=$('sleep').onpointercancel=()=>{if(dragging){dragging=false;save()}};
const withSleep=renderAll;renderAll=function(){withSleep();if(!dragging)drawSleep()};

// funkcje tylko w APK: pływający lisek, sen z Health Connect, dane dla widżetów
const native=window.Capacitor?.Plugins?.FoxNative;
if(native){
 const note=el('<p class="sub"></p>'),say=t=>note.textContent=t;
 const btn=(text,parent,fn)=>{const b=el('<button type="button" class="btn"></button>');b.textContent=text;b.onclick=fn;parent.append(b)};
 const syncSleep=ask=>native.sleep({ask}).then(r=>{if(Object.keys(r.days).length){Object.assign(db.sleep,r.days);save();renderAll()}
   else if(ask)say(T('No sleep in Health Connect yet.','W Health Connect nie ma jeszcze snu.'))}).catch(e=>{if(ask)say(e.message==='permission'?T('Allow access, then tap again.','Zezwól na dostęp i dotknij jeszcze raz.'):e.message)});
 const card=$('sleep').parentElement;btn(T('Sync sleep from watch','Synchronizuj sen z zegarka'),card,()=>syncSleep(true));card.append(note);
 btn(T('Floating fox on/off','Pływający lisek wł./wył.'),document.querySelector('#view-settings .panel'),()=>native.overlay());
 let synced=false;const prev=renderAll;
 renderAll=function(){prev();const t=day(),s=db.sleep[t],done=db.tasks.filter(x=>x.done===t).reduce((a,x)=>a+(x.diff||2),0);
  native.update({date:t,mood:db.moods[t]??-1,sleep:s==null?'–':s+' h',quests:planWeek(db.tasks,db.moods[t],t,done).days[0].map(x=>'• '+x.name).join('\n')||T('Nothing left today.','Na dziś nic nie zostało.')});
  if(!synced&&fqUser){synced=true;syncSleep(false)}};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&fqUser)syncSleep(false)});
}

// seria, rest passy i woda
grid.append(el('<section class="panel"><h2>'+T('STREAK & WATER','SERIA I WODA')+'</h2><p id="streak"></p><h2 id="water"></h2><button type="button" class="btn" id="w-add">+250 ml</button> <button type="button" class="btn" id="w-sub">−</button></section>'));
const water=n=>{db.water[day()]=Math.max(0,(db.water[day()]||0)+n);save();renderAll()};
$('w-add').onclick=()=>water(1);$('w-sub').onclick=()=>water(-1);
const withWater=renderAll;renderAll=function(){withWater();const s=streakInfo(db.tasks,day());
 $('streak').textContent=`🔥 ${T('Streak','Seria')}: ${s.run} · 🎟 Rest pass: ${s.passes}`;$('water').textContent=`💧 ${db.water[day()]||0} / 8`};
if(native){
 let ready=false;
 const take=()=>native.takeWater().then(r=>{const d=Object.entries(r.days);if(d.length){d.forEach(([k,n])=>db.water[k]=(db.water[k]||0)+n);save();renderAll()}});
 const prev=renderAll;renderAll=function(){prev();
  // update() z levelup nie zna wody, więc dosyłamy komplet jeszcze raz
  const t=day(),done=db.tasks.filter(x=>x.done===t).reduce((a,x)=>a+(x.diff||2),0),s=db.sleep[t];
  native.update({date:t,water:db.water[t]||0,mood:db.moods[t]??-1,sleep:s==null?'–':s+' h',quests:planWeek(db.tasks,db.moods[t],t,done).days[0].map(x=>'• '+x.name).join('\n')||T('Nothing left today.','Na dziś nic nie zostało.')});
  if(!ready&&fqUser){ready=true;take();events(false)}};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&fqUser){take();events(false)}});
 // kalendarz telefonu w zakładce Kalendarz
 const box=el('<section class="panel"><h2>'+T('PHONE CALENDAR','KALENDARZ TELEFONU')+'</h2><ul id="ev"></ul><form id="ef"><input id="en" required placeholder="'+T('Event','Wydarzenie')+'"><input id="ed" type="date" required><input id="et" type="time"><button class="btn">'+T('Save to calendar','Zapisz w kalendarzu')+'</button></form><button type="button" class="btn" id="er">'+T('Show my events','Pokaż moje wydarzenia')+'</button><p class="sub" id="em"></p></section>');
 ($('view-calendar')||home).append(box);
 const fail=e=>$('em').textContent=e.message==='permission'?T('Allow calendar access, then tap again.','Zezwól na dostęp do kalendarza i dotknij jeszcze raz.'):e.message;
 function events(ask){return native.events({ask}).then(r=>{$('em').textContent='';$('ev').replaceChildren(...r.events.map(e=>{const li=document.createElement('li'),d=new Date(e.start);
   li.textContent=d.toLocaleDateString(T('en-US','pl-PL'),{weekday:'short',day:'numeric',month:'short',...(e.allDay?{timeZone:'UTC'}:{})})+(e.allDay?'':' '+d.toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'}))+' · '+e.title;return li}))}).catch(e=>{if(ask)fail(e)})}
 $('er').onclick=()=>events(true);
 $('ef').onsubmit=e=>{e.preventDefault();native.addEvent({ask:true,title:$('en').value,date:$('ed').value,time:$('et').value}).then(()=>{e.target.reset();$('em').textContent=T('Saved.','Zapisano.');events(false)}).catch(fail)};
}
