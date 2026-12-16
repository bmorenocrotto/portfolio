/* =========================================================
   ESFERA 3D DE MINIATURAS (home, sección #trabajos)
   ---------------------------------------------------------
   Sin librerías: solo CSS 3D + JavaScript.

   Cómo funciona, en simple:
   1) Por cada miniatura de cada proyecto (PROJECTS[].thumbs) creamos un
      <a class="tile"> dentro de #sphere-world.
   2) Repartimos las miniaturas sobre una esfera con la "espiral de Fibonacci":
      cada una recibe una latitud (phi) y una longitud (theta).
   3) Cada miniatura se coloca con:  rotateY(theta) rotateX(phi) translateZ(R)
      = "girá hacia su lugar y alejate R píxeles del centro", mirando hacia afuera.
   4) Para girar la esfera NO movemos las miniaturas: giramos #sphere-world entero.
   5) Los filtros reacomodan las miniaturas en un anillo horizontal.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Elementos de la página ---------- */
  var stage   = document.getElementById("sphere-stage");
  var view    = document.getElementById("sphere-view");
  var world   = document.getElementById("sphere-world");
  var filters = document.getElementById("filters");
  var tooltip = document.getElementById("sphere-tooltip");
  var hint    = document.getElementById("sphere-hint");
  if (!stage || !view || !world || typeof PROJECTS === "undefined") return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Estado ---------- */
  var R = 300;              // radio de la esfera (px)
  var tileW = 56, tileH = 100;
  var rx = 0.15, ry = 0;    // rotación actual (radianes): rx = inclinación, ry = giro
  var vx = 0, vy = 0;       // velocidad (inercia) en rad/s: vy gira, vx inclina
  var zoom = 0;             // acercamiento (px, translateZ del mundo)
  var activeTag = null;     // categoría filtrada (null = todas)
  var hovering = false;
  var visible = false;      // ¿la sección está en pantalla?
  var introDone = false;
  var tiles = [];           // { el, project, theta, phi, tabbable }

  /* ---------- 1) Crear las miniaturas ---------- */
  var items = [];
  PROJECTS.forEach(function (p) {
    (p.thumbs || []).forEach(function (file, k) {
      items.push({ project: p, file: file, first: k === 0 });
    });
  });

  var N = items.length;
  var GOLDEN = Math.PI * (3 - Math.sqrt(5));   // ángulo áureo

  items.forEach(function (it, i) {
    var a = document.createElement("a");
    a.className = "tile";
    a.href = "project.html?p=" + encodeURIComponent(it.project.slug);
    a.draggable = false;
    a.setAttribute("aria-label", it.project.title + " — ver proyecto");
    if (!it.first) a.tabIndex = -1;            // solo la primera de cada proyecto se alcanza con Tab

    var inner = document.createElement("span");
    inner.className = "tile__inner";
    var img = document.createElement("img");
    img.src = imgPath(it.project, it.file);
    img.alt = "";
    img.draggable = false;
    img.loading = "lazy";
    inner.appendChild(img);
    a.appendChild(inner);
    world.appendChild(a);

    // Fibonacci: y va de +1 a -1 repartido parejo; theta avanza el ángulo áureo
    var y = 1 - 2 * (i + 0.5) / N;
    tiles.push({
      el: a,
      project: it.project,
      phi: Math.asin(y),
      theta: i * GOLDEN
    });
  });

  /* ---------- 2) Tamaños según la pantalla ---------- */
  function measure() {
    var w = stage.clientWidth, h = stage.clientHeight;
    var mobile = w < 800;
    R = Math.min(w, h) * (mobile ? 0.38 : 0.3);
    tileW = Math.max(34, R * 0.24);
    tileH = tileW * 100 / 56;
    view.style.setProperty("--tile-w", tileW + "px");
    view.style.setProperty("--tile-h", tileH + "px");
    view.style.perspective = (R * 4) + "px";
  }

  /* ---------- 3) Posiciones sobre la esfera ---------- */
  // El transform SIEMPRE tiene las mismas 4 funciones, en el mismo orden,
  // así CSS puede animar de una posición a otra sin saltos.
  function tf(theta, phi, radius, scale) {
    return "rotateY(" + theta + "rad) rotateX(" + phi + "rad) translateZ(" + radius + "px) scale(" + scale + ")";
  }

  function applyLayout() {
    tiles.forEach(function (t) {
      t.el.tabIndex = t.first ? 0 : -1;            // solo la primera miniatura de cada proyecto se alcanza con Tab
      if (!introDone) return;                      // antes de la intro no movemos nada
      t.el.style.transform = tf(t.theta, t.phi, R, 1);
    });
  }

  // 'first' (¿es la primera de su proyecto?) para el tabindex
  items.forEach(function (it, i) { tiles[i].first = it.first; });

  /* ---------- 4) Intro: salen del centro, una tras otra ---------- */
  function playIntro() {
    if (introDone) return;
    introDone = true;
    var order = tiles.map(function (_, i) { return i; });
    order.sort(function () { return Math.random() - 0.5; });   // orden al azar
    var step = reduceMotion ? 0 : 22;                          // ms entre miniaturas
    order.forEach(function (idx, n) { tiles[idx].el.style.transitionDelay = (n * step) + "ms"; });
    stage.classList.add("is-in");
    applyLayout();
    setTimeout(function () {                                   // limpiamos los retrasos
      tiles.forEach(function (t) { t.el.style.transitionDelay = ""; });
    }, 1500 + N * step);
  }

  // Posición inicial de la intro: todas en el centro, chiquitas
  tiles.forEach(function (t) { t.el.style.transform = tf(t.theta, t.phi, 0, 0.2); });

  /* ---------- 5) Filtros (pastillas) ---------- */
  // Cada pastilla agrupa una o más categorías de projects.js
  var FILTERS = [
    { key: "todo",       label: "Todo",        tags: null },
    { key: "apps-webs",  label: "Apps / Webs", tags: ["App", "Web"] },
    { key: "fotografia", label: "Fotografía",  tags: ["Fotografía"] },
    { key: "futuros",    label: "Futuros",     tags: ["Futuros"] },
    { key: "objetos",    label: "Objetos",     tags: ["Objetos"] }
  ];

  var pills = [];
  FILTERS.forEach(function (f) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pill";
    b.textContent = f.label;
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () { setTag(f); });
    filters.appendChild(b);
    pills.push({ el: b, f: f });
  });

  /* Con un filtro (Apps / Webs, Fotografía…) la esfera se funde y aparecen tarjetas:
     la portada en un rectángulo horizontal y el título abajo. "Todo" vuelve a la esfera. */
  var cards = document.createElement("div");
  cards.className = "cards";
  cards.id = "cards";
  stage.appendChild(cards);

  function coverOf(p) {                            // la portada real; si es un placeholder .svg, la primera foto real
    var isSvg = function (f) { return /\.svg$/i.test(f); };
    if (p.cover && !isSvg(p.cover)) return p.cover;
    var real = (p.thumbs || []).filter(function (f) { return !isSvg(f); })[0];
    return real || p.cover;
  }

  function renderCards(f) {
    cards.innerHTML = "";
    var grid = document.createElement("div");
    grid.className = "cards__grid";
    PROJECTS.filter(function (p) {
      var cats = p.categories || [];
      return f.tags.some(function (c) { return cats.indexOf(c) !== -1; });
    }).forEach(function (p) {
      var a = document.createElement("a");
      a.className = "card";
      a.href = "project.html?p=" + encodeURIComponent(p.slug);
      var box = document.createElement("span");
      box.className = "card__img";
      var img = document.createElement("img");
      img.src = imgPath(p, coverOf(p));
      img.alt = "";
      img.draggable = false;
      box.appendChild(img);
      var title = document.createElement("span");
      title.className = "card__title";
      title.textContent = p.title;
      a.appendChild(box);
      a.appendChild(title);
      grid.appendChild(a);
    });
    cards.appendChild(grid);
  }

  function setTag(f, silent) {
    activeTag = f.tags ? f : null;                 // null = mostrar la esfera completa
    pills.forEach(function (p) { p.el.setAttribute("aria-pressed", p.f === f ? "true" : "false"); });
    stage.classList.toggle("is-cards", !!activeTag);
    if (activeTag) { renderCards(activeTag); setHover(null); } else { cards.innerHTML = ""; }
    if (!silent) {
      try {                                        // en file:// el navegador puede negarse
        var url = new URL(window.location.href);
        if (activeTag) url.searchParams.set("tag", f.key); else url.searchParams.delete("tag");
        history.replaceState(null, "", url);
      } catch (e) { /* no pasa nada */ }
    }
  }

  // ¿Vino un ?tag= en la dirección?
  (function () {
    var wanted = null;
    try { wanted = new URLSearchParams(window.location.search).get("tag"); } catch (e) {}
    var found = FILTERS[0];
    FILTERS.forEach(function (f) { if (f.key === wanted) found = f; });
    setTag(found, true);
  })();

  /* ---------- 6) Dibujar el mundo (rotación + zoom) ---------- */
  function render() {
    world.style.transform = "translateZ(" + zoom + "px) rotateX(" + rx + "rad) rotateY(" + ry + "rad)";
  }

  /* ---------- 7) Arrastre con inercia, pellizco y zoom ---------- */
  var K = 0.005;                       // radianes por píxel arrastrado
  var pointers = {};                   // punteros activos (para el pellizco)
  var dragging = false, moved = 0, lastT = 0, lastDist = 0;

  function count() { return Object.keys(pointers).length; }
  function dist() {
    var k = Object.keys(pointers);
    var a = pointers[k[0]], b = pointers[k[1]];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  function clampZoom() { zoom = Math.max(-0.8 * R, Math.min(1.3 * R, zoom)); }
  function userTouched() { if (hint) hint.classList.add("is-hidden"); }

  view.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (count() === 1) { dragging = true; moved = 0; vx = vy = 0; lastT = performance.now(); view.classList.add("is-dragging"); }
    if (count() === 2) lastDist = dist();
  });

  window.addEventListener("pointermove", function (e) {
    var p = pointers[e.pointerId];
    if (!p) return;
    var dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;

    if (count() >= 2) {                                   // pellizco = zoom
      var d = dist();
      zoom += (d - lastDist) * 2;
      lastDist = d;
      clampZoom();
      moved += 10;
      userTouched();
      return;
    }
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 6) userTouched();
    var now = performance.now(), dt = Math.max(1, now - lastT) / 1000;
    lastT = now;
    ry += dx * K;
    rx -= dy * K;
    rx = Math.max(-1.25, Math.min(1.25, rx));
    vy = dx * K / dt;                                     // guardamos la velocidad para la inercia
    vx = -dy * K / dt;
  });

  function release(e) {
    if (!pointers[e.pointerId]) return;
    delete pointers[e.pointerId];
    if (count() === 0) { dragging = false; view.classList.remove("is-dragging"); }
    else if (count() === 1) { vx = vy = 0; }
  }
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);

  // Si arrastraste, no tratamos el soltar como un click en la miniatura
  view.addEventListener("click", function (e) {
    if (moved > 6) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  // Zoom con Ctrl + rueda (la rueda sola sigue scrolleando la página)
  view.addEventListener("wheel", function (e) {
    if (!e.ctrlKey) return;
    e.preventDefault();
    zoom -= e.deltaY * R * 0.003;
    clampZoom();
    userTouched();
  }, { passive: false });

  /* ---------- 8) Hover: tooltip + resaltar el mismo proyecto ---------- */
  function setHover(t) {
    hovering = !!t;
    tiles.forEach(function (o) {
      o.el.classList.toggle("is-same", !!t && o.project === t.project);
      o.el.classList.toggle("is-dim", !!t && o.project !== t.project);
    });
    if (t) tooltip.textContent = t.project.title;
    tooltip.classList.toggle("is-visible", !!t);
  }

  tiles.forEach(function (t) {
    t.el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !dragging) setHover(t); });
    t.el.addEventListener("pointerleave", function () { setHover(null); });
    t.el.addEventListener("focus", function () { setHover(t); });
    t.el.addEventListener("blur", function () { setHover(null); });
  });

  view.addEventListener("pointermove", function (e) {
    var r = stage.getBoundingClientRect();
    tooltip.style.transform = "translate3d(" + (e.clientX - r.left + 14) + "px," + (e.clientY - r.top + 16) + "px,0)";
  });

  /* ---------- 9) Loop de animación ---------- */
  var last = performance.now(), running = false;
  function frame(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (!dragging) {
      ry += vy * dt;                                     // inercia
      rx += vx * dt;
      var decay = Math.exp(-3 * dt);
      vy *= decay; vx *= decay;
      if (!reduceMotion) ry += (hovering ? 0.04 : 0.15) * dt;   // auto-rotación lenta
    }
    rx = Math.max(-1.25, Math.min(1.25, rx));
    render();
    requestAnimationFrame(frame);
  }
  function start() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  function stop() { running = false; }

  // Solo corremos el loop (y lanzamos la intro) cuando la sección se ve
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) { start(); if (entries[0].intersectionRatio >= 0.3) playIntro(); }
      else stop();
    }, { threshold: [0, 0.3] }).observe(stage);
  } else { start(); playIntro(); }

  /* ---------- 10) Arranque ---------- */
  measure();
  applyLayout();                   // deja solo una miniatura por proyecto alcanzable con Tab
  render();
  window.addEventListener("resize", function () { measure(); applyLayout(); });
})();
