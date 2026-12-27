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
 const eye=(x,y,s)=>closed ? line(`M${x-7*s} ${y}q${7*s} ${(pose==='pet'?-6:5)*s} ${14*s} -1`,K,2.4)
  : `<g class="fq-blink" style="transform-origin:${x}px ${y}px"><g transform="translate(${x} ${y}) scale(${s})">${P('M-8 1Q-2 -8 8 -3Q3 6 -8 1Z','#e89a17',`stroke="${K}" stroke-width="1.8"`)}<ellipse cx="1" cy="-1" rx="1.7" ry="4.2" fill="#0d0704"/><circle cx="3" cy="-3" r="1.3" fill="#fff"/></g></g>`;
 const head = P('M175 57Q181 30 201 17Q207 40 194 68Z',S)+P('M188 32Q193 22 201 17Q204 27 202 35Q196 29 188 32Z',K)
  + P('M145 68Q135 36 147 15Q170 28 174 58Z',F)+P('M151 60Q144 42 149 27Q164 38 167 56Z','#4a2a1e')+line('M153 57q-3-12 0-21M159 57q-1-9-4-17M164 57q-2-7-6-12',C,1.3)+P('M141 33Q141 22 147 15Q156 20 161 28Q149 26 141 33Z',K)
  + P('M141 90C138 64 154 52 172 53C188 54 196 68 204 80L229 93Q234 99 227 103L205 110C192 121 166 123 150 112Z',F)
  + P('M141 90Q158 102 176 97Q190 90 200 93L230 99Q229 103 224 104L205 110C192 121 166 123 150 112L134 115L145 104L134 103Z',C)
  + line('M189 84Q204 92 222 95','#7c300c',2,'opacity=".6"')+fur(148,66,164,52,190,63,11,-6,-3)+fur(145,86,142,100,156,110,8,-7,4)
  + eye(178,79,1)+eye(197,78,.65)
  + P('M222 92Q233 92 233 98Q231 104 225 102Q220 97 222 92Z','#140b08')+'<circle cx="227" cy="95" r="1.3" fill="#8a7a74"/>'
  + line('M229 103Q222 109 211 107','#5b3426',1.4)+line('M212 101q14 4 24 13M209 104q10 8 15 19M210 99q16-1 27 3','#fff',.7,'opacity=".8"')
  + '<g fill="#5b3426"><circle cx="212" cy="101" r=".9"/><circle cx="208" cy="103" r=".9"/><circle cx="216" cy="103" r=".9"/></g>'
  + (headphones ? line('M145 80C138 36 190 30 192 58','#00e5ff',6)+`<rect x="135" y="68" width="18" height="30" rx="9" fill="#07111d" stroke="#00e5ff" stroke-width="3"/><circle cx="144" cy="83" r="4" fill="#ff63d8"/>` : '');
 let body;
 if(pose==='walk') body = `<g class="fq-tail" style="transform-origin:74px 122px">${P('M76 112C52 100 14 100 4 138C0 158 12 172 26 169C34 150 56 146 84 138Z',F)}${P('M4 138C0 158 12 172 26 169Q28 160 38 152L26 154L30 144L16 150L18 139Z',C)}${fur(70,110,30,100,10,136,18,-10,6)}${fur(78,134,44,140,24,162,12,-9,6)}</g>`
  + leg(92,true,-.3)+leg(150,true,-.9)
  + `<g class="fq-bob">${P('M64 112C80 98 110 106 136 98C154 86 176 96 172 118C170 142 150 150 130 146C110 140 98 150 80 146C62 142 54 124 64 112Z',F)}${P('M80 146Q100 140 116 143Q138 152 158 140Q146 154 126 148Q104 143 80 146Z',C)}${fur(68,112,104,96,150,96,26,-9,4)}${fur(70,132,100,146,140,138,16,-8,3)}${line('M70 118Q90 112 98 140','#8f3f14',1.5,'opacity=".5"')}</g>`
  + leg(78,false,0)+leg(138,false,-.6)
  + `<g class="fq-head">${P('M128 106L148 82L178 104L166 134Z',F)}${P('M150 108Q174 108 170 126Q166 146 146 148L152 139L141 139L150 129L140 126Z',C)}${head}</g>`;
 else if(pose==='sit'||pose==='pet') body = P('M82 174C72 140 98 112 128 104Q138 90 148 84L172 106C176 134 166 150 166 172L138 176C118 182 92 182 82 174Z',F)
  + P('M150 108Q176 112 168 134Q162 162 146 166L150 154L140 152L150 140L140 134Z',C)+line('M100 176Q94 134 130 132Q146 142 138 176',S,2)+fur(88,160,90,116,134,102,24,-7,7)+fur(104,170,100,140,132,136,10,-5,8)
  + leg(148,false,0)+leg(162,true,0)+`<g class="fq-breathe"><g transform="translate(-6 -3)">${head}</g></g>`
  + `<g class="fq-tail" style="transform-origin:94px 168px">${P('M94 156C48 148 36 184 92 183L150 182C168 181 166 164 148 168C124 171 114 158 94 156Z',F)}${P('M136 171C148 168 168 164 164 175Q161 184 142 182L150 178L138 177L148 173Z',C)}${fur(56,170,80,152,132,170,18,-9,5)}</g>`;
 else body = `<g class="fq-breathe">${P('M46 150C48 112 96 106 128 112C170 116 188 144 170 168L70 172Q48 166 46 150Z',F)}${fur(52,142,96,100,160,128,30,-9,5)}<g transform="translate(-22 56)">${head}</g>`
  + P('M46 146C28 182 112 190 200 169C178 150 134 172 98 160Q64 144 46 146Z',F)+P('M164 173Q182 168 200 169Q184 180 158 181L170 176L156 175Z',C)+fur(52,158,96,188,170,170,22,-9,-2)+'</g>'
  + '<g class="fq-z" fill="#00e5ff" font-family="system-ui" font-weight="700"><text x="66" y="96" font-size="16">z</text><text x="82" y="76" font-size="22">z</text></g>';
 return `<svg viewBox="0 0 240 190" role="img" aria-label="Fox companion" preserveAspectRatio="xMidYMax meet"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c2561a"/><stop offset=".55" stop-color="#e2792a"/><stop offset="1" stop-color="#ee9444"/></linearGradient></defs><style>
.fq-hip{animation:fq-hip 1.2s ease-in-out infinite}.fq-knee{animation:fq-knee 1.2s ease-in-out infinite}
.fq-bob,.fq-head{animation:fq-bob .6s ease-in-out infinite alternate}.fq-head{animation-delay:-.15s}
.fq-tail{animation:fq-tail 1.6s ease-in-out infinite alternate}.fq-blink{animation:fq-blink 4.5s infinite}
.fq-breathe{animation:fq-bob 2.4s ease-in-out infinite alternate}.fq-z{animation:fq-z 2.4s ease-in-out infinite}
@keyframes fq-hip{0%,100%{transform:rotate(-17deg)}60%{transform:rotate(17deg)}}
@keyframes fq-knee{0%,60%,100%{transform:rotate(0)}80%{transform:rotate(38deg)}}
@keyframes fq-bob{to{transform:translateY(-2.5px)}}@keyframes fq-tail{from{transform:rotate(-4deg)}to{transform:rotate(6deg)}}
@keyframes fq-blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}@keyframes fq-z{50%{transform:translateY(-7px);opacity:.3}}
@media(prefers-reduced-motion:reduce){[class^=fq-]{animation:none!important}}
</style><ellipse cx="120" cy="178" rx="84" ry="6" fill="#00e5ff" opacity=".18"/>${body}</svg>`;
}
