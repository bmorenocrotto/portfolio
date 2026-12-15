/* =========================================================
   RULETA DE LA HOME
   Idea: las tarjetas están ubicadas sobre un círculo grande
   cuyo centro está debajo de la pantalla (solo vemos el arco).
   El scroll se traduce en un ángulo de giro. La tarjeta que
   queda arriba de todo (a las 12) se agranda y su info
   aparece en el centro.
   ========================================================= */

(function () {
  const section = document.querySelector(".wheel-section");
  const ring = document.getElementById("ring");
  const projects = PROJECTS.filter((p) => p.featured);
  const n = projects.length;

  // Repetimos los proyectos para que el círculo se vea lleno.
  const REPEAT = Math.max(2, Math.ceil(18 / n));
  const SLOTS = n * REPEAT;
  const STEP = 360 / SLOTS; // grados entre tarjeta y tarjeta

  // La rueda gira sola. Mientras se scrollea gira más rápido.
  const AUTO_SPEED = 6;      // grados por segundo cuando nadie scrollea
  const SCROLL_BOOST = 0.18; // grados extra por cada px scrolleado
  // La sección queda "pegada" un rato para poder acelerar la rueda scrolleando.
  section.style.height = "300vh";

  // --- Crear las tarjetas ---
  const cards = [];
  for (let i = 0; i < SLOTS; i++) {
    const p = projects[i % n];
    const a = document.createElement("a");
    a.className = "card";
    a.href = `project.html?p=${p.slug}`;
    a.setAttribute("aria-label", p.title);
    if (i >= n) a.tabIndex = -1; // las repeticiones no se enfocan con teclado
    a.innerHTML = `<img src="${imgPath(p, p.cover)}" alt="" loading="lazy" />
      <span class="card__label"><b>${p.id}</b> ${p.title}</span>`;
    ring.appendChild(a);
    cards.push(a);
  }

  // --- Info del centro ---
  const elNum = document.getElementById("active-num");
  const elTitle = document.getElementById("active-title");
  const elMeta = document.getElementById("active-meta");
  const elLink = document.getElementById("active-link");
  let lastActive = -1;

  function setActive(idx) {
    if (idx === lastActive) return;
    lastActive = idx;
    const p = projects[idx];
    elNum.textContent = p.id;
    elTitle.textContent = p.title;
    elMeta.textContent = `${p.category} — ${p.year}`;
    elLink.href = `project.html?p=${p.slug}`;
    elTitle.classList.remove("swap");
    void elTitle.offsetWidth; // reinicia la animación
    elTitle.classList.add("swap");
  }

  // --- Geometría (se recalcula al cambiar el tamaño de ventana) ---
  let W, H, R, cx, cy, cardW, cardH;
  function measure() {
    W = window.innerWidth;
    H = window.innerHeight;
    // Arco amplio y plano (referencia minimalista): la tarjeta activa
    // queda arriba al centro y las demás se abren a los costados.
    const mobile = W < 700;
    R = mobile ? W * 1.1 : W * 0.6;
    cardW = R * 0.105;
    cardH = cardW * 1.55;
    cx = W / 2;
    cy = H * (mobile ? 0.26 : 0.3) + R; // centro del círculo, debajo de la pantalla
    cards.forEach((c) => {
      c.style.width = cardW + "px";
      c.style.height = cardH + "px";
    });
  }

  // --- Giro automático + impulso del scroll (con inercia) ---
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = 0;       // ángulo actual de la rueda
  let boost = 0;         // grados pendientes por el scroll (se van gastando de a poco)
  let lastY = window.scrollY;
  let lastT = performance.now();

  function readScroll() {
    const y = window.scrollY;
    boost += (y - lastY) * SCROLL_BOOST;   // scroll hacia abajo acelera; hacia arriba frena/invierte
    lastY = y;
  }

  function render(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (!reduceMotion) {
      const step = boost * 0.12;           // el impulso se reparte en varios cuadros
      boost -= step;
      current += AUTO_SPEED * dt + step;
    }

    let best = 0, bestDist = 999;
    for (let i = 0; i < SLOTS; i++) {
      // ángulo de esta tarjeta (0° = arriba de todo)
      let ang = i * STEP - current;
      ang = ((ang + 180) % 360 + 360) % 360 - 180; // normalizar a -180..180
      const dist = Math.abs(ang);

      // La que pasa por el centro crece hasta +25 % y vuelve a achicarse al seguir de largo.
      const k = Math.max(0, 1 - dist / (STEP * 1.6));
      const s = k * k * (3 - 2 * k);       // curva suave (0 → 1 → 0)
      const scale = 1 + 0.25 * s;
      const r = R + 10 * s;

      const rad = (ang * Math.PI) / 180;
      const x = cx + r * Math.sin(rad) - cardW / 2;
      const y = cy - r * Math.cos(rad) - cardH / 2;

      const c = cards[i];
      // rotate(ang): cada tarjeta mira hacia afuera del círculo, como en el Figma
      c.style.transform =
        `translate3d(${x}px, ${y}px, 0) rotate(${ang}deg) scale(${scale})`;
      c.style.zIndex = String(100 - Math.round(dist));
      c.style.opacity = dist > 110 ? "0" : "1";
      c.classList.toggle("is-active", dist < STEP / 2);

      if (dist < bestDist) { bestDist = dist; best = i; }
    }
    setActive(best % n);
    requestAnimationFrame(render);
  }

  window.addEventListener("scroll", readScroll, { passive: true });
  window.addEventListener("resize", measure);
  measure();
  requestAnimationFrame(render);
})();
