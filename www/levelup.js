// Warstwa "level up": dokłada statystyki, XP i nowy układ, nie przepisując logiki z index.html.
const CATS={body:[T('Body','Ciało'),'#00e5ff'],mind:[T('Mind','Głowa'),'#ff2bd6'],know:[T('Knowledge','Wiedza'),'#a78bfa'],soul:[T('Spirit','Duch'),'#ffd166'],work:[T('Focus','Skupienie'),'#5df2b1']};
const xpOf=t=>t.xp||10, totalXp=()=>db.tasks.filter(t=>t.done).reduce((a,t)=>a+xpOf(t),0);
const el=(html)=>{const d=document.createElement('div');d.innerHTML=html;return d.firstElementChild};
// układ: energia na całą szerokość, pod nią postać, statystyki i questy
const home=$('view-home'), hero=home.querySelector('.hero'), energy=$('mood').closest('section'), quests=$('home-tasks').closest('section');
const stats=el('<section class="panel"><h2>'+T('STATS','STATYSTYKI')+'</h2><div id="radar"></div></section>');
const grid=el('<div class="lv-grid"></div>');grid.append(hero,stats,quests);
energy.classList.add('lv-energy');home.prepend(energy,grid);
hero.querySelector('.hero-copy').append(el('<div><div class="progress"><span id="lv-bar"></span></div><p class="sub" id="lv-text"></p></div>'));
// kategoria i XP przy dodawaniu zadania
const pick=el('<select id="tc" aria-label="'+T('Category','Kategoria')+'">'+Object.entries(CATS).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')+'</select>');
const pts=el('<select id="tx" aria-label="XP"><option value="10">+10 XP</option><option value="20">+20 XP</option><option value="40">+40 XP</option></select>');
$('tf').querySelector('button').before(pick,pts);
$('tf').onsubmit=e=>{e.preventDefault();db.tasks.push({name:$('tn').value.trim(),due:$('td').value,cat:pick.value,xp:+pts.value,done:null});save();e.target.reset();renderAll()};
const baseRow=taskRow;
taskRow=function(t,del){const li=baseRow(t,del),c=CATS[t.cat];li.style.borderLeft='3px solid '+(c?c[1]:'#31536a');
 li.querySelector('small').append(` · ${c?c[0]+' · ':''}+${xpOf(t)} XP`);return li};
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
 // energia decyduje, ile questów dostajesz (1–5); zaległe i dzisiejsze są zawsze
 const open=db.tasks.filter(t=>!t.done).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')),done=db.tasks.filter(t=>t.done===today);
 const cap=m==null?3:1+Math.floor(Math.min(m,99)/20),urgent=open.filter(t=>t.due&&t.due<=today).length;
 const list=[...done,...open.slice(0,Math.max(cap-done.length,urgent,0))];
 $('home-tasks').replaceChildren(...list.map(t=>taskRow(t,false)));
 if(!list.length)$('home-tasks').innerHTML=`<li class="empty">${T('No quests for today.','Brak questów na dziś.')}</li>`;
 $('today-progress').style.width=(list.length?done.length/list.length*100:0)+'%';$('progress-label').textContent=done.length+T(' of ',' z ')+list.length;
 $('level').textContent=String(lvl).padStart(2,'0');$('xp-label').textContent=xp+' XP';
 $('lv-bar').style.width=(xp%50)*2+'%';$('lv-text').textContent=`LV ${lvl} · ${50-xp%50} XP ${T('to next level','do kolejnego poziomu')}`;
 $('mood').style.setProperty('--v',(m??50)+'%');radar()};
const baseStats=renderStats;
renderStats=function(){baseStats();$('s-xp').textContent=totalXp()};
