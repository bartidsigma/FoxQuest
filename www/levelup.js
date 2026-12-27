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
