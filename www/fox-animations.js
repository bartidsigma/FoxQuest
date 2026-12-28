// Dodatki do liska: scena zabawy włóczką, rozglądanie i rzadki harmonogram. Wszystko dzieje się wewnątrz SVG.
(function(global){'use strict';
// Jedna scena CSS na 14 s: SVG powstaje raz, a fazy (podejście, siad, plecy, siad) tylko się przenikają.
const CSS=`
.fx-p{opacity:0;animation:18s linear both}
.fx-walk{animation-name:fx-walk}.fx-sit{animation-name:fx-sit;transform-origin:120px 178px}.fx-back{animation-name:fx-back;transform-origin:120px 178px}.fx-ground{animation:18s both fx-ground}
.fx-walk .fq-hip,.fx-walk .fq-knee{animation-duration:.45s}.fx-walk .fq-bob,.fx-walk .fq-head{animation-duration:.22s}
.fx-face{transform-origin:120px 100px;animation:18s steps(1) both}.fx-hop{animation:fx-hop .45s ease-in-out infinite alternate}
@keyframes fx-walk{0%,44%{opacity:1}46%,100%{opacity:0}}
@keyframes fx-sit{0%,43%{opacity:0;transform:none}46%,52%{opacity:1;transform:none}54%,86%{opacity:0;transform:scale(1.06,.82)}89%,100%{opacity:1;transform:none}}
@keyframes fx-back{0%,54%{opacity:0;transform:rotate(-8deg) scale(1.04,.86)}56%,84%{opacity:1;transform:none}86%,100%{opacity:0;transform:rotate(-8deg) scale(1.04,.86)}}
@keyframes fx-ground{0%,54%{opacity:1}56%,85%{opacity:0}88%,100%{opacity:1}}
@keyframes fx-hop{to{transform:translateY(-12px)}}
.fx-anim-look{animation:fx-look 7s ease-in-out infinite}
@keyframes fx-look{0%,35%,60%,100%{transform:none}42%,52%{transform:translateX(1.5px)}}
@media(prefers-reduced-motion:reduce){.fx-anim-look{animation:none}}`;
function yarn(x,y,r){return `<g transform="translate(${x} ${y}) scale(${r/22})"><g class="fx-spin"><circle r="22" fill="url(#fxy)"/><path d="M-19-9Q0 8 20-6M-21 3Q-2 18 18 12M-12-18Q10-4 14 17M-2-22Q18-10 21 4M-16 14Q-8-6 8-20" fill="none" stroke="#f3eaff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/></g><ellipse cx="-7" cy="-9" rx="7" ry="5" fill="#fff" opacity=".35"/></g>`}
function play(m,headphones,dir=1){
 // w pierwszej połowie biegnie w stronę dir, w drugiej wraca; kłębek ucieka przed pyszczkiem
 const x=d=>d>0?0:-176, run=`<style>.fx-face{animation-name:fx-face}.fx-roll{animation:18s linear both fx-roll}
 @keyframes fx-face{0%{transform:scaleX(${dir})}22%{transform:scaleX(${-dir})}45%,100%{transform:scaleX(1)}}
 @keyframes fx-roll{0%,20%{transform:translateX(${x(dir)}px)}25%,40%{transform:translateX(${x(-dir)}px)}46%,100%{transform:translateX(0)}}</style>`;
 const inner=p=>fox(m,headphones,p);
 return `<svg viewBox="0 0 240 190" role="img" aria-label="Fox playing" preserveAspectRatio="xMidYMax meet">${run}<defs><radialGradient id="fxy" cx=".35" cy=".3"><stop offset="0" stop-color="#e6d9ff"/><stop offset=".55" stop-color="#a78bfa"/><stop offset="1" stop-color="#5b3fb0"/></radialGradient></defs>
<g class="fx-p fx-walk"><g class="fx-face"><g class="fx-hop">${inner('walk')}</g></g></g><g class="fx-p fx-sit">${inner('sit')}</g>
<g class="fx-ground"><g class="fx-roll"><ellipse cx="208" cy="178" rx="20" ry="4" fill="#000" opacity=".35"/>${yarn(208,159,19)}<path d="M208 177q14 6 26-2" fill="none" stroke="#c9b4ff" stroke-width="2"/></g></g>
<g class="fx-p fx-back">${inner('back')}</g></svg>`}
function decorate(svg){
 if(!svg)return;const doc=svg.ownerDocument;
 if(!doc.getElementById('fx-style')){const s=doc.createElement('style');s.id='fx-style';s.textContent=CSS;doc.head.appendChild(s)}
 const head=svg.querySelector('.fq-breathe > g[transform]');
 if(head&&!head.parentNode.classList.contains('fx-anim-look')){const g=doc.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','fx-anim-look');head.replaceWith(g);g.appendChild(head)}}
class IdleScheduler{
 constructor(callback,o){this.callback=callback;this.min=o?.minDelay||30000;this.max=o?.maxDelay||55000;this.timer=null;this.paused=this.focus=this.destroyed=false;this.schedule()}
 schedule(){clearTimeout(this.timer);if(this.paused||this.focus||this.destroyed)return;this.timer=setTimeout(()=>{this.callback();this.schedule()},this.min+Math.random()*(this.max-this.min))}
 setFocus(a){if(this.focus!==!!a){this.focus=!!a;this.schedule()}}
 setPaused(p){this.paused=!!p;this.schedule()}
 destroy(){this.destroyed=true;clearTimeout(this.timer)}}
global.FoxxAnimations=Object.freeze({decorate,play,yarn,IdleScheduler});
})(window);
