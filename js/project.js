/* =========================================================
   PÁGINA DE PROYECTO
   Lee el ?p=slug de la URL, busca ese proyecto en PROJECTS
   y completa la página. Si el proyecto tiene "editorial"
   (ver projects.js) arma su layout; si no, queda en blanco.
   La barra de datos va siempre al final.
   ========================================================= */

(function () {
  const slug = new URLSearchParams(location.search).get("p");
  const idx = Math.max(0, PROJECTS.findIndex((p) => p.slug === slug));
  const p = PROJECTS[idx];
  const $ = (id) => document.getElementById(id);

  document.title = `${p.title} — Portfolio de Belén`;

  // --- Barra de datos (al final) ---
  $("p-year").textContent = p.year;
  $("p-context").textContent = p.context;
  // Si el proyecto tiene "team", muestra "Team" en lugar de "Rol".
  $("p-role-label").textContent = p.team ? "Team" : "Rol";
  $("p-role").textContent = p.team || p.role || "";
  // Sin rol ni team (ej. Pedalito): se oculta ese dato
  if (!p.team && !p.role) $("p-role").parentElement.hidden = true;
  $("p-tools").textContent = p.tools.join(" · ");

  // --- Sello Design Fest (proyectos con designFest: true) ---
  // (en Pedalito el sello va dentro del layout, debajo del texto)
  if (p.designFest && !(p.editorial && p.editorial.layout === "split")) {
    document.querySelector(".p-main").insertAdjacentHTML("afterbegin",
      `<img class="badge-df" src="assets/design-fest.png" alt="Design Fest 2026" />`);
  }

  // --- Layout editorial ---
  const e = p.editorial;
  if (!e) return;
  const paras = (arr) => `<div class="ed__copy">${arr.map((t) => `<p>${t}</p>`).join("")}</div>`;
  const root = $("p-editorial");
  root.hidden = false;

  if (e.layout === "zine") {
    // Fanzine 3D: se arma y se despliega al scrollear (js/zine-scroll.js)
    root.classList.add("ed--zine");
    initZine(root, { title: p.title, sheet: imgPath(p, e.sheet), poster: imgPath(p, e.poster) });
    if (e.report) {
      // Título + abstract + link al PDF, debajo del fanzine
      const r = e.report;
      const sec = document.createElement("section");
      sec.className = "zn-report";
      sec.innerHTML = `<h2 class="zn-report__title">${r.title}</h2><div class="zn-report__abs">${r.abstract.map((t) => `<p>${t}</p>`).join("")}</div><a class="zn-report__link" href="${imgPath(p, r.pdf)}" target="_blank" rel="noopener">${r.label} <span aria-hidden="true">↗</span></a>`;
      root.appendChild(sec);
    }
  } else if (e.layout === "booklet") {
    // Proyecto con librito: título, abstract y las páginas en grilla (3 columnas), en orden
    root.classList.add("ed--booklet");
    const pages = Array.from({ length: e.count }, (_, i) => String(i + 1).padStart(2, "0"));
    root.innerHTML = `<section class="zn-report zn-report--first"><h2 class="zn-report__title">${e.title}</h2><div class="zn-report__abs">${e.abstract.map((t) => `<p>${t}</p>`).join("")}</div></section><div class="bkl">${pages.map((n, i) => `<a class="bkl__page" href="${imgPath(p, n + ".jpg")}" target="_blank" rel="noopener"><img src="${imgPath(p, n + ".jpg")}" alt="${p.title}, página ${i + 1} de ${e.count}" loading="eager" /></a>`).join("")}</div>`;
  } else if (e.layout === "photo") {
    // Fotografía: una foto ocupa toda la pantalla de fondo y arriba van los textos (la barra de datos).
    // Al scrollear, la foto se desenfoca y aparece una galería de 20 fotos (js/photo-gallery.js).
    // Las fotos van en proyectos/P07-fotografia/galeria/01.jpg ... 20.jpg
    document.body.classList.add("has-photo");
    root.classList.add("ed--photo");
    const photos = Array.from({ length: e.count || 20 }, (_, i) => {
      const n = String(i + 1).padStart(2, "0");
      return { wide: (e.wide || []).includes(i + 1), src: imgPath(p, `${e.folder || "galeria"}/${n}.jpg`), alt: (e.alts && e.alts[i]) || `Fotografía ${n} de Belén` };
    });
    initPhotoGallery(root, { title: p.title, image: imgPath(p, e.image), photos, facts: document.querySelector(".p-facts") });
  } else if (e.layout === "site") {
    // Nadmana: título y texto a la izquierda; a la derecha, el sitio real dentro de un marco
    // donde se puede scrollear y navegar (iframe).
    root.classList.add("ed--site");
    root.innerHTML = `
      <div class="ed__site">
        <div class="ed__site-info">
          <h1 class="ed__title">${p.title}</h1>
          ${paras(e.intro)}
        </div>
        <div class="ed__site-frame">
          <iframe src="${e.url}" title="Sitio web de ${p.title}" loading="lazy" referrerpolicy="no-referrer"></iframe>
          <a class="ed__site-link" href="${e.url}" target="_blank" rel="noopener">Abrir ${e.url.replace(/^https?:\/\//, "")} ↗</a>
        </div>
      </div>`;
  } else if (e.layout === "split") {
    // Pedalito: iPhone a la izquierda, texto a la derecha, tira de personajes
    // que se mueve de izquierda a derecha en loop, y texto final abajo.
    // La secuencia se repite 2 veces: la animación mueve -50% → 0 y empalma sin saltos.
    const seq = [0, 1, 2].flatMap(() => e.loop); // 6 personajes por vuelta
    const items = [...seq, ...seq]
      .map((f) => `<img src="${imgPath(p, f)}" alt="" />`).join("");
    root.classList.add("ed--split");
    const fitDemo = () => {
      const scr = root.querySelector(".ed__screen");
      if (!scr) return;
      const f = scr.querySelector("iframe");
      const s = scr.clientWidth / 390;                    // 390 px = ancho lógico de un celular
      f.style.width = "390px";
      f.style.height = scr.clientHeight / s + "px";
      f.style.transform = "scale(" + s + ")";
    };
    window.addEventListener("resize", fitDemo);
    root.innerHTML = `
      <div class="ed__split">
        <div class="ed__phone-wrap">
          <img class="ed__phone" src="${imgPath(p, e.phone)}" alt="" />
          ${e.demo ? `<div class="ed__screen"><iframe src="${e.demo}" title="Demo de ${p.title}" allow="geolocation" referrerpolicy="no-referrer"></iframe></div>` : ""}
        </div>
        <div class="ed__info">
          <h1 class="ed__title">${p.title}</h1>
          <p class="ed__sub">${e.subtitle}</p>
          <div class="ed__info-body">
            ${paras(e.intro)}
            ${p.designFest ? `<img class="badge-df badge-df--inline" src="assets/design-fest.png" alt="Design Fest 2026" />` : ""}
          </div>
        </div>
      </div>
      <div class="marquee" aria-hidden="true"><div class="marquee__track">${items}</div></div>
      <div class="ed__low">${paras(e.closing)}</div>`;
    fitDemo();
  } else if (e.layout === "book") {
    // Artistas Callejeros: fotos y textos posicionados bloque por bloque (medidas en vw)
    const img = (f) => `<img src="${imgPath(p, f)}" alt="" loading="lazy" />`;
    const note = (b) => `
      <div class="bk-note ${b.titleAlign === "right" ? "bk-note--right" : ""}" style="--tw:${b.tw}vw">
        <h2>${b.title}</h2>
        <p class="bk-quote" ${b.quoteMt ? `style="margin-top:${b.quoteMt}vw"` : ""}>${b.quote}</p>
        ${b.handle ? `<span class="bk-handle">${b.handle}</span>` : ""}
      </div>`;
    root.classList.add("ed--book");
    root.innerHTML = e.blocks.map((b) => {
      const st = `--mt:${b.mt || 0}vw;--x:${b.x || 0}vw;--w:${b.w || 100}vw;--gap:${b.gap || 0}vw;--al:${b.align === "end" ? "flex-end" : "flex-start"}`;
      switch (b.type) {
        case "intro":
          return `<div class="bk bk-intro" style="${st}">${b.text.map((t) => `<p>${t}</p>`).join("")}</div>`;
        case "photo":
          return `<div class="bk bk-photo" style="${st}">${img(b.file)}</div>`;
        case "full":
          return `<div class="bk bk-full" style="${st}">${img(b.file)}</div>`;
        case "pair":
          return `<div class="bk bk-pair" style="${st}">${b.files.map(img).join("")}</div>`;
        case "photo-text":
          return `<div class="bk bk-pt" style="${st}">${img(b.file)}${note(b)}</div>`;
        case "text-photo":
          return `<div class="bk bk-tp" style="${st};--tx:${b.x}vw">${note(b)}${img(b.file)}</div>`;
      }
      return "";
    }).join("");
  } else {
    // Guiño: texto a la izquierda, mockups a la derecha, iPhone flotando
    root.innerHTML = `
      <div class="ed__row">
        <div class="ed__text">
          <h1 class="ed__title">${p.title}</h1>
          ${paras(e.intro)}
        </div>
        <div class="ed__imgs">
          ${e.images.map((f) => `<img src="${imgPath(p, f)}" alt="${p.title}" />`).join("")}
        </div>
      </div>
      <div class="ed__row ed__row--phone">
        <img class="ed__phone" src="${imgPath(p, e.phone)}" alt="" />
        ${paras(e.closing)}
      </div>`;
  }
})();
