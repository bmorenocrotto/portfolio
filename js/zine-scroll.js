/* =========================================================
   FANZINE 3D — se arma y se despliega al scrollear
   ---------------------------------------------------------
   Idea (sin librerías, solo CSS 3D + JavaScript):
   - La sección es muy alta (≈ 6 pantallas) y adentro hay un "escenario" pegado a la pantalla.
     Mientras scrolleás, el escenario no se mueve: lo que cambia es el fanzine.
   - Calculamos "p": el avance del scroll de 0 a 1. Cada paso de la animación ocupa un tramo
     de p (ver STEPS) y se suaviza con un easing.
   - El libro tiene 4 hojas. Cada hoja gira desde el lomo (rotateY de 0 a -180°) y tiene
     frente y dorso. Los 8 paneles se recortan de la MISMA imagen del pliego
     (background-size: 400% 200% + background-position), sin cortar archivos nuevos.
   - Al final, un crossfade lleva del libro al pliego plano, y el pliego gira 180° (tarjeta con
     dos caras: frente = pliego, dorso = afiche).
   Se usa desde js/project.js (layout "zine").
   ========================================================= */

function initZine(root, opts) {

  /* ================= AJUSTES: cambialos acá ================= */
  const CFG = {
    SCROLL_SCREENS: 5,     // cuánto dura el scroll de la animación, en "pantallas"
    CLOSED_WIDTH: 0.7,     // el libro cerrado ocupa ~70 % del ancho (se nota en celular)
    TILT: 8,               // inclinación 3/4 del libro (grados); 0 = vista de frente
    SMOOTH: 0.16,          // suavizado del scroll (0.05 muy suave · 0.3 casi directo)
    PAGE_RATIO: 600 / 848.5, // proporción de cada panel (ancho / alto): el pliego es 4×2 paneles
    SHEET_RATIO: 2400 / 1697, // proporción del pliego y del afiche
    SHEET_SIZE: 0.7,       // tamaño del pliego y del afiche en pantalla (1 = lo más grande que entra · 0.7 = 30 % más chico)
    // Tramos del scroll (0 a 1): [desde, hasta]
    STEPS: {
      turn1: [0.06, 0.20],   // 2) se da vuelta la tapa → pág. 1 | pág. 2
      turn2: [0.25, 0.39],   // 3) pág. 3 | pág. 4
      turn3: [0.44, 0.58],   // 4) pág. 5 | pág. 6
      turn4: [0.63, 0.75],   // 5) última hoja → contratapa sola
      unfold: [0.78, 0.87],  // 6) se despliega el pliego entero
      flip: [0.89, 0.97]     // 7) el pliego gira 180° y queda el afiche (hasta 1 se queda quieto)
    }
  };
  /* ========================================================== */

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Sin movimiento: pliego y afiche uno debajo del otro ---------- */
  if (reduceMotion) {
    root.innerHTML = `
      <div class="zn zn--static">
        <img src="${opts.sheet}" alt="Pliego del fanzine: las 8 páginas desplegadas" />
        <img src="${opts.poster}" alt="Afiche: ¿Qué esperás de la educación en el futuro?" />
      </div>`;
    return;
  }

  /* ---------- Qué panel del pliego es cada página ----------
     [columna, fila, ¿rotado 180°?]  (fila 0 = arriba, fila 1 = abajo)
     Abajo: contratapa, tapa, pág. 1, pág. 2.  Arriba (al revés): pág. 6, 5, 4, 3. */
  const PANELS = {
    contratapa: [0, 1, false], tapa: [1, 1, false], p1: [2, 1, false], p2: [3, 1, false],
    p6: [0, 0, true], p5: [1, 0, true], p4: [2, 0, true], p3: [3, 0, true]
  };
  // Cada hoja: [frente, dorso]
  const LEAVES = [["tapa", "p1"], ["p2", "p3"], ["p4", "p5"], ["p6", "contratapa"]];

  function panel(name) {
    const [col, row, rotated] = PANELS[name];
    const d = document.createElement("div");
    d.className = "zn__panel" + (rotated ? " zn__panel--r" : "");
    d.style.backgroundImage = `url("${opts.sheet}")`;
    d.style.backgroundPosition = `${(col * 100) / 3}% ${row * 100}%`;   // 4 columnas → 0, 33.3, 66.7, 100 %
    return d;
  }
  function face(name, back) {
    const f = document.createElement("div");
    f.className = "zn__face" + (back ? " zn__face--back" : "");
    f.appendChild(panel(name));
    const shade = document.createElement("div");       // brillo/sombra al girar (curvatura del papel)
    shade.className = "zn__shade";
    f.appendChild(shade);
    return { el: f, shade };
  }

  /* ---------- Armar el HTML ---------- */
  root.innerHTML = `
    <div class="zn">
      <div class="zn__stage" role="img" aria-label="${opts.title}">
        <div class="zn__scene">
          <div class="zn__bookwrap">
            <div class="zn__floor"></div>
            <div class="zn__book"></div>
          </div>
          <div class="zn__card">
            <div class="zn__face zn__card-front"></div>
            <div class="zn__face zn__card-back"></div>
          </div>
        </div>
      </div>
    </div>`;
  const zn = root.querySelector(".zn");
  const scene = root.querySelector(".zn__scene");
  const floor = root.querySelector(".zn__floor");
  const wrap = root.querySelector(".zn__bookwrap");
  const book = root.querySelector(".zn__book");
  const card = root.querySelector(".zn__card");
  root.querySelector(".zn__card-front").style.backgroundImage = `url("${opts.sheet}")`;
  root.querySelector(".zn__card-back").style.backgroundImage = `url("${opts.poster}")`;
  zn.style.setProperty("--zn-scroll", CFG.SCROLL_SCREENS * 100 + "vh");

  const leaves = LEAVES.map(([front, back]) => {
    const leaf = document.createElement("div");
    leaf.className = "zn__leaf";
    const f = face(front, false), b = face(back, true);
    leaf.appendChild(f.el);
    leaf.appendChild(b.el);
    const cast = document.createElement("div");        // sombra que la hoja proyecta sobre la página de abajo
    cast.className = "zn__cast";
    book.appendChild(cast);
    book.appendChild(leaf);
    return { el: leaf, shadeF: f.shade, shadeB: b.shade, cast };
  });

  /* ---------- Medidas según la pantalla ---------- */
  let pw = 300, ph = 424, Sc = 1, sw = 600, sh = 424;
  function measure() {
    const vw = scene.clientWidth, vh = scene.clientHeight;
    const hmax = vh * 0.76;
    pw = Math.min(hmax * CFG.PAGE_RATIO, vw * 0.46);                 // que entre abierto (2 páginas)
    ph = pw / CFG.PAGE_RATIO;
    Sc = Math.max(1, Math.min((CFG.CLOSED_WIDTH * vw) / pw, (vh * 0.86) / ph));   // zoom del libro cerrado
    sw = Math.min(vw * 0.94, vh * 0.82 * CFG.SHEET_RATIO * CFG.SHEET_SIZE);           // pliego entero
    sh = sw / CFG.SHEET_RATIO;

    scene.style.perspective = Math.max(vw, vh) * 1.6 + "px";
    book.style.cssText += `;width:${2 * pw}px;height:${ph}px;margin:${-ph / 2}px 0 0 ${-pw}px`;
    wrap.style.cssText += `;width:0;height:0`;
    floor.style.cssText += `;width:${2 * pw}px;height:${ph}px;margin:${-ph / 2}px 0 0 ${-pw}px`;
    card.style.cssText += `;width:${sw}px;height:${sh}px;margin:${-sh / 2}px 0 0 ${-sw / 2}px`;
    leaves.forEach((l) => {
      l.el.style.cssText += `;width:${pw}px;height:${ph}px;left:${pw}px`;
      l.cast.style.cssText += `;width:${pw}px;height:${ph}px`;
    });
  }

  /* ---------- Easing y tramos ---------- */
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);   // ease-in-out cúbico
  const seg = (p, [a, b]) => inOut(clamp01((p - a) / (b - a)));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- Dibujar según el avance p (0 a 1) ---------- */
  function render(p) {
    const S = CFG.STEPS;
    const turns = [seg(p, S.turn1), seg(p, S.turn2), seg(p, S.turn3), seg(p, S.turn4)];
    const u = seg(p, S.unfold), f = seg(p, S.flip);
    const N = leaves.length;

    // Hojas: giran desde el lomo. El orden en profundidad (z) cambia al pasar de un lado al otro.
    leaves.forEach((lf, i) => {
      const a = 180 * turns[i];
      const left = a > 90;
      const z = left ? (i + 1) * 2 : (N - i) * 2;
      lf.el.style.transform = `translateZ(${z}px) rotateY(${-a}deg)`;
      const s = Math.sin((a * Math.PI) / 180);                       // 0 plano · 1 de canto
      lf.shadeF.style.opacity = (s * 0.55).toFixed(3);
      lf.shadeB.style.opacity = (s * 0.55).toFixed(3);
      lf.cast.style.opacity = (s * 0.5).toFixed(3);
      lf.cast.style.transform = `translate3d(${left ? 0 : pw}px, 0, ${z - 1}px)`;
    });

    // Libro: centrado cerrado y centrado con la contratapa sola; zoom en celular
    const shift = (-pw / 2) * (1 - turns[0]) + (pw / 2) * turns[3];
    const scale = lerp(lerp(Sc, 1, turns[0]), Sc, turns[3]);
    const tilt = CFG.TILT * (1 - u);
    wrap.style.transform = `rotateX(${tilt}deg) scale(${scale}) translateX(${shift}px)`;
    wrap.style.opacity = (1 - u).toFixed(3);
    wrap.style.visibility = u >= 1 ? "hidden" : "visible";

    // Sombra en el piso (va adentro del libro, así sigue su movimiento): cubre solo lo que se ve
    const L = pw * (1 - turns[0]), R = pw * (2 - turns[3]);
    floor.style.transform = `translateX(${L}px) scaleX(${Math.max(0.001, (R - L) / (2 * pw))})`;

    // Despliegue: el pliego aparece desde la contratapa (mismo lugar y tamaño) y el libro se desvanece
    const s0 = (pw * Sc) / (sw / 4);
    const sc = lerp(s0, 1, u);
    const tx = sc * (3 / 8) * sw * (1 - u);        // desde la posición de la contratapa (abajo a la izquierda del pliego)
    const ty = -sc * (1 / 4) * sh * (1 - u);
    card.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${sc}) rotateY(${180 * f}deg)`;
    card.style.opacity = u.toFixed(3);
    card.style.visibility = u <= 0 ? "hidden" : "visible";
  }

  /* ---------- Scroll → p, con suavizado ---------- */
  let target = 0, current = 0, running = false;
  function readScroll() {
    const total = zn.offsetHeight - window.innerHeight;
    target = total > 0 ? clamp01(-zn.getBoundingClientRect().top / total) : 0;
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function tick() {
    current += (target - current) * CFG.SMOOTH;
    if (Math.abs(target - current) < 0.0003) current = target;
    render(current);
    if (current !== target) requestAnimationFrame(tick); else running = false;
  }

  window.addEventListener("scroll", readScroll, { passive: true });
  window.addEventListener("resize", () => { measure(); readScroll(); render(current); });
  measure();
  readScroll();
  current = target;
  render(current);
}
