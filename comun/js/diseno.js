/* ============================================================
   DISEÑO (21-dic). De la muestra de 3 modelos el autor eligió
   «el A en los senderos y el B en la portada»:
     · la portada con el camino en TRES COLUMNAS (en pantalla ancha) — ordenar()
     · la BIENVENIDA con palabras flotando, cada vez que se abre el curso — bienvenida()
   El aspecto vive en css/diseno.css. No toca app.js: espera a que la app pinte la portada y
   mueve las piezas a sus columnas (moverlas no les quita lo que hacen al pulsarlas).
   ============================================================ */
(function () {
  document.body.classList.add('diseno');
  const app = document.getElementById('app');
  const ancho = matchMedia('(min-width: 980px)');
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
  const gato = () => JL.mascota;   // el animal que haya elegido

  // ---------------------------------------------------------------- la portada en tres columnas
  //   ┌ izquierda ┐ ┌──── centro ────┐ ┌ derecha ─────────┐
  //   │ ¡Hola!    │ │ unidades y     │ │ 🐱 Lin · ⏱️ · 🔥   │
  //   │ 听说 / 拼写 │ │ el camino      │ │ 今天也加油！         │
  //   │ A1 A2 B1… │ │                │ │ palabras · ▶ 继续  │
  function ordenar() {
    const cab = $(':scope > header.cabecera', app);
    const enInicio = !!cab && !!$(':scope > .pestanas', app);
    app.classList.toggle('md-inicio', enInicio);
    app.classList.toggle('md-3col', false);
    if (!enInicio || !ancho.matches) return;

    const izq = el('aside', 'md-izq'), centro = el('div', 'md-centro'), der = el('aside', 'md-der');
    const logo = el('div', 'cabecera md-logo');
    logo.append($('.titulo', cab));
    izq.append(logo, $(':scope > .pestanas', app), $(':scope > .niveles', app));
    const panel = el('div', 'cabecera md-panel');
    panel.append($('.cab-der', cab), el('div', 'md-bocadillo', '今天也加油！<small class="prueba">¡Ánimo hoy también!</small>'));
    der.append(panel);
    // a la derecha, lo de «hoy»; los demás avisos (nivel cerrado, «primero aprende…» de Escribir) se quedan en medio
    // 21-dic: puede haber varios .boton-repaso (🔁 repaso, 👑 coronas, 🏋️ práctica libre): se mueven todos
    ['.contador', '.boton-repaso', '.aviso.ok'].forEach(s => app.querySelectorAll(':scope > ' + s).forEach(e =>
      // 28-dic («el lateral no entra bien»): la derecha medía 900 px y en un portátil se ven 650-790. La práctica
      // libre y el cuaderno pasan a la izquierda, que estaba medio vacía
      (e.matches('.libre, .cuaderno') ? izq : der).append(e)));
    const nodo = $('.jg-nodo.actual', app);
    if (nodo) {
      const b = el('button', 'md-seguir', '▶ 继续学习<small class="prueba">Continuar</small>');
      b.onclick = () => { nodo.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => nodo.click(), 350); };
      der.append(b);
    }
    cab.remove();
    centro.append(...app.childNodes);
    app.append(izq, centro, der);
    app.classList.add('md-3col');
    encajar();
  }
  // 28-dic: por si en una ventana muy bajita aún no cabe una columna: se pega por abajo, para que su último botón se vea
  function encajar() {
    document.querySelectorAll('.md-3col > .md-izq, .md-3col > .md-der').forEach(c => {
      c.style.top = `${Math.min(22, innerHeight - c.offsetHeight - 40)}px`;
    });
  }
  addEventListener('resize', encajar);
  Promise.resolve(document.fonts && document.fonts.ready).then(encajar);
  // cada vez que la app pinta una pantalla nueva, se recoloca (lo ya recolocado no se vuelve a tocar)
  new MutationObserver(() => { if (!$(':scope > .md-centro', app)) ordenar(); }).observe(app, { childList: true });
  // si la ventana cruza el ancho (girar la tableta, estirar la ventana), se vuelve a pintar la portada
  ancho.addEventListener('change', () => { if (app.classList.contains('md-inicio') && typeof inicio === 'function') inicio(); });
  ordenar();

  // 23-dic: un Mac sin actualizar (Safari de antes de marzo de 2022) no entiende «:has()», y el CSS lo usa para centrar los
  // juegos y para quitarles los dibujos del fondo. Ahí lo dicen estas clases (al final de diseno.css); los demás ni entran aquí
  if (!(window.CSS && CSS.supports && CSS.supports('selector(:has(*))'))) {
    const marcar = () => {
      const hay = s => [...app.children].some(x => x.matches(s));
      document.body.classList.toggle('sin-camino', !$('.jg-camino', app));
      app.classList.toggle('con-juego', hay('.jg-barra, .jg-ej, .jg-guia, .jg-gram, .jg-cv, .jg-cv-intro, .jg-final, .jg-resumen'));
      app.classList.toggle('con-tiempo', hay('.tiempo'));
    };
    new MutationObserver(marcar).observe(app, { childList: true });
    marcar();
  }

  // ---------------------------------------------------------------- la bienvenida: «边玩边学 · Aprender jugando»
  const PALABRAS = MOTOR.bienvenida;
  // Reparte las palabras alrededor de la caja sin que se pisen: parte la pantalla en huecos (en filas alternas, como
  // ladrillos), quita los que tapa la caja y va eligiendo el más lejano a los ya usados. Las que no caben, no salen.
  function repartir(v) {
    const ps = [...v.querySelectorAll('.md-burbuja')], W = v.clientWidth, H = v.clientHeight, AIRE = 14;
    ps.forEach(p => (p.hidden = false));
    const an = Math.max(...ps.map(p => p.offsetWidth)) + AIRE, al = Math.max(...ps.map(p => p.offsetHeight)) + AIRE + 8;
    const tapa = [$('.md-bv-caja', v), document.querySelector('.firma, .copyright')].filter(Boolean).map(e => e.getBoundingClientRect());
    const cols = Math.floor(W / an), filas = Math.floor((H - 16) / al), dx = W / cols, dy = (H - 16) / filas, huecos = [];
    for (let f = 0; f < filas; f++) for (let c = 0; c < cols - f % 2; c++) {
      const x = (c + (f % 2) / 2) * dx, y = 16 + f * dy;
      if (!tapa.some(r => x < r.right + 6 && x + dx > r.left - 6 && y < r.bottom + 6 && y + dy > r.top - 6)) huecos.push({ x, y, lejos: Infinity });
    }
    let h = huecos[0], n = 9;
    ps.forEach((p, i) => {
      if (!h || h.usado) { p.hidden = true; return; }
      h.usado = true;
      const azar = () => (n = (n * 16807) % 2147483647) / 2147483647;
      p.style.left = `${Math.round(h.x + 4 + azar() * (dx - p.offsetWidth - 10))}px`;
      p.style.top = `${Math.round(h.y + 2 + azar() * (dy - p.offsetHeight - 6))}px`;
      huecos.forEach(o => (o.lejos = o.usado ? -1 : Math.min(o.lejos, Math.hypot(o.x - h.x, (o.y - h.y) * 1.3))));
      h = huecos.reduce((a, b) => (b.lejos > a.lejos ? b : a), huecos[0]);
    });
  }
  function bienvenida() {
    const v = el('div', 'md-bienvenida', `
      <div class="md-bv-nube">${PALABRAS.map(([es, zh], i) =>
        `<span class="md-burbuja palabra" style="--i:${i}"><b>${es}</b><small>${zh}</small></span>`).join('')}</div>
      <div class="md-bv-caja">
        <div class="md-bv-gato">${gato()}</div>
        <h1 class="md-bv-tit">边玩边学</h1>
        <p class="md-bv-es">${MOTOR.lema}</p>
        <p class="md-bv-sub">每天玩几分钟，慢慢就会说${MOTOR.lenguaZh}了。<small class="prueba">Unos minutos al día y, jugando, acabarás hablando ${MOTOR.lenguaEs}.</small></p>
        <button class="md-bv-boton">开始 <small>${MOTOR.vamos}</small></button>
      </div>`);
    document.body.append(v);
    repartir(v);
    const otra = () => (v.isConnected ? repartir(v) : removeEventListener('resize', otra));
    addEventListener('resize', otra);
    Promise.resolve(document.fonts && document.fonts.ready).then(otra);
    $('.md-bv-boton', v).onclick = () => { v.classList.add('fuera'); setTimeout(() => v.remove(), 450); };
  }
  bienvenida();
})();
