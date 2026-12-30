// =====================================================================================
//  🎨 LOS EMOTICONOS, DIBUJADOS (25-dic-2026)
//  «vamos a quitar todos los emoticonos… y para cada uno genera una imagen»; y los de los cursos de Lin,
//  «con el estilo del de Lin».
//  El que tiene su dibujo (img/emo/ y js/emoticonos-lista.js) lo enseña; el que no lo tiene sale como siempre.
//  Quien los cambia por toda la pantalla es js/dibujos-grandes.js: aquí solo está cuál es el de cada uno.
//  · Cada dibujo es una regla de css (.e-1f4d5) y no una dirección escrita en cada sitio: el servidor de la app del Mac
//    contesta «no-store», y Safari volvería a pedir la imagen cada vez que sale. La de una regla se pide una sola vez.
//  · En la versión sin imágenes la lista está vacía, y el curso se queda con los emoticonos.
// =====================================================================================
const EMO = (() => {
  const hay = new Set(EMOTICONOS);
  const codigo = e => [...String(e)].map(c => c.codePointAt(0).toString(16)).filter(c => c !== 'fe0f').join('-');
  // la clase que enseña su dibujo ('' si no lo tiene)
  const clase = e => { const c = codigo(e); return hay.has(c) ? `e-${c}` : ''; };
  // para lo que se escribe a mano: el dibujo o, si no lo tiene, el emoticono
  const html = (e, mas = '') => (clase(e) ? `<i class="emo ${clase(e)} ${mas}"></i>` : e);
  // los avatares de «我的» tienen su propio dibujo, los doce en la misma postura (av-gatito, av-1f430…). '' si no lo hay
  const avatar = a => { const n = `av-${a === 'gatito' ? a : codigo(a)}`; return hay.has(n) ? `<i class="emo e-${n} gatito"></i>` : ''; };
  if (hay.size) {
    const hoja = document.createElement('style');
    hoja.textContent = EMOTICONOS.map(c => `.e-${c} { background-image: url("img/emo/${c}.webp"); }`).join('\n');
    document.head.append(hoja);
    document.documentElement.classList.add('con-emo');
    // se piden todos cuando no hay nada que hacer, de pocos en pocos: así ninguno tarda en salir
    addEventListener('load', () => setTimeout(() => {
      const caja = document.createElement('div');
      caja.style.cssText = 'position:fixed;left:-9px;top:0;width:1px;height:1px;overflow:hidden';
      caja.setAttribute('aria-hidden', 'true');
      document.body.append(caja);
      let i = 0;
      const mas = () => {
        caja.innerHTML = EMOTICONOS.slice(i, i += 10).map(c => `<i class="emo e-${c}"></i>`).join('');
        caja.offsetWidth;                          // sin medir algo, con la ventana detrás de otra no los pediría
        setTimeout(i < EMOTICONOS.length ? mas : () => caja.remove(), 150);
      };
      mas();
    }, 1500));
  }
  return { clase, html, avatar };
})();
