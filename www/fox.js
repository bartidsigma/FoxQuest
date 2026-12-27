// Lis w osobnym pliku: korzysta z niego dashboard i okienko na pulpicie (jeden rysunek, dwa miejsca)
function fox(m,withHeadphones=false){if(withHeadphones){const face=m==null?2:m<25?0:m<50?1:m<75?2:3;return \`<svg viewBox="0 0 240 190" role="img" aria-label="Fox companion" preserveAspectRatio="xMidYMax meet">
<ellipse cx="120" cy="177" rx="72" ry="7" fill="#00e5ff" opacity=".22"/>
<g class="tail"><path d="M157 119 C196 124 211 93 193 68 C194 93 178 101 158 99Z" fill="#ee8a35" stroke="#a94d1d" stroke-width="2"/><path d="M193 68 Q211 81 206 101 Q196 94 187 101 Q195 86 193 68Z" fill="#fff4e6"/></g>
<g class="walk-body">
<path d="M91 96 Q120 83 149 96 L158 137 Q155 151 139 153 L101 153 Q85 148 83 136Z" fill="#d8651f" stroke="#a94d1d" stroke-width="2"/>
<path d="M103 101 Q120 91 137 101 L139 139 Q120 151 101 139Z" fill="#fff4e6"/>
<g class="arm-a"><path d="M91 103 Q78 115 85 133" fill="none" stroke="#d8651f" stroke-width="13" stroke-linecap="round"/><path d="M85 130 l-4 5" stroke="#fff4e6" stroke-width="5" stroke-linecap="round"/></g>
<g class="arm-b"><path d="M149 103 Q162 115 155 133" fill="none" stroke="#d8651f" stroke-width="13" stroke-linecap="round"/><path d="M155 130 l4 5" stroke="#fff4e6" stroke-width="5" stroke-linecap="round"/></g>
<g class="leg-a"><path d="M104 139 L101 163 Q101 170 111 170 L118 170" fill="none" stroke="#2a1c18" stroke-width="12" stroke-linecap="round"/><path d="M105 166 Q111 170 119 168" fill="none" stroke="#fff4e6" stroke-width="4" stroke-linecap="round"/></g>
<g class="leg-b"><path d="M136 139 L139 163 Q139 170 129 170 L122 170" fill="none" stroke="#2a1c18" stroke-width="12" stroke-linecap="round"/><path d="M135 166 Q129 170 121 168" fill="none" stroke="#fff4e6" stroke-width="4" stroke-linecap="round"/></g>
</g>
<g class="head">
<path d="M83 56 Q73 22 86 14 Q108 24 113 43Z" fill="#d8651f" stroke="#a94d1d" stroke-width="2"/><path d="M88 25 L101 39 L87 43Z" fill="#fff4e6"/>
<path d="M127 43 Q132 24 154 14 Q167 22 157 56Z" fill="#d8651f" stroke="#a94d1d" stroke-width="2"/><path d="M151 25 L138 39 L152 43Z" fill="#fff4e6"/>
<path d="M77 56 Q80 35 120 34 Q160 35 163 56 L157 83 Q148 106 120 108 Q92 106 83 83Z" fill="#ee8a35" stroke="#a94d1d" stroke-width="2"/>
<path d="M83 75 Q102 72 110 82 Q120 73 130 82 Q139 72 157 75 L151 89 Q138 105 120 105 Q102 105 89 89Z" fill="#fff4e6"/>
<ellipse cx="104" cy="67" rx="4.5" ry="6" fill="#2a1c18"/><ellipse cx="136" cy="67" rx="4.5" ry="6" fill="#2a1c18"/>
<circle cx="105.5" cy="65" r="1.5" fill="#fff"/><circle cx="137.5" cy="65" r="1.5" fill="#fff"/>
<ellipse cx="120" cy="83" rx="6" ry="4.5" fill="#2a1c18"/>
<path d="M114 91 Q120 96 126 91" fill="none" stroke="#2a1c18" stroke-width="2" stroke-linecap="round"/>
</g>
<g class="headphones">
<path d="M73 69 C68 2 172 2 167 69" fill="none" stroke="#07111d" stroke-width="13" stroke-linecap="round"/>
<path d="M73 68 C70 8 170 8 167 68" fill="none" stroke="#00e5ff" stroke-width="6" stroke-linecap="round"/>
<path d="M73 43 L73 73 M167 43 L167 73" stroke="#a8f8ff" stroke-width="2" opacity=".9"/>
<rect x="64" y="58" width="19" height="34" rx="8" fill="#07111d" stroke="#00e5ff" stroke-width="3"/>
<rect x="68" y="64" width="11" height="22" rx="5" fill="#16b8d0"/>
<rect x="157" y="58" width="19" height="34" rx="8" fill="#07111d" stroke="#00e5ff" stroke-width="3"/>
<rect x="161" y="64" width="11" height="22" rx="5" fill="#16b8d0"/>
<circle cx="73.5" cy="75" r="2" fill="#fff"/><circle cx="166.5" cy="75" r="2" fill="#fff"/>
</g>
<g class="tech-accessories"><path d="M111 104 L120 111 L129 104 L127 116 L120 122 L113 116Z" fill="#07111d" stroke="#00e5ff" stroke-width="2"/><circle cx="120" cy="113" r="2.5" fill="#ff63d8"/><path d="M84 49 L90 43 L96 49 L90 55Z" fill="#07111d" stroke="#ff63d8" stroke-width="2"/></g>
</svg>\`}
 const lv=m==null?2:m<25?0:m<50?1:m<75?2:3, O='#d8651f',L='#ee8a35',C='#fff4e6',D='#2a1c18';
 const p=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`, line=d=>p(d,'none',`stroke="${D}" stroke-width="3" stroke-linecap="round"`);
 const ear=p('M-36-10Q-38-36-30-52Q-12-40-6-24Z',O)+p('M-30-52q-5 8-5 17l15-7q-5-6-10-10z',D)+p('M-28-36l15 15-16 8z',C);
 const eye=x=>`<ellipse cx="${x}" cy="-3" rx="5" ry="6" fill="${D}"/><circle cx="${x+2}" cy="-5" r="1.8" fill="#fff"/>`;
 const head=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})">${ear}<g transform="scale(-1 1)">${ear}</g>`
  +p('M-42 4Q-38-30 0-30Q38-30 42 4L27 16Q12 34 0 34Q-12 34-27 16Z',L)
  +p('M-42 4Q-20 2-9 13Q0 4 9 13Q20 2 42 4L27 16Q12 34 0 34Q-12 34-27 16Z',C)
  +(lv==0?line('M-23-4q7 6 14 0M9-4q7 6 14 0'):lv==1?line('M-23-3q8-3 14 2M9-1q6-5 14-2'):eye(-16)+eye(16))
  +(lv==3?p('M-11 23Q0 52 11 23Q0 29-11 23Z',D)+'<ellipse cy="34" rx="5" ry="3.5" fill="#e98b8b"/>':line('M-7 25q4 4 7 0q3 4 7 0'))
  +`<ellipse cy="17" rx="6.5" ry="4.8" fill="${D}"/></g>`;
 const snow='<ellipse cx="105" cy="158" rx="92" ry="9" fill="#00e5ff" opacity=".35"/>';
 const paw=x=>`<rect x="${x}" y="118" width="15" height="40" rx="7.5" fill="${D}"/>`;
 let s;
 if(lv==0)s=p('M45 152C22 100 62 52 122 56C182 62 196 150 140 154Z',O)+head(82,100,-14)+p('M162 138C140 172 55 170 34 112C62 118 80 138 162 130Z',L)+p('M34 112q4 24 22 37q6-15 4-24q-13-4-26-13z',C);
 else if(lv==1)s=p('M55 156C60 100 110 88 140 96C185 108 188 156 150 156Z',O)+p('M180 122C205 160 130 170 90 154C130 150 150 140 180 122Z',L)+p('M90 154q14 8 32 8l2-10z',C)+head(72,116,7)+`<ellipse cx="55" cy="154" rx="15" ry="6" fill="${D}"/><ellipse cx="96" cy="154" rx="15" ry="6" fill="${D}"/>`;
 else s=`<g class="tail">${p('M135 152C200 165 205 90 172 72C176 112 160 128 130 128Z',L)+p('M172 72q21 11 23 39q-12-4-19 3q2-22-4-42z',C)}</g>`
  +p('M62 156C58 110 74 78 102 76C142 78 168 128 152 156Z',O)+p('M78 92Q100 72 122 92Q122 132 100 142Q78 132 78 92Z',C)
  +paw(79)+(lv==3?`<g transform="rotate(48 116 122)">${paw(108)}</g>`:paw(106))+head(100,62,lv==3?9:0);
 const headphones=withHeadphones?`<g class="fox-headphones" aria-hidden="true">
  <path d="M57 69 C54 16 146 16 143 69" fill="none" stroke="#07111d" stroke-width="12" stroke-linecap="round"/>
  <path d="M57 67 C55 20 145 20 143 67" fill="none" stroke="#00e5ff" stroke-width="6" stroke-linecap="round"/>
  <rect x="49" y="58" width="17" height="30" rx="7" fill="#07111d" stroke="#00e5ff" stroke-width="3"/>
  <rect x="134" y="58" width="17" height="30" rx="7" fill="#07111d" stroke="#00e5ff" stroke-width="3"/>
  <rect x="53" y="64" width="9" height="18" rx="4" fill="#16b8d0"/>
  <rect x="138" y="64" width="9" height="18" rx="4" fill="#16b8d0"/>
  <path d="M57 67 C55 20 145 20 143 67" fill="none" stroke="#a8f8ff" stroke-width="1.5" opacity=".8"/>
 </g>`:'';
 return `<svg viewBox="0 0 210 170" role="img" aria-label="Fox companion">${snow}<g class="breathe">${s}</g>${headphones}${withHeadphones?`<g class="tech-accessories" aria-hidden="true"><path d="M77 91 Q100 105 123 91 L120 101 Q100 113 80 101Z" fill="#07111d" stroke="#00e5ff" stroke-width="2.5"/><path d="M96 103 L104 103 L106 113 L100 118 L94 113Z" fill="#102b3c" stroke="#a8f8ff" stroke-width="1.5"/><circle cx="100" cy="108" r="2" fill="#ff63d8"/><path d="M68 45 L74 38 L80 45 L74 52Z" fill="#07111d" stroke="#ff63d8" stroke-width="2"/><circle cx="74" cy="45" r="2" fill="#fff"/></g>`:''}</svg>`}
