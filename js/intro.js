/* =========================================================
   PORTADA — el caballo corre en el lugar (sprite en CSS).
   Al scrollear, se va corriendo hacia la derecha y sale de
   la pantalla; después aparece la ruleta de trabajos.
   ========================================================= */

(function () {
  const section = document.querySelector(".intro");
  const horse = document.getElementById("horse");
  if (!section || !horse) return;

  // Siempre se abre arriba, con el caballo (salvo que la URL traiga un #ancla).
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (!location.hash) window.scrollTo(0, 0);

  const wheel = document.getElementById("trabajos");
  const hint = document.querySelector(".intro__hint");
  let target = 0;
  let current = 0;

  function readScroll() {
    // El menú aparece al llegar a la ruleta y se oculta al volver al caballo.
    // "Scrolleá" se difumina y desaparece en los primeros píxeles de scroll.
    if (hint) {
      const f = Math.min(1, window.scrollY / (window.innerHeight * 0.2));
      hint.style.opacity = String(1 - f);
      hint.style.filter = `blur(${f * 8}px)`;
    }
    const reached = wheel.getBoundingClientRect().top < window.innerHeight * 0.5;
    document.body.classList.toggle("show-nav", reached);

    const total = section.offsetHeight - window.innerHeight;
    const progress = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / total));
    target = progress;
  }

  function render() {
    current += (target - current) * 0.12; // suaviza el movimiento
    // Arranca lento y acelera, como un caballo que se larga a correr.
    const eased = current * current * (3 - 2 * current) * 0.4 + current * current * 0.6;
    const distance = window.innerWidth / 2 + horse.offsetWidth; // hasta salir por la derecha
    horse.style.transform = `translate3d(${eased * distance * 1.05}px, 0, 0)`;
    requestAnimationFrame(render);
  }

  window.addEventListener("scroll", readScroll, { passive: true });
  window.addEventListener("resize", readScroll);
  readScroll();
  current = target;
  render();
})();
