// =====================================================================================
//  🎨 EL FONDO CON DIBUJOS (22-dic: «quiero en el fondo algunos de los emoticonos que se usan en el
//  curso, difuminados, sin mucho color, para que no quede tan neutro pero que no sean algo llamativo»)
//  Se mueve («que no quede estático», 22-dic): cada dibujo flota despacio, a su aire, y al bajar por el camino
//  suben más lentos que él, como si estuvieran más lejos. No se toca y no se lee en voz alta.
//  Lo pálidos que salen (--fondo-fuerza) está en css/diseno.css. Solo se ve en la pantalla de los sitios y el caminito.
// =====================================================================================
(() => {
  const DIBUJOS = ['🍎', '✈️', '🏠', '🎵', '☕', '🐱', '📚', '🌸', '⚽', '🍓', '🌙', '🎒', '🐟', '☀️', '🎸', '👗', '🍋', '🌍',
    '🦋', '📷', '🥘', '🚲', '🌳', '🧀', '🎁', '🐶', '🏖️', '🎨', '🍊', '💃', '☂️', '🎈', '🍰', '🚌', '🌻'];
  const COL = 7, FIL = 5;
  // siempre los mismos sitios: un «azar» que da lo mismo cada vez
  let n = 7;
  const azarFijo = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const capa = document.createElement('div');
  capa.className = 'fondo-dib';
  capa.dataset.dib = 'no';                       // dibujos-grandes.js no los toca
  capa.setAttribute('aria-hidden', 'true');
  const sitios = [];
  capa.innerHTML = DIBUJOS.map((d, i) => {
    const f = Math.floor(i / COL), c = i % COL;
    // en filas alternas, como los ladrillos, y cada uno un poco movido: ni en fila ni amontonados
    const x = (c + (f % 2 ? .72 : .28) + (azarFijo() - .5) * .34) / COL * 100;
    sitios.push((f + .5 + (azarFijo() - .5) * .5) / FIL);
    const talla = Math.round(46 + azarFijo() * 40), giro = Math.round((azarFijo() - .5) * 44);
    // <span> = dónde está (lo mueve el camino) · <i> = cómo flota (css): hacia dónde, cuánto tarda y por dónde empieza
    // <b> = el dibujo ya difuminado: aparte, para que se difumine una sola vez y no en cada movimiento
    const va = `--x:${Math.round((azarFijo() - .5) * 60)}px;--y:${-Math.round(18 + azarFijo() * 22)}px;--g:${giro}deg;--g2:${giro + (i % 2 ? 14 : -14)}deg`;
    return `<span style="left:${x.toFixed(1)}%;font-size:${talla}px"><i style="${va};animation-duration:${(7 + azarFijo() * 6).toFixed(1)}s;animation-delay:-${(azarFijo() * 13).toFixed(1)}s"><b>${EMO.html(d)}</b></i></span>`;
  }).join('');
  document.body.prepend(capa);

  // al bajar por el camino suben a un tercio de su velocidad; el que se va por arriba vuelve a entrar por abajo
  const LEJOS = 1 / 3, MARGEN = 110, dibujos = [...capa.children];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let pedido = false;
  function colocar() {
    pedido = false;
    const alto = innerHeight + MARGEN * 2, baja = quieto.matches ? 0 : scrollY * LEJOS;
    dibujos.forEach((d, i) => {
      const y = (((sitios[i] * alto - baja) % alto) + alto) % alto - MARGEN;
      d.style.transform = `translate(-50%, ${y.toFixed(1)}px) translateY(-50%)`;
    });
  }
  const luego = () => { if (!pedido) { pedido = true; requestAnimationFrame(colocar); } };
  addEventListener('scroll', luego, { passive: true });
  addEventListener('resize', luego);
  colocar();
})();
