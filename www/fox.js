// Jeden lisek dla dashboardu i pulpitu. pose: 'walk' | 'sit' | 'sleep'.
// Animacje siedzą w samym SVG, więc oba miejsca ruszają się identycznie bez kopiowania CSS.
function fox(m, headphones=false, pose){
 pose = pose || (m!=null&&m<25 ? 'sleep' : m!=null&&m>=50 ? 'walk' : 'sit');
 const O='#f08a3c', S='#c9621f', C='#fff5e8', D='#3a211b';
 const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
 // noga obraca się wokół biodra; ciemna "skarpetka" to drugi, krótszy odcinek
 const leg=(x,col,cls)=>`<g class="${cls}" style="transform-origin:${x}px 136px"><path d="M${x} 136V168" stroke="${col}" stroke-width="15" stroke-linecap="round"/><path d="M${x} 157V168h4" fill="none" stroke="${D}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></g>`;
 const eye=(x,y,r)=> pose==='pet' ? `<path d="M${x-r} ${y+3}q${r} ${-r-4} ${2*r} 0" fill="none" stroke="${D}" stroke-width="3" stroke-linecap="round"/>` : pose==='sleep' ? `<path d="M${x-r} ${y}q${r} ${r} ${2*r} 0" fill="none" stroke="${D}" stroke-width="3" stroke-linecap="round"/>`
  : `<g class="fq-blink" style="transform-origin:${x}px ${y}px"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r+2}" fill="${D}"/><circle cx="${x+2}" cy="${y-3}" r="2.6" fill="#fff"/><circle cx="${x-2}" cy="${y+3}" r="1.2" fill="#fff"/></g>`;
 const head = P('M131 72Q122 30 134 24Q157 34 164 58Z',O)+P('M134 62Q131 41 137 35Q149 43 154 56Z','#ffc2b0')+P('M128 37Q127 26 134 24Q142 27 147 33Q137 31 128 37Z',D)
  + P('M172 57Q185 27 199 25Q207 37 196 73Z',O)+P('M180 57Q187 40 196 35Q199 47 192 64Z','#ffc2b0')+P('M187 33Q193 25 199 25Q203 30 202 39Q196 32 187 33Z',D)
  + P('M122 92C122 62 143 51 165 51C190 51 204 68 204 88Q218 92 217 100Q212 116 180 121Q150 127 133 115L118 116L126 104Q122 99 122 92Z',O)
  + P('M126 104Q148 96 160 103Q176 106 188 92Q204 90 217 100Q212 116 180 121Q150 127 133 115L118 116Z',C)
  + eye(165,85,6)+eye(194,83,5)
  + `<ellipse cx="214" cy="98" rx="6" ry="4.5" fill="${D}"/><path d="M200 108q6 6 12-1" fill="none" stroke="${D}" stroke-width="2.5" stroke-linecap="round"/>`
  + `<ellipse cx="155" cy="100" rx="8" ry="4.5" fill="#ff7f9d" opacity=".55"/>`
  + (headphones ? `<path d="M140 84C132 36 190 30 193 58" fill="none" stroke="#00e5ff" stroke-width="7" stroke-linecap="round"/><rect x="130" y="70" width="19" height="31" rx="9" fill="#07111d" stroke="#00e5ff" stroke-width="3"/><circle cx="139.5" cy="85" r="4" fill="#ff63d8"/>` : '');
 const tail=(d,tip)=>P(d,O,`stroke="${S}" stroke-width="2"`)+P(tip,C);
 let body;
 if(pose==='walk') body = `<g class="fq-tail" style="transform-origin:86px 125px">${tail('M90 118C62 108 58 62 18 68C4 100 34 142 90 140Z','M18 68C9 85 11 101 22 114Q25 103 35 105Q33 92 44 88Q35 68 18 68Z')}</g>`
  + leg(92,S,'fq-b')+leg(142,S,'fq-a')
  + `<g class="fq-bob"><ellipse cx="116" cy="129" rx="46" ry="29" fill="${O}"/>${P('M82 147Q116 166 156 140Q128 146 82 147Z',C)}</g>`
  + leg(82,O,'fq-a')+leg(134,O,'fq-b')+`<g class="fq-head">${head}</g>`;
 else if(pose==='sit'||pose==='pet') body = P('M92 170C72 150 90 104 135 98C165 100 172 140 162 170Z',O)+P('M135 112Q165 112 160 150Q152 170 140 165Q128 140 135 112Z',C)
  + leg(142,O,'')+leg(160,S,'')+`<g class="fq-breathe">${head}</g>`
  + `<g class="fq-tail" style="transform-origin:100px 165px">${tail('M108 172C70 186 26 172 28 130C48 148 70 148 112 150Q128 166 108 172Z','M28 130C27 150 36 163 50 170Q50 160 60 161Q54 148 62 145Q42 142 28 130Z')}</g>`;
 else body = `<g class="fq-breathe"><ellipse cx="112" cy="146" rx="66" ry="30" fill="${O}"/><g transform="translate(-6 52)">${head}</g>`
  + tail('M50 140C28 176 100 184 172 170C150 160 112 164 82 144Q62 130 50 140Z','M172 170C155 181 136 179 124 177Q137 171 131 164Q154 162 172 170Z')+'</g>'
  + `<g class="fq-z" fill="#00e5ff" font-family="system-ui" font-weight="700"><text x="60" y="94" font-size="16">z</text><text x="76" y="74" font-size="22">z</text></g>`;
 return `<svg viewBox="0 0 240 190" role="img" aria-label="Fox companion" preserveAspectRatio="xMidYMax meet"><style>
.fq-a{animation:fq-leg .7s ease-in-out infinite alternate}.fq-b{animation:fq-leg .7s ease-in-out -.7s infinite alternate}
.fq-bob,.fq-head{animation:fq-bob .35s ease-in-out infinite alternate}.fq-head{animation-delay:-.1s}
.fq-tail{animation:fq-tail 1.1s ease-in-out infinite alternate}.fq-blink{animation:fq-blink 4s infinite}
.fq-breathe{animation:fq-bob 2.2s ease-in-out infinite alternate}.fq-z{animation:fq-z 2.4s ease-in-out infinite}
@keyframes fq-leg{from{transform:rotate(22deg)}to{transform:rotate(-22deg)}}@keyframes fq-bob{to{transform:translateY(-3px)}}
@keyframes fq-tail{from{transform:rotate(-6deg)}to{transform:rotate(8deg)}}@keyframes fq-blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@keyframes fq-z{50%{transform:translateY(-7px);opacity:.3}}
@media(prefers-reduced-motion:reduce){[class^=fq-]{animation:none!important}}
</style><ellipse cx="120" cy="177" rx="78" ry="6" fill="#00e5ff" opacity=".22"/>${body}</svg>`;
}
