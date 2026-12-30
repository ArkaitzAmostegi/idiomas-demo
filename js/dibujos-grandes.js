// =====================================================================================
//  🔍 LOS DIBUJOS, GRANDES (22-dic-2026)
//  «no me gustan los emoticonos o dibujos que sean tan pequeños… no los quiero fuera, los quiero
//  más grandes».
//
//  Un emoji metido en un texto mide lo mismo que la letra (14 px en «☀️ Hoy»). Aquí se busca cada emoji que
//  haya quedado pequeño, en cualquier pantalla, y se envuelve en <dib-g>, que lleva su propio tamaño
//  (css/estilo.css). Lo que se añada mañana también sale grande, sin acordarse de nada.
//  · Etiqueta propia y no <span>, para que ninguna regla de «span» del curso le afecte.
//  · Los que ya son grandes (30 px o más: bolas, preguntas, avatar) no se tocan.
//  · Vale igual en los tres cursos.
//  25-dic («vamos a quitar todos los emoticonos del curso de Nora, y para cada uno genera una imagen»):
//  el que tiene su imagen (js/emoticonos.js, img/emo/) la enseña en vez del emoticono, sea grande o pequeño. El
//  emoticono sigue escrito dentro, sin verse, para que nada de lo que lee el texto de un botón se entere.
// =====================================================================================
(function () {
  const PEQUENO = 30;
  // emojis de color: banderas, 1️⃣, y los demás con sus añadidos. Fuera ✓ ▶ ★ ©, que son signos de texto
  const UNO = '(?:\\p{RI}\\p{RI}|[0-9]\\uFE0F?\\u20E3|(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic}\\uFE0F)\\p{Emoji_Modifier}?(?:\\u200D\\p{Extended_Pictographic}\\uFE0F?)*)';
  const HAY = new RegExp(UNO, 'u'), PARTIR = new RegExp(`(${UNO})`, 'u');
  const NO = 'dib-g, svg, script, style, textarea, option, select, [data-dib="no"]';

  // 24-dic: primero se MIDEN todos y luego se cambian todos. De uno en uno (medir, cambiar, medir, cambiar…) el
  // navegador recalculaba la página entera cada vez y la portada tardaba en salir
  const pequeno = texto => {
    const padre = texto.parentElement;
    return !!padre && HAY.test(texto.data) && !padre.closest(NO) && (HAY_FOTO(texto.data) || !grande(padre));
  };
  const foto = e => (window.EMO ? EMO.url(e) : null);
  const HAY_FOTO = t => t.split(PARTIR).some((x, i) => i % 2 && foto(x));
  const grande = padre => parseFloat(getComputedStyle(padre).fontSize) >= PEQUENO;
  function agrandar([texto, esGrande]) {
    const trozos = document.createDocumentFragment();
    texto.data.split(PARTIR).forEach((x, i) => {
      if (!x) return;
      const url = i % 2 && foto(x);
      if (!(i % 2) || (esGrande && !url)) return trozos.append(x);
      const d = document.createElement('dib-g');
      if (esGrande) d.className = 'grande';
      if (url) {
        d.classList.add('con-img');
        d.style.backgroundImage = `url("${url}")`;
        const t = document.createElement('dib-t'); t.textContent = x; d.append(t);
      } else d.textContent = x;
      trozos.append(d);
    });
    texto.replaceWith(trozos);
  }
  function textos(nodo) {
    if (nodo.nodeType === 3) return [nodo];
    if (nodo.nodeType !== 1 || nodo.closest(NO)) return [];
    const w = document.createTreeWalker(nodo, NodeFilter.SHOW_TEXT), ts = [];
    while (w.nextNode()) if (HAY.test(w.currentNode.data)) ts.push(w.currentNode);
    return ts;
  }
  const mirar = nodos => [...new Set(nodos.flatMap(textos))].filter(pequeno).map(t => [t, grande(t.parentElement)]).forEach(agrandar);
  mirar([document.body]);
  new MutationObserver(ms => mirar(ms.flatMap(m => (m.type === 'characterData' ? [m.target] : [...m.addedNodes]))))
    .observe(document.body, { childList: true, subtree: true, characterData: true });
  // las imágenes, pedidas de antemano cuando no hay nada que hacer: así ninguna tarda en salir
  if (window.EMO) addEventListener('load', () => setTimeout(() => EMO.todas.forEach(c => { new Image().src = EMO.fichero(c); }), 1500));
})();
