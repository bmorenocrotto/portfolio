/* =========================================================
   FOTOGRAFÍA — del fondo a una galería, al scrollear
   ---------------------------------------------------------
   Cómo funciona (sin librerías):
   - La sección es MUY alta (≈ 4 pantallas) y adentro hay un "escenario" pegado
     a la pantalla (position: sticky). Mientras scrolleás, el escenario no se mueve:
     lo que cambia es lo que hay adentro.
   - Calculamos "p": el avance del scroll de 0 a 1 dentro de la sección.
   - Con p controlamos: el blur del fondo, el título, y la entrada de cada foto.
   - Solo se animan transform, opacity y filter (lo más liviano para el navegador).
   Se usa desde js/project.js (layout "photo").
   ========================================================= */

function initPhotoGallery(root, opts) {

  /* ================= AJUSTES: cambialos acá ================= */
  const CFG = {
    BLUR_MAX: 8,          // desenfoque máximo del fondo (px)
    VEIL_MAX: 0.2,        // oscurecimiento máximo del fondo (0 a 1 → 0 a 20 %)
    GAP: 24,              // espacio entre fotos (px)
    RATIO: 4 / 5,         // proporción de cada foto: ancho / alto (4:5)
    RADIUS: 6,            // bordes redondeados (px)
    SCROLL_SCREENS: 3,    // cuánto dura el scroll de la animación, en "pantallas"
    COLS: 7,              // columnas en escritorio (una foto horizontal ocupa 2; con tus 8 fotos → 2 filas llenas)
    COLS_TABLET: 4,       // columnas en tablet
    COLS_MOBILE: 2,       // columnas en celular
    MARGIN: 60,           // margen mínimo alrededor de la grilla (px)
    BLUR_PHASE: 0.2,      // el blur ocurre en el primer 20 % del scroll
    TITLE_FROM: 0.14,     // el título empieza a irse acá...
    TITLE_TO: 0.3,        // ...y termina de irse acá
    PHOTOS_FROM: 0.2,     // las fotos empiezan a entrar acá (después del blur)
    PHOTO_SPAN: 0.3,      // cada foto tarda este % del tramo de fotos en entrar (más = más solapadas)
    RISE: 60,             // las fotos suben desde 60 px abajo
    SMOOTH: 0.14          // suavizado del scroll (0.05 muy suave · 0.3 casi directo)
  };
  /* ========================================================== */

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = opts.photos.length;

  /* ---------- 1) Armar el HTML ---------- */
  const facts = opts.facts ? opts.facts.cloneNode(true) : null;   // copia de la barra de datos para ponerla sobre la foto
  if (facts) facts.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));

  root.innerHTML = `
    <div class="ph${reduceMotion ? " ph--static" : ""}">
      <div class="ph__stage">
        <div class="ph__bg"></div>
        <div class="ph__veil"></div>
        <div class="ph__intro">
          <h1 class="ph__title"></h1>
        </div>
        <div class="ph__grid"></div>
      </div>
    </div>`;
  const ph = root.querySelector(".ph");
  const stage = root.querySelector(".ph__stage");
  const bg = root.querySelector(".ph__bg");
  const veil = root.querySelector(".ph__veil");
  const intro = root.querySelector(".ph__intro");
  const grid = root.querySelector(".ph__grid");
  root.querySelector(".ph__title").textContent = opts.title;
  if (facts) intro.appendChild(facts);
  bg.style.backgroundImage = `url("${opts.image}")`;

  // Variables CSS que usan los estilos
  ph.style.setProperty("--ph-scroll", CFG.SCROLL_SCREENS * 100 + "vh");
  ph.style.setProperty("--ph-radius", CFG.RADIUS + "px");

  // Las fotos. Si falta un archivo, queda el recuadro gris (la imagen rota se oculta).
  const items = opts.photos.map((ph_) => {
    const fig = document.createElement("figure");
    fig.className = "ph__item";
    const img = document.createElement("img");
    img.src = ph_.src;
    img.alt = ph_.alt;
    // Sin loading="lazy": en algunos visores (como el navegador integrado de VS Code) las fotos
    // quedaban sin cargar. Son pocas y livianas, así que se cargan todas al abrir la página.
    img.loading = "eager";
    img.decoding = "async";
    img.addEventListener("error", () => { img.style.visibility = "hidden"; console.warn("No se pudo cargar la foto:", ph_.src); });
    fig.appendChild(img);
    grid.appendChild(fig);
    return fig;
  });

  /* ---------- 2) Orden aleatorio (se calcula UNA sola vez) ---------- */
  // rank[i] = en qué turno entra la foto i (0 = la primera en aparecer)
  const order = items.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {            // mezcla Fisher–Yates
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const rank = [];
  order.forEach((photoIndex, turn) => { rank[photoIndex] = turn; });

  /* ---------- 3) Tamaño de la grilla según la pantalla ---------- */
  // Las fotos horizontales ("wide") ocupan 2 columnas: así se ven horizontales y a la fila le sobra un lugar menos.
  const wideFlags = opts.photos.map((p) => !!p.wide);

  // Reparte las fotos en la grilla: cada una va al primer hueco libre donde entra (de arriba a abajo, izquierda a derecha)
  function pack(cols) {
    const occ = [], pos = [];
    let rows = 0;
    wideFlags.forEach((isWide) => {
      const s = isWide && cols >= 2 ? 2 : 1;
      let r = 0, c = -1;
      while (c < 0) {
        occ[r] = occ[r] || new Array(cols).fill(false);
        for (let x = 0; x <= cols - s; x++) {
          if (!occ[r][x] && (s === 1 || !occ[r][x + 1])) { c = x; break; }
        }
        if (c < 0) r++;
      }
      for (let k = 0; k < s; k++) occ[r][c + k] = true;
      pos.push({ r, c, s });
      rows = Math.max(rows, r + 1);
    });
    return { pos, rows };
  }

  let overflow = 0;                  // cuánto sobra la grilla por arriba/abajo (solo en celular)
  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight;
    const cols = W <= 640 ? CFG.COLS_MOBILE : W <= 1024 ? CFG.COLS_TABLET : CFG.COLS;
    const { pos, rows } = pack(cols);
    const m = Math.max(24, Math.min(CFG.MARGIN, W * 0.05));
    const byW = (W - 2 * m - CFG.GAP * (cols - 1)) / cols;                    // ancho de columna que entra a lo ancho
    const byH = ((H - 2 * m - CFG.GAP * (rows - 1)) / rows) * CFG.RATIO;      // ancho de columna que entra a lo alto
    let tw = Math.min(byW, byH);
    if (tw < 90) tw = byW;           // si a lo alto no entra (celular), usamos todo el ancho y la grilla se desplaza
    const th = tw / CFG.RATIO;       // alto de cada fila
    const gridH = rows * th + (rows - 1) * CFG.GAP;
    overflow = Math.max(0, gridH + 2 * m - H);

    grid.style.gridTemplateColumns = `repeat(${cols}, ${tw}px)`;
    grid.style.gap = CFG.GAP + "px";
    grid.style.setProperty("--ph-tile-h", th + "px");
    grid.style.top = (overflow ? m : (H - gridH) / 2) + "px";
    items.forEach((el, i) => {
      el.style.gridColumn = `${pos[i].c + 1} / span ${pos[i].s}`;
      el.style.gridRow = String(pos[i].r + 1);
    });
    update(true);
  }

  /* ---------- 4) Easing suave: cubic-bezier(0.22, 1, 0.36, 1) ---------- */
  function makeBezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = (t) => ((ax * t + bx) * t + cx) * t;
    const Y = (t) => ((ay * t + by) * t + cy) * t;
    const dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return function (x) {
      let t = x;
      for (let i = 0; i < 6; i++) {            // Newton: busca t tal que X(t) = x
        const d = dX(t);
        if (Math.abs(d) < 1e-6) break;
        t -= (X(t) - x) / d;
      }
      return Y(Math.min(1, Math.max(0, t)));
    };
  }
  const ease = makeBezier(0.22, 1, 0.36, 1);
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  /* ---------- 5) Dibujar según el avance p (0 a 1) ---------- */
  const lastOpacity = new Array(N).fill(-1);
  function render(p) {
    // Fondo: blur y oscurecimiento (ocurren primero)
    const b = ease(clamp01(p / CFG.BLUR_PHASE));
    bg.style.filter = `blur(${(b * CFG.BLUR_MAX).toFixed(2)}px)`;
    veil.style.opacity = (b * CFG.VEIL_MAX).toFixed(3);

    // Título + datos: se desvanecen y suben un poco
    const t = ease(clamp01((p - CFG.TITLE_FROM) / (CFG.TITLE_TO - CFG.TITLE_FROM)));
    intro.style.opacity = (1 - t).toFixed(3);
    intro.style.transform = `translate3d(0, ${(-t * 40).toFixed(1)}px, 0)`;
    intro.style.visibility = t >= 1 ? "hidden" : "visible";

    // Fotos: cada una tiene su "ventana" de scroll, escalonadas según su turno aleatorio
    const range = 1 - CFG.PHOTOS_FROM;
    const span = range * CFG.PHOTO_SPAN;
    for (let i = 0; i < N; i++) {
      const start = CFG.PHOTOS_FROM + (rank[i] / Math.max(1, N - 1)) * (range - span);
      const e = ease(clamp01((p - start) / span));
      if (e === lastOpacity[i]) continue;                  // no tocamos el DOM si no cambió
      lastOpacity[i] = e;
      items[i].style.opacity = e.toFixed(3);
      items[i].style.transform = `translate3d(0, ${((1 - e) * CFG.RISE).toFixed(1)}px, 0)`;
    }

    // Celular: si la grilla es más alta que la pantalla, se desplaza mientras entran las fotos
    const pan = overflow * clamp01((p - CFG.PHOTOS_FROM) / range);
    grid.style.transform = `translate3d(-50%, ${(-pan).toFixed(1)}px, 0)`;
  }

  /* ---------- 6) Reducir movimiento: todo visible, sin animación ---------- */
  if (reduceMotion) {
    bg.style.filter = `blur(${CFG.BLUR_MAX}px)`;
    veil.style.opacity = CFG.VEIL_MAX;
    items.forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; });
    grid.style.transform = "none";
    const layoutStatic = function () {
      const W = stage.clientWidth;
      const cols = W <= 640 ? CFG.COLS_MOBILE : W <= 1024 ? CFG.COLS_TABLET : CFG.COLS;
      const m = Math.max(24, Math.min(CFG.MARGIN, W * 0.05));
      const tw = (W - 2 * m - CFG.GAP * (cols - 1)) / cols;
      grid.style.gridTemplateColumns = `repeat(${cols}, ${Math.min(tw, 260)}px)`;
      grid.style.gap = CFG.GAP + "px";
      grid.style.setProperty("--ph-tile-h", Math.min(tw, 260) / CFG.RATIO + "px");
    };
    items.forEach((el, i) => { if (wideFlags[i]) el.style.gridColumn = "span 2"; });
    layoutStatic();
    window.addEventListener("resize", layoutStatic);
    return;
  }

  /* ---------- 7) Scroll → p, con suavizado ---------- */
  let target = 0, current = 0, running = false;
  function readScroll() {
    const total = ph.offsetHeight - window.innerHeight;
    target = total > 0 ? clamp01(-ph.getBoundingClientRect().top / total) : 0;
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  function tick() {
    current += (target - current) * CFG.SMOOTH;
    if (Math.abs(target - current) < 0.0004) current = target;
    render(current);
    if (current !== target) requestAnimationFrame(tick); else running = false;
  }
  function update(jump) { readScroll(); if (jump) { current = target; render(current); } }

  window.addEventListener("scroll", readScroll, { passive: true });
  window.addEventListener("resize", layout);
  layout();
}
