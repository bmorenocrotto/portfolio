# Portfolio — Belu

Sitio estático (HTML + CSS + JavaScript), sin frameworks ni IA. Se publica tal cual en Netlify o Vercel.

## Estructura
```
portfolio/
├── index.html        → home: ruleta de proyectos + sobre mí + contacto
├── project.html      → plantilla única para TODOS los proyectos (?p=slug)
├── css/styles.css    → colores, tipografías y diseño (variables arriba de todo)
├── js/projects.js    → ✏️ CONTENIDO: acá editás tus proyectos (id, textos)
├── js/wheel.js       → la ruleta que gira con el scroll
├── js/project.js     → arma la página de cada proyecto y la órbita
└── proyectos/        → una carpeta por proyecto: P01-guino/, P02-pedalito/…
                        (adentro: cover + galería; las .svg son provisorias)
```

## Agregar o cambiar un proyecto
1. Poné las imágenes en la carpeta del proyecto (ej: `proyectos/P01-guino/cover.jpg`).
2. En `js/projects.js` copiá un bloque `{ ... }`, cambiá los textos y las rutas de imagen.
3. Guardá y recargá el navegador.

## Verlo en tu compu
Abrí la carpeta en VS Code → clic derecho en `index.html` → **Open with Live Server**.
