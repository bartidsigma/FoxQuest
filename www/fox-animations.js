/* Foxx companion animation helpers.
 * Integration module only: it does not create a timer, move the desktop window,
 * or decide whether Focus Mode is active. The host application supplies state.
 */
(function (global) {
  "use strict";

  const STYLE_ID = "foxx-companion-animation-style";
  const SVG_NS = "http://www.w3.org/2000/svg";

  const CSS = `
  .fx-anim-look { animation: fx-look 7s ease-in-out infinite; }
  .fx-yarn-group { display: none; pointer-events: none; }
  .fx-yarn-active .fx-yarn-group { display: inline; }
  .fx-yarn-ball { transform-box: fill-box; transform-origin: center; animation: fx-yarn-roll 1.2s ease-in-out infinite; }
  .fx-yarn-string { stroke-dasharray: 4 5; animation: fx-string 2.4s linear infinite; }
  .fx-play-yarn .fx-paw { transform-origin: 162px 128px; animation: fx-tap 1.2s ease-in-out infinite; }
  @keyframes fx-look { 0%, 35%, 60%, 100% { transform: translateX(0); } 42%, 52% { transform: translateX(1.5px); } }
  @keyframes fx-tap { 0%, 55%, 100% { transform: rotate(0); } 25% { transform: rotate(-22deg); } }
  @keyframes fx-yarn-roll { 0%, 20%, 100% { transform: translateX(0) rotate(0); } 45% { transform: translateX(9px) rotate(120deg); } }
  @keyframes fx-string { to { stroke-dashoffset: -18; } }
  @media (prefers-reduced-motion: reduce) { .fx-anim-look, .fx-yarn-ball, .fx-yarn-string, .fx-play-yarn .fx-paw { animation: none !important; } }`;

  function installStyles(doc) {
    if (!doc || doc.getElementById(STYLE_ID)) return;
    const style = doc.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    doc.head.appendChild(style);
  }

  function svgEl(name, attrs) {
    const node = document.createElementNS(SVG_NS, name);
    Object.entries(attrs || {}).forEach(([key, value]) => node.setAttribute(key, String(value)));
    return node;
  }

  function addYarnScene(svg) {
    if (!svg || svg.querySelector(".fx-yarn-group")) return;
    const group = svgEl("g", { class: "fx-yarn-group", "aria-hidden": "true" });

    const shadow = svgEl("ellipse", { cx: 196, cy: 178, rx: 13, ry: 3, fill: "#020711", opacity: ".28" });
    const string = svgEl("path", {
      class: "fx-yarn-string",
      d: "M196 172 C206 184 222 168 232 177",
      fill: "none", stroke: "#d9c8ff", "stroke-width": 1.8, "stroke-linecap": "round"
    });
    const ball = svgEl("g", { class: "fx-yarn-ball" });
    ball.appendChild(svgEl("circle", { cx: 196, cy: 169, r: 9, fill: "#a78bfa", stroke: "#e9ddff", "stroke-width": 1 }));
    ball.appendChild(svgEl("path", {
      d: "M189 165 Q196 172 203 164 M188 170 Q196 163 204 173 M191 176 Q196 167 201 162",
      fill: "none", stroke: "#f7efff", "stroke-width": 1.5, "stroke-linecap": "round"
    }));
    group.append(shadow, string, ball);
    svg.appendChild(group);
  }

  function decorate(svg, options) {
    if (!svg) return;
    const opts = options || {};
    const doc = svg.ownerDocument || document;
    installStyles(doc);
    addYarnScene(svg);

    // Rozglądanie: nowa grupa wokół głowy, bo animacja CSS nadpisałaby istniejący atrybut transform.
    // Klas fq-* nie ruszamy: fox.js sam animuje oddech, ogon i mruganie.
    const head = svg.querySelector(".fq-breathe > g[transform]");
    if (head && !head.parentNode.classList.contains("fx-anim-look")) {
      const look = svgEl("g", { class: "fx-anim-look" });
      head.replaceWith(look);
      look.appendChild(head);
    }

    svg.classList.toggle("fx-yarn-active", opts.state === "play_yarn");
    svg.classList.toggle("fx-play-yarn", opts.state === "play_yarn");
    svg.classList.toggle("fx-focus-state", opts.state === "focus");
  }

  class IdleScheduler {
    constructor(callback, options) {
      this.callback = callback;
      this.minDelay = (options && options.minDelay) || 45000;
      this.maxDelay = (options && options.maxDelay) || 90000;
      this.timer = null;
      this.focus = false;
      this.paused = false;
      this.destroyed = false;
      this.schedule();
    }
    schedule() {
      this.clear();
      if (this.destroyed || this.paused || this.focus) return;
      const delay = this.minDelay + Math.random() * (this.maxDelay - this.minDelay);
      this.timer = setTimeout(() => {
        if (!this.destroyed && !this.paused && !this.focus) this.callback();
        this.schedule();
      }, delay);
    }
    setFocus(active) { this.focus = !!active; this.schedule(); }
    setPaused(paused) { this.paused = !!paused; this.schedule(); }
    clear() { if (this.timer !== null) clearTimeout(this.timer); this.timer = null; }
    destroy() { this.destroyed = true; this.clear(); }
  }

  global.FoxxAnimations = Object.freeze({ installStyles, decorate, IdleScheduler });
})(window);
