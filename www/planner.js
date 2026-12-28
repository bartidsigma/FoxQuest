// Czysta logika planowania (bez DOM), żeby dało się ją testować osobno.
// waga (imp) i trudność (diff): 1–3. Trudność to też koszt energii w punktach.
function planWeek(tasks,mood,today,used=0,lessons=(typeof db!=='undefined'&&db.lessons)||[]){
 const left=t=>t.due?Math.round((Date.parse(t.due)-Date.parse(today))/864e5):30;
 // bliski termin waży dużo więcej niż sama ważność
 const score=t=>(left(t)<=0?100:30/left(t))+(t.imp||2)*3;
 const m=mood??50, budget=[Math.max(1,Math.round(m/100*8))-used,5,5,5,5,5,5];
 const days=[[],[],[],[],[],[],[]], later=[];
 const date=i=>new Date(Date.parse(today)+i*864e5).toISOString().slice(0,10), price=t=>Math.min(5,Math.max(t.diff||2,Math.ceil((+t.est||0)/45)));
 // lekcje zabierają czas: każde 2 godziny to jeden punkt mniej
 for(let i=0;i<7;i++){const wd=(new Date(date(i)).getUTCDay()+6)%7;
  budget[i]-=Math.floor(lessons.filter(l=>+l.day===wd&&!(l.skip||[]).includes(date(i))).reduce((n,l)=>n+ +l.dur,0)/120)}
 // ręcznie przypięte idą pierwsze i zostają tam, gdzie je dasz
 const pin=t=>[0,1,2,3,4,5,6].findIndex(i=>t.plan===date(i));
 for(const t of tasks.filter(t=>!t.done&&pin(t)>=0)){days[pin(t)].push(t);budget[pin(t)]-=price(t)}
 for(const t of tasks.filter(t=>!t.done&&pin(t)<0).sort((a,b)=>score(b)-score(a))){
  const d=left(t),cost=price(t);
  const fits=i=>budget[i]>=cost&&!(i===0&&(
    (m<35&&cost>1)||(m<65&&cost>2)||          // słaba bateria: bez trudnych
    (m<35&&(t.imp||2)===3&&d>3)));            // ważne z dalekim terminem poczeka na lepszy dzień
  let i=d<=0?0:budget.findIndex((_,i)=>i<=d&&fits(i));
  if(i<0&&d<7)i=d;                            // termin w tym tygodniu nie może przepaść
  if(i<0){later.push(t);continue}
  budget[i]-=cost;days[i].push(t)}
 return {days,later}}

// seria dni z ukończonym questem; co 7 dni serii dostajesz rest pass, który sam ratuje opuszczony dzień
function streakInfo(tasks,today){
 const done=new Set(tasks.map(t=>t.done).filter(Boolean)); let run=0,passes=0;
 if(!done.size)return {run,passes};
 for(let ms=Date.parse([...done].sort()[0]);ms<=Date.parse(today);ms+=864e5){
  const d=new Date(ms).toISOString().slice(0,10);
  if(done.has(d)){if(++run%7===0)passes++}
  else if(d<today){if(run&&passes)passes--;else run=0}}
 return {run,passes}}
