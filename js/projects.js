/* =========================================================
   PROYECTOS — este es el ÚNICO archivo que tenés que editar
   para cambiar contenido. Cada { ... } es un proyecto.

   - id:    código único del proyecto (P01, P02…). No se repite.
   - slug:  nombre corto sin espacios ni tildes (va en la URL).
   - La carpeta de imágenes de cada proyecto es:
       proyectos/<id>-<slug>/   →  ej: proyectos/P01-guino/
     Adentro va "cover" (portada vertical, ideal 800x1100 px)
     y las imágenes de "gallery".
   - featured: true = aparece en la ruleta de la home.
   El orden de la lista = el orden en la ruleta.
   ========================================================= */

const PROJECTS = [
  {
    id: "P01",
    slug: "guino",
    categories: ["App", "Branding", "UX"],
    thumbs: ["mockup-afiches.png", "mockup-via-publica.png", "marco-iphone.png"],
    designFest: true,   // muestra el sello de Design Fest
    title: "Guiño",
    category: "Startup · Producto · Pitch",
    year: "2° Semestre 2026",
    context: "Taller de Mercado",
    team: "Artola, P., Ercolini, C. y Moreno Crotto, B.",
    tools: ["Figma", "VS Code", "Claude Code"],
    summary:
      "Una plataforma que conecta, en el momento justo, a viajeros espontáneos con los cupos que comercios y experiencias no quieren perder.",
    // Layout editorial del Figma (frame "C/Proyecto"). Si un proyecto no tiene
    // "editorial", usa la página genérica.
    editorial: {
      intro: [
        "Guiño es un marketplace que conecta, en tiempo real y en destino, a viajeros espontáneos con comercios y experiencias que tienen cupos sin llenar. Detectamos una doble tensión: el viajero que deja huecos en su itinerario pierde ese tiempo buscando dónde hay disponibilidad; y, restaurantes, talleres, museos y tours pierden ingresos por horarios de baja demanda y cancelaciones de último momento.",
        "El partner publica en vivo los cupos que no quiere perder, Guiño los cruza con los intereses, la ubicación y el tiempo libre del viajero, y este reserva a su nombre con un beneficio de último momento. Nuestra startup es un modelo gratuito para el viajero y sin costo fijo para el partner, que paga una comisión por reserva concretada y puede potenciar su visibilidad. El proyecto propone lanzarse en CABA y escalar a otras ciudades de Latinoamérica."
      ],
      images: ["mockup-afiches.png", "mockup-via-publica.png"],
      phone: "marco-iphone.png",
      closing: [
        "Este proyecto me entrenó en lo que un negocio necesita de un diseñador: detectar una oportunidad de mercado real, útil para la persona, y convertirla en un modelo que se sostenga. Validamos la necesidad con investigación de datos de la industria del travel y registros etnográficos, y diseñamos una propuesta de valor que se diferencie en el mercado y ofrezca valor para ambos lados del marketplace. Tomamos decisiones de negocio concretas: cómo monetizar sin frenar la adopción, qué priorizar en el producto para el go-to-market y cómo llegar a los primeros usuarios. También aprendimos a defenderlo frente a advisors de negocios, con un pitch que conectó problema, solución y números en una sola historia. Fue un proceso de alta exigencia: arrancamos con un proyecto en riesgo y lo llevamos a ser uno de los mejores evaluados del cierre de cursada."
      ]
    },
    cover: "cover.svg",
    gallery: [],
    featured: true
  },
  {
    id: "P02",
    slug: "pedalito",
    categories: ["Web", "UX", "Data"],
    thumbs: ["personaje-1.png", "personaje-3.png", "marco-iphone.png"],
    designFest: true,   // muestra el sello de Design Fest
    title: "Pedalito",
    category: "App web · IA integrada",
    year: "2° Semestre 2026",
    context: "IA Aplicada al diseño de productos",
    tools: ["Figma", "VS Code", "GitHub", "Netlify", "Vercel", "Groq"],
    summary: "Aplicación de recorridos culturales en EcoBici, con IA integrada.",
    // Layout del Figma (frame "C/Proyecto" de Pedalito)
    editorial: {
      layout: "split",
      phone: "marco-iphone.png",
      demo: "https://pedalito4.netlify.app",   // la app real, dentro de la pantalla del iPhone
      // Tira de personajes que se mueve en loop (alternan en este orden)
      loop: ["personaje-1.png", "personaje-3.png"],
      subtitle: "Conocé los espacios culturales de CABA en Bici.",
      intro: [
        "¿Y si la bici pública fuera la mejor forma de descubrir Buenos Aires? La Ciudad apuesta a la bicicleta como una de sus herramientas para bajar emisiones y llegar a ser carbono neutral en 2050 (Gobierno de la Ciudad de Buenos Aires, 2021). Nosotros vimos ahí la oportunidad de sumarle un motivo para pedalear. Pedalito es una app que convierte cada salida en EcoBici en un plan cultural. Elegís lo que te gusta, la IA te arma un recorrido por espacios de cultura y gastronomía según tus intereses, la hora y el clima; y, te dice en qué estación es más probable encontrar bici y te guía por ciclovías como un copiloto. Hoy está online y fue uno de los proyectos invitados a exhibirse en el Design Fest 2026 de UdeSA."
      ],
      closing: [
        "Pedalito me llevó de diseñar pantallas a construir un producto real, de punta a punta. Hicimos un recorte en 4 comunas de CABA, de los cuales buscamos, limpiamos y cruzamos datasets abiertos, más de 3.000 espacios culturales, 110 estaciones vigentes de EcoBici, la red de ciclovías y el historial de viajes, con el que armamos un modelo que estima la disponibilidad de bicis por estación. Integramos modelos de IA en varias capas: para recomendar lugares según tus preferencias, armar el recorrido, escribir la navegación paso a paso y generar las fichas de cada espacio, siempre con fuentes y revisión humana. Programamos la app completa, con mapas, ruteo y funciones en la nube, y la publicamos. Y le dimos una identidad propia, con personajes, sellos y un pasaporte que hacen que pedalear se sienta como coleccionar la ciudad."
      ]
    },
    cover: "cover.svg",
    gallery: ["1.svg", "2.svg"],
    featured: true
  },
  {
    id: "P03",
    slug: "artistas-callejeros",
    categories: ["Editorial", "Ilustración"],
    thumbs: ["foto-01.jpg", "foto-02.jpg", "foto-03.jpg", "foto-04.jpg", "foto-05.jpg", "foto-06.jpg", "foto-07.jpg", "foto-08.jpg", "foto-09.jpg", "foto-10.jpg", "foto-11.jpg", "foto-12.jpg"],
    designFest: true,   // muestra el sello de Design Fest
    title: "Artistas Callejeros",
    category: "Editorial · Ilustración",
    year: "1° Semestre 2026",
    context: "Libro",
    role: "Narrativa, fotografía, edición de imágenes, textos y armado del libro en equipo",
    tools: ["Fotografía", "Photoshop", "Illustrator"],
    summary: "Un libro sobre artistas callejeros: de la narrativa y las ilustraciones al armado final.",
    // Layout "book" (basado en la captura del Behance). Cada bloque se posiciona en vw:
    //   x = margen izquierdo · w = ancho · mt = espacio arriba · gap = espacio entre foto y texto
    editorial: {
      layout: "book",
      blocks: [
        { type: "intro", mt: 4, x: 30.6, w: 40,
          text: [
            "Canción de Soda Stereo, homenaje a la música y a las pasiones efímeras.",
            "La letra utiliza el concepto de una relación amorosa pasajera pero intensa para simbolizar cómo la música entra en nuestras vidas: de forma ligera, libre y dejando una huella imborrable."
          ] },
        { type: "photo", file: "foto-01.jpg", mt: 12, x: 10.7, w: 78.6 },
        // Esta foto ya trae la cita escrita encima ("Más allá de ser mi sustento…")
        { type: "full", file: "foto-02.jpg", mt: 5 },
        { type: "photo", file: "foto-03.jpg", mt: 1.6, x: 24.4, w: 51.3 },
        { type: "pair", files: ["foto-04.jpg", "foto-05.jpg"], mt: 3, x: 3, w: 45.9, gap: 2 },
        { type: "photo-text", file: "foto-06.jpg", mt: 8.3, x: 14.1, w: 41.8, gap: 2.1, tw: 25.7, align: "end",
          title: "De aquel amor",
          quote: "“Creo que la música está en el aire y las personas que deciden hacer puente para expresarla, sea donde sea, conseguimos un significado importante porque nos da un motivo para ser útil en la sociedad.”",
          handle: "@callefranciaok" },
        { type: "full", file: "foto-07.jpg", mt: 5.2 },
        { type: "photo-text", file: "foto-08.jpg", mt: 5.6, x: 11.7, w: 53.8, gap: 2.2, tw: 17.9, align: "start",
          title: "“De música ligera”",
          quote: "“La idea es siempre intentar sumar regalando música y arte, sin que moleste al resto.”",
          handle: "@callefranciaok" },
        { type: "full", file: "foto-09.jpg", mt: 7 },
        { type: "text-photo", file: "foto-10.jpg", mt: 6, x: 9.7, tw: 27, gap: 13, w: 43.1, align: "start",
          title: "Nada nos libra",
          quote: "“No todos tienen el tiempo de quedarse a escuchar, si pasan de largo yo sigo adelante porque me conecto tanto con la musica que no sabría cómo explicar”",
          handle: "@reyvokal" },
        { type: "full", file: "foto-11.jpg", mt: 6.1 },
        { type: "photo-text", file: "foto-12.jpg", mt: 4.6, x: 6.6, w: 46.9, gap: 11.5, tw: 27.1, align: "start",
          title: "Nada más queda", titleAlign: "right",
          quote: "Lo único que permanece es la huella generada por quienes estuvieron presente.",
          quoteMt: 5.3 }
      ]
    },
    cover: "cover.svg",
    gallery: ["1.svg", "2.svg"],
    featured: true
  },
  {
    id: "P04",
    slug: "elisava",
    categories: ["Futuros", "Research"],
    thumbs: ["cover.svg", "1.svg", "2.svg"],
    title: "Futuros × Elisava",
    category: "Futuros y tendencias",
    year: "Completar",
    context: "Intercambio en Elisava, Barcelona",
    role: "Completar",
    tools: ["Completar"],
    summary: "Proyecto de futuros y tendencias realizado durante un intercambio en Barcelona.",
    cover: "cover.svg",
    gallery: ["1.svg", "2.svg"],
    featured: true
  },
  {
    id: "P05",
    slug: "objetos-conectados",
    categories: ["Objetos", "Interacción"],
    thumbs: ["cover.svg", "1.svg", "2.svg"],
    title: "Objetos conectados",
    category: "Objetos conectados",
    year: "Completar",
    context: "Completar",
    role: "Completar",
    tools: ["Completar"],
    summary: "Completar: qué objeto, qué conecta y para quién.",
    cover: "cover.svg",
    gallery: ["1.svg", "2.svg"],
    featured: true
  },
  {
    id: "P06",
    slug: "invap",
    categories: ["Futuros", "Research"],
    thumbs: ["01.jpg", "02.jpg", "11.jpg"],
    title: "INVAP",
    category: "Prospectiva y futuros",
    year: "Completar",
    context: "Proyecto INVAP",
    role: "Completar",
    tools: ["Completar"],
    summary: "El futuro de la energía: proyecto de prospectiva para INVAP.",
    editorial: {
      layout: "booklet", count: 12,
      title: "El futuro de la energía - INVAP",
      abstract: ["Proyecto de prospectiva para INVAP. Partimos de una pregunta enorme: ¿cuál es el futuro de la energía? Primero mapeamos el ecosistema de nuestro cliente con tres herramientas —sectografía, futugrama y cronolínea— y elegimos la energía nuclear justamente por su tensión: una promesa y una advertencia al mismo tiempo.","Con ese recorrido construimos Patagonia Gaia, un escenario inmersivo: una ciudad patagónica reconstruida tras la crisis energética de 2090, alimentada por una red de reactores modulares pequeños e integrada con la naturaleza. Nos propusimos resignificar lo nuclear, sacarlo del imaginario de amenaza y llevarlo a uno basado en la regeneración, la ética y el equilibrio."]
    },
    cover: "01.jpg",
    gallery: ["01.jpg"],
    featured: true
  },
  {
    id: "P07",
    slug: "fotografia",
    categories: ["Fotografía"],
    thumbs: ["cover.svg", "1.svg", "2.svg"],
    title: "Fotografía",
    category: "Fotografía",
    year: "Varios",
    context: "Trabajo personal",
    role: "Fotografía",
    tools: ["Cámara", "Lightroom", "Photoshop"],
    summary: "Fotografías propias.",
    editorial: {
      layout: "photo",
      image: "fondo.jpg",        // foto de fondo
      folder: "galeria",         // carpeta con las fotos: 01.jpg, 02.jpg, ...
      count: 11,                 // cuántas fotos hay en la carpeta (01.jpg, 02.jpg...)
      wide: [1, 2, 4, 5, 6, 7],  // números de las fotos horizontales (ocupan 2 columnas); las verticales (3 y 8) ocupan 1
      alts: [                    // texto alternativo de cada foto, en orden
        "Jinete galopando en un campo, entre una nube de polvo al atardecer",
        "Una yegua y su potrillo en un campo, con un galpón de techo rojo detrás",
        "Cortinas largas de tela beige junto a una ventana con persiana oscura",
        "Living luminoso con sillones blancos, mesas ratonas negras y lámparas de papel",
        "Músico callejero tocando la guitarra en una plaza, mientras la gente camina",
        "Banda callejera con una batería pintada \"Calle Francia\" y una persona pasando en movimiento",
        "Gorra con un billete y pañuelos celestes y blancos",
        "Guitarrista tocando una guitarra eléctrica frente a una pared de ladrillo, en blanco y negro",
        "Bajista tocando con los ojos cerrados frente a un tronco de árbol",
        "Baterista con anteojos de sol y guitarrista apoyado en una pared de ladrillo",
        "Lechuza sobre un poste de alambrado al atardecer, con el campo desenfocado de fondo"
      ]
    },
    cover: "fondo.jpg",
    gallery: ["1.svg", "2.svg"],
    featured: true
  },
  {
    id: "P08",
    slug: "nadmana",
    categories: ["Branding", "Web"],
    thumbs: ["cover.svg", "1.svg", "2.svg"],
    title: "Nadmana",
    category: "Identidad · Web",
    year: "2026",
    context: "Cliente",
    role: "Identidad y desarrollo web",
    tools: ["VS Code", "GitHub", "Netlify"],
    summary: "Identidad y sitio web, diseñados y publicados de punta a punta.",
    editorial: {
      layout: "site",
      url: "https://nadmana.com",
      intro: [
        "\"Liderar es una tarea solitaria.\" Con esa frase arranca Nadmana, una consultora que acompaña a quienes lideran empresas, equipos y proyectos a ejercer su rol de una manera más humana. Su nombre nace de una idea simple y fuerte: nadie maneja nada. Mi desafío fue que esa mirada se sintiera desde el primer clic, con una identidad y una web que transmitieran calidez y confianza, como una buena conversación, sin perder la seriedad que buscan sus clientes. Diseñé la identidad visual y desarrollé el sitio, que hoy está online en nadmana.com."
      ]
    },
    cover: "cover.svg",
    gallery: ["1.svg", "2.svg"],
    featured: true
  },
  {
    id: "P09",
    slug: "proyecto-9",
    categories: ["A completar"],
    thumbs: ["cover.svg", "1.svg", "2.svg"],
    title: "Proyecto 9",
    category: "A completar",
    year: "Completar",
    context: "Completar",
    role: "Completar",
    tools: ["Completar"],
    summary: "Proyecto a completar.",
    cover: "cover.svg",
    gallery: ["1.svg", "2.svg"],
    featured: true
  },
  {
    id: "P10",
    slug: "futuro-educacion-2037",
    categories: ["Futuros", "Research"],
    thumbs: ["poster.jpg", "zine.jpg"],
    title: "Futuro de la Educación 2037",
    category: "Futuros · Fanzine",
    year: "Primavera/Verano 2026",
    context: "Escenarios Futuros, Universidad de San Andrés",
    team: "Acin, Díaz Manini, Moreno Crotto y Sangra",
    tools: ["Completar"],
    summary: "¿Cuál es el futuro de la educación en C.A.B.A. en 2037? Un experimento con grupos mixtos y un fanzine de 8 páginas.",
    editorial: {
      layout: "zine", sheet: "zine.jpg", poster: "poster.jpg",
      report: {
        title: "Escenarios Futuros sobre la educación",
        abstract: ["Este trabajo parte de un análisis PESTEL sobre la educación secundaria en CABA hacia 2037, que identificó dos tendencias centrales: la caída de la natalidad y la incorporación de la inteligencia artificial al aprendizaje. A partir de ahí nos preguntamos qué hacen los estudiantes cuando reciben una respuesta de IA que parece correcta: ¿la adoptan, la cuestionan o la transforman? ¿Cambia algo si el grupo mezcla carreras?", "Para responderlo, diseñamos un experimento con 13 estudiantes de la Universidad de San Andrés de Ingeniería en IA, Diseño y Economía, organizados en tres grupos de una sola carrera y un grupo mixto. Todos recibieron el mismo caso sobre el financiamiento universitario en la Argentina de 2040 y una respuesta de IA con fallas ocultas a propósito. Ningún grupo adoptó la respuesta tal cual: Economía la transformó, Diseño la dejó de lado e Ingeniería la corrigió punto por punto. Cada carrera detectó fallas distintas, y el grupo mixto integró esas miradas en una propuesta que contemplaba a las personas, el financiamiento y la evaluación. Los resultados sugieren que el juicio crítico frente a la IA se fortalece cuando se construye en red, y que el desacuerdo entre marcos distintos es lo que hace avanzar al grupo."],
        pdf: "ensayo.pdf",
        label: "Leer el ensayo completo (PDF)"
      }
    },
    cover: "poster.jpg",
    gallery: ["zine.jpg"],
    featured: true
  }
];

/* Secciones por defecto de la página de cada proyecto.
   Si un proyecto tiene su propio "sections: [...]", se usa ese. */
const DEFAULT_SECTIONS = [
  { title: "El desafío", text: "Escribí acá el problema en 2–3 oraciones: para quién es y qué le duele." },
  { title: "El proceso", text: "Qué investigaste, qué decisiones tomaste y por qué." },
  { title: "El resultado", text: "Qué lograste. Si tenés un dato (feedback, nota, métrica), ponelo acá." }
];

/* Arma la ruta completa a una imagen del proyecto (no tocar). */
function imgPath(p, file) {
  return `proyectos/${p.id}-${p.slug}/${file}`;
}
