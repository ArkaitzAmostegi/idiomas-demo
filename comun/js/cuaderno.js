// =====================================================================================
//  📒 MI CUADERNO «我的笔记本» (22-dic-2026)
//  «dijimos que habría una lista de vocabulario aprendido, ¿no? Y de gramática vista se puede poner otra»
//
//  · Dos pestañas: 单词 (las palabras de las lecciones hechas, por temas, lo último arriba) y 语法 (las
//    tarjetas de explica-datos.js que ya han salido en sus frases, con una frase suya de ejemplo).
//  · NO guarda nada: las dos listas se calculan de P.hechas. Así cuadran siempre con el contador de la
//    portada y no hay nada que se pueda perder en una actualización.
//  · 语法: cuenta lo que ha SALIDO en los juegos hechos, no solo lo que abrió con 💡; lo no abierto lleva «新».
//  · El botón sale en la portada en cuanto hay una lección hecha.
//  (No nombra el idioma: vale igual en los cursos de castellano e inglés.)
// =====================================================================================
const Cuaderno = (() => {
  let pestana = 'palabras';
  const MAX_BUSCA = 80;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const sinTildes = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const claveDe = f => Lengua.norm(f.txt);

  const aprendidas = () => PALABRAS.filter(f => P.hechas[f.leccion]);
  // [{ tema, ws }], el último tema estudiado arriba. Cada palabra va en el tema donde la APRENDIÓ (el de su
  // lección), que no siempre es el de su lista: «más» se enseña mucho antes de llegar a las comparaciones
  function porTemas() {
    const deLeccion = new Map(LECCIONES.map(l => [l.id, l.tema])), m = new Map();
    aprendidas().forEach(f => { const t = deLeccion.get(f.leccion) || f.tema; if (!m.has(t)) m.set(t, []); m.get(t).push(f); });
    return CURSO.filter(t => m.has(t)).map(tema => ({ tema, ws: m.get(tema) })).reverse();
  }
  // [{ it, f }]: cada cosa de gramática que ya ha salido y una frase suya (la primera de 3 palabras o más;
  // si no hay, la más larga: «en» a secas no enseña nada)
  function gramatica() {
    const nvs = Juego.sabidos(), sabe = nvs.length ? Juego.conocidas({ nivel: nvs[nvs.length - 1] }) : null;
    const m = new Map();
    const largo = f => Math.min(3, f.txt.trim().split(/\s+/).length);
    nvs.forEach(nv => (nv.frases || []).forEach(f => Explica.buscar(f.txt, [], sabe).forEach(({ it }) => {
      if (!m.has(it.id) || largo(f) > largo(m.get(it.id).f)) m.set(it.id, { it, f });
    })));
    return { lista: [...m.values()], sabe };
  }

  const botonHtml = () => (aprendidas().length
    ? `<button class="boton-repaso cuaderno" id="btnCuaderno">📒 我的笔记本${pr('Mi cuaderno')}</button>` : '');
  function activarBoton(volver) {
    const b = document.getElementById('btnCuaderno');
    if (b) b.onclick = () => pantalla(volver);
  }

  // ---------------------------------------------------------------- 单词
  // «once» son dos dibujos (1️⃣1️⃣): más pequeños para que quepan
  const SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter() : null;   // un Safari de 2020 no lo tiene
  const cuantos = d => (!d ? 0 : !SEG || /</.test(d) ? 1 : [...SEG.segment(d)].length);
  function filaPalabra(f) {
    const w = JL.buscar(claveDe(f), f.tema), dib = w && JL.dibujo ? JL.dibujo(w) : null;
    return `<div class="cu-pal"><button class="cu-ver" data-id="${esc(f.id)}"><span class="cu-dib${/^<img/.test(dib || '') ? ' foto' : cuantos(dib) > 1 ? ' varios' : ''}">${dib || ''}</span>
      <span class="cu-tx"><b translate="no">${esc(f.txt)}</b><small>${esc(f.zh)}</small></span></button>
      <button class="cu-oir" data-id="${esc(f.id)}" aria-label="听">🔊</button></div>`;
  }
  function palabrasHtml() {
    const ts = porTemas();
    return `<label class="cu-lupa">🔍<input class="jg-input cu-busca" id="cuBusca" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="找单词：中文或外语"></label>
      <div id="cuTemas">${ts.map(({ tema, ws }, i) => `<details class="tiempo-tarjeta cu-tema" data-i="${i}" ${i ? '' : 'open'}>
        <summary>${tema.emoji ? tema.emoji + ' ' : ''}${tema.titulo}${tema.es ? pri(tema.es) : ''} <span class="cu-n">${ws.length}</span></summary>
        <div class="cu-lista">${i ? '' : ws.map(filaPalabra).join('')}</div></details>`).join('')}</div>
      <div id="cuHallado" hidden></div>`;
  }
  function activarPalabras(app) {
    const ts = porTemas(), porId = new Map(aprendidas().map(f => [f.id, f]));
    // cada tema se rellena al abrirlo (al final del curso son más de 4.000 palabras)
    app.querySelectorAll('.cu-tema').forEach(d => d.addEventListener('toggle', () => {
      const caja = d.querySelector('.cu-lista');
      if (d.open && !caja.childElementCount) caja.innerHTML = ts[+d.dataset.i].ws.map(filaPalabra).join('');
    }));
    const hallado = app.querySelector('#cuHallado'), temas = app.querySelector('#cuTemas');
    app.querySelector('#cuBusca').oninput = e => {
      const q = sinTildes(e.target.value.trim());
      temas.hidden = !!q; hallado.hidden = !q;
      if (!q) return;
      const r = [...porId.values()].filter(f => sinTildes(f.txt).includes(q) || f.zh.toLowerCase().includes(q))
        .sort((a, b) => sinTildes(b.txt).startsWith(q) - sinTildes(a.txt).startsWith(q));
      hallado.innerHTML = r.length ? `<div class="tiempo-tarjeta cu-lista">${r.slice(0, MAX_BUSCA).map(filaPalabra).join('')}</div>`
        : `<div class="aviso">还没学过这个词${pr('Esa palabra aún no la has aprendido')}</div>`;
    };
    app.querySelector('#cuCuerpo').onclick = e => {
      const b = e.target.closest('[data-id]'), f = b && porId.get(b.dataset.id);
      if (!f) return;
      if (b.classList.contains('cu-oir')) JL.decir(f);
      else Juego.ficha(claveDe(f), f.tema.id);
    };
  }

  // ---------------------------------------------------------------- 语法
  const familia = it => String(it.tag).split(' ')[0];   // «动词 tener» va con 动词
  function gramaticaHtml({ lista, sabe }) {
    const grupos = new Map();
    lista.forEach(x => { const k = familia(x.it); if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(x); });
    if (!lista.length) return `<div class="aviso">再学几课，语法就会出现在这里${pr('Unas lecciones más y aquí saldrá la gramática')}</div>`;
    return [...grupos].map(([k, xs]) => `<div class="tiempo-tarjeta cu-grupo"><h3 class="rv-titulo">${k} <span class="cu-n">${xs.length}</span></h3>
      ${xs.map(({ it, f }) => {
        const c = Explica._escalon(it, sabe);
        return `<button class="cu-gram" data-g="${it.id}"><b translate="no">${c.titulo || it.titulo || it.boton}</b>${
          P.explica && P.explica[it.id] ? '' : '<span class="ex-new">新</span>'}
          <small><span translate="no">${esc(f.txt)}</span> ${esc(f.zh || '')}</small></button>`;
      }).join('')}</div>`).join('');
  }
  function activarGramatica(app, { lista, sabe }) {
    app.querySelectorAll('.cu-gram').forEach(b => (b.onclick = () => {
      Explica.hoja([lista.find(x => x.it.id === b.dataset.g)], null, sabe, null, true);
      const n = b.querySelector('.ex-new'); if (n) n.remove();
    }));
  }

  // ---------------------------------------------------------------- la pantalla
  function pantalla(volver) {
    speechSynthesis.cancel();
    const app = document.getElementById('app'), g = gramatica(), n = aprendidas().length;
    app.innerHTML = `
      <div class="tiempo cuaderno">
        <div class="tiempo-cab"><button class="tiempo-volver" id="cuVolver">←</button><h2>📒 我的笔记本${pri('Mi cuaderno')}</h2><span></span></div>
        <nav class="tiempo-vistas">
          <button data-p="palabras" class="${pestana === 'palabras' ? 'activa' : ''}">🔤 单词 ${n}${pri('Palabras')}</button>
          <button data-p="gramatica" class="${pestana === 'gramatica' ? 'activa' : ''}">💡 语法 ${g.lista.length}${pri('Gramática')}</button>
        </nav>
        <div id="cuCuerpo" class="${pestana === 'gramatica' ? 'cu-dos' : ''}">${pestana === 'palabras' ? palabrasHtml() : gramaticaHtml(g)}</div>
      </div>`;
    window.scrollTo(0, 0);
    document.getElementById('cuVolver').onclick = volver;
    app.querySelectorAll('.tiempo-vistas button').forEach(b => (b.onclick = () => { pestana = b.dataset.p; pantalla(volver); }));
    if (pestana === 'palabras') activarPalabras(app); else activarGramatica(app, g);
  }

  return { botonHtml, activarBoton, pantalla };
})();
