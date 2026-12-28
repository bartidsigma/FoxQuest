// Dodatki do liska: scena zabawy włóczką, rozglądanie i rzadki harmonogram. Wszystko dzieje się wewnątrz SVG.
(function(global){'use strict';
// Jedna scena CSS na 14 s: SVG powstaje raz, a fazy (podejście, siad, plecy, siad) tylko się przenikają.
const CSS=`
.fx-p{opacity:0;animation:14s linear both}
.fx-walk{animation-name:fx-walk}.fx-sit{animation-name:fx-sit}.fx-back{animation-name:fx-back;transform-origin:120px 178px}.fx-ground{animation:14s both fx-ground}
@keyframes fx-walk{0%{opacity:1;transform:translateX(-24px)}16%{opacity:1;transform:translateX(0)}19%,100%{opacity:0}}
@keyframes fx-sit{0%,15%{opacity:0}18%,27%{opacity:1}32%,84%{opacity:0}89%,100%{opacity:1}}
@keyframes fx-back{0%,27%{opacity:0;transform:rotate(-14deg) scale(.96,.9)}33%,82%{opacity:1;transform:none}88%,100%{opacity:0;transform:rotate(-10deg) scale(.96,.9)}}
@keyframes fx-ground{0%,29%{opacity:1}31%,84%{opacity:0}87%,100%{opacity:1}}
.fx-anim-look{animation:fx-look 7s ease-in-out infinite}
@keyframes fx-look{0%,35%,60%,100%{transform:none}42%,52%{transform:translateX(1.5px)}}
@media(prefers-reduced-motion:reduce){.fx-anim-look{animation:none}}`;
function yarn(x,y,r){return `<g transform="translate(${x} ${y}) scale(${r/22})"><g class="fx-spin"><circle r="22" fill="url(#fxy)"/><path d="M-19-9Q0 8 20-6M-21 3Q-2 18 18 12M-12-18Q10-4 14 17M-2-22Q18-10 21 4M-16 14Q-8-6 8-20" fill="none" stroke="#f3eaff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/></g><ellipse cx="-7" cy="-9" rx="7" ry="5" fill="#fff" opacity=".35"/></g>`}
function play(m,headphones){
 const inner=p=>fox(m,headphones,p);
 return `<svg viewBox="0 0 240 190" role="img" aria-label="Fox playing" preserveAspectRatio="xMidYMax meet"><defs><radialGradient id="fxy" cx=".35" cy=".3"><stop offset="0" stop-color="#e6d9ff"/><stop offset=".55" stop-color="#a78bfa"/><stop offset="1" stop-color="#5b3fb0"/></radialGradient></defs>
<g class="fx-p fx-walk">${inner('walk')}</g><g class="fx-p fx-sit">${inner('sit')}</g>
<g class="fx-ground"><ellipse cx="208" cy="178" rx="20" ry="4" fill="#000" opacity=".35"/>${yarn(208,159,19)}<path d="M208 177q14 6 26-2" fill="none" stroke="#c9b4ff" stroke-width="2"/></g>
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
