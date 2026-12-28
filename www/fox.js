// Jeden lisek dla dashboardu, pulpitu i Androida. pose: 'walk' | 'sit' | 'sleep' | 'pet'.
let foxN=0;
function fox(m, headphones=false, pose){
 pose = pose || (m!=null&&m<25 ? 'sleep' : m!=null&&m>=50 ? 'walk' : 'sit');
 const id='fq'+(++foxN), F=`url(#${id})`, S='#a94712', C='#f7efe4', K='#24140e';
 const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`, line=(d,c,w,x='')=>P(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${x}`);
 // sierść: krótkie kreski wzdłuż łuku, na zmianę ciemne i jasne (liczone, więc nie trzeba ich rysować ręcznie)
 const fur=(x1,y1,cx,cy,x2,y2,n,dx,dy)=>{let a='',b='';for(let i=0;i<n;i++){const t=i/(n-1),u=1-t,x=u*u*x1+2*u*t*cx+t*t*x2,y=u*u*y1+2*u*t*cy+t*t*y2+(i%3)*3;
  const s=`M${x.toFixed(1)} ${y.toFixed(1)}q${dx/2} ${dy/2-2} ${dx} ${dy}`;i%2?a+=s:b+=s}return line(a,'#7c300c',1.2,'opacity=".55"')+line(b,'#ffc98a',1.1,'opacity=".75"')};
 // noga z dwóch części: udo obraca się w biodrze, a czarna łapa dodatkowo w kolanie
 const leg=(x,far,d)=>{const anim=(cls,y)=>pose==='walk'?`class="${cls}" style="transform-origin:${x}px ${y}px;animation-delay:${d}s"`:'';
  return `<g ${anim('fq-hip',128)}>${P(`M${x-10} 122Q${x-11} 144 ${x-4} 157L${x+4} 157Q${x+7} 140 ${x+11} 122Z`,far?S:F)}<g ${anim('fq-knee',153)}>${P(`M${x-4} 149L${x-3} 172Q${x-4} 178 ${x+3} 177H${x+10}Q${x+12} 171 ${x+4} 170V149Z`,far?'#140b08':K)}${line(`M${x+3} 177v-3M${x+7} 177v-3`,'#6b4a3d',.8)}</g></g>`};
 const closed=pose==='sleep'||pose==='pet';
 const sitting=pose==='sit'||pose==='pet'||pose==='focus';
 // słodkie oko: duże i okrągłe, ciemne, z dwoma błyskami, bez płaskiej powieki (to ona dawała senny wzrok)
 const eye=(x,y,s)=>closed ? line(`M${x-9*s} ${y+2}q${9*s} ${(pose==='pet'?-10:7)*s} ${18*s} 0`,K,3)
  : `<g class="fq-blink" style="transform-origin:${x}px ${y}px"><g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="9" ry="11" fill="${K}"/><ellipse cy="4" rx="6" ry="5" fill="#8a4a1c"/><circle cx="3" cy="-4" r="3.8" fill="#fff"/><circle cx="-3.5" cy="4" r="1.8" fill="#fff"/></g></g>`;
 // krótki pyszczek i okrągłe policzki: proporcje jak u szczeniaka czytają się jako "słodkie"
 const head = P('M175 57Q181 30 201 17Q209 42 196 68Z',S)+P('M188 32Q193 22 201 17Q204 27 202 35Q196 29 188 32Z',K)
  + '<g class="fq-ear" style="transform-origin:160px 62px">'+P('M143 70Q132 36 147 15Q172 28 176 58Z',F)+P('M150 61Q142 42 149 27Q166 38 169 56Z','#f4a6a0')+P('M141 33Q141 22 147 15Q156 20 161 28Q149 26 141 33Z',K)+'</g>'
  + P('M140 88C138 64 154 51 176 52C198 53 208 68 208 83Q222 85 222 93Q222 99 214 101C208 114 192 121 174 120Q160 120 150 113L135 115L145 104L134 101Z',F)
  + P('M141 90Q156 102 172 94Q184 84 196 94Q206 88 221 95Q220 100 214 101C208 114 192 121 174 120Q160 120 150 113L135 115L145 104L134 101Z',C)
  + eye(175,81,1)+eye(198,79,.76)
  + '<g fill="#ff7f8a" opacity=".55"><ellipse cx="164" cy="97" rx="8" ry="5"/><ellipse cx="204" cy="94" rx="4.5" ry="3.5"/></g>'
  + P('M212 88Q221 87 222 91Q220 96 216 97Q211 94 212 88Z','#140b08')+'<circle cx="217" cy="90" r="1.4" fill="#fff" opacity=".8"/>'
  + line('M216 97v3q-4 6-10 2M216 100q3 4 7 1','#5b3426',1.6)
  + (headphones ? line('M145 80C138 36 190 30 192 58','#00e5ff',6)+`<rect x="135" y="68" width="18" height="30" rx="9" fill="#07111d" stroke="#00e5ff" stroke-width="3"/><circle cx="144" cy="83" r="4" fill="#ff63d8"/>` : '');
 let body;
 if(pose==='walk') body = `<g class="fq-tail" style="transform-origin:74px 122px">${P('M76 112C52 100 14 100 4 138C0 158 12 172 26 169C34 150 56 146 84 138Z',F)}${P('M4 138C0 158 12 172 26 169Q28 160 38 152L26 154L30 144L16 150L18 139Z',C)}${fur(70,110,30,100,10,136,18,-10,6)}${fur(78,134,44,140,24,162,12,-9,6)}</g>`
  + leg(92,true,-.3)+leg(150,true,-.9)
  + `<g class="fq-bob">${P('M64 112C80 98 110 106 136 98C154 86 176 96 172 118C170 142 150 150 130 146C110 140 98 150 80 146C62 142 54 124 64 112Z',F)}${P('M80 146Q100 140 116 143Q138 152 158 140Q146 154 126 148Q104 143 80 146Z',C)}${fur(68,112,104,96,150,96,26,-9,4)}${fur(70,132,100,146,140,138,16,-8,3)}${line('M70 118Q90 112 98 140','#8f3f14',1.5,'opacity=".5"')}</g>`
  + leg(78,false,0)+leg(138,false,-.6)
  + `<g class="fq-head">${P('M128 106L148 82L178 104L166 134Z',F)}${P('M150 108Q174 108 170 126Q166 146 146 148L152 139L141 139L150 129L140 126Z',C)}${head}</g>`;
 else if(pose==='back'){
  // na plecach: brzuch do góry, łapy, ogon i kłębek animują się osobno; głowa odbita, żeby patrzyła na włóczkę
  const paw=(x,y,tx,ty,c,cls)=>`<g class="${cls}" style="transform-origin:${x}px ${y}px">${line(`M${x} ${y}Q${(x+tx)/2+6} ${(y+ty)/2} ${tx} ${ty}`,c,13)}<circle cx="${tx}" cy="${ty}" r="8" fill="${K}"/></g>`;
  body = `<g class="fx-tl" style="transform-origin:70px 164px">${P('M74 156C44 140 6 148 8 170C22 188 58 182 82 172Z',F)}${P('M8 170C12 178 22 182 34 182L30 174L38 172L24 166L28 160L10 160Z',C)}</g>`
  + paw(84,150,62,112,S,'fx-kb')+paw(150,146,128,100,S,'fx-fa')
  + P('M62 158C66 130 100 124 132 130C166 134 184 154 172 172Q120 186 76 176Q60 170 62 158Z',F)+P('M76 148C92 128 140 128 158 146Q136 162 108 158Q88 158 76 148Z',C)
  + `<g transform="translate(362 56) scale(-1 1)"><g class="fx-eyes">${head}</g></g>`
  + paw(96,156,78,118,F,'fx-ka')
  + `<g class="fx-toss">${FoxxAnimations.yarn(112,88,24)}</g>`
  + paw(138,152,130,102,F,'fx-fb')
  + `<style>.fx-toss{animation:fx-toss 2.8s ease-in-out infinite}.fx-toss .fx-spin{animation:fx-spin 1.4s linear infinite}.fx-fa,.fx-fb{animation:fx-bat .7s ease-in-out infinite alternate}.fx-fb{animation-delay:-.7s}.fx-ka,.fx-kb{animation:fx-bat 1.1s ease-in-out infinite alternate}.fx-kb{animation-delay:-.5s}.fx-tl{animation:fx-bat .9s ease-in-out infinite alternate}.fx-eyes .fq-blink>g>circle{animation:fx-look-up 2.8s ease-in-out infinite}@keyframes fx-toss{0%,45%,100%{transform:translateY(0)}68%{transform:translateY(-24px)}}@keyframes fx-spin{to{transform:rotate(360deg)}}@keyframes fx-bat{from{transform:rotate(-7deg)}to{transform:rotate(8deg)}}@keyframes fx-look-up{0%,45%,100%{transform:translateY(0)}68%{transform:translateY(-3px)}}</style>`}
 else if(sitting) body = P('M82 174C72 140 98 112 128 104Q138 90 148 84L172 106C176 134 166 150 166 172L138 176C118 182 92 182 82 174Z',F)
  + P('M150 108Q176 112 168 134Q162 162 146 166L150 154L140 152L150 140L140 134Z',C)+line('M100 176Q94 134 130 132Q146 142 138 176',S,2)+fur(88,160,90,116,134,102,24,-7,7)+fur(104,170,100,140,132,136,10,-5,8)
  + (pose==='focus' ? `<g class="fx-type">${leg(148,false,0)}</g><g class="fx-type fx-type2">${leg(162,true,0)}</g>` : leg(148,false,0)+leg(162,true,0))+`<g class="fq-breathe"><g transform="translate(-6 -3)">${head}</g></g>`
  + `<g class="fq-tail" style="transform-origin:94px 168px">${P('M94 156C48 148 36 184 92 183L150 182C168 181 166 164 148 168C124 171 114 158 94 156Z',F)}${P('M136 171C148 168 168 164 164 175Q161 184 142 182L150 178L138 177L148 173Z',C)}${fur(56,170,80,152,132,170,18,-9,5)}</g>`
  + (pose==='focus' ? '<ellipse class="fx-glow" cx="196" cy="150" rx="34" ry="30" fill="#00e5ff" opacity=".18"/><path d="M168 170H214L220 177H172Z" fill="#26384d"/><path d="M212 172L226 132L232 134L220 175Z" fill="#0b1623" stroke="#00e5ff" stroke-width="2"/><style>.fx-type{transform-origin:154px 126px;animation:fx-type .36s ease-in-out infinite alternate}.fx-type2{animation-delay:-.36s}.fx-glow{animation:fx-glow 3s ease-in-out infinite alternate}@keyframes fx-type{from{transform:rotate(-24deg)}to{transform:rotate(-31deg)}}@keyframes fx-glow{to{opacity:.3}}</style>' : '');
 else body = `<g class="fq-breathe">${P('M46 150C48 112 96 106 128 112C170 116 188 144 170 168L70 172Q48 166 46 150Z',F)}${fur(52,142,96,100,160,128,30,-9,5)}<g transform="translate(-22 56)">${head}</g>`
  + P('M46 146C28 182 112 190 200 169C178 150 134 172 98 160Q64 144 46 146Z',F)+P('M164 173Q182 168 200 169Q184 180 158 181L170 176L156 175Z',C)+fur(52,158,96,188,170,170,22,-9,-2)+'</g>'
  + '<g class="fq-z" fill="#00e5ff" font-family="system-ui" font-weight="700"><text x="66" y="96" font-size="16">z</text><text x="82" y="76" font-size="22">z</text></g>';
 return `<svg viewBox="0 0 240 190" role="img" aria-label="Fox companion" preserveAspectRatio="xMidYMax meet"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c2561a"/><stop offset=".55" stop-color="#e2792a"/><stop offset="1" stop-color="#ee9444"/></linearGradient></defs><style>
.fq-hip{animation:fq-hip 1.2s ease-in-out infinite}.fq-knee{animation:fq-knee 1.2s ease-in-out infinite}
.fq-bob,.fq-head{animation:fq-bob .6s ease-in-out infinite alternate}.fq-head{animation-delay:-.15s}
.fq-tail{animation:fq-tail 1.6s ease-in-out infinite alternate}.fq-blink{animation:fq-blink 4.5s infinite}
.fq-ear{animation:fq-ear 5s ease-in-out infinite}@keyframes fq-ear{0%,88%,100%{transform:rotate(0)}92%{transform:rotate(-8deg)}}
.fq-breathe{animation:fq-bob 2.4s ease-in-out infinite alternate}.fq-z{animation:fq-z 2.4s ease-in-out infinite}
@keyframes fq-hip{0%,100%{transform:rotate(-17deg)}60%{transform:rotate(17deg)}}
@keyframes fq-knee{0%,60%,100%{transform:rotate(0)}80%{transform:rotate(38deg)}}
@keyframes fq-bob{to{transform:translateY(-2.5px)}}@keyframes fq-tail{from{transform:rotate(-4deg)}to{transform:rotate(6deg)}}
@keyframes fq-blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}@keyframes fq-z{50%{transform:translateY(-7px);opacity:.3}}
@media(prefers-reduced-motion:reduce){[class^=fq-],[class^=fx-]{animation:none!important}}
</style><ellipse cx="120" cy="178" rx="84" ry="6" fill="#00e5ff" opacity=".18"/>${body}</svg>`;
}
