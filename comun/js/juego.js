// ============================================================
//  JUEGO: los temas al estilo HelloChinese (8-dic-2026)
//
//  ESTE FICHERO ES EL MISMO EN LOS DOS CURSOS (Chino y Castellano): si se toca uno, se copia
//  al otro. Lo que cambia de un idioma a otro vive en juego-curso.js (el objeto JL) y los
//  datos de cada tema en niveles.js (NIVELES_JUEGO).
//
//  Un tema con niveles deja de tener «Palabras / Frases / Práctica…» y pasa a ser un camino:
//    🎓 Aprender ─ 🏋️ Practicar  (una pareja por nivel, con el mismo nombre)
//    … 🔀 Mezcla (todo el tema) ─ ⛽ Parada (lo más fallado + hablar)
//  Cada nodo tiene 1-3 juegos; cada juego, ~12 ejercicios mezclados, la mayoría con audio.
//  Lo fallado vuelve al final («ERROR ANTERIOR»). Barra de racha, combo, XP, tiempo y %.
//  Plan completo: Chino\PLAN-ACTUALIZACION.md y Chino\PENDIENTES.md §1-§8.
// ============================================================

const Juego = (() => {
  const ICONO = { guia: '📖', aprender: '🎓', practicar: '🏋️', mezcla: '🔀', conversacion: '🎬', parada: '⛽',
    oido: '👂', escribir: '✍️', frases: '🧩', historia: '📜', granRepaso: '🏆' };
  const JUEGOS = { guia: 1, aprender: 2, practicar: 3, mezcla: 2, conversacion: 1, parada: 1, oido: 2, escribir: 2, frases: 2, historia: 1, granRepaso: 2 };
  // nodos que son UN juego entero con su propia pantalla (sin plan de ejercicios)
  const ENTEROS = ['guia', 'conversacion', 'historia'];
  // 9-dic: sitios de práctica SIN palabras nuevas, cada uno con su mezcla de juegos, entre los de
  // aprender («mezclando tipos de juegos sin palabras nuevas… cada tema hasta 8 sitios»)
  const PRACTICAS = ['oido', 'escribir', 'frases'];
  const MAX_SITIOS = 8;
  const CADA_GRAN = 5;   // 🏆 un Gran repaso cada 5 temas con juegos
  // 23-dic: «saltos en todos los repasos… en el repaso 10 clica, lo hace y, si lo hace bien, empieza desde ahí».
  // Qué sitios llevan «Saltar aquí» y qué % hay que acertar a la primera para saltar
  const SALTA_EN = ['mezcla', 'parada', 'granRepaso'], SALTO_NOTA = 80;
  // 19-dic: «hay al inicio muchos de escribir: dejarlos para un futuro, a partir del juego 20 o 25;
  // esas palabras y otras aparecerán en los juegos siguientes y entonces ya se escribirán». En los primeros
  // temas con juegos NO hay teclado: ni ejercicios de escribir, ni el sitio ✍️, ni la ⌨️ de «traduce».
  // Con 3 temas, el 4º empieza hacia el juego 20.
  const TEMAS_SIN_ESCRIBIR = 3;
  const ESCRIBIR = ['escribe', 'completaTrad', 'tecleaPalabra', 'escribeFrase'];
  const escribeYa = l => !(l && l.tema && l.tema.juego && l.tema.juego.sinEscribir);
  // 21-dic: «no solo las del juego, sino añadir de juegos anteriores».
  // Cuántas: 21-dic (2ª) «no quiero que sea tan fijo… a partir del 4º o 5º juego, en algunos 4, en otros 3,
  // en otros 5, incluso 6 o 7 máximo, pero no por niveles». Juegos 1-4: 4; luego cada cuadro, al azar de 3 a 7
  // (más a menudo 4-5). Siempre algunas de juegos anteriores (las falladas, primero).
  const EN_ORDEN = [];   // todos los niveles, en el orden del camino
  const PAREJAS_AZAR = [3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 7];
  const cuantasParejas = nv => (!nv || !nv.orden || nv.orden <= 4 ? 4 : azar(PAREJAS_AZAR));
  const viejasMin = n => (n <= 4 ? 1 : 2);
  const COLORES = ['#e64980', '#f76707', '#0ca678', '#7048e8', '#1c7ed6', '#f59f00'];
  // el color del sitio, más claro (con #fff) o más oscuro (con #000). 23-dic: un Safari de antes de diciembre de 2022
  // no sabe mezclar colores y se quedaba sin el círculo: ahí, el color a secas (lo demás, al final de diseno.css)
  const TINTE = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('color', 'color-mix(in srgb, red 50%, blue)')
    ? (p, con) => `color-mix(in srgb, var(--c) ${p}%, ${con})` : () => 'var(--c)';
  const t = (k, ...a) => JL.t(k, ...a);
  const DEV = {};   // para probar desde la consola: el juego y el ejercicio en pantalla

  // ---------------------------------------------------------------- datos
  const datos = () => {
    P.jg = P.jg || {};          // por nodo: juegos hechos en la vuelta actual
    P.fallos = P.fallos || {};  // por palabra: veces fallada (para la Parada)
    P.xp = P.xp || 0;
    return P;
  };

  // Cambia las lecciones de cada tema con niveles por los nodos del camino.
  // Se llama desde app.js ANTES de leer el progreso (para que no borre los ids nuevos).
  function integrar() {
    if (typeof NIVELES_JUEGO === 'undefined') return;
    // 9-dic: el curso puede montar SOLO los niveles de los temas que no los tienen escritos a mano
    // (el castellano: «haz ya todo el de castellano como el primer nivel»)
    if (JL.autoNiveles) JL.autoNiveles(CURSO, NIVELES_JUEGO);
    // 21-dic: el curso puede cambiar de juego algunas palabras (castellano: adverbios.js)
    if (JL.ajustarNiveles) JL.ajustarNiveles(CURSO, NIVELES_JUEGO);
    let n = 0;
    // el orden del camino (UNIDADES), no el de CURSO: los primeros temas con juegos van sin escribir
    const orden = typeof UNIDADES !== 'undefined' ? UNIDADES.flatMap(u => u.temas) : CURSO.map(t => t.id);
    const conJuegos = orden.filter(id => NIVELES_JUEGO[id] && (NIVELES_JUEGO[id].niveles || []).length);
    // 21-dic: cada nivel sabe qué número de juego es en el camino (para las parejas: cuántas y cuáles de antes)
    EN_ORDEN.length = 0;
    conJuegos.forEach(id => NIVELES_JUEGO[id].niveles.forEach(nv => { nv.orden = EN_ORDEN.push(nv); nv.cefr = (CURSO.find(x => x.id === id) || {}).nivel || 1; }));
    CURSO.forEach(tema => {
      const d = NIVELES_JUEGO[tema.id];
      if (!d) return;
      tema.juego = d;
      d.sinEscribir = conJuegos.indexOf(tema.id) >= 0 && conJuegos.indexOf(tema.id) < TEMAS_SIN_ESCRIBIR;
      d.color = d.color || COLORES[n++ % COLORES.length];
      d.niveles = d.niveles || [];   // un tema puede ser solo una guía (páginas de explicación, sin juegos)
      d.niveles.forEach((nv, k) => {
        nv.num = k + 1;
        nv.frases = nv.frases.map((l, i) => JL.leer(l, tema, `j${k + 1}-${i}`));
        // [pregunta, respuesta, malas?]: «malas» = opciones falsas fijas (posición o línea 'texto|traducción')
        nv.dialogos = (nv.dialogos || []).map(([a, b, malas], j) => {
          const d = [nv.frases[a], nv.frases[b]];
          if (malas) d.malas = malas.map((m, i) => (typeof m === 'number' ? nv.frases[m] : JL.leer(m, tema, `j${k + 1}-d${j}-${i}`))).filter(Boolean);
          return d;
        }).filter(([a, b]) => a && b);
        nv.trampas = (nv.trampas || []).map(([i, mala]) => ({ f: nv.frases[i], mala: JL.leer(mala, tema, `j${k + 1}-m${i}`) }))
          .filter(x => x.f);
        // [frase, pregunta, respuesta buena, falsas…]: «escucha y responde la pregunta» (9-dic)
        nv.preguntas = (nv.preguntas || []).map(([i, q, ...ops]) => ({ f: nv.frases[i], q, ops }))
          .filter(x => x.f && x.ops.length >= 2);
        nv.palabras = nv.nuevas.map(k2 => JL.palabra(k2, tema)).filter(Boolean);
      });
      const nodos = [];
      // d.juegos (opcional) cambia cuántos juegos tiene cada tipo de nodo en ESTE tema;
      // practicar: 0 = sin nodo Practicar (cada nivel es un solo juego con sus palabras nuevas)
      const nj = tipo => (d.juegos && d.juegos[tipo] != null ? d.juegos[tipo] : JUEGOS[tipo]);
      const nodo = (id, tipo, titulo, nv, pool) => ({
        id: tema.id + id, tema, tipo, titulo, juego: true, nivel: nv, pool, nj: nj(tipo),
        frases: [], words: [], muestra: '',
      });
      if (d.guia) nodos.push(nodo('gu', 'guia', d.guiaTitulo || JL.tituloTema(tema), null, []));
      // d.nodos (opcional): niveles del MISMO asunto juntos en UN nodo, un juego por nivel
      // (9-dic: «cosas del mismo tipo en el mismo juego… dos palabras en uno, dos en otro, pero los dos
      // comparten el sitio»). { titulo, es?, niveles: [posiciones en d.niveles] }. Sin d.nodos: un nodo por nivel.
      const grupos = d.nodos ? d.nodos.map(g => ({ ...g, nvs: g.niveles.map(i => d.niveles[i]).filter(Boolean) }))
        : d.niveles.map(nv => ({ titulo: nv.titulo, nvs: [nv] }));
      const sueltos = d.niveles.filter(nv => !grupos.some(g => g.nvs.includes(nv)));
      if (sueltos.length) console.warn(`niveles.js ${tema.id}: niveles fuera de d.nodos`, sueltos.map(nv => nv.titulo));
      // d.practicas: true = sitios 👂 ✍️ 🧩 detrás de los de aprender, hasta llenar los 8 sitios del tema
      // (aprender + práctica + Mezcla + 🎬 + Parada); la práctica repasa TODO lo visto hasta ahí
      const fijos = grupos.length + (d.guia ? 1 : 0) + (d.conversacion ? 1 : 0) + (d.historia ? 1 : 0)
        + (d.niveles.length && d.repaso !== false ? 2 : 0);
      const sitios = d.sinEscribir ? PRACTICAS.filter(x => x !== 'escribir') : PRACTICAS;
      const npr = d.practicas ? Math.max(0, Math.min(sitios.length, MAX_SITIOS - fijos)) : 0;
      let practicas = 0;
      const practica = hasta => {
        const tipo = sitios[practicas++];
        nodos.push(nodo(`p${practicas}`, tipo, t(tipo), null, d.niveles.slice(0, hasta + 1)));
      };
      grupos.forEach((g, j) => {
        const nv = g.nvs[0], ultimo = d.niveles.indexOf(g.nvs[g.nvs.length - 1]);
        const n = nodo(`n${j + 1}a`, 'aprender', g.titulo, nv, [nv]);
        // 9-dic: cada nodo con SU símbolo («que haya símbolos diferentes que representen algo»)
        if (d.nodos) Object.assign(n, { grupo: g, icono: g.icono });
        // varios niveles: el juego k enseña el nivel k (empezar() cambia n.nivel y n.pool)
        if (g.nvs.length > 1) Object.assign(n, { niveles: g.nvs, nj: g.nvs.length * nj('aprender') });
        nodos.push(n);
        if (nj('practicar')) nodos.push(nodo(`n${j + 1}b`, 'practicar', g.titulo, g.nvs[g.nvs.length - 1], d.niveles.slice(0, ultimo + 1)));
        if (practicas < npr && j < grupos.length - 1) practica(ultimo);
      });
      while (practicas < npr) practica(d.niveles.length - 1);
      // 🎬 la conversación (si el tema la tiene): una historia entera en un solo juego, antes de la Parada
      const cv = d.conversacion;
      if (cv) cv.pasos.forEach((p, i) => {
        const linea = p.dice || p.yo;
        if (linea) p.f = JL.leer(linea, tema, `cv${i}`);
        p.fmalas = (p.malas || []).map((m, j) => JL.leer(m, tema, `cv${i}m${j}`));
      });
      // d.repaso: false = este tema no lleva Mezcla ni Parada (las pone otro tema más adelante);
      // un array de niveles = la Mezcla y la Parada repasan esos (de varios temas seguidos)
      const rep = Array.isArray(d.repaso) ? d.repaso : d.niveles;
      if (d.niveles.length && d.repaso !== false) nodos.push(nodo('mz', 'mezcla', d.mezcla || JL.tituloTema(tema), null, rep));
      if (d.niveles.length && cv) nodos.push(nodo('cv', 'conversacion', cv.titulo, null, d.niveles));
      // 📜 la historia y su examen (si el tema la tiene), también antes de la Parada
      const hi = d.historia;
      if (hi) {
        hi.fs = hi.frases.map((linea, i) => JL.leer(linea, tema, `hi${i}`));
        if (d.niveles.length) nodos.push(nodo('hi', 'historia', hi.titulo, null, d.niveles));
      }
      if (d.niveles.length && d.repaso !== false) nodos.push(nodo('pa', 'parada', t('parada'), null, rep));
      // 21-dic («ampliar el repaso»): cada 5 temas, un 🏆 Gran repaso que mezcla TODO lo
      // anterior del camino (no solo el tema), con lo más fallado delante (el plan de la Parada)
      const pos = conJuegos.indexOf(tema.id);
      if (d.niveles.length && pos >= 0 && (pos + 1) % CADA_GRAN === 0) {
        const ult = d.niveles[d.niveles.length - 1];
        // recientes = los 5 temas de este tramo; todo = el camino entero hasta aquí (de ahí sale la muestra
        // de lo viejo cada vez que se juega: meterlo TODO en el juego son miles de frases y se cuelga)
        const recientes = conJuegos.slice(Math.max(0, pos - CADA_GRAN + 1), pos + 1).flatMap(id => NIVELES_JUEGO[id].niveles);
        nodos.push(Object.assign(nodo('gr', 'granRepaso', JL.plano('granRepaso'), null, recientes),
          { mixto: true, esTitulo: MOTOR.repaso, recientes, todo: EN_ORDEN.slice(0, ult.orden) }));
      }
      // las palabras del tema «cuentan» al pasar el nodo que las enseña (o la Mezcla)
      tema.palabras.forEach(w => {
        const k = d.niveles.findIndex(nv => nv.nuevas.includes(JL.clave(w)));
        w.leccion = (k >= 0 ? nodos.find(x => x.tipo === 'aprender' && (x.niveles || [x.nivel]).includes(d.niveles[k]))
          : nodos.find(x => x.tipo === 'mezcla') || nodos[0]).id;
      });
      const i0 = LECCIONES.findIndex(l => l.tema === tema);
      const resto = LECCIONES.filter(l => l.tema !== tema);
      LECCIONES.length = 0;
      LECCIONES.push(...resto.slice(0, i0), ...nodos, ...resto.slice(i0));
    });
    // 21-dic: una palabra que enseña el juego de OTRO tema (JL.ajustarNiveles) cuenta al pasar ESE juego,
    // y desde ahí entra en el repaso (l.ajenas: las palabras de otros temas que enseña el nodo)
    const movidas = JL.movidas ? JL.movidas() : new Set(), nodoDe = new Map();
    if (movidas.size) LECCIONES.forEach(l => l.juego && l.tipo === 'aprender' && (l.niveles || [l.nivel]).forEach(nv => nv && nodoDe.set(nv, l)));
    if (movidas.size) CURSO.forEach(tema => (tema.palabras || []).forEach(w => {
      const k = JL.clave(w), e = JL.palabra(k);
      if (!movidas.has(k) || !e || e.id !== w.id) return;
      const l = nodoDe.get(EN_ORDEN.find(nv => nv.nuevas.includes(k)));
      if (!l) return;
      w.leccion = l.id;
      (l.ajenas = l.ajenas || []).push(w);
    }));
    // tocar una palabra subrayable en cualquier pantalla abre su ficha
    // ($app aún no existe: integrar() corre antes de esa línea de app.js)
    document.getElementById('app').addEventListener('click', e => {
      const tw = e.target.closest('.jg-tw');
      if (tw && !tw.closest('button')) hoja(tw.dataset.k, tw.dataset.t);
    });
  }

  // ---------------------------------------------------------------- perfil
  const inicial = n => (n || '?').trim().charAt(0).toUpperCase();
  // JL.avatar (opcional): un dibujo fijo en vez de la inicial (el conejo del castellano)
  // JL.nombreFijo (opcional): el nombre viene puesto y no se pregunta ni se cambia (castellano: Lin, 9-dic)
  function perfilHtml() {
    // con el nombre fijo, el gato abre la ficha «我的» (perfil.js, 17-dic)
    if (JL.nombreFijo && typeof Perfil !== 'undefined') return Perfil.botonHtml();
    const nombre = JL.nombreFijo || P.nombre || '';
    return `<button class="jg-perfil" id="jgPerfil" ${JL.nombreFijo ? '' : `title="${JL.plano('cambiarNombre')}"`}>
      ${JL.avatar ? `<span class="jg-avatar dibujo">${JL.avatar}</span>` : `<span class="jg-avatar">${inicial(nombre)}</span>`}<span class="jg-nombre" translate="no">${esc(nombre)}</span></button>`;
  }
  function activarPerfil() {
    if (JL.nombreFijo && typeof Perfil !== 'undefined') return Perfil.activarBoton(inicio);
    const b = document.getElementById('jgPerfil');
    if (b && !JL.nombreFijo) b.onclick = () => pedirNombre(inicio, true);
  }
  function pedirNombre(luego, cambiar = false) {
    pantalla(`
      <div class="jg-bienvenida">
        <div class="jg-mascota">${JL.mascota}</div>
        <h2>${t('nombreQ')}</h2>
        <input id="jgNombre" class="jg-input" maxlength="20" autocomplete="off" value="${esc(P.nombre || '')}" placeholder="${JL.plano('nombrePh')}">
        <button class="primario" id="jgOk" disabled>${t(cambiar ? 'guardar' : 'empezar')}</button>
      </div>`);
    const inp = document.getElementById('jgNombre'), ok = document.getElementById('jgOk');
    const valida = () => (ok.disabled = !inp.value.trim());
    inp.oninput = valida; valida();
    inp.onkeydown = e => { if (e.key === 'Enter' && !ok.disabled) ok.click(); };
    ok.onclick = () => { P.nombre = inp.value.trim().slice(0, 20); guardar(); luego(); };
    setTimeout(() => inp.focus(), 50);
  }

  // ---------------------------------------------------------------- el camino
  const OFFSET = [0, 80, 0, -80];   // 21-dic: más abierto (64 → 80) para que el caminito de baldosas se vea
  // 21-dic: fuera los puntos de debajo de cada nodo (9-dic: «que se vea cuántos juegos contiene»). El autor:
  // «eso se hace con el círculo que se va rellenando» (el anillo, hoy --anillo en trozos): sobraban.
  function caminoHtml(tema) {
    datos();
    const d = tema.juego, ls = LECCIONES.filter(l => l.tema === tema), sig = porDondeVa();
    let h = `<section class="jg-tema" style="--c:${d.color}">
      <div class="jg-banner"><span class="jg-num">${tema.num}</span><span class="jg-ban-tit">${tema.icono} ${JL.tituloTema(tema)}</span></div>
      <div class="jg-camino">`;
    let i = 0;
    ls.forEach(l => {
      if (l.tipo === 'parada' || l.tipo === 'granRepaso') {
        h += `</div><div class="jg-banner ${l.tipo}"><span class="jg-ban-tit">${ICONO[l.tipo]} ${t(l.tipo)}</span></div><div class="jg-camino">`;
        i = 0;
      }
      const hecha = !!P.hechas[l.id], cerrada = !abierta(l), actual = sig === l, salto = conSalto(l);
      const n = l.nj, va = P.jg[l.id] || 0;
      // 21-dic: «para algo hicimos el círculo: si tiene dos o tres juegos, el círculo tiene
      // segmentos, con diferentes tonos, y listo». Un trozo por juego (1, 2 o 3), de claro a oscuro, y en
      // gris los que faltan; un sitio hecho tiene el anillo entero. Sin ✓.
      const hechos = hecha ? n : Math.min(va, n), paso = 360 / n, hueco = n > 1 ? 5 : 0;
      const TONOS = { 1: ['var(--c)'], 2: [TINTE(38, '#fff'), TINTE(62, '#000')],
        3: [TINTE(35, '#fff'), 'var(--c)', TINTE(58, '#000')] }[n] || ['var(--c)'];
      // completo: los mismos trozos, todos llenos y de UN tono («que se queden del mismo tono»), bien visibles
      // (21-dic: «los hechos no se ve el aro»; nada de coronas ni estrellas: solo el círculo)
      const anillo = cerrada ? '' : `style="--anillo:conic-gradient(${Array.from({ length: n }, (_, k) => {
        const a = k * paso + hueco / 2, b = (k + 1) * paso - hueco / 2;
        const col = hecha ? TINTE(78, '#fff') : k < hechos ? TONOS[k % TONOS.length] : '#e4dce4';
        return `transparent ${k * paso}deg ${a}deg, ${col} ${a}deg ${b}deg, transparent ${b}deg ${(k + 1) * paso}deg`;
      }).join(', ')})"`;
      // 21-dic: «no quiero las coronas marcando. Sobran las estrellas… deja solo el círculo».
      // Las coronas siguen existiendo (bocadillo del sitio y botón 👑 de la portada), pero no en el camino.
      // 21-dic: «más espacio entre los sitios para que se vea el caminito»: más cuanto más baldosas caben
      // (5 por juego del sitio al que se llega)
      // 22-dic: «juntalos un poquito» (antes 70, 125 y 180)
      const aire = i === 0 ? 0 : ({ 1: 45, 2: 80, 3: 120 }[n] || 80);
      const lado = OFFSET[i++ % 4];   // si el sitio cae a la derecha, «Saltar aquí» sale por la izquierda: en el móvil no cabe
      h += `<div class="jg-fila" style="transform:translateX(${lado}px);margin-top:${aire}px">
        <button class="jg-nodo t-${l.tipo} ${hecha ? 'hecho' : ''} ${salto && cerrada ? 'salto' : cerrada ? 'cerrado' : ''} ${actual ? 'actual' : ''}"
          data-l="${l.id}" ${anillo} ${cerrada && !salto ? 'disabled' : ''} aria-label="${JL.plano(l.tipo)}">${l.icono || ICONO[l.tipo]}</button>${
          salto ? `<button class="jg-saltar t-${l.tipo}${lado > 0 ? ' izq' : ''}" data-l="${l.id}">${t('saltarAqui')}</button>` : ''}
      </div>`;
    });
    return h + `</div></section>`;
  }
  // 21-dic: «cuando se acaba un sitio, que salga un caminito hasta el siguiente sitio».
  // Se mide DESPUÉS de pintar (los nodos van en zigzag y diseno.js recoloca la portada): en cada tramo
  // .jg-camino, un SVG detrás de los nodos con una curva de puntos desde cada nodo HECHO hasta el siguiente.
  // El tramo recién ganado (el del último juego terminado) se dibuja solo, como si se fuera pintando.
  // 21-dic: «que sean baldosas que se van poniendo, 5, 10 o 15 entre cada sitio, una vez haya
  // hecho el siguiente; si no, no hay camino». Entre un sitio y el siguiente caben 5 baldosas POR JUEGO del
  // siguiente (1 juego → 5, 2 → 10, 3 → 15), y cada juego que hace allí pone sus 5. Sin juegos, sin camino.
  // RECIEN = el sitio del último juego jugado: sus 5 baldosas nuevas se ponen una a una al volver.
  const BALDOSAS = 5;
  let RECIEN = null;
  const SVG = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs) => { const e = document.createElementNS(SVG, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); return e; };
  // 21-dic (tras ver una muestra): «que se vayan intercalando… de cada sitio al otro
  // saldrá un tema diferente». Cinco estilos; cada pieza se dibuja en (0,0) mirando hacia donde va el camino.
  // Los tonos van por CLASE (diseno.css), no en el atributo fill: Safari no se fía de var() ahí.
  const ESTILOS = [
    (k, paso) => { const w = Math.max(4, Math.min(14, paso * 0.66));   // A · losas
      return [svgEl('rect', { x: -w / 2, y: -11, width: w, height: 22, rx: 4, class: `baldosa${k % 2 ? ' b2' : ''}` })]; },
    (k, paso) => { const r = [7, 8.5, 6.5, 9, 7.5][k % 5] * Math.min(1, paso / 11), y = (k % 2 ? 1 : -1) * 6;   // B · piedras
      return [svgEl('ellipse', { cx: 0, cy: y, rx: r + 1, ry: r, class: `baldosa${k % 3 ? '' : ' b4'}` }),
        svgEl('ellipse', { cx: -2, cy: y - 2, rx: r * 0.45, ry: r * 0.3, class: 'brillo' })]; },
    (k, paso) => [-1, 1].map(s => svgEl('rect', { x: -Math.min(5.5, paso * 0.44), y: s * 6.5 - 5.5 + (k % 2 ? 2 * s : 0), width: Math.min(11, paso * 0.88), height: 11, rx: 3,   // C · adoquines
      class: `baldosa${(k + (s > 0)) % 2 ? ' b2' : ''}` })),
    k => { const g = svgEl('g', { transform: `translate(0 ${(k % 2 ? 1 : -1) * 7}) rotate(90)` }), c = `huella${k % 2 ? ' b3' : ''}`;   // D · huellas
      g.append(svgEl('ellipse', { cx: 0, cy: 2.5, rx: 5, ry: 4.2, class: c }));
      [[-5, -3.5], [-1.8, -6], [1.8, -6], [5, -3.5]].forEach(([x, y]) => g.append(svgEl('ellipse', { cx: x, cy: y, rx: 1.9, ry: 2.4, class: c })));
      return [g]; },
    // (corazones: probados y quitados, «nada de corazones… es un caminito»). En su lugar, los tres de la muestra:
    k => { const g = svgEl('g', { transform: `rotate(${[-4, 3, -1, 5, -3, 1][k % 6]})` });   // E1 · tablones
      g.append(svgEl('rect', { x: -3.5, y: -15, width: 7, height: 30, rx: 2, class: `baldosa${k % 2 ? ' b2' : ''}` }));
      g.append(svgEl('line', { x1: 0, y1: -10, x2: 0, y2: 4, class: 'veta' }));
      return [g]; },
    k => [[-1, -8, 3.2], [2, 1, 4], [-2, 9, 3]].map(([x, y, r], j) => svgEl('ellipse', {   // E2 · grava
      cx: x + ((k * 7 + j * 3) % 5) - 2, cy: y + ((k * 5 + j) % 3) - 1, rx: r + 0.6, ry: r,
      class: `baldosa${(k + j) % 3 ? '' : ' b4'}` })),
    k => { const r = 7.5, y0 = (k % 2 ? 1 : -1) * 5;   // E3 · hexágonos
      const pts = Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i; return `${(r * Math.cos(a)).toFixed(1)},${(y0 + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
      return [svgEl('polygon', { points: pts, class: `baldosa${k % 2 ? ' b2' : ''}` })]; },
  ];
  // el estilo de cada tramo sale del id del sitio al que llega: «al azar», pero siempre el mismo para ese
  // tramo (no cambia al recargar) y nunca igual que el tramo anterior
  const huella = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  // la S que une dos bolas: su largo, y el punto que queda a s píxeles del principio
  const curva = ([x1, y1], [x2, y2]) => {
    const my = (y1 + y2) / 2, N = 100, largos = [0];
    const en = v => { const u = 1 - v, a = u * u * u, b = 3 * u * u * v, c = 3 * u * v * v, d = v * v * v; return [x1 * (a + b) + x2 * (c + d), y1 * a + my * (b + c) + y2 * d]; };
    for (let i = 1, p = en(0); i <= N; i++) { const q = en(i / N); largos.push(largos[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); p = q; }
    return { L: largos[N], punto(s) { let i = 1; while (i < N && largos[i] < s) i++; return en((i - 1 + Math.min(1, (s - largos[i - 1]) / (largos[i] - largos[i - 1] || 1))) / N); } };
  };
  // 24-dic: PRIMERO se mide todo, luego se hacen las cuentas y al final se pone cada camino de una vez. Antes se medía
  // cada baldosa (getPointAtLength) nada más poner la anterior: el navegador recalculaba la página entera cada vez, y
  // con 60 lecciones hechas la portada tardaba 5 segundos en salir; con 250, más de 30
  function caminitos() {
    const cams = [...$$('.jg-camino')];
    cams.forEach(cam => cam.querySelector(':scope > .jg-senda')?.remove());
    const medidos = cams.map(cam => {
      const nodos = [...cam.querySelectorAll(':scope > .jg-fila > .jg-nodo')], base = cam.getBoundingClientRect();
      const centros = nodos.map(b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2 - base.left, r.top + r.height / 2 - base.top]; });
      return { cam, nodos, base, centros };
    });
    medidos.forEach(({ cam, nodos, base, centros }) => {
      if (nodos.length < 2 || !base.width) return;
      const svg = svgEl('svg', { class: 'jg-senda', width: base.width, height: base.height, 'aria-hidden': 'true' });
      let hay = false, antes = -1;
      nodos.slice(1).forEach((b, i) => {
        const l = leccionPorId(b.dataset.l);
        if (!l) return;
        let estilo = huella(l.id) % ESTILOS.length;
        if (estilo === antes) estilo = (estilo + 1) % ESTILOS.length;
        antes = estilo;
        const n = l.nj || 1, total = BALDOSAS * n;
        const puestas = BALDOSAS * (P.hechas[l.id] ? n : Math.min(P.jg[l.id] || 0, n));
        if (!puestas) return;
        // de borde a borde de los aros (no por debajo de las bolas)
        const { L, punto } = curva(centros[i], centros[i + 1]), s0 = 54, paso = (L - 2 * s0) / total;
        if (paso < 3) return;
        const nuevas = b.dataset.l === RECIEN ? BALDOSAS : 0;
        for (let k = 0; k < puestas; k++) {
          const s = s0 + (k + 0.5) * paso, [x, y] = punto(s), [xx, yy] = punto(Math.min(L, s + 1));
          const ang = Math.atan2(yy - y, xx - x) * 180 / Math.PI;
          const g = svgEl('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})` });
          const pieza = svgEl('g', {});   // aparte, para que la animación no pise el translate/rotate
          if (k >= puestas - nuevas) {
            pieza.setAttribute('class', 'nueva');
            pieza.style.animationDelay = `${0.35 + 0.14 * (k - (puestas - nuevas))}s`;
          }
          ESTILOS[estilo](k, paso).forEach(x => pieza.append(x));
          g.append(pieza);
          svg.append(g);
          hay = true;
        }
      });
      if (hay) cam.prepend(svg);
    });
    RECIEN = null;
  }
  let midiendo = false;
  const medirLuego = () => { if (midiendo) return; midiendo = true; requestAnimationFrame(() => requestAnimationFrame(() => { midiendo = false; caminitos(); })); };
  addEventListener('resize', medirLuego);
  // 28-dic («fallo de baldosas»): al abrir el cartel de un sitio, los sitios de después bajan y las baldosas se
  // quedaban donde estaban (hasta 266 px fuera). Ahora, si un camino cambia de alto, se vuelven a colocar
  const vigia = 'ResizeObserver' in window ? new ResizeObserver(es => {
    const movido = es.some(({ target: cam }) => {
      const s = cam.querySelector(':scope > .jg-senda');
      return s && Math.abs(s.getAttribute('height') - cam.getBoundingClientRect().height) > 1;
    });
    if (movido) caminitos();
  }) : null;

  function activarCamino() {
    medirLuego();
    if (vigia) { vigia.disconnect(); $$('.jg-camino').forEach(cam => vigia.observe(cam)); }
    $$('.jg-nodo, .jg-saltar').forEach(b => (b.onclick = () => abrir(leccionPorId(b.dataset.l), b)));
    // 21-dic: «cuando entras… tendría que empezar donde se quedó la última vez». Antes se medía
    // al momento, pero diseno.js recoloca la portada en 3 columnas justo después y el sitio cambiaba de
    // altura: se bajaba a otro lado. Ahora se espera a que esté colocada y se centra el sitio que toca.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      // 23-dic: si está repasando algo que se saltó, en las demás páginas se centra hasta donde había llegado
      const yo = $('.jg-nodo.actual') || $(`.jg-nodo[data-l="${(primeraPendiente() || {}).id}"]`);
      if (!yo) return;
      const r = yo.getBoundingClientRect();
      if (r.top < innerHeight * 0.2 || r.bottom > innerHeight * 0.8) yo.scrollIntoView({ block: 'center' });
    }));
  }

  // Bocadillo del nodo: tipo, nombre, «Juego 1/3» y EMPEZAR / REPETIR
  function abrir(l, boton) {
    datos();
    document.querySelectorAll('.jg-pop').forEach(x => x.remove());
    const n = l.nj, hecha = !!P.hechas[l.id], va = (P.jg[l.id] || 0) % n, salto = conSalto(l);
    const pop = document.createElement('div');
    pop.className = 'jg-pop';
    pop.style.setProperty('--c', l.tema.juego.color);
    pop.innerHTML = `
      <p class="jg-pop-tipo">${l.icono || ICONO[l.tipo]} ${t(l.tipo)}</p>
      <h3>${JL.tituloNodo(l)}</h3>
      ${salto ? `<p class="jg-pop-salto">${t('saltoQue', SALTO_NOTA)}</p>` : ENTEROS.includes(l.tipo) ? '' : `<p class="jg-pop-juego">${t('juego', va + 1, n)}${
        l.niveles ? ` · ${JL.tituloNodo({ tipo: 'aprender', tema: l.tema, titulo: l.niveles[va % l.niveles.length].titulo, nivel: l.niveles[va % l.niveles.length] })}` : ''}</p>`}
      ${conCorona(l) && corona(l) ? `<p class="jg-pop-corona">${lineaCorona(l)}</p>` : ''}
      <button class="jg-pop-ok" id="jgEmpezar">${t(salto ? 'saltarAqui' : hecha ? 'repetir' : 'empezar')}</button>`;
    (boton ? boton.closest('.jg-fila') : $app).after(pop);
    pop.scrollIntoView({ block: 'nearest' });   // 23-dic: el del salto es más alto y su botón se quedaba fuera de la pantalla
    pop.querySelector('#jgEmpezar').onclick = () => (salto ? saltar(l) : empezar(l, va));
    setTimeout(() => document.addEventListener('click', function fuera(e) {
      if (!pop.contains(e.target)) { pop.remove(); document.removeEventListener('click', fuera); }
    }), 0);
  }

  // ---------------------------------------------------------------- entrar en un nodo
  function empezar(l, k) {
    datos();
    NUEVAS = new Set();
    if (l.tipo === 'guia') return guia(l, 0);
    if (l.tipo === 'conversacion') return conversacion(l);
    if (l.tipo === 'historia') return historia(l);
    // nodo con varios niveles: el juego k es el nivel k, con sus palabras nuevas (y lo anterior del nodo de repaso)
    if (l.niveles) {
      const i = k % l.niveles.length;
      l.nivel = l.niveles[i];
      l.pool = l.niveles.slice(0, i + 1);
    }
    if (l.tipo === 'granRepaso') l.pool = muestraGran(l);
    if (l.tipo === 'aprender' && (k === 0 || l.niveles)) return presentar(l, 0, () => jugar(l, k));
    jugar(l, k);
  }

  // ---- «Saltar aquí»: el mismo repaso, en un solo juego. Lo lleva todo repaso sin hacer que quede más allá de donde va
  // (también en ?prueba, que lo abre todo). Con SALTO_NOTA o más se empieza desde ahí: final() apunta el salto y app.js
  // (frontera) abre hasta él. Si no llega, saltoFallado: no se apunta nada, y puede repetirlo las veces que quiera.
  const conSalto = l => SALTA_EN.includes(l.tipo) && !P.hechas[l.id] && LECCIONES.indexOf(l) > frontera();
  function saltar(l) {
    datos();
    if (l.tipo === 'granRepaso') l.pool = muestraGran(l);
    jugar(l, 0, true);
  }

  let sonando = null;
  function reproducir(src) {
    Voz.callar();
    if (sonando) sonando.pause();
    sonando = new Audio(src);
    sonando.play().catch(() => {});
  }

  // 📖 Guía: páginas de EXPLICACIÓN, sin ejercicios (8-dic: «lo que quería no eran ejercicios,
  // sino una explicación»). Todo lo que lleve data-decir="…" suena al tocarlo, cuantas veces se quiera.
  function guia(l, i) {
    const ps = l.tema.juego.guia;
    if (i >= ps.length) { if (!P.hechas[l.id]) RECIEN = P.donde = l.id; P.hechas[l.id] = hoy(); apuntarRacha(); guardar(); return llegar(inicio); }
    const p = ps[i];
    pantalla(`
      ${barra(i, ps.length)}
      <div class="jg-guia${ps.slice(i).some(x => x.explicaTonica) && !p.explicaTonica ? ' sin-tonica' : ''}${/"jg-caso"/.test(p.html) ? ' casos' : ''}">
        <h2 class="jg-guia-tit">${p.titulo}</h2>
        ${p.html}
      </div>
      <div class="pie"><button class="primario" id="jgSig">${t(i === ps.length - 1 ? 'terminar' : 'siguiente')}</button></div>`);
    activarSalida();
    // data-audio = un sonido GRABADO (sílabas: la voz del navegador las deletrea); data-decir = la voz
    $$('.jg-guia [data-decir], .jg-guia [data-audio]').forEach(b => (b.onclick = () =>
      (b.dataset.audio ? reproducir(b.dataset.audio) : Voz.decir(b.dataset.decir))));
    $('#jgSig').onclick = () => guia(l, i + 1);
    window.scrollTo(0, 0);
  }

  // Aprender: antes del primer juego, una ficha por palabra nueva y la de gramática
  function presentar(l, i, luego) {
    const ws = l.nivel.palabras;
    if (i >= ws.length) return l.nivel.gram ? fichaGramatica(l, luego) : luego();
    const w = ws[i];
    pantalla(`
      ${barra(i, ws.length + 1, 0, false)}
      <p class="jg-consigna">${t('palabraNueva')} <small>${i + 1}/${ws.length}</small></p>
      <div class="jg-tarjeta${JL.foto && JL.foto(w) ? ' con-foto' : ''}">
        ${(JL.dibujo || JL.emoji) && (JL.dibujo || JL.emoji)(w) ? `<div class="jg-bola${claseN((JL.dibujo || JL.emoji)(w))}">${(JL.dibujo || JL.emoji)(w)}</div>` : ''}
        <div class="jg-grande">${JL.palabraGrande(w)}</div>
        <div class="jg-trad">${JL.tradPalabra(w)}</div>
        ${audioHtml()}
      </div>
      <div class="pie"><button class="primario" id="jgSig">${t('siguiente')}</button></div>`);
    activarSalida();
    vestir(document.querySelector('main#app') || document.body, null);
    activarAudio(lento => JL.decir(w, lento), true);
    $('#jgSig').onclick = () => presentar(l, i + 1, luego);
    encajarFoto(document.querySelector('main#app') || document.body);
  }
  // ejemplos de la ficha: al menos una frase con CADA palabra nueva («falta buenas tardes», 8-dic)
  const ejemplosDe = nv => unico([...nv.nuevas.map(k => nv.frases.find(f => f.trozos.some(x => kDe(x) === k))).filter(Boolean), ...nv.frases], f => f.k)
    .slice(0, Math.max(3, nv.nuevas.length));
  function fichaGramatica(l, luego) {
    const nv = l.nivel, ejemplos = ejemplosDe(nv);
    pantalla(`
      ${barra(l.nivel.palabras.length, l.nivel.palabras.length + 1, 0, false)}
      <div class="jg-gram">
        <p class="jg-consigna">💡 ${t('gramatica')}</p>
        <div class="jg-gram-txt">${Explica.juntas(nv.gram)}</div>
        <div class="jg-ejemplos">${ejemplos.map((f, i) => `<div class="jg-ej-frase"><button class="jg-v-oir jg-ej-oir" data-i="${i}" title="🔊">🔊</button>${fraseHtml(f, { tocar: true, nv })}<div class="jg-trad">${JL.tradFrase(f)}</div></div>`).join('')}</div>
      </div>
      <div class="pie"><button class="primario" id="jgSig">${t('entiendo')}</button></div>`);
    activarSalida();
    $$('.jg-ej-oir').forEach(b => (b.onclick = () => JL.oir(ejemplos[+b.dataset.i])));
    $('#jgSig').onclick = luego;
  }

  // ---------------------------------------------------------------- armar un juego
  const unico = (xs, clave) => { const vistos = new Set(); return xs.filter(x => { const k = clave(x); return !vistos.has(k) && vistos.add(k); }); };
  const frasesDe = nvs => nvs.flatMap(nv => nv.frases);
  const palabrasDe = nvs => unico(nvs.flatMap(nv => nv.palabras), w => w.k);

  // 9-dic (capturas de HelloChinese): entran «escribe la palabra que falta» (oída), «completa la
  // traducción» y «escribe la palabra» con un teclado pequeño, y «escucha y responde la pregunta»
  // 9-dic (4ª): «quiero que salgan más todos, más repartido, y que haya que MONTAR FRASES: las palabras
  // se aprenden para montar frases». Cada juego pasa por casi todos los tipos y monta frases 3-4 veces
  // (queOiste = oír y montar; traduce = leer la traducción y montar). Las palabras nuevas van delante.
  const PLAN = {
    aprender: ['palabra', 'emoji', 'parejasSig', 'completa1', 'queOiste', 'leeTrad', 'escribe', 'traduce',
               'parejasOido', 'correcta', 'dialogo', 'queOiste', 'escena', 'tecleaPalabra', 'pregunta', 'completaN', 'traduce'],
    practicar: ['completa1', 'queOiste', 'leeTrad', 'traduce', 'emoji', 'dialogoAudio', 'correcta', 'queOiste', 'escena',
                'tecleaPalabra', 'completaN', 'pregunta', 'oirTrad', 'traduce', 'completaTrad', 'parejasOido', 'escribe', 'habla', 'queOiste'],
    parada: ['palabraFallo', 'queOiste', 'habla', 'escribe', 'traduce', 'emoji', 'dialogo', 'habla', 'queOiste',
             'palabraFallo', 'correcta', 'traduce', 'habla', 'parejasOido'],
  };
  // 13-dic (AUDITORÍA §7): entran los juegos que PRODUCEN: escribir la frase entera, hablar sin ver,
  // conjugar y elegir entre dos formas (¿cuál va?). En «aprender» solo al final, cuando ya se han visto
  // las palabras nuevas; en los sitios de práctica, más.
  PLAN.aprender.push('conjuga', 'escribeFrase');
  PLAN.practicar = [...PLAN.practicar, 'escribeFrase', 'hablaTrad', 'cualVa', 'conjuga'];
  PLAN.parada = ['palabraFallo', 'queOiste', 'hablaOido', 'escribeFrase', 'traduce', 'cualVa', 'emoji', 'dialogo', 'hablaTrad',
                 'queOiste', 'conjuga', 'palabraFallo', 'correcta', 'escribeFrase', 'habla', 'parejasOido'];
  // 13-dic: «¿el o la?» justo después de ver las palabras nuevas, y otra vez al practicar
  PLAN.aprender.splice(2, 0, 'genero');
  PLAN.practicar = [...PLAN.practicar, 'genero'];
  PLAN.parada = [...PLAN.parada.slice(0, 7), 'genero', ...PLAN.parada.slice(7)];
  // 15-dic: «¿Cuál has oído?», el oído para los sonidos que el chino no tiene.
  // Una vez en cada juego de aprender y de practicar, dos en la Parada y tres en el sitio del oído.
  // (Sin pares-oido.js, parOido devuelve null y el armado pone otro ejercicio del plan.)
  if (MOTOR.paresOido) {
    PLAN.aprender.splice(9, 0, 'parOido');
    PLAN.practicar = [...PLAN.practicar, 'parOido'];
    PLAN.parada = [...PLAN.parada.slice(0, 3), 'parOido', ...PLAN.parada.slice(3), 'parOido'];
  }
  PLAN.mezcla = PLAN.practicar;
  PLAN.granRepaso = PLAN.parada;
  // los sitios de práctica (9-dic): lo mismo de siempre, pero cada uno con su acento
  PLAN.oido = ['parejasOido', 'queOiste', 'escena', 'dialogoAudio', 'escribe', 'oirTrad', 'deQue', 'hablaOido', 'emoji',
               'queOiste', 'oirTrad', 'escribe', 'queOiste', 'pregunta', 'hablaOido', 'habla'];
  if (MOTOR.paresOido) {
    PLAN.oido.splice(1, 0, 'parOido');
    PLAN.oido.splice(8, 0, 'parOido');
    PLAN.oido.push('parOido');
  }
  PLAN.escribir = ['tecleaPalabra', 'escribe', 'traduce', 'escribeFrase', 'completaTrad', 'conjuga', 'tecleaPalabra', 'queOiste',
                   'escribeFrase', 'completaTrad', 'cualVa', 'traduce', 'escribe', 'escribeFrase', 'completa1', 'queOiste'];
  PLAN.frases = ['completa1', 'traduce', 'leeTrad', 'cualVa', 'queOiste', 'dialogo', 'escribeFrase', 'completaN', 'hablaTrad',
                 'conjuga', 'correcta', 'traduce', 'cualVa', 'dialogoAudio', 'escribeFrase', 'queOiste', 'hablaTrad'];
  // montar: con frases de 3 fichas o más (si no hay, la más larga que haya)
  const larga = c => c.frase(g => g.trozos.length >= 3) || c.frase(g => g.trozos.length >= 2) || c.frase();

  // 21-dic: el 81-90 % de cada partida era de lo nuevo, y después de su tema el
  // 70-96 % de las palabras (A2-B2) no volvía a salir. En los sitios de práctica, 1 de cada 4 ejercicios es
  // de algo VIEJO: primero lo que hoy toca en el 🔁 (si se acierta, cuenta como repaso: pasarAlRepaso), y si
  // no hay, palabras de temas anteriores (las más falladas primero) dentro de una frase suya.
  // En «aprender» no: ahí manda lo nuevo. Fácil: lo que nunca se ha repasado se reconoce o se completa con
  // fichas; teclear sin opciones solo lo que ya está en la caja 2 o más.
  const RECICLA = ['practicar', 'mezcla', 'parada', 'granRepaso', 'oido', 'escribir', 'frases'];
  let POR_ID = null;   // id del repaso → { w } o { f }, con el primer nivel del camino que lo trae
  const porIdCamino = () => {
    if (POR_ID) return POR_ID;
    POR_ID = new Map();
    EN_ORDEN.forEach(nv => {
      nv.palabras.forEach(w => { if (w.id && !POR_ID.has(w.id)) POR_ID.set(w.id, { w, nv }); });
      nv.frases.forEach(f => {
        if (!f.trozos || f.trozos.length < 3) return;
        const id = idDeFrase(f);
        if (id && !POR_ID.has(id)) POR_ID.set(id, { f, nv });
      });
    });
    return POR_ID;
  };
  function viejas(l, ctx, n) {
    const desde = Math.min(...l.pool.map(nv => nv.orden || Infinity));
    if (!isFinite(desde) || desde < 2 || n < 1) return [];
    const mapa = porIdCamino(), hoyEs = hoy(), enJuego = new Set(ctx.Wall.map(w => w.k)), fallos = P.fallos || {};
    const orden = (a, b) => a.caja - b.caja || (a.vence < b.vence ? -1 : a.vence > b.vence ? 1 : 0);
    const sale = Object.entries(P.srs || {})
      .filter(([id, s]) => s.vence <= hoyEs && mapa.has(id) && mapa.get(id).nv.orden < desde)
      .map(([id, s]) => ({ ...mapa.get(id), caja: s.caja, vence: s.vence })).sort(orden)
      .filter(x => !(x.w && enJuego.has(x.w.k))).slice(0, n);
    if (sale.length < n) {
      const ya = new Set(sale.map(x => (x.w || x.f).k));
      const cand = barajar(EN_ORDEN.slice(0, desde - 1).flatMap(nv => nv.palabras.filter(w => nv.nuevas.includes(w.k)).map(w => ({ w, nv }))))
        .filter(x => !enJuego.has(x.w.k) && !ya.has(x.w.k))
        .sort((a, b) => (fallos[b.w.k] || 0) - (fallos[a.w.k] || 0));
      sale.push(...cand.slice(0, n - sale.length));
    }
    const escribir = escribeYa(l);
    return sale.map(x => {
      const suyas = x.w ? x.nv.frases.filter(f => f.trozos && f.trozos.length >= 3 && f.trozos.some(t => kDe(t) === x.w.k)) : [];
      const F = x.f ? [x.f] : suyas;
      const c = { ...ctx, l, W: x.w ? [x.w] : [], Wall: unico([...(x.w ? [x.w] : []), ...x.nv.palabras, ...ctx.Wall], w => w.k),
                  F, Fall: [...F, ...x.nv.frases], nuevas: new Set(x.w ? [x.w.k] : []), viejo: true };
      c.frase = filtro => barajar(c.F).find(f => !filtro || filtro(f)) || barajar(c.Fall).find(f => !filtro || filtro(f)) || null;
      const tipos = x.f ? ['traduce', 'queOiste']
        : x.caja >= 2 && escribir ? ['tecleaPalabra', 'palabra']
        : suyas.length ? (escribir ? ['escribe', 'completa1', 'palabra'] : ['completa1', 'palabra'])
        : ['palabra', 'emoji'];
      for (const t of tipos) { const ej = HACER[t](c); if (ej) { ej.viejo = true; return ej; } }
      return null;
    }).filter(Boolean);
  }

  function armar(l) {
    datos();
    const actuales = l.tipo === 'aprender' || l.tipo === 'practicar' ? [l.nivel] : l.pool;
    const ctx = {
      l,
      F: frasesDe(actuales), Fall: frasesDe(l.pool),
      W: palabrasDe(actuales), Wall: palabrasDe(l.pool),
      D: actuales.flatMap(nv => nv.dialogos), Dall: l.pool.flatMap(nv => nv.dialogos),
      T: actuales.flatMap(nv => nv.trampas), Tall: l.pool.flatMap(nv => nv.trampas),
      Q: actuales.flatMap(nv => nv.preguntas), Qall: l.pool.flatMap(nv => nv.preguntas),
      nuevas: new Set(actuales.flatMap(nv => nv.nuevas)),
    };
    // las frases salen en turnos barajados: primero las del nivel, y en Practicar alguna de antes
    let turno = [];
    ctx.frase = filtro => {
      for (let n = 0; n < 2; n++) {
        if (!turno.length) turno = barajar(l.tipo === 'practicar' && Math.random() < 0.3 ? ctx.Fall : ctx.F);
        const i = turno.findIndex(f => !filtro || filtro(f));
        if (i >= 0) return turno.splice(i, 1)[0];
        turno = [];
      }
      const todas = barajar(ctx.Fall).filter(f => !filtro || filtro(f));
      return todas[0] || null;
    };
    // 10-dic: «en cada juego los ejercicios tienen que ser diferentes, o por el tipo o por lo que
    // se pregunta». Huella = lo que SE VE: tipo de pantalla + modo + huecos + su contenido (no el nombre del
    // generador: «pregunta» sin datos se vuelve «deQue», y completa1/completaN en una frase de 1 ficha son iguales).
    // Ninguna huella sale dos veces.
    const usados = new Set();
    const huella = (nombre, ej) => [ej.tipo, ej.modo || '', ej.audio ? 'audio' : '', (ej.huecos || []).join(','),
      ej.clave ? ej.clave   // conjuga y ¿cuál va? traen su propia clave (no tienen frase ni palabra)
      : ej.grupo ? ej.grupo.map(x => x.k || x.txt).sort().join('+')
        : (ej.f || ej.w) ? ((ej.f || ej.w).k || (ej.f || ej.w).txt) : ''].join('·');
    // varios intentos: cada uno saca otra frase (las frases salen por turnos)
    const nuevo = nombre => {
      for (let n = 0; n < 4; n++) {
        const ej = HACER[nombre](ctx);
        if (!ej) return null;
        const h = huella(nombre, ej);
        if (!usados.has(h)) { usados.add(h); return ej; }
      }
      return null;
    };
    const plan = PLAN[l.tipo].filter(x => escribeYa(l) || !ESCRIBIR.includes(x));
    const veces = {};
    const cola = [];
    plan.forEach(nombre => {
      // si el del plan no cabe o ya salió igual: otro tipo de este plan, primero los que menos han salido
      const otros = barajar(unico(plan.filter(x => x !== nombre), x => x)).sort((a, b) => (veces[a] || 0) - (veces[b] || 0));
      for (const x of [nombre, ...otros]) {
        const ej = nuevo(x);
        // 19-dic: nunca dos parejas seguidas
        if (ej && ej.tipo === 'parejas' && cola.length && cola[cola.length - 1].tipo === 'parejas') continue;
        if (ej) { cola.push(ej); veces[x] = (veces[x] || 0) + 1; return; }
      }
      // si no queda ninguno distinto, el ejercicio no se pone: el juego sale más corto
    });
    // 🔴 5 (21-dic): 1 de cada 4, de algo viejo. Ocupa el sitio de un tipo que ya salió más de una vez
    // (nunca el único de su tipo ni los 3 primeros), repartidos por la partida.
    if (RECICLA.includes(l.tipo) && !l.repasoSrs && !l.libre && cola.length >= 8) {
      const vj = viejas(l, ctx, Math.round(cola.length / 4)).filter(ej => { const h = huella('', ej); return !usados.has(h) && usados.add(h); });
      const cuenta = {}; cola.forEach(e => (cuenta[e.tipo] = (cuenta[e.tipo] || 0) + 1));
      vj.forEach((ej, k) => {
        const meta = 3 + Math.floor((k + 0.5) * (cola.length - 3) / vj.length);
        const libres = cola.map((e, i) => i).filter(i => i >= 3 && !cola[i].viejo && cuenta[cola[i].tipo] > 1
            && !(cola[i - 1] && cola[i - 1].tipo === 'parejas' && cola[i + 1] && cola[i + 1].tipo === 'parejas'))
          .sort((a, b) => Math.abs(a - meta) - Math.abs(b - meta));
        if (!libres.length) return;
        cuenta[cola[libres[0]].tipo]--;
        cola[libres[0]] = ej;
      });
    }
    return cola;
  }

  // Cada «hacer» devuelve un ejercicio { tipo, f, … } o null si con estos datos no sale
  const HACER = {
    completa1(c) {
      const f = c.frase();
      if (!f) return null;
      const idx = f.trozos.map((x, i) => i);
      const nuevas = idx.filter(i => c.nuevas.has(kDe(f.trozos[i])));
      const hueco = azar(nuevas.length ? nuevas : idx);
      return { tipo: 'completa', f, huecos: [hueco], ctx: c };
    },
    completaN(c) {
      const f = c.frase(g => g.trozos.length >= 2 && g.trozos.length <= 5) || c.frase();
      if (!f) return null;
      return { tipo: 'completa', f, huecos: f.trozos.map((x, i) => i), ctx: c };
    },
    queOiste(c) {
      const f = larga(c);
      return f && { tipo: 'monta', modo: 'oido', f, ctx: c };
    },
    traduce(c) {
      const f = larga(c);
      return f && { tipo: 'monta', modo: 'trad', f, ctx: c };
    },
    // 5 «Traduce con dibujos»: la palabra (se oye) y cuatro emojis; con emoji solo las palabras que lo tienen
    emoji(c) {
      // 24-dic: con IMÁGENES si la palabra tiene la suya, y si no con emojis. Nunca mezclados: la única imagen sería la respuesta
      const FOTO = [JL.fotoClara, JL.fotosDeReserva], EMOJI = [JL.emoji, JL.emojisDeReserva];
      for (const [[dib, reserva], ws] of [[FOTO, c.W], [EMOJI, c.W], [FOTO, c.Wall], [EMOJI, c.Wall]]) {   // primero, las palabras de este juego
        if (!dib) continue;
        const con = xs => xs.filter(x => dib(x)), w = azar(con(ws));
        if (!w) continue;
        const otras = unico([...barajar(con(c.Wall)), ...barajar(con(JL.palabrasParecidas(w, c.l.tema))), ...barajar(reserva ? reserva() : [])], dib)
          .filter(x => x.k !== w.k && dib(x) !== dib(w) && !(JL.seConfunden && JL.seConfunden(w, x))).slice(0, 3);
        if (otras.length === 3) return { tipo: 'emoji', f: w, w, ops: barajar([w, ...otras]), dib, ctx: c };
      }
      return null;
    },
    oirTrad(c) {
      const f = c.frase();
      if (!f) return null;
      // las otras opciones: frases que se parecen (comparten palabras) pero significan otra cosa
      const comunes = g => g.trozos.filter(x => f.trozos.some(y => y.k === x.k)).length;
      const otras = unico(barajar(c.Fall).filter(g => g.trad !== f.trad && g.k !== f.k), g => g.trad)
        .sort((a, b) => comunes(b) - comunes(a)).slice(0, 2);
      if (otras.length < 2) return null;
      return { tipo: 'oirTrad', f, ops: barajar([f, ...otras]), ctx: c };
    },
    // 19 «Escena de audio» (10-dic: el vídeo de HelloChinese, «sin vídeo pero con un audio»): una persona
    // habla en el sitio del tema; primero se escucha y luego se elige la traducción de lo que ha dicho
    escena(c) {
      const f = c.frase(g => g.trozos.length >= 3);
      if (!f) return null;
      const comunes = g => g.trozos.filter(x => f.trozos.some(y => y.k === x.k)).length;
      const otras = unico(barajar(c.Fall).filter(g => g.trad !== f.trad && g.k !== f.k && g.trozos.length >= 2), g => g.trad)
        .sort((a, b) => comunes(b) - comunes(a)).slice(0, 3);
      if (otras.length < 2) return null;
      // 28-dic: la cara es de la voz que lo dice (hombre o mujer)
      const q = JL.vozDe ? JL.vozDe(f) : null;
      const caras = q === 'h' ? ['👨', '👴', '👨‍🦰'] : q === 'm' ? ['👩', '👵', '👩‍🦱'] : ['👩', '👨', '👵', '👴', '👧', '🧑', '👩‍🦱', '👨‍🦰'];
      return { tipo: 'escena', f, ops: barajar([f, ...otras]), cara: azar(caras), lugar: c.l.tema.icono || '🏙️', ctx: c };
    },
    // 10-dic «Lee y elige la traducción»: la frase escrita (y oída) y cuatro traducciones que se parecen
    leeTrad(c) {
      const f = larga(c);
      if (!f || f.trozos.length < 2) return null;
      const comunes = g => g.trozos.filter(x => f.trozos.some(y => y.k === x.k)).length;
      const otras = unico(barajar(c.Fall).filter(g => g.trad !== f.trad && g.k !== f.k && g.trozos.length >= 2), g => g.trad)
        .sort((a, b) => comunes(b) - comunes(a)).slice(0, 3);
      if (otras.length < 2) return null;
      return { tipo: 'leeTrad', f, ops: barajar([f, ...otras]), ctx: c };
    },
    // 10-dic «¿De qué habla?» (Escucha y responde sin preguntas escritas): se oye una frase del tema y se
    // elige de qué tema es, entre el suyo y dos que no tienen NINGUNA palabra de la frase
    deQue(c) {
      const tema = c.l.tema;
      const f = c.frase(g => g.trozos.length >= 3 && g.trozos.some(x => JL.esDelTema(kDe(x), tema)));
      if (!f) return null;
      const otros = barajar(CURSO.filter(t => t !== tema && t.nivel === tema.nivel && t.titulo && t.cuenta !== false
        && (t.palabras || []).length && !f.trozos.some(x => JL.esDelTema(kDe(x), t)))).slice(0, 2);
      if (otros.length < 2) return null;
      return { tipo: 'deQue', f, buena: tema, ops: barajar([tema, ...otros]), ctx: c };
    },
    dialogo(c, audio = false) {
      const ds = c.D.length ? c.D : c.Dall;
      if (!ds.length) return null;
      const par = azar(ds), [p, r] = par;
      if (par.malas && par.malas.length >= 2)
        return { tipo: 'dialogo', f: r, p, audio, ops: barajar([r, ...barajar(par.malas).slice(0, 2)]), ctx: c };
      const valen = c.Dall.filter(([a]) => a.k === p.k).map(([, b]) => b.k);
      // fuera también lo que es un trozo de una respuesta buena (很好 dentro de 很好，谢谢): también valdría
      const dudosa = g => valen.some(v => v.includes(g.k) || g.k.includes(v));
      // y fuera lo que es respuesta de OTRO diálogo: «Me llamo Pablo» también contesta a «¿Cómo te llamas?»
      const respuestas = new Set(c.Dall.map(([, b]) => b.k));
      const otras = unico(barajar(c.Fall).filter(g => g.k !== p.k && !dudosa(g) && !respuestas.has(g.k)), g => g.k).slice(0, 2);
      if (otras.length < 2) return null;
      return { tipo: 'dialogo', f: r, p, audio, ops: barajar([r, ...otras]), ctx: c };
    },
    dialogoAudio(c) { return HACER.dialogo(c, true); },
    correcta(c) {
      const ts = c.T.length ? c.T : c.Tall;
      if (ts.length) {
        const x = azar(ts);
        return { tipo: 'correcta', f: x.f, ops: barajar([x.f, x.mala]), ctx: c };
      }
      // sin trampas escritas (9-dic): la frase con DOS fichas seguidas cambiadas de sitio; la
      // puntuación y la mayúscula se quedan donde estaban, para que no delaten cuál es la buena
      const f = c.frase(g => g.trozos.length >= 3);
      if (!f) return null;
      const pares = f.trozos.map((x, i) => i).filter(i => i >= 1 && i < f.trozos.length - 1 && f.trozos[i].k !== f.trozos[i + 1].k);
      if (!pares.length) return null;
      const i = azar(pares), tr = f.trozos.map(x => ({ ...x }));
      [tr[i].txt, tr[i + 1].txt, tr[i].k, tr[i + 1].k] = [f.trozos[i + 1].txt, f.trozos[i].txt, f.trozos[i + 1].k, f.trozos[i].k];
      const txt = tr.map(x => x.pre + x.txt + x.post).join(JL.separador);
      const mala = { ...f, trozos: tr, txt, k: f.k + '#mal' };
      return { tipo: 'correcta', f, ops: barajar([f, mala]), ctx: c };
    },
    palabra(c, w = null) {
      const ws = c.W.length ? c.W : c.Wall;
      w = w || azar(ws);
      if (!w) return null;
      // primero las del mismo nivel (aprendiendo vocales, las falsas son otras vocales), luego el resto del tema
      // 10-dic: ni dos opciones que se vean iguales («mañana» / «la mañana» sin artículo)
      const otras = unico([...barajar(c.Wall), ...barajar(JL.palabrasParecidas(w, c.l.tema))], JL.sonido)
        .filter(x => x.k !== w.k && x.trad !== w.trad && JL.sonido(x) !== JL.sonido(w)).slice(0, 3);
      if (otras.length < 3) return null;
      return { tipo: 'palabra', f: w, w, ops: barajar([w, ...otras]), ctx: c };
    },
    palabraFallo(c) {
      // las falladas y las marcadas con ⭐ en el resumen (una ⭐ pesa como dos fallos)
      const peso = w => (P.fallos[w.k] || 0) + (P.fav && P.fav[w.k] ? 2 : 0);
      const ws = [...c.Wall].sort((a, b) => peso(b) - peso(a));
      const top = ws.slice(0, 4).filter(w => peso(w));
      return HACER.palabra(c, top.length ? azar(top) : azar(ws));
    },
    // 19-dic: «dos veces seguidas ese juego con diferente orden: se deben meter palabras aprendidas
    // anteriormente, no las mismas 4 en dos juegos iguales». (21-dic: ahora TODAS las parejas llevan de antes.)
    // 21-dic (punto 4): cuántas, según el juego (cuantasParejas); siempre con palabras de juegos ANTERIORES
    // (los ~12 juegos de antes en el camino, las falladas primero). La 2ª vez en un juego, otras viejas.
    parejas(c, modo) {
      const ya = c.parejas || (c.parejas = []);
      const ref = c.l.nivel || c.l.pool[c.l.pool.length - 1];
      const n = cuantasParejas(ref);
      const enEste = new Set(c.W.map(w => w.k));
      const usadas = new Set(ya.flat().map(w => w.k));
      const i = ref && ref.orden ? ref.orden - 1 : 0;
      const antes = unico([...c.Wall, ...EN_ORDEN.slice(Math.max(0, i - 12), i).flatMap(nv => nv.palabras || [])]
        .filter(w => !enEste.has(w.k)), w => w.k);
      const fallo = w => (P.fallos[w.k] ? 1 : 0) + (usadas.has(w.k) ? -2 : 0);
      const viejas = barajar(antes).sort((a, b) => fallo(b) - fallo(a));
      // las nuevas que aún no salieron en otras parejas de este juego, primero
      const nuevas = barajar(unico(c.W.length >= 3 ? c.W : c.Wall, w => w.k)).sort((a, b) => usadas.has(a.k) - usadas.has(b.k));
      const nv = Math.max(0, Math.min(nuevas.length, n - Math.min(viejas.length, viejasMin(n))));
      const grupo = unico(unico([...nuevas.slice(0, nv), ...viejas, ...nuevas.slice(nv)], w => w.trad), JL.sonido).slice(0, n);
      if (grupo.length < 3) return null;
      // la 2ª vez en un juego no puede ser el mismo cuadro con otro orden
      const huella = g => g.map(w => w.k).sort().join('+');
      if (ya.some(g => huella(g) === huella(grupo))) return null;
      ya.push(grupo);
      return { tipo: 'parejas', modo, f: grupo[0], grupo: barajar(grupo), ctx: c };
    },
    parejasSig(c) { return HACER.parejas(c, 'sig'); },
    parejasOido(c) { return HACER.parejas(c, 'oido'); },
    habla(c) {
      const f = c.frase(g => JL.sePuedeDecir(g));
      return f && { tipo: 'habla', f, ctx: c };
    },
    // ---- escribir con un teclado pequeño (9-dic): la palabra que falta, oída (modo oido) o traducida (trad)
    escribe(c, modo = 'oido') {
      const f = c.frase(g => g.trozos.some(tecleable));
      if (!f) return null;
      const idx = f.trozos.map((x, i) => i).filter(i => tecleable(f.trozos[i]));
      const nuevas = idx.filter(i => c.nuevas.has(kDe(f.trozos[i])));
      const i = azar(nuevas.length ? nuevas : idx), x = f.trozos[i];
      return { tipo: 'teclea', modo, f, i, resp: JL.teclear(x), pista: JL.pistaHueco(x), ctx: c };
    },
    completaTrad(c) { return HACER.escribe(c, 'trad'); },
    // la palabra sola: se ve lo que significa y se escribe (en el chino, el pinyin del hanzi que se ve)
    tecleaPalabra(c) {
      const ws = (c.W.length ? c.W : c.Wall).filter(w => tecleable(JL.trozosDePalabra(w)[0]));
      const w = azar(ws);
      if (!w) return null;
      const x = JL.trozosDePalabra(w)[0];
      return { tipo: 'teclea', modo: 'palabra', w, resp: JL.teclear(x), pista: JL.pistaHueco(x), ctx: c };
    },
    // 13-dic (AUDITORÍA, prioridad alta 4; capturas de HelloChinese del 11-dic): se ve la frase en chino y se
    // escribe ENTERA en castellano, un hueco por palabra, con el teclado pequeño. Frases de 2 a 6 palabras.
    escribeFrase(c) {
      // 13-dic, «quiero que construya más palabras por frase» → también en el A1, hasta 6
      // primero una frase de verdad (3-15 palabras; el autor 13-dic: con la «y», «hasta 14 o 15»); las de 2
      // («buenos días») solo si el juego no tiene otra. Una frase con «y» solo está en los juegos que ya la
      // enseñaron (autoNiveles la pone en el último juego cuyas palabras usa), así que no hace falta mirar más.
      const entre = (a, b) => g => { const ps = palabrasFrase(g); return ps && ps.length >= a && ps.length <= b; };
      const f = c.frase(entre(3, 15)) || c.frase(entre(2, 2));
      return f && { tipo: 'escribeFrase', f, palabras: palabrasFrase(f), ctx: c };
    },
    // 13-dic (prioridad alta 5): hablar SIN ver el texto: oírla y repetirla de memoria, o verla en chino
    // y decirla en castellano. El texto aparece después, o con «ver la frase» si se atasca.
    hablaOido(c) {
      const f = c.frase(g => JL.sePuedeDecir(g) && g.trozos.length >= 2);
      return f && { tipo: 'habla', modo: 'oido', f, ctx: c };
    },
    hablaTrad(c) {
      const f = c.frase(g => JL.sePuedeDecir(g) && g.trozos.length >= 2 && g.trozos.length <= 6);
      return f && { tipo: 'habla', modo: 'trad', f, ctx: c };
    },
    // 🔵🌸 13-dic «¿el o la?»: el género, el error más terco de una china (el chino no lo
    // tiene). En los juegos la palabra va sin artículo (10-dic), así que aquí se elige: dos botones, el o la
    // (los o las si es plural). Solo con nombres que el curso escribe con su artículo.
    genero(c) {
      const conArt = ws => ws.filter(w => MOTOR.conArticulo(w.k));
      const w = azar(conArt(c.W).length ? conArt(c.W) : conArt(c.Wall));
      if (!w) return null;
      const art = w.k.split(' ')[0];
      const ops = MOTOR.articulos(art);
      return { tipo: 'genero', w, art, ops, buena: art, clave: 'genero·' + w.k,
        solucion: `${art} ${w.txt}`, solucionZh: w.trad, ctx: c };
    },
    conjuga(c) { return typeof CONJUGA !== 'undefined' ? CONJUGA.ejercicio(c) : null; },
    cualVa(c) { return typeof CUAL_VA !== 'undefined' ? CUAL_VA.ejercicio(c) : null; },
    // 👂 15-dic «¿Cuál has oído?»: pares mínimos (ship / sheep, light / right…), pares-oido.js
    parOido(c) { return typeof PARES_OIDO !== 'undefined' ? PARES_OIDO.ejercicio(c) : null; },
    // escucha y responde la pregunta (solo donde niveles.js trae «preguntas»; si no, «elige lo que significa»)
    pregunta(c) {
      const ps = c.Q.length ? c.Q : c.Qall;
      if (!ps.length) return HACER.deQue(c) || HACER.oirTrad(c);
      const q = azar(ps);
      return { tipo: 'pregunta', f: q.f, q: q.q, buena: q.ops[0], ops: barajar(q.ops), ctx: c };
    },
  };
  // las palabras que hay que escribir en «Escribe la frase entera»: todas las de la frase, sin signos.
  // null si alguna no se puede teclear (cifras, nombres largos…) o la frase es demasiado larga
  function palabrasFrase(f) {
    if (!f || !f.txt) return null;
    const ps = Lengua.limpiar(f.txt).toLowerCase().match(MOTOR.idioma === 'en' ? /[\p{L}']+/gu : /[\p{L}]+/gu) || [];   // en inglés «I'm» es una palabra
    if (!ps.length || ps.some(p => p.length > 12) || ps.join('').length > 80 || /\d/.test(f.txt)) return null;
    return ps;
  }
  // se puede escribir: una palabra del curso (no un nombre), corta y solo con letras
  function tecleable(x) {
    const r = JL.teclear(x);
    return !!JL.palabra(x.k) && !!r && r.length <= 12 && /^[\p{L} ']+$/u.test(r);
  }
  // 13-dic: las tildes (á é í ó ú ü) solo cuentan si el curso ya las ha explicado (JL.exigeTildes);
  // la ñ no se toca: es otra letra, no una tilde
  const sinTilde = s => s.replace(/[áàâä]/g, 'a').replace(/[éèêë]/g, 'e').replace(/[íìîï]/g, 'i')
    .replace(/[óòôö]/g, 'o').replace(/[úùûü]/g, 'u');
  const exige = tema => (JL.exigeTildes ? JL.exigeTildes(tema) : true);
  // 19-dic: los espacios no cuentan («buenosdias» = «buenos dias»): la tecla ␣ es fácil de no ver
  const normaTecla = (s, tema) => {
    const n = s.normalize('NFC').toLowerCase().replace(/\s+/g, '');
    return exige(tema) ? n : sinTilde(n);
  };
  // El teclado pequeño, como el de HelloChinese: las letras de la respuesta + 3-4 falsas, en orden.
  // Por cada letra con tilde o tono, una «hermana» con otra (è → é / e), para fijarse en ella.
  // 19-dic: «aunque la tilde no sea un requisito, que no esté mal escrita la palabra: cuando haya
  // palabras con tilde, que aparezca para elegirla». Si la tilde aún no se exige, el teclado trae la letra
  // CON tilde de la respuesta y también la de sin tilde (valen las dos); las falsas, sin tilde.
  function teclas(resp, tema) {
    const conTilde = exige(tema);
    resp = resp.toLowerCase();
    const base = c => c.normalize('NFD').replace(/[̀-ͯ]/g, '');
    const deResp = [...new Set([...resp].filter(c => c !== ' '))];
    const letras = conTilde ? deResp : [...new Set([...deResp, ...deResp.map(sinTilde)])];
    const pool = [...JL.letras].filter(c => !letras.includes(c) && (conTilde || sinTilde(c) === c));
    const hermanas = !conTilde ? [] : letras.filter(c => base(c) !== c || pool.some(p => p !== c && base(p) === c))
      .map(c => azar(pool.filter(p => base(p) === base(c)))).filter(Boolean);
    const extra = [...new Set([...barajar(hermanas).slice(0, 2), ...barajar(pool)])].slice(0, 4);
    const ks = [...letras, ...extra].sort((a, b) => a.localeCompare(b, 'es'));
    return resp.includes(' ') ? [...ks, ' '] : ks;
  }

  // ---------------------------------------------------------------- jugar
  function jugar(l, k, salto = false) {
    // 26-dic: solo al aprenderlas; en los juegos de después, y al repetir este, ya no son nuevas
    NUEVAS = new Set((l.tipo === 'aprender' && !salto && !P.hechas[l.id] && (k === 0 || l.niveles) && l.nivel && l.nivel.nuevas) || []);
    const S = { l, k, salto, cola: armar(l), hechos: 0, combo: 0, intentos: 0, aciertos: 0, xp: 0, t0: Date.now() };
    DEV.S = S;
    siguiente(S);
  }

  // 22-dic (el autor eligió la A de la muestra): el caminito. Una baldosa por ejercicio, el gatito encima de la
  // que toca y el regalo al final. `marcas` = lo hecho: [1, 0, 1…] (1 bien, 0 mal) o solo cuántas van.
  // Lo fallado vuelve al final, así que añade una baldosa: el gatito nunca anda hacia atrás.
  let SITIO = 0;   // dónde estaba el gatito, en %: la pantalla se repinta entera y así salta desde allí
  function pasosHtml(marcas, total, combo) {
    let ms = Array.isArray(marcas) ? marcas : Array(marcas).fill(1);
    let n = Math.max(1, total);
    if (n > 40) { ms = Array(Math.round(ms.length / n * 24)).fill(1); n = 24; }   // un repaso muy largo: 24 baldosas
    const fin = ms.length >= n, a = fin ? 100 : (ms.length + .5) / n * 100;
    const de = ms.length && SITIO <= a ? SITIO : a;
    SITIO = a;
    return `<div class="jg-baldosas">${Array.from({ length: n }, (_, i) => `<i class="${i >= ms.length ? '' : ms[i] ? 'b' : 'm'}"></i>`).join('')}</div>
      ${combo >= 3 ? `<div class="jg-combo ${combo >= 6 ? 'rojo' : ''} ${a < 50 ? 'der' : ''}">🔥 <span class="larga">${t('combo', combo)}</span><b class="corta">${combo}</b></div>` : ''}
      <div class="jg-anda ${de !== a ? 'salta' : ''} ${fin ? 'llega' : ''}" style="--de:${de.toFixed(2)}%;--a:${a.toFixed(2)}%">${JL.avatar}</div>`;
  }
  // 22-dic: «cuando acaba el gatito algo debería de pasar con el regalo, que se abra». Dibujado y con tapa
  // (un emoji no se puede abrir): tiembla, salta la tapa, sale una sorpresa distinta cada vez y vuela confeti.
  const SORPRESAS = ['🍰', '🎈', '🌸', '🦋', '🍓', '🧸', '🍭', '🌈', '🍦', '🎀', '🌻', '🍩', '🍒', '🐥'];
  const REGALO = `<svg viewBox="0 0 60 62" aria-hidden="true">
    <ellipse cx="30" cy="27" rx="21" ry="4" fill="#a8431c"/>
    <path d="M8 27 h44 v29 a5 5 0 0 1 -5 5 h-34 a5 5 0 0 1 -5 -5 z" fill="#FFC933"/><path d="M40 27 h12 v29 a5 5 0 0 1 -5 5 h-7 z" fill="#F5AE1E"/>
    <rect x="25" y="27" width="10" height="34" fill="#E0315C"/>
    <g class="tapa"><rect x="4" y="16" width="52" height="12" rx="4" fill="#FFD75E"/><rect x="4" y="24" width="52" height="4" rx="2" fill="#F5AE1E"/>
      <rect x="25" y="16" width="10" height="12" fill="#C9224C"/>
      <path d="M30 16 C16 17 10 9 16 4 C22 0 29 7 30 16 Z M30 16 C44 17 50 9 44 4 C38 0 31 7 30 16 Z" fill="#F0476F" stroke="#C9224C" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="30" cy="14" r="4.2" fill="#C9224C"/></g></svg>`;
  const TINTAS = ['#ff6b9d', '#ffd43b', '#63e6be', '#9775fa', '#4dabf7', '#ff922b'];
  const regaloHtml = () => `<span class="jg-regalo" data-dib="no"><span class="sorpresa">${EMO.html ? EMO.html(azar(SORPRESAS)) : azar(SORPRESAS)}</span>${REGALO}${
    Array.from({ length: 12 }, (_, i) => { const a = Math.PI * (1.08 + .84 * i / 11), r = i % 2 ? 62 : 44;   // en abanico, hacia arriba
      return `<i class="papelito" style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r)}px;--v:${i % 2 ? 260 : -200}deg;background:${TINTAS[i % 6]}"></i>`; }).join('')}</span>`;
  // al acabar: si el gatito aún no ha llegado (la guía, las conversaciones…), llega ahora; y se espera a que el regalo
  // se abra antes de pasar a lo siguiente. Quien tenga prisa, con otro clic pasa ya.
  const DURA = 1900;
  let ABIERTO = 0;
  const abrirRegalo = () => { $('.jg-regalo').classList.add('abre'); ABIERTO = Date.now(); };
  function llegar(luego) {
    const c = $('.jg-pasos'), r = $('.jg-regalo');
    if (!c || !r) return luego();
    if (!r.classList.contains('abre')) {
      const n = c.querySelectorAll('.jg-baldosas i').length;
      c.innerHTML = pasosHtml(n, n);
      abrirRegalo();
    }
    const falta = DURA - (Date.now() - ABIERTO);
    if (falta <= 0) return luego();
    let ido = false;
    const ya = () => { if (ido) return; ido = true; luego(); };
    $$('.primario, #salir').forEach(b => (b.onclick = ya));
    setTimeout(ya, falta);
  }
  function barra(marcas, total, combo = 0, regalo = true) {   // sin regalo: las fichas de antes de jugar
    return `<div class="jg-barra"><button class="salir" id="salir" aria-label="退出"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
      <div class="jg-pasos">${pasosHtml(marcas, total, combo)}</div>${regalo ? regaloHtml() : ''}</div>`;
  }
  // al comprobar: la baldosa se pinta y el gatito salta ya, sin esperar a «继续» (en el último, hasta el regalo)
  function andar(S, ok, vuelve) {
    S.marcas = [...(S.marcas || []), ok ? 1 : 0];
    const c = $('.jg-pasos'), total = S.marcas.length + S.cola.length + (vuelve ? 1 : 0);
    if (!c) return;
    c.innerHTML = pasosHtml(S.marcas, total, S.combo);
    if (S.marcas.length >= total) abrirRegalo();
  }
  function activarSalida() { $('#salir').onclick = () => { speechSynthesis.cancel(); inicio(); }; }

  // 26-dic: «no puede aparecer palabra nueva si llevo más ejercicios en ese juego y ha aparecido esa palabra como
  // 6 veces». El morado, solo en el PRIMER ejercicio en que sale la palabra: sola, en una pareja o en una frase
  const clavesDe = ej => [ej.w, ...(ej.grupo || [])].filter(Boolean).map(w => w.k)
    .concat([ej.f, ej.p].flatMap(f => (f && f.trozos ? f.trozos.map(kDe) : [])));

  function siguiente(S) {
    if (!S.cola.length) return llegar(() => final(S));
    if (DEV.S === S && DEV.ej && S.hubo) clavesDe(DEV.ej).forEach(x => NUEVAS.delete(x));   // lo del ejercicio de antes ya no es nuevo
    S.hubo = true;
    const ej = S.cola.shift();
    DEV.ej = ej;
    if (typeof Voz !== 'undefined' && Voz.callar) Voz.callar();   // 19-dic: nada de la pantalla anterior
    PUSO = null; BUENA = null;
    const marcas = S.marcas || (S.marcas = []);
    pantalla(`
      ${barra(marcas, marcas.length + S.cola.length + 1, S.combo)}
      ${ej.repetido ? `<p class="jg-error-ant">${t('errorAnt')}</p>` : ''}
      <div id="jgEj" class="jg-ej"></div>
      <div id="jgPie"></div>`);
    activarSalida();
    const el = $('#jgEj');
    const fin = (ok, { cuenta = true, reintentar = true } = {}) => responder(S, ej, ok, { cuenta, reintentar });
    PINTAR[ej.tipo](ej, el, fin);
    const dibujo = SIN_BOLA.includes(ej.tipo) ? null : dibujoDe(ej);
    // 19-dic: + el botón «💡 语法» de la frase (explica.js); como vestir y leyenda, no hace nada si ya está
    const adornar = () => { vestir(el, dibujo); oirSiempre(ej, el); leyenda(el); if (typeof Explica !== 'undefined') Explica.poner(ej, el); requestAnimationFrame(() => encajar(el, ej)); };
    adornar();
    // 11-dic (3ª): «desaparece al responder, tiene que seguir ahí». Completa, monta y teclea se repintan
    // enteros a cada ficha (el.innerHTML = …) y se llevaban el gatito y el dibujo: si faltan, se vuelven a poner.
    // (vestir y leyenda no hacen nada si ya están, así que su propio cambio no vuelve a disparar nada)
    new MutationObserver(adornar).observe(el, { childList: true });
    el.addEventListener('load', () => encajar(el, ej), true);   // cada imagen, al llegar: antes no se sabe lo que ocupa
  }

  // 11-dic: debajo de la frase, la leyenda fija: qué es el morado y que cualquier palabra se puede tocar
  // (11-dic, 2ª: «no se ve la leyenda en todas»: vale cualquier palabra que abra su ficha, es decir, que no
  // esté dentro de un botón —las de las opciones no la abren—, aunque sea de una línea con huecos)
  function leyenda(raiz) {
    const tocables = [...raiz.querySelectorAll('.jg-tw')].filter(x => !x.closest('button'));
    if (!tocables.length || raiz.querySelector('.jg-leyenda')) return;
    const tw = tocables[0];
    const p = document.createElement('p');
    p.className = 'jg-leyenda';
    p.innerHTML = t(tocables.some(x => x.classList.contains('nueva')) ? 'leyendaNueva' : 'leyendaToca');
    // en el diálogo, debajo de las dos burbujas: dentro de la suya aplastaba la frase (26-dic)
    const bloque = tw.closest('.jg-chat') || tw.closest('.jg-enunciado, .jg-linea') || tw.closest('.jg-frase');
    bloque.after(p);
  }

  // 11-dic (estilo plastilina): «que las respuestas tengan imágenes; y la pregunta, en caso de que
  // las respuestas no la tengan, podría llevarla». El gatito da la consigna en un bocadillo y, a la derecha,
  // una bola con el dibujo de lo que se pregunta.
  // Sin bola: donde el dibujo ya está en las respuestas (emoji, parejas), donde lo regalaría (¿de qué habla?
  // = el tema) o donde ya hay escena.
  // 19-dic: ni en el diálogo: su dibujo es el de la RESPUESTA (🌅 = «Buenos días») y la regalaba
  // 21-dic (punto 6): un dibujo puede llevar VARIOS emojis (1️⃣2️⃣ doce, 🐱💤 «El gato duerme»). Se cuentan como
  // los ve el ojo (grafemas: 1️⃣ o 👨‍👩‍👧 son UNO) y con 2, 3 o 4 se encoge el tamaño para que quepan.
  const SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(MOTOR.idioma, { granularity: 'grapheme' }) : null;
  const nDib = s => (SEG ? [...SEG.segment(String(s || ''))].length : 1);
  const claseN = s => { if (/^<img/.test(s || '')) { const n = s.split('<img').length - 1, mas = /class="mas"/.test(s); return ' foto' + (n > 1 ? ' dos' : '') + (mas ? ' mas' : '') + (n + mas > 1 ? ` c${n + mas}` : ''); } const n = nDib(s); return n > 1 ? ` n${Math.min(n, 4)}` : ''; };
  // frases dibujadas (dibujos-mas.js): solo las CORTAS, de 4 palabras como mucho; una larga se queda en texto
  const FRASE_CORTA = 4;
  const cuantasPalabras = t => String(t).replace(/[¡!¿?.,;:«»"]/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  const dibujoFrase = f => { const d = f && (window.FRASES_DIBUJO || {})[f.txt]; return d && cuantasPalabras(f.txt) <= FRASE_CORTA ? d : null; };
  // 26-dic: «¿por qué la imagen de buenas tardes es una en un sitio y otra en otro?». La frase que ES una palabra del
  // curso («¡Buenas tardes!») lleva el dibujo de la palabra, no otro; y las que dicen lo mismo con más letras («Tengo hambre»,
  // «El gato duerme»), el de las palabras que apunta FRASES_PALABRA (dibujos-mas.js). Sin todos, null: el dibujo de la frase
  const dibujoPalabras = (f, dib) => {
    const partes = ((window.FRASES_PALABRA || {})[f.txt] || f.txt.replace(/[¡!¿?.]/g, '').trim().toLowerCase()).split('+');
    const extra = partes.length > 1 && !/\p{L}/u.test(partes[partes.length - 1]) ? partes.pop() : '';
    const ds = partes.map(k => { const w = JL.palabra(k); return w && dib(w); });
    if (!ds.every(Boolean) || ((ds.length > 1 || extra) && !ds.every(d => /^<img/.test(d)))) return null;
    return ds.join('') + (extra ? `<b class="mas">${extra}</b>` : '');
  };
  const SIN_BOLA = ['emoji', 'parejas', 'deQue', 'escena', 'conjuga', 'cualVa', 'parOido', 'dialogo'];
  // el dibujo: el de la palabra, o el de la primera palabra de la frase que lo tenga, o el icono del tema
  function dibujoDe(ej) {
    const dib = JL.dibujoPregunta || JL.dibujo || JL.emoji;
    if (!dib) return null;
    if (ej.w) return dib(ej.w) || null;
    // 19-dic: «no se puede elegir una frase solo con un emoticono». Una frase no lleva el dibujo de
    // una de sus palabras («gracias, buenas tardes» y «gracias, adiós» salían las dos con 🙏): solo la que es
    // UNA palabra o expresión del curso («¡Buenos días!»)
    if (ej.f && ej.f.trozos) {
      const dp = dibujoPalabras(ej.f, dib);
      if (dp) return dp;
      const df = dibujoFrase(ej.f);   // 21-dic: la frase corta dibujada entera (🐱💤)
      if (df) return df;
      const ks = unico(ej.f.trozos.map(kDe), k => k);
      const p = ks.length === 1 ? JL.palabra(ks[0], ej.ctx && ej.ctx.l.tema) : null;
      return (p && dib(p)) || null;
    }
    return (ej.ctx && ej.ctx.l.tema.icono) || null;
  }
  // 19-dic: «no puedo reescuchar la frase si quiero, debería de poder». Donde la pantalla no trae
  // su 🔊, va uno junto a la consigna. No en los que el sonido diría la respuesta (¿el o la?, conjugar,
  // ¿cuál va?) ni en los que ya suenan al tocar cada opción (parejas, elige la palabra).
  const SIN_OIR = ['genero', 'conjuga', 'cualVa', 'parejas', 'palabra', 'deQue', 'habla'];
  function oirSiempre(ej, el) {
    if (SIN_OIR.includes(ej.tipo) || el.querySelector('#jgOir, .jg-audio, .jg-ex-oir')) return;
    const f = ej.f && ej.f.trozos ? ej.f : null, w = ej.w;
    const fila = el.querySelector('.jg-con-fila');
    if ((!f && !w) || !fila) return;
    fila.insertAdjacentHTML('beforeend', `<button class="jg-v-oir jg-ex-oir" title="🔊">🔊</button>`);
    fila.querySelector('.jg-ex-oir').onclick = () => (f ? JL.oir(f) : JL.decir(w));
  }
  function vestir(raiz, dibujo) {
    const c = raiz.querySelector('.jg-consigna, .consigna');   // .consigna: el de hablar (viene de app.js)
    if (!c || c.closest('.jg-con-fila')) return;
    const fila = document.createElement('div');
    fila.className = 'jg-con-fila';
    c.before(fila);
    if (JL.mascota) fila.insertAdjacentHTML('beforeend', `<div class="jg-con-gato">${JL.mascota}</div>`);
    fila.append(c);
    if (!dibujo) return;
    // 11-dic (2ª): «esos iconos son muy pequeños así. Quiero que llenen el espacio de en medio, como una
    // tarjeta en medio, arriba de las letras de donde se escogen las respuestas. Que destaque más»
    // 24-dic: al repintar la hoja (completa, monta) vuelve LA MISMA lámina: ni se pide otra vez la imagen ni da otro salto
    const lamina = raiz.laminaPuesta || document.createElement('div');
    if (raiz.laminaPuesta) lamina.classList.add('quieta');
    else {
      lamina.className = 'jg-lamina' + claseN(dibujo);
      lamina.innerHTML = `<span>${dibujo}</span>`;
      raiz.laminaPuesta = lamina;
      raiz.classList.toggle('con-foto', lamina.classList.contains('foto'));   // para el css (un Safari antiguo no sabe «:has»)
    }
    const respuestas = raiz.querySelector('.jg-ops, .jg-banco, .jg-teclado, .tarjeta');
    if (respuestas) respuestas.before(lamina); else fila.after(lamina);
  }
  // 24-dic: la imagen sale grande y encoge LO JUSTO para que la pantalla quepa sin bajar (frases largas, portátiles
  // bajitos). Se mide justo antes de pintar, con todo ya en su sitio; y solo encoge: si no, bailaría al ir poniendo fichas
  const FOTO_MIN = 84;
  function encajarFoto(raiz) {
    const f = raiz.querySelector('.jg-lamina.foto, .jg-bola.foto');
    if (f) requestAnimationFrame(() => {
      const sobra = document.documentElement.scrollHeight - innerHeight;
      if (getComputedStyle(f).position === 'absolute' || getComputedStyle(f.parentElement).display === 'grid') return;   // en el ordenador va a un lado: no quita alto
      if (sobra > 0 && f.offsetHeight > FOTO_MIN) {
        const alto = Math.max(FOTO_MIN, f.offsetHeight - sobra);
        f.style.height = `${alto}px`; f.style.width = `${alto * (f.classList.contains('c3') ? 3 : f.classList.contains('c2') ? 2 : 1)}px`;   // dos o tres juntas: así de ancho
      }
    });
  }
  // 25-dic: que el botón de comprobar se vea SIEMPRE, sin bajar. Si el ejercicio no cabe, se aprieta LO JUSTO: primero
  // el aire de entre las piezas y, solo si no basta, el tamaño de las teclas, las fichas y los dibujos (css/encajar.css).
  // hoja.prieto va de 0 (como siempre) a 2 (lo más apretado) y en un mismo ejercicio solo sube: si no, bailaría con cada ficha.
  // (se llama justo antes de pintar, no antes: los emojis los agranda dibujos-grandes.js un momento después y también ocupan)
  function encajar(hoja, ej = {}) {
    if (!hoja.isConnected || ($('#jgPie') && $('#jgPie').firstChild)) return;   // si ya ha contestado, se queda como está
    const app = hoja.parentElement, sobra = () => document.documentElement.scrollHeight > innerHeight;
    const pon = x => {
      hoja.prieto = x;
      app.classList.toggle('prieto', x > 0);
      app.style.setProperty('--aire', Math.min(x, 1));
      app.style.setProperty('--talla', Math.max(x - 1, 0));
    };
    const ajusta = () => {
      pon(hoja.prieto || 0);
      if (!sobra()) return;
      let no = hoja.prieto, cabe = 2;
      pon(cabe);
      if (!sobra()) for (let i = 0; i < 6; i++) { const medio = (no + cabe) / 2; pon(medio); if (sobra()) no = medio; else cabe = medio; }
      pon(cabe);
    };
    // la primera vez se mide también con la frase ya montada: así, al ir poniendo fichas, no se mueve nada
    if (hoja.prieto === undefined && ej.montada) { ej.montada(true); ajusta(); ej.montada(false); }
    ajusta();
  }
  // si cambia el tamaño de la ventana, se mide otra vez desde cero (con las fichas que ya haya puesto)
  const encajarHoja = de0 => { const hoja = $('.jg-ej, .jg-cv'); if (hoja) { if (de0) hoja.prieto = 0; encajar(hoja); } };
  const encajarLuego = () => requestAnimationFrame(() => encajarHoja());   // conversaciones y examen de las historias
  addEventListener('resize', () => encajarHoja(true));

  function responder(S, ej, ok, { cuenta, reintentar }) {
    if (cuenta && !ej.repetido) { S.intentos++; if (ok) { S.aciertos++; S.xp += 2; } }
    if (cuenta) S.combo = ok ? S.combo + 1 : 0;
    andar(S, ok, !ok && reintentar);
    if (!ok) contarFallo(ej);
    if (cuenta) apuntarDominio(S, ej, ok);
    if (cuenta) apuntarRepaso(S, ej, ok);
    // solo es frase si tiene trozos: «palabra» y «emoji» guardan en f la PALABRA (11-dic: «Elige el dibujo»
    // se quedaba parado al comprobar, porque pintaba la palabra como si fuera frase y se rompía)
    const f = ej.tipo === 'parejas' || !(ej.f && ej.f.trozos) ? null : ej.f;
    // 19-dic: «si hay fallo, que ponga que lo ha puesto mal: se vea la frase que ha puesto, y la
    // buena, nada más». Arriba lo suyo tachado; debajo, la buena (sin traducción ni nada más)
    // (si eligió entre opciones, la buena es la opción buena: así las dos van en la misma lengua)
    const buenaHtml = BUENA || (f ? fraseHtml(f, { tocar: true }) : ej.w ? JL.palabraGrande(ej.w) : ej.solucion || '');
    if (!ok && PUSO && buenaHtml) {
      $('#jgPie').innerHTML = `<div class="jg-velo"></div>
        <div class="jg-veredicto mal">
          <div class="jg-v-cab"><b>${t('malPuesto')}</b>
            ${f || ej.w ? `<button class="jg-v-oir" id="jgReoir" title="🔊">🔊</button>` : ''}</div>
          <div class="jg-v-et">${t('tuRespuesta')}</div>
          <div class="jg-v-frase jg-v-mia" translate="no">${esc(PUSO)}</div>
          <div class="jg-v-et">${t('correctaEra')}</div>
          <div class="jg-v-frase" ${f || ej.w ? '' : 'translate="no"'}>${buenaHtml}</div>
          <button class="primario" id="jgSeguir">${t('continuar')}</button>
        </div>`;
    } else
    // el resultado sale POR ENCIMA y el resto se apaga en gris (8-dic: «se montan las tarjetas con el ok»)
    $('#jgPie').innerHTML = `<div class="jg-velo"></div>
      <div class="jg-veredicto ${ok ? 'bien' : 'mal'}">
        <div class="jg-v-cab"><b>${ok ? azar(JL.ELOGIOS) : t('correctaEra')}</b>
          ${f || ej.w ? `<button class="jg-v-oir" id="jgReoir" title="🔊">🔊</button>` : ''}</div>
        ${f ? `<div class="jg-v-frase">${fraseHtml(f, { tocar: true })}</div><div class="jg-trad">${JL.tradFrase(f)}</div>`
            : ej.w ? `<div class="jg-v-frase">${JL.palabraGrande(ej.w)}</div><div class="jg-trad">${JL.tradPalabra(ej.w)}</div>`
            : ej.solucion ? `<div class="jg-v-frase" translate="no">${ej.solucion}</div>${ej.solucionZh ? `<div class="jg-trad">${ej.solucionZh}</div>` : ''}` : ''}
        <button class="primario" id="jgSeguir">${t('continuar')}</button>
      </div>`;
    if ($('#jgReoir')) $('#jgReoir').onclick = () => (f ? JL.oir(f) : JL.decir(ej.w));
    const boton = $('#jgSeguir');
    boton.focus();
    boton.onclick = () => {
      if (ok) S.hechos++;
      else if (reintentar) { ej.repetido = true; S.cola.push(ej); }
      else S.hechos++;
      if (ok && cuenta && S.combo === 10) return pantallaCombo(() => siguiente(S));
      siguiente(S);
    };
  }

  function contarFallo(ej) {
    datos();
    const tema = ej.ctx.l.tema;
    const ks = ej.w ? [ej.w.k] : ej.f && ej.f.trozos ? unico(ej.f.trozos.map(kDe), k => k) : [];
    ks.filter(k => ej.ctx.l.mixto || JL.esDelTema(k, tema)).forEach(k => (P.fallos[k] = (P.fallos[k] || 0) + 1));
  }

  // dominio de cada palabra (aciertos / veces), para el % del resumen; y las que salieron en este juego
  function apuntarDominio(S, ej, ok) {
    P.dom = P.dom || {};
    S.vistas = S.vistas || new Set();
    const ks = ej.w ? [ej.w.k] : ej.grupo ? ej.grupo.map(w => w.k) : ej.f && ej.f.trozos ? unico(ej.f.trozos.map(kDe), k => k) : [];
    ks.filter(k => JL.palabra(k)).forEach(k => {
      const d = P.dom[k] || (P.dom[k] = { ok: 0, n: 0 });
      d.n++; if (ok) d.ok++;
      S.vistas.add(k);
    });
  }

  // 13-dic: el repaso espaciado (P.srs, el botón 🔁 复习) también repasa FRASES, y lo
  // fallado en un juego vuelve antes. Antes solo entraban las palabras de «Aprender», y fallar en un juego
  // no cambiaba nada del repaso. Las frases del juego son copias (juego-curso.js las rehace con sus fichas):
  // se encuentran por su texto normalizado en FRASES, que es donde vive el id que usa el repaso.
  let ID_FRASE = null;
  const idDeFrase = f => {
    if (!ID_FRASE) {
      ID_FRASE = new Map();
      (typeof FRASES !== 'undefined' ? FRASES : []).forEach(x => { if (!x.palabra) ID_FRASE.set(Lengua.norm(x.txt), x.id); });
    }
    return ID_FRASE.get(f.k || Lengua.norm(f.txt)) || null;
  };
  // durante el juego: qué frases y palabras salieron, y si alguna vez se fallaron (un fallo pesa más que un acierto)
  function apuntarRepaso(S, ej, ok) {
    S.repaso = S.repaso || {};
    let id = null;
    if (ej.w && ej.w.id) id = ej.w.id;
    else if (ej.f && ej.f.trozos && ej.f.trozos.length >= 3) id = idDeFrase(ej.f);   // frases de verdad, no «¡Hola!»
    if (id) S.repaso[id] = S.repaso[id] !== false && ok;
  }
  // al acabar el juego: las frases nuevas entran en el repaso (mañana); lo fallado vuelve mañana.
  // Las palabras siguen entrando como antes (al terminar «Aprender»): aquí solo se adelanta su repaso si se fallan.
  // 21-dic: la simulación de 180 días vio que el repaso se atascaba desde el 3.er mes
  // (626 cosas atrasadas al día). Tres cambios, los tres aquí:
  //   · un fallo BAJA UNA CAJA (antes: vuelta a la 0, perdiendo todo lo ganado) y vuelve mañana
  //   · ACERTAR en una partida normal algo que ya tocaba repasar cuenta como repaso hecho (sube de caja)
  //   · FRENO: con más de REPASO_FRENO pendientes, las frases nuevas no entran (las palabras sí, al Aprender)
  const REPASO_FRENO = 60;
  const bajaCaja = s => { s.caja = Math.max(0, s.caja - 1); s.vence = enDias(INTERVALOS[0]); };
  const subeCaja = s => { s.caja = Math.min(s.caja + 1, INTERVALOS.length - 1); s.vence = enDias(INTERVALOS[s.caja]); };
  function pasarAlRepaso(S) {
    if (!S.repaso || typeof INTERVALOS === 'undefined') return;
    const hoyEs = hoy();
    const enRepaso = (S.l && S.l.repasoSrs) || new Set();   // esas las mueve finalSuelto: aquí no, o contarían doble
    let pend = Object.values(P.srs).filter(s => s.vence <= hoyEs).length;
    Object.entries(S.repaso).forEach(([id, ok]) => {
      if (enRepaso.has(id)) return;
      const s = P.srs[id];
      if (s) { if (!ok) bajaCaja(s); else if (s.vence <= hoyEs) { subeCaja(s); pend--; } }
      else if (!/p-\d+$/.test(id) && pend < REPASO_FRENO) { P.srs[id] = { caja: 0, vence: enDias(INTERVALOS[0]) }; }
    });
  }

  // 10-dic «Esto es lo que acabas de repasar»: lo que salió en el juego, con su % de dominio,
  // 🔊 y ⭐ (las ⭐ vuelven más en la Parada)
  function resumen(S) {
    P.fav = P.fav || {};
    const ws = [...(S.vistas || [])].map(k => JL.palabra(k)).filter(Boolean).slice(0, 16);
    if (!ws.length) return inicio();
    const nv = S.l.nivel;
    const gram = nv && nv.gram ? nv.gram.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '';
    const pct = k => { const d = P.dom && P.dom[k]; return d && d.n ? Math.round(100 * d.ok / d.n) : 100; };
    pantalla(`
      <div class="jg-resumen">
        <div class="jg-res-ok">✓</div>
        <h2>${t('buenTrabajo')}</h2>
        <p>${t('loRepasado')}</p>
        ${gram ? `<div class="jg-res-carta gram"><div class="jg-res-pal">📖 <span>${esc(gram.length > 70 ? gram.slice(0, 70) + '…' : gram)}</span></div></div>` : ''}
        ${ws.map(w => `<div class="jg-res-carta"><span class="jg-res-pct">${pct(w.k)}%</span>
          <div class="jg-res-pal">${JL.palabraGrande(w)}<small>${JL.tradPalabra(w)}</small></div>
          <button class="jg-res-oir" data-k="${esc(w.k)}">🔊</button>
          <button class="jg-res-fav ${P.fav[w.k] ? 'si' : ''}" data-k="${esc(w.k)}">${P.fav[w.k] ? '★' : '☆'}</button></div>`).join('')}
      </div>
      <div class="pie"><button class="primario" id="jgCont">${t('continuar')}</button></div>`);
    $$('.jg-res-oir').forEach(b => (b.onclick = () => JL.decir(JL.palabra(b.dataset.k))));
    $$('.jg-res-fav').forEach(b => (b.onclick = () => {
      const k = b.dataset.k;
      if (P.fav[k]) delete P.fav[k]; else P.fav[k] = 1;
      b.classList.toggle('si', !!P.fav[k]);
      b.textContent = P.fav[k] ? '★' : '☆';
      guardar();
    }));
    $('#jgCont').onclick = () => inicio();
  }

  function pantallaCombo(luego) {
    const capa = document.createElement('div');
    capa.className = 'jg-capa-combo';
    capa.innerHTML = `<div class="jg-confeti">🎉✨🎊</div><div class="jg-mascota">${JL.mascota}</div>
      <h2>${t('comboGrande')}</h2><button class="primario">${t('continuar')}</button>`;
    document.body.appendChild(capa);
    capa.querySelector('button').onclick = () => { capa.remove(); luego(); };
  }

  // ================================================================ 21-dic: AMPLIAR EL REPASO
  // : el curso da ~380 h y para un B2 hacen falta ~1.200. Lo más barato para sumar
  // horas útiles es REPASAR lo que ya existe. Cuatro piezas: 👑 coronas, 🏋️ práctica libre, 🔁 repaso con
  // este motor y 🏆 gran repaso (en integrar).

  // ---- 👑 coronas: cada juego se gana 3 veces; la 2ª se abre 3 días después de la 1ª y la 3ª, 7 días
  // después de la 2ª. La ESPERA es lo que hace que el repaso funcione: recordar a los días es lo que fija.
  // («estrellas» ya son las ★ de la nota y «medallas» las de la racha: por eso son coronas)
  const CORONAS = 3, ESPERA = [0, 3, 7];
  const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const conCorona = l => !!(l && l.juego && !ENTEROS.includes(l.tipo) && !l.libre && !l.repasoSrs);
  // sin apuntar todavía (progreso de antes del 21-dic): si está hecho, ya tiene la 1ª desde ese día
  const corona = l => (P.coronas && P.coronas[l.id]) || (P.hechas[l.id] ? { n: 1, dia: P.hechas[l.id] } : null);
  // días que faltan para la siguiente: 0 = hoy ya se puede; null = no tiene ninguna o ya tiene las 3
  function faltaCorona(l) {
    const c = corona(l);
    if (!c || c.n >= CORONAS) return null;
    return Math.max(0, ESPERA[c.n] - diasEntre(c.dia, hoy()));
  }
  const lineaCorona = l => {
    const c = corona(l), f = faltaCorona(l);
    return `👑 ${c.n}/${CORONAS} · ${f === null ? t('coronasTodas') : f === 0 ? t('coronaHoy', c.n + 1) : t('coronaEn', c.n + 1, f)}`;
  };
  // los juegos que hoy pueden ganar corona, el que más tiempo lleva esperando primero
  const coronasListas = () => LECCIONES.filter(l => conCorona(l) && faltaCorona(l) === 0)
    .sort((a, b) => (corona(a).dia < corona(b).dia ? -1 : 1));

  // ---- el progreso de antes: un 🏆 Gran repaso nuevo en un tramo que Lin YA ha pasado no puede
  // cerrarle el camino (primeraPendiente lo vería pendiente y bloquearía todo lo de después): se da por hecho
  // (23-dic: salvo los que se ha saltado: esos ya están abiertos y se quedan sin hacer)
  function preparar() {
    const salto = LECCIONES.reduce((m, l, i) => (P.saltos && P.saltos[l.id] ? i : m), -1);
    LECCIONES.forEach((l, i) => {
      if (l.tipo !== 'granRepaso' || P.hechas[l.id] || i < salto) return;
      const luego = LECCIONES.slice(i + 1).find(x => P.hechas[x.id]);
      if (luego) P.hechas[l.id] = P.hechas[luego.id];
    });
  }

  // ---- qué niveles ya conoce (su Aprender hecho, o los primeros k de un nodo de varios niveles a medias)
  function nivelesSabidos() {
    datos();   // P.jg puede no existir aún (la portada pregunta antes de jugar nada)
    const si = new Set();
    LECCIONES.forEach(l => {
      if (l.tipo !== 'aprender') return;
      const nvs = l.niveles || [l.nivel];
      const k = P.hechas[l.id] ? nvs.length : Math.min(nvs.length, P.jg[l.id] || 0);
      nvs.slice(0, k).forEach(nv => si.add(nv));
    });
    return EN_ORDEN.filter(nv => si.has(nv));
  }
  const temaDe = nv => (LECCIONES.find(l => l.tipo === 'aprender' && (l.niveles || [l.nivel]).includes(nv)) || {}).tema;

  // ---- 🏋️ práctica libre: un juego más, sin tope, con lo que ya sabe; primero los niveles con más fallos
  function libre() {
    datos();
    const sabidos = nivelesSabidos();
    if (!sabidos.length) return false;
    const fallos = nv => nv.nuevas.reduce((s, k) => s + (P.fallos[k] || 0), 0);
    const flojos = [...sabidos].sort((a, b) => fallos(b) - fallos(a)).filter(nv => fallos(nv)).slice(0, 3);
    const pool = unico([...flojos, ...barajar(sabidos).slice(0, 6 - flojos.length)], nv => nv.orden)
      .sort((a, b) => a.orden - b.orden);
    const tema = temaDe(sabidos[sabidos.length - 1]);
    jugar({ id: 'libre', libre: true, mixto: true, tema, tipo: 'mezcla', titulo: JL.plano('libre'), juego: true,
            nivel: null, pool, nj: 1, frases: [], words: [] }, 0);
    return true;
  }

  // ---- 🏆 lo que entra en un Gran repaso: los 5 temas del tramo + 12 niveles de antes (4 de los más
  // fallados y 8 al azar). Cambia cada vez que se juega, así que con las vueltas pasa por todo lo anterior.
  function muestraGran(l) {
    const fallos = nv => nv.nuevas.reduce((s, k) => s + (P.fallos[k] || 0), 0);
    const viejos = l.todo.filter(nv => !l.recientes.includes(nv));
    const flojos = [...viejos].sort((a, b) => fallos(b) - fallos(a)).filter(nv => fallos(nv)).slice(0, 4);
    const otros = barajar(viejos.filter(nv => !flojos.includes(nv))).slice(0, 12 - flojos.length);
    return [...l.recientes, ...flojos, ...otros].sort((a, b) => a.orden - b.orden);
  }

  // ---- 🔁 el repaso espaciado con ESTE motor (antes, app.js: 3-5 tipos, sin dibujos). Lo que vence hoy
  // (palabras y frases con id del repaso) se busca en los niveles del camino y se juega como un Practicar.
  function repaso(items) {
    datos();
    const W = new Map(), F = new Map(), de = new Map();
    EN_ORDEN.forEach(nv => {
      nv.palabras.forEach(w => { if (w.id && !W.has(w.id)) { W.set(w.id, w); de.set(w.id, nv); } });
      nv.frases.forEach(f => {
        if (!f.trozos || f.trozos.length < 3) return;   // las cortitas no las apunta el repaso (apuntarRepaso)
        const id = idDeFrase(f);
        if (id && !F.has(id)) { F.set(id, f); de.set(id, nv); }
      });
    });
    // 21-dic: antes cogía 15 AL AZAR, y con cientos pendientes lo recién aprendido salía
    // tarde. Ahora, primero lo más frágil (caja baja) y, dentro de cada caja, lo que vencía antes.
    // El barajar de antes se queda para que, a igualdad, no salga siempre lo mismo (sort es estable).
    const urge = x => P.srs[x.id] || { caja: 0, vence: '' };
    const toca = barajar(items).filter(x => W.has(x.id) || F.has(x.id))
      .sort((a, b) => urge(a).caja - urge(b).caja || (urge(a).vence < urge(b).vence ? -1 : urge(a).vence > urge(b).vence ? 1 : 0))
      .slice(0, 15);
    if (!toca.length) return false;
    const fuentes = unico(toca.map(x => de.get(x.id)), nv => nv.orden).sort((a, b) => a.orden - b.orden);
    const nv = { palabras: toca.filter(x => W.has(x.id)).map(x => W.get(x.id)), frases: toca.filter(x => F.has(x.id)).map(x => F.get(x.id)),
                 nuevas: [], dialogos: [], trampas: [], preguntas: [] };
    jugar({ id: 'repaso', repasoSrs: new Set(toca.map(x => x.id)), mixto: true, tema: temaDe(fuentes[fuentes.length - 1]),
            tipo: 'practicar', titulo: JL.plano('repasoHoy'), juego: true, nivel: nv, pool: [nv, ...fuentes], nj: 1, frases: [], words: [] }, 0);
    return true;
  }

  // fin de la práctica libre o del repaso: XP, racha y, en el repaso, cada cosa sube o baja de caja
  function finalSuelto(S, pct, seg) {
    const l = S.l;
    pasarAlRepaso(S);
    if (l.repasoSrs) {
      const vistas = S.vistas || new Set();
      l.repasoSrs.forEach(id => {
        const w = l.nivel.palabras.find(x => x.id === id);
        const ok = id in (S.repaso || {}) ? S.repaso[id] : w && vistas.has(w.k) ? true : undefined;
        if (ok === undefined || !P.srs[id]) return;   // no salió: sigue pendiente para la próxima vez
        if (ok) subeCaja(P.srs[id]); else bajaCaja(P.srs[id]);   // 21-dic: fallar baja una caja, no a la 0
      });
    }
    guardar();
    pantalla(`
      <div class="jg-final">
        <div class="jg-mascota grande">${JL.mascota}</div>
        <h2>${t(l.repasoSrs ? 'repasoHecho' : 'libreHecha')}</h2>
        <p>${t(pct === 100 ? 'sinErrores' : 'hasCompletado')}</p>
        <div class="jg-xp"><span>⚡</span><span>${t('xp')}</span><b class="jg-cuenta" data-hasta="${S.xp}">0</b></div>
        <div class="jg-cajas">
          <div class="jg-caja azul"><span>${t('rapido')}</span><b>⏱ <span class="jg-cuenta" data-hasta="${seg}" data-forma="hora">00:00</span></b></div>
          <div class="jg-caja naranja"><span>${t(pct === 100 ? 'enBlanco' : 'bienHecho')}</span><b>🎯 <span class="jg-cuenta" data-hasta="${pct}" data-forma="pct">0%</span></b></div>
        </div>
      </div>
      <div class="pie"><button class="primario" id="jgCont">${t('continuar')}</button></div>`);
    $('#jgCont').onclick = () => resumen(S);
    contarHastaArriba();
  }

  // no ha llegado a la nota del salto: se queda como estaba (cuentan los puntos y la racha, nada más)
  function saltoFallado(S, pct) {
    guardar();
    pantalla(`
      <div class="jg-final">
        <div class="jg-mascota grande">${JL.mascota}</div>
        <h2>${t('saltoNo')}</h2>
        <p>${t('saltoNoTxt', pct, SALTO_NOTA)}</p>
        <div class="jg-xp"><span>⚡</span><span>${t('xp')}</span><b class="jg-cuenta" data-hasta="${S.xp}">0</b></div>
      </div>
      <div class="pie"><button id="jgCont">${t('continuar')}</button><button class="primario" id="jgOtra">${t('repetir')}</button></div>`);
    $('#jgCont').onclick = () => inicio();
    $('#jgOtra').onclick = () => saltar(S.l);
    contarHastaArriba();
  }

  function final(S) {
    datos();
    apuntarRacha();
    const l = S.l, n = l.nj;
    const pct = S.intentos ? Math.round(100 * S.aciertos / S.intentos) : 100;
    const seg = Math.round((Date.now() - S.t0) / 1000);
    const tiempo = `${String(Math.floor(seg / 60)).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`;
    S.xp += 5;
    P.xp += S.xp;
    // 🏋️ práctica libre y 🔁 repaso: no son nodos del camino (ni juegos, ni hechas, ni nota, ni corona)
    if (l.libre || l.repasoSrs) return finalSuelto(S, pct, seg, tiempo);
    // un salto: por debajo de la nota no cuenta; si llega, este juego vale por el sitio entero
    if (S.salto && pct < SALTO_NOTA) return saltoFallado(S, pct);
    if (S.salto) { P.saltos = { ...P.saltos, [l.id]: hoy() }; P.jg[l.id] = n - 1; }
    // 21-dic: cada juego de un sitio aún sin hacer pone 5 baldosas en el camino que llega a él (caminitos)
    if (!P.hechas[l.id]) RECIEN = P.donde = l.id;
    P.jg[l.id] = (P.jg[l.id] || 0) + 1;
    let terminado = false, nueva = 0;
    const c0 = conCorona(l) ? corona(l) : null, toca = c0 && faltaCorona(l) === 0;
    if (P.jg[l.id] >= n) {
      terminado = true;
      P.jg[l.id] = 0;
      P.hechas[l.id] = hoy();
      // 👑 la 1ª corona al terminarlo; la 2ª y la 3ª, si al volver ya han pasado los días de espera
      if (conCorona(l)) {
        P.coronas = P.coronas || {};
        if (!c0) P.coronas[l.id] = { n: (nueva = 1), dia: hoy() };
        else if (toca) P.coronas[l.id] = { n: (nueva = c0.n + 1), dia: hoy() };
        else P.coronas[l.id] = c0;
      }
      // las palabras de un Aprender entran en el repaso espaciado
      if (l.tipo === 'aprender') [...l.tema.palabras, ...(l.ajenas || [])].filter(w => w.leccion === l.id).forEach(w => {
        if (!P.srs[w.id]) P.srs[w.id] = { caja: 0, vence: enDias(INTERVALOS[0]) };
      });
    }
    pasarAlRepaso(S);
    const antes = P.notas[l.id];
    P.notas[l.id] = { ultima: pct, mejor: Math.max(pct, antes ? antes.mejor : 0) };
    const desde = S.salto && LECCIONES[frontera()];   // dónde empieza ahora: la portada se abre ahí
    if (desde) ponerNivel(desde.tema.nivel);
    guardar();
    const perfecta = pct === 100;
    pantalla(`
      <div class="jg-final">
        <div class="jg-mascota grande">${JL.mascota}</div>
        <h2>${t(S.salto ? 'saltoSi' : perfecta ? 'perfecta' : 'leccionCompleta')}</h2>
        <p>${S.salto ? t('saltoDesde', desde) : t(perfecta ? 'sinErrores' : 'hasCompletado')}</p>
        <div class="jg-xp"><span>⚡</span><span>${t('xp')}</span><b class="jg-cuenta" data-hasta="${S.xp}">0</b></div>
        <div class="jg-cajas">
          <div class="jg-caja azul"><span>${t('rapido')}</span><b>⏱ <span class="jg-cuenta" data-hasta="${seg}" data-forma="hora">00:00</span></b></div>
          <div class="jg-caja naranja"><span>${t(perfecta ? 'enBlanco' : 'bienHecho')}</span><b>🎯 <span class="jg-cuenta" data-hasta="${pct}" data-forma="pct">0%</span></b></div>
        </div>
        ${!terminado ? `<p class="jg-pista">${t('juego', P.jg[l.id] + 1, n)}</p>` : ''}
        ${nueva > 1 ? `<div class="jg-corona-gana"><span>${'👑'.repeat(nueva)}</span>${t('coronaGanada', nueva, CORONAS)}</div>` : ''}
      </div>
      <div class="pie"><button class="primario" id="jgCont">${t('continuar')}</button></div>`);
    // luego el resumen de lo repasado y de vuelta al camino: desde ahí se elige si hacer el siguiente
    // juego o no (8-dic)
    $('#jgCont').onclick = () => resumen(S);
    contarHastaArriba();
  }

  // 10-dic: «que se vea dinámico, que vaya de cero a x en cada casilla».
  // Cada .jg-cuenta sube de 0 a su data-hasta, una casilla detrás de otra, frenando al final.
  const forma = (v, f) => (f === 'hora' ? `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`
    : f === 'pct' ? `${v}%` : String(v));
  function contarHastaArriba() {
    $$('.jg-cuenta').forEach((el, i) => {
      const hasta = +el.dataset.hasta, f = el.dataset.forma, dura = 1100;
      setTimeout(() => {
        const t0 = performance.now();
        const paso = ahora => {
          const x = Math.min(1, (ahora - t0) / dura);
          const suave = 1 - Math.pow(1 - x, 3);           // rápido al principio, frena al llegar
          el.textContent = forma(Math.round(hasta * suave), f);
          if (x < 1) requestAnimationFrame(paso);
          else el.classList.add('llego');                 // un pequeño salto al terminar
        };
        requestAnimationFrame(paso);
      }, 350 + i * 450);
    });
  }

  // ---------------------------------------------------------------- piezas de pantalla
  // 19-dic: la palabra del curso a la que pertenece una ficha: la expresión entera si la ficha es un trozo
  // de ella («buenos» · «días» → «buenos días»), o la ficha misma
  const kDe = x => (x.g && JL.palabra(x.g) ? x.g : x.k);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // las palabras nuevas del juego en marcha (las pone jugar): salen en MORADO en las frases
  // 11-dic, el autor eligió la opción A: «que sea palpable que se pueden clicar… las nuevas, de otro color»
  let NUEVAS = new Set();
  // Frase con cada palabra tocable (en morado si es nueva en este nivel; en las opciones no, que delataría)
  function fraseHtml(f, { tocar = false, huecos = null, puestas = [], nv = null } = {}) {
    // también en la línea con huecos (completa, escribe): esas palabras también abren su ficha
    const nuevas = nv ? new Set(nv.nuevas) : (tocar || huecos) ? NUEVAS : null;
    return `<span class="jg-frase">${f.trozos.map((x, i) => {
      const h = huecos ? huecos.indexOf(i) : -1;
      let dentro;
      if (h >= 0) {
        const p = puestas[h];
        // 11-dic: la ficha puesta es la MISMA pieza que en el banco; el tamaño (igual para las dos) va en plastilina.css
        dentro = p ? `<button class="jg-hueco lleno" data-h="${h}">${JL.fichaHtml(p)}</button>`
                   : `<span class="jg-hueco" data-h="${h}"></span>`;
      } else {
        const cls = `jg-tw ${tocar ? '' : 'quieta'} ${nuevas && nuevas.has(kDe(x)) ? 'nueva' : ''}`;
        dentro = `<span class="${cls}" data-k="${esc(kDe(x))}" data-t="${esc(f.tema.id)}">${JL.trozoHtml(x)}</span>`;
      }
      if (!x.pre && !x.post) return dentro;
      // 25-dic: el signo, siempre con su palabra: suelto, a veces se quedaba solo en otro renglón
      return `<span class="jg-junto">${x.pre ? `<span class="jg-punt">${x.pre}</span>` : ''}${dentro}${x.post ? `<span class="jg-punt">${x.post}</span>` : ''}</span>`;
    }).join(JL.separador)}</span>`;
  }

  // «¿», palabra, «, », palabra, «?»… (los signos, en los sitios pares) → cada palabra con los suyos: hueco(n) la pinta
  function juntarSignos(xs, hueco) {
    let deAntes = xs[0], html = '';
    for (let j = 1; j < xs.length; j += 2) {
      // entre dos palabras, «. ¡»: el punto es de la de antes y «¡», de la siguiente; lo último, todo de la última
      const [, suyo, resto] = j + 2 < xs.length ? xs[j + 1].match(/^(\S*)([^]*)$/) : [0, xs[j + 1], ''];
      const antes = deAntes.trim(), despues = suyo.trim(), h = hueco((j - 1) / 2);
      html += antes || despues ? `<span class="jg-junto">${esc(antes)}${h}${esc(despues)}</span>` : h;
      deAntes = resto;
    }
    return html;
  }

  function audioHtml(lento = true) {
    return `<div class="jg-audio"><button class="jg-altavoz" id="jgOir">🔊</button>${lento ? '<button class="jg-lento" id="jgLento">🐢</button>' : ''}</div>`;
  }
  // 🔊 y 🐢 se pueden tocar cuantas veces se quiera
  function activarAudio(decir, auto) {
    if ($('#jgOir')) $('#jgOir').onclick = () => decir(false);
    if ($('#jgLento')) $('#jgLento').onclick = () => decir(true);
    if (auto) setTimeout(() => decir(false), 250);
  }

  // Opciones en dos pasos: tocar marca (se puede cambiar), «Comprobar» da por buena
  // lo que contestó (para enseñarlo en el veredicto si está mal): `puso(i)` da la frase con lo elegido;
  // si no, el texto de la opción tocada
  let PUSO = null, BUENA = null;
  const sinAdornos = b => { const c = b.cloneNode(true); c.querySelectorAll('.prueba, .jg-op-oir').forEach(x => x.remove()); return c; };
  const textoOp = b => sinAdornos(b).textContent;
  const limpio = s => String(s || '').replace(/\s+/g, ' ').trim();
  const pegarSignos = s => s.replace(/ ([,.!?;:])/g, '$1').replace(/([¡¿]) /g, '$1');
  // la frase con algunos trozos cambiados por lo que puso: cambia(i) → texto, o undefined = el trozo de siempre
  const fraseCon = (f, cambia) => pegarSignos(f.trozos.map((x, i) => {
    const c = cambia(i);
    return (x.pre || '') + (c === undefined ? x.txt : c || '___') + (x.post || '');
  }).join(' '));
  function conComprobar(el, esBuena, alComprobar, puso) {
    el.insertAdjacentHTML('beforeend', `<div class="jg-comprobar"><button class="primario" id="jgComp" disabled>${t('comprobar')}</button></div>`);
    const comp = el.querySelector('#jgComp');
    let elegida = null;
    el.querySelectorAll('.jg-op').forEach(b => (b.onclick = () => {
      if (elegida) elegida.classList.remove('elegida');
      elegida = b; b.classList.add('elegida'); comp.disabled = false;
    }));
    comp.onclick = () => {
      if (!elegida) return;
      comp.remove();
      el.querySelectorAll('.jg-op').forEach(o => {
        o.disabled = true;
        if (esBuena(+o.dataset.i)) o.classList.add('correcta');
        else if (o === elegida) o.classList.add('incorrecta');
      });
      const buena = [...el.querySelectorAll('.jg-op')].find(o => esBuena(+o.dataset.i));
      PUSO = limpio(puso ? puso(+elegida.dataset.i) : textoOp(elegida));
      BUENA = !buena ? null : puso ? esc(puso(+buena.dataset.i)) : sinAdornos(buena).innerHTML;
      alComprobar(esBuena(+elegida.dataset.i));
    };
  }

  // Fichas para rellenar huecos (completa, ¿qué escuchaste?, traduce)
  // escrita a mano: vale sin mayúsculas, signos ni tildes (formato no es fallo)
  const normaFrase = s => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  function fichero(ej, el, huecos, fin, cabeza, teclado = false) {
    let escribiendo = false;
    const f = ej.f, c = ej.ctx;
    const buenas = huecos.map(i => f.trozos[i]);
    const nSobran = huecos.length === 1 ? 4 : Math.max(2, 6 - huecos.length);
    const enFrase = new Set(f.trozos.flatMap(x => [x.k, kDe(x)]));
    const sobran = unico(barajar([
      ...c.Wall.flatMap(w => JL.trozosDePalabra(w)),
      ...c.Fall.flatMap(g => g.trozos),
      ...JL.palabrasParecidas(f, c.l.tema).flatMap(w => JL.trozosDePalabra(w)),
    // 19-dic: las fichas son de UNA palabra: las expresiones («buenas tardes») se parten también en las de sobra
    ].flatMap(x => (x.g || !/\s/.test(x.txt.trim()) || /^(el|la|los|las|un|una|a|an|the) /i.test(x.txt) ? [x]
      : x.txt.trim().split(/\s+/).map(w => ({ k: w.toLowerCase(), txt: w, pre: '', post: '' }))))), x => x.k).filter(x => !enFrase.has(x.k)).slice(0, nSobran)
      .map(x => (JL.comoFicha ? JL.comoFicha(x, f) : x));
    let banco = barajar([...buenas, ...sobran]).map((x, i) => ({ ...x, id: i }));
    const puestas = huecos.map(() => null);
    const acabar = ok => {
      el.querySelectorAll('button, textarea').forEach(b => (b.disabled = true));
      el.querySelector('.jg-comprobar').remove();
      const linea = el.querySelector('.jg-linea');
      linea.innerHTML = fraseHtml(f, { tocar: true });
      linea.classList.add(ok ? 'bien' : 'mal');
      JL.oir(f);
      fin(ok);
    };
    const modo = () => (teclado ? `<button class="jg-tecla-modo" id="jgModo" title="⌨️">${escribiendo ? '🧩' : '⌨️'}</button>` : '');
    const pintarTeclado = () => {
      el.innerHTML = `${cabeza}
        <div class="jg-linea"><textarea class="jg-frase-tx" id="jgTx" rows="2" autocomplete="off" autocorrect="off"
          autocapitalize="off" spellcheck="false" placeholder="${t('escribeAqui')}"></textarea></div>
        <div class="jg-comprobar">${modo()}<button class="primario" id="jgComp" disabled>${t('comprobar')}</button></div>`;
      if (ej.alPintar) ej.alPintar();
      const tx = el.querySelector('#jgTx');
      tx.focus();
      tx.oninput = () => (el.querySelector('#jgComp').disabled = !tx.value.trim());
      el.querySelector('#jgModo').onclick = () => { escribiendo = false; pintar(); };
      el.querySelector('#jgComp').onclick = () => {
        const v = normaFrase(tx.value);
        PUSO = limpio(tx.value);
        acabar([f.txt, ...(f.acepta || [])].some(a => normaFrase(a) === v));
      };
    };
    const pintar = () => {
      if (escribiendo) return pintarTeclado();
      el.innerHTML = `${cabeza}
        <div class="jg-linea">${fraseHtml(f, { huecos, puestas })}</div>
        <div class="jg-banco">${banco.map(x => {
          const usada = puestas.some(p => p && p.id === x.id);
          return `<button class="jg-ficha ${usada ? 'usada' : ''}" data-id="${x.id}" ${usada ? 'disabled' : ''}>${JL.fichaHtml(x)}</button>`;
        }).join('')}</div>
        <div class="jg-comprobar">${modo()}<button class="primario" id="jgComp" ${puestas.every(Boolean) ? '' : 'disabled'}>${t('comprobar')}</button></div>`;
      if (ej.alPintar) ej.alPintar();
      if (teclado) el.querySelector('#jgModo').onclick = () => { escribiendo = true; pintar(); };
      el.querySelectorAll('.jg-banco .jg-ficha').forEach(b => (b.onclick = () => {
        const h = puestas.indexOf(null);
        if (h < 0) return;
        puestas[h] = banco.find(x => x.id === +b.dataset.id);
        JL.decirTrozo(puestas[h]);
        pintar();
      }));
      el.querySelectorAll('.jg-hueco.lleno').forEach(b => (b.onclick = () => { puestas[+b.dataset.h] = null; pintar(); }));
      el.querySelector('#jgComp').onclick = () => {
        PUSO = fraseCon(f, i => (huecos.includes(i) ? (puestas[huecos.indexOf(i)] || {}).txt : undefined));
        acabar(puestas.every((p, i) => p && p.k === buenas[i].k));
      };
    };
    // la línea con la frase ya montada, o como va: para que encajar() mida lo que ocupará al final
    ej.montada = si => (el.querySelector('.jg-linea').innerHTML = fraseHtml(f, { huecos, puestas: si ? buenas : puestas }));
    pintar();
  }

  const PINTAR = {
    completa(ej, el, fin) {
      const cabeza = `<p class="jg-consigna">${t('completa')}</p>${audioHtml()}<div class="jg-enunciado">${JL.tradFrase(ej.f)}</div>`;
      ej.alPintar = () => activarAudio(lento => JL.oir(ej.f, lento), false);
      fichero(ej, el, ej.huecos, fin, cabeza);
      JL.oir(ej.f);   // suena primero, como en HelloChinese
    },
    monta(ej, el, fin) {
      const oido = ej.modo === 'oido';
      const cabeza = `<p class="jg-consigna">${t(oido ? 'queOiste' : 'traduce')}</p>${audioHtml()}
        ${oido ? '' : `<div class="jg-enunciado">${JL.tradFrase(ej.f)}</div>`}`;
      ej.alPintar = () => activarAudio(lento => JL.oir(ej.f, lento), false);
      // «Traduce la oración» lleva ⌨️ para escribirla entera en vez de con fichas (10-dic, como HelloChinese)
      fichero(ej, el, ej.f.trozos.map((x, i) => i), fin, cabeza, !oido && escribeYa(ej.ctx && ej.ctx.l));
      if (oido) JL.oir(ej.f);
    },
    escena(ej, el, fin) {
      const escenario = `<div class="jg-escena"><span class="jg-escena-lugar">${ej.lugar}</span>
        <div class="jg-escena-quien"><span class="jg-escena-cara">${ej.cara}</span>
          <button class="jg-onda" id="jgOir">▶ <span>·ılıılıılı·</span></button></div></div>`;
      // 1) se escucha (como el vídeo); 2) se elige la traducción, con la escena arriba para volver a oírla
      el.innerHTML = `<p class="jg-consigna">${t('escena')}</p>${escenario}
        <div class="jg-comprobar"><button class="primario" id="jgSig">${t('continuar')}</button></div>`;
      activarAudio(() => JL.oir(ej.f), true);
      el.querySelector('#jgSig').onclick = () => {
        el.innerHTML = `<p class="jg-consigna">${t('escenaTrad')}</p>${escenario.replace('jg-escena"', 'jg-escena chica"')}
          <div class="jg-ops">${ej.ops.map((o, i) => `<button class="jg-op" data-i="${i}">${JL.tradFrase(o)}</button>`).join('')}</div>`;
        activarAudio(() => JL.oir(ej.f), false);
        conComprobar(el, i => ej.ops[i] === ej.f, ok => fin(ok));
      };
    },
    leeTrad(ej, el, fin) {
      el.innerHTML = `<p class="jg-consigna">${t('leeTrad')}</p>
        <div class="jg-enunciado jg-lee"><button class="jg-v-oir" id="jgOir">🔊</button> ${fraseHtml(ej.f, { tocar: true })}</div>
        <div class="jg-ops">${ej.ops.map((o, i) => `<button class="jg-op" data-i="${i}">${JL.tradFrase(o)}</button>`).join('')}</div>`;
      el.querySelector('#jgOir').onclick = () => JL.oir(ej.f);
      JL.oir(ej.f);
      conComprobar(el, i => ej.ops[i] === ej.f, ok => fin(ok));
    },
    deQue(ej, el, fin) {
      const nombre = x => (JL.nombreTema ? JL.nombreTema(x) : `${x.icono || ''} ${x.titulo}`);
      el.innerHTML = `<p class="jg-consigna">${t('deQue')}</p>${audioHtml()}
        <div class="jg-ops">${ej.ops.map((o, i) => `<button class="jg-op" data-i="${i}">${nombre(o)}</button>`).join('')}</div>`;
      activarAudio(lento => JL.oir(ej.f, lento), true);
      conComprobar(el, i => ej.ops[i] === ej.buena, ok => fin(ok));
    },
    oirTrad(ej, el, fin) {
      el.innerHTML = `<p class="jg-consigna">${t('oirTrad')}</p>${audioHtml()}
        <div class="jg-ops">${ej.ops.map((o, i) => `<button class="jg-op" data-i="${i}">${JL.tradFrase(o)}</button>`).join('')}</div>`;
      activarAudio(lento => JL.oir(ej.f, lento), true);
      conComprobar(el, i => ej.ops[i] === ej.f, ok => fin(ok));
    },
    // 19-dic: «se sabe que hay que poner "de nada" por intuición, pero no te pone nada»: la burbuja
    // vacía trae lo que hay que contestar en chino (不客气); hay que elegir cómo se dice
    dialogo(ej, el, fin) {
      el.innerHTML = `<p class="jg-consigna">${t(ej.audio ? 'dialogoAudio' : 'dialogo')}</p>
        <div class="jg-chat">
          <div class="jg-burbuja izq"><span class="jg-cara">🧑</span>
            <div class="jg-b-txt">${ej.audio ? `<button class="jg-onda" id="jgOir">▶ <span>·ılıılıılı·</span></button>`
              : `${fraseHtml(ej.p, { tocar: true })}<button class="jg-v-oir" id="jgOir">🔊</button>`}</div></div>
          <div class="jg-burbuja der"><div class="jg-b-txt jg-b-vacia">${ej.f.zh ? `<span class="jg-b-pista">${esc(ej.f.zh)}</span>` : ''}______</div><span class="jg-cara">🙋‍♀️</span></div>
        </div>
        <div class="jg-ops">${ej.ops.map((o, i) => `<button class="jg-op jg-op-frase" data-i="${i}">${fraseHtml(o)}</button>`).join('')}</div>`;
      activarAudio(() => JL.oir(ej.p), true);
      // cada respuesta suena al tocarla (8-dic: «revisa los demás a ver si falta audio en alguno»)
      el.querySelectorAll('.jg-op').forEach(b => b.addEventListener('click', () => JL.oir(ej.ops[+b.dataset.i])));
      conComprobar(el, i => ej.ops[i] === ej.f, ok => {
        el.querySelector('.jg-b-vacia').innerHTML = fraseHtml(ej.f, { tocar: true });
        if (ej.audio) el.querySelector('.jg-burbuja.izq .jg-b-txt').innerHTML = fraseHtml(ej.p, { tocar: true });
        JL.oir(ej.f);
        fin(ok);
      });
    },
    correcta(ej, el, fin) {
      el.innerHTML = `<p class="jg-consigna">${t('correcta')}</p>
        <div class="jg-ops">${ej.ops.map((o, i) => `<button class="jg-op jg-op-frase" data-i="${i}">${fraseHtml(o)}</button>`).join('')}</div>`;
      // 28-dic: «solo quiero que se digan las frases bien dichas, no las mal escritas»: aquí las opciones no suenan;
      // al comprobar se oye la buena
      conComprobar(el, i => ej.ops[i] === ej.f, ok => { JL.oir(ej.f); fin(ok); });
    },
    // 5 «Traduce con dibujos» (con emojis): se ve y se oye la palabra, se toca su emoji
    emoji(ej, el, fin) {
      el.innerHTML = `<p class="jg-consigna">${t('emoji')}</p>
        <div class="jg-enunciado grande"><button class="jg-v-oir" id="jgOir">🔊</button> ${JL.palabraGrande(ej.w)}</div>
        <div class="jg-ops rejilla${ej.dib === JL.fotoClara ? ' fotos' : ''}">${ej.ops.map((o, i) => `<button class="jg-op jg-op-emoji" data-i="${i}"><span class="jg-emoji${claseN(ej.dib(o))}">${ej.dib(o)}</span></button>`).join('')}</div>`;
      el.querySelector('#jgOir').onclick = () => JL.decir(ej.w);
      JL.decir(ej.w);
      conComprobar(el, i => ej.ops[i] === ej.w, ok => fin(ok));
    },
    palabra(ej, el, fin) {
      el.innerHTML = `<p class="jg-consigna">${t('palabra')}</p>
        <div class="jg-enunciado grande">${JL.tradPalabra(ej.w)}</div>
        <div class="jg-ops rejilla">${ej.ops.map((o, i) => `<button class="jg-op jg-op-palabra" data-i="${i}">${JL.fichaHtml(o, true)}<span class="jg-op-oir">🔊</span></button>`).join('')}</div>`;
      // cada opción suena al tocarla (el 🔊 lo avisa) y la buena suena al comprobar
      el.querySelectorAll('.jg-op').forEach(b => b.addEventListener('click', () => JL.decir(ej.ops[+b.dataset.i])));
      conComprobar(el, i => ej.ops[i] === ej.w, ok => { JL.decir(ej.w); fin(ok); });
    },
    parejas(ej, el, fin) {
      const oido = ej.modo === 'oido';
      // la derecha nunca empieza con una pareja ya enfrente (8-dic: «no pueden estar emparejadas desde el principio»)
      const izq = barajar(ej.grupo);
      let der = barajar(ej.grupo);
      while (der.some((w, i) => w === izq[i])) der = barajar(ej.grupo);
      // 11-dic: el dibujo encima del significado, solo si TODOS lo tienen (uno sin dibujo se delataría)
      // 26-dic: el dibujo es el MISMO que al enseñar la palabra: si las hay con imagen, o todas con imagen o ninguna lleva dibujo
      const suyo = JL.dibujoPregunta || JL.emoji, conFoto = w => /^<img/.test(suyo(w) || '');
      const fotos = !!suyo && ej.grupo.every(conFoto);
      const dib = fotos || (!!JL.emoji && ej.grupo.every(w => JL.emoji(w) && !conFoto(w)));
      const n = ej.grupo.length;
      el.innerHTML = `<p class="jg-consigna">${t(oido ? 'parejasOido' : 'parejasSig')}</p>
        <div class="jg-parejas${n >= 8 ? ' ancho' : n >= 5 ? ' p6' : ''}">
          <div class="col">${izq.map((w, i) => `<button class="jg-par" data-lado="l" data-i="${i}">${oido ? '🔊' : JL.fichaHtml(w, true)}</button>`).join('')}</div>
          <div class="col">${der.map((w, i) => `<button class="jg-par${fotos ? ' con-foto' : ''}" data-lado="r" data-i="${i}">${dib ? `<span class="jg-par-dib${claseN(suyo(w))}">${suyo(w)}</span>` : ''}<span>${MOTOR.partirBarras ? String(JL.tradPalabra(w)).replace(/\//g, '/<wbr>') : JL.tradPalabra(w)}</span></button>`).join('')}</div>
        </div>`;
      let sel = { l: null, r: null }, fallos = 0, hechas = 0;
      const de = b => (b.dataset.lado === 'l' ? izq : der)[+b.dataset.i];
      el.querySelectorAll('.jg-par').forEach(b => (b.onclick = () => {
        const lado = b.dataset.lado;
        if (sel[lado]) sel[lado].classList.remove('elegida');
        sel[lado] = b; b.classList.add('elegida');
        if (lado === 'l') JL.decir(de(b));
        if (!sel.l || !sel.r) return;
        const [bl, br] = [sel.l, sel.r];
        sel = { l: null, r: null };
        bl.classList.remove('elegida'); br.classList.remove('elegida');
        if (de(bl) === de(br)) {
          // acertada: se queda donde está, en verde, y suena (8-dic: «que no se muevan una vez las emparejes»)
          [bl, br].forEach(x => { x.classList.add('correcta'); x.disabled = true; });
          JL.decir(de(bl));
          if (oido) bl.innerHTML = JL.fichaHtml(de(bl), true);
          if (++hechas === izq.length) setTimeout(() => fin(fallos === 0, { reintentar: false }), 300);
        } else {
          fallos++;
          [bl, br].forEach(x => { x.classList.add('incorrecta'); setTimeout(() => x.classList.remove('incorrecta'), 600); });
        }
      }));
    },
    // hablar: el ejercicio de siempre de app.js (micro + curva o reconocedor)
    habla(ej, el, fin) {
      EJERCICIOS.habla(ej.f, el, (ok, sol, op = {}) => fin(ok, { cuenta: op.cuenta !== false, reintentar: op.reintentar !== false && op.cuenta !== false }),
        { sinVer: ej.modo || null });
    },
    // ✍️ escribir con el teclado pequeño (también vale el del ordenador, con las letras que se ven)
    teclea(ej, el, fin) {
      const tema = ej.ctx && ej.ctx.l.tema;
      const keys = teclas(ej.resp, tema), palabra = ej.modo === 'palabra';
      let escrito = '';
      const cab = palabra ? `<p class="jg-consigna">${t('tecleaPalabra')}</p><div class="jg-enunciado grande">${JL.tradPalabra(ej.w)}</div>`
        : ej.modo === 'oido' ? `<p class="jg-consigna">${t('escribe')}</p>${audioHtml()}`
        : `<p class="jg-consigna">${t('completaTrad')}</p><div class="jg-enunciado">${JL.tradFrase(ej.f)}</div>`;
      el.innerHTML = `${cab}
        <div class="jg-linea">${palabra ? '<span class="jg-hueco"></span>' : fraseHtml(ej.f, { huecos: [ej.i], puestas: [null] })}</div>
        <div class="jg-teclado">${keys.map(c => `<button class="jg-tecla${c === ' ' ? ' espacio' : ''}" data-c="${esc(c)}">${c === ' ' ? `␣ ${JL.espacio || ''}` : c}</button>`).join('')}<button class="jg-tecla borrar" data-c="⌫">⌫</button></div>
        <div class="jg-comprobar"><button class="primario" id="jgComp" disabled>${t('comprobar')}</button></div>`;
      const caja = el.querySelector('.jg-hueco'), comp = el.querySelector('#jgComp');
      caja.classList.add('jg-hueco-tecla');
      // 11-dic: «que deje el espacio preparado de lo que tiene que ir»: el hueco nace ya del ancho de la
      // respuesta (en «ch», el ancho de una letra) y el texto escrito cabe dentro
      caja.style.minWidth = `calc(${[...ej.resp].length + 1}ch + 28px)`;
      const pintar = () => {
        caja.innerHTML = `<span class="jg-tecleo" translate="no">${esc(escrito) || '&nbsp;'}</span>${ej.pista}`;
        comp.disabled = !escrito.trim();
      };
      const pulsar = c => { escrito = c === '⌫' ? escrito.slice(0, -1) : (escrito + c).slice(0, 30); pintar(); };
      const tecla = e => {
        if (!document.body.contains(el)) return document.removeEventListener('keydown', tecla);
        const k0 = e.key.toLowerCase(), k = keys.includes(k0) || exige(tema) ? k0 : sinTilde(k0);
        if (e.key === 'Backspace') pulsar('⌫');
        else if (e.key === 'Enter') { if (!comp.disabled) comp.click(); }
        else if (keys.includes(k)) pulsar(k);
        else return;
        e.preventDefault();
      };
      document.addEventListener('keydown', tecla);
      el.querySelectorAll('.jg-tecla').forEach(b => (b.onclick = () => pulsar(b.dataset.c)));
      pintar();
      if (ej.modo === 'oido') activarAudio(lento => JL.oir(ej.f, lento), true);
      comp.onclick = () => {
        document.removeEventListener('keydown', tecla);
        const ok = normaTecla(escrito, tema) === normaTecla(ej.resp, tema);
        PUSO = palabra ? limpio(escrito) : fraseCon(ej.f, i => (i === ej.i ? limpio(escrito) : undefined));
        el.querySelectorAll('button').forEach(b => (b.disabled = true));
        el.querySelector('.jg-comprobar').remove();
        const linea = el.querySelector('.jg-linea');
        if (palabra) { linea.innerHTML = JL.palabraGrande(ej.w); JL.decir(ej.w); }
        else { linea.innerHTML = fraseHtml(ej.f, { tocar: true }); JL.oir(ej.f); }
        linea.classList.add(ok ? 'bien' : 'mal');
        fin(ok);
      };
    },
    // 🔤 13-dic «Elige la forma del verbo» (conjugar.js): «Ayer nosotros ___ (comer · 吃)» y cuatro formas
    // del mismo verbo; arriba, en chino, el tiempo y la persona
    conjuga(ej, el, fin) {
      el.innerHTML = `<p class="jg-consigna">${t('conjuga')}</p>
        <div class="jg-enunciado grande" translate="no">${esc(ej.marca)} ${esc(ej.pron)} <span class="jg-hueco jg-hueco-v"></span></div>
        <div class="jg-trad">${esc(ej.marcaZh)} · ${esc(ej.pronZh)} · <b translate="no">${esc(ej.inf)}</b>（${esc(ej.infZh || '')}）· ${esc(ej.nombreZh)}</div>
        <div class="jg-ops">${ej.ops.map((o, i) => `<button class="jg-op" data-i="${i}" translate="no">${esc(o)}</button>`).join('')}</div>`;
      conComprobar(el, i => ej.ops[i] === ej.buena, ok => {
        el.querySelector('.jg-hueco-v').outerHTML = `<b class="jg-forma">${esc(ej.buena)}</b>`;
        // la tabla del tiempo entero: así se ve la terminación que cambia y la que no
        const pron = MOTOR.pronombres();
        const fs = CONJUGAR.formas(ej.inf)[ej.tiempo];
        el.querySelector('.jg-ops').outerHTML = `<table class="jg-conj" translate="no">${fs.map((f, i) =>
          `<tr${i === ej.persona ? ' class="esta"' : ''}><td>${pron[i]}</td><td>${esc(f)}</td></tr>`).join('')}</table>`;
        fin(ok);
      }, i => `${ej.marca} ${ej.pron} ${ej.ops[i]}`);
    },
    // 🔵🌸 13-dic «¿el o la?»: la palabra con su hueco delante; al comprobar, el artículo entra en su color
    genero(ej, el, fin) {
      el.innerHTML = `<p class="jg-consigna">${t('genero')}</p>
        <div class="jg-enunciado grande" translate="no"><span class="jg-hueco jg-hueco-v jg-hueco-art"></span> ${Lengua.html(ej.w.txt)}</div>
        <div class="jg-trad">${JL.tradPalabra(ej.w)}</div>
        <div class="jg-ops">${ej.ops.map((o, i) => `<button class="jg-op" data-i="${i}" translate="no">${o}</button>`).join('')}</div>`;
      conComprobar(el, i => ej.ops[i] === ej.buena, ok => {
        const g = MOTOR.colorArticulo(ej.buena);
        el.querySelector('.jg-hueco-v').outerHTML = `<b class="jg-forma ${g}">${ej.buena}</b>`;
        JL.oir({ txt: `${ej.buena} ${ej.w.txt}` });
        fin(ok);
      }, i => `${ej.ops[i]} ${ej.w.txt}`);
    },
    // ⚖️ 13-dic «¿Cuál va?» (contrastes.js): ser/estar, por/para, fui/iba… dos formas que se parecen
    cualVa(ej, el, fin) {
      const [antes, despues] = ej.frase.split('___');
      el.innerHTML = `<p class="jg-consigna">${t('cualVa')}</p>
        <div class="jg-enunciado grande" translate="no">${esc(antes)}<span class="jg-hueco jg-hueco-v"></span>${esc(despues)}</div>
        <div class="jg-trad">${esc(ej.zh)}</div>
        <div class="jg-ops">${ej.ops.map((o, i) => `<button class="jg-op" data-i="${i}" translate="no">${esc(o)}</button>`).join('')}</div>`;
      conComprobar(el, i => ej.ops[i] === ej.buena, ok => {
        el.querySelector('.jg-hueco-v').outerHTML = `<b class="jg-forma">${esc(ej.buena)}</b>`;
        JL.oir({ txt: ej.txt });
        fin(ok);
      }, i => ej.frase.replace('___', ej.ops[i]));
    },
    // 👂 15-dic «¿Cuál has oído?»: suena una de las dos (🔊 y 🐢 cuantas veces quiera) y se toca la oída.
    // Los botones llevan solo el inglés: el chino delataría la buena en los pares de he / she.
    // Al comprobar se ve qué sonido cambia y suenan las dos, una detrás de otra, para oír la diferencia.
    parOido(ej, el, fin) {
      el.innerHTML = `<p class="jg-consigna">${t('parOido')}</p>${audioHtml()}
        <div class="jg-ops jg-ops-par">${ej.ops.map((o, i) => `<button class="jg-op jg-op-palabra" data-i="${i}" translate="no">${esc(o.txt)}</button>`).join('')}</div>`;
      activarAudio(lento => JL.oir(ej.buena, lento), true);
      conComprobar(el, i => ej.ops[i] === ej.buena, ok => {
        el.querySelectorAll('.jg-op').forEach((b, i) => b.insertAdjacentHTML('beforeend', `<small class="jg-op-zh">${esc(ej.ops[i].zh)}</small>`));
        el.querySelector('.jg-ops').insertAdjacentHTML('afterend', `<div class="jg-trad">👂 ${esc(ej.nota)}</div>`);
        JL.oir(ej.ops[0]).then(() => JL.oir(ej.ops[1]));
        fin(ok);
      });
    },
    // ✍️ 13-dic «Escribe la frase entera»: el chino arriba y un hueco por palabra. El espacio (␣) pasa al
    // hueco siguiente; ⌫ en un hueco vacío vuelve al anterior; tocar un hueco lo elige.
    escribeFrase(ej, el, fin) {
      const tema = ej.ctx && ej.ctx.l.tema;
      const ps = ej.palabras;
      const keys = teclas(ps.join(' '), tema);
      const escritas = ps.map(() => '');
      let actual = 0;
      // la frase tal cual, con cada palabra cambiada por su hueco (los signos se quedan a la vista)
      // (se parte ANTES de escapar: «&quot;» tiene letras y contaría como palabra)
      const linea = juntarSignos(MOTOR.idioma === 'en' ? ej.f.txt.replace(/’/g, "'").split(/([\p{L}']+)/u) : ej.f.txt.split(/([\p{L}]+)/u), n =>
        `<span class="jg-hueco jg-hueco-tecla jg-hueco-f" data-n="${n}" style="min-width:calc(${ps[n].length + 1}ch + 28px)"></span>`);
      el.innerHTML = `<p class="jg-consigna">${t('escribeFrase')}</p>
        <div class="jg-enunciado">${JL.tradFrase(ej.f)}</div>
        <div class="jg-linea jg-linea-f" translate="no">${linea}</div>
        <div class="jg-teclado">${keys.map(c => `<button class="jg-tecla${c === ' ' ? ' espacio' : ''}" data-c="${esc(c)}">${c === ' ' ? `␣ ${JL.espacio || ''}` : c}</button>`).join('')}<button class="jg-tecla borrar" data-c="⌫">⌫</button></div>
        <div class="jg-comprobar"><button class="primario" id="jgComp" disabled>${t('comprobar')}</button></div>`;
      const cajas = [...el.querySelectorAll('.jg-hueco-f')], comp = el.querySelector('#jgComp');
      const pintar = () => {
        cajas.forEach((b, n) => {
          b.innerHTML = `<span class="jg-tecleo">${esc(escritas[n]) || '&nbsp;'}</span>`;
          b.classList.toggle('activo', n === actual);
        });
        comp.disabled = escritas.some(x => !x);
      };
      const pulsar = c => {
        if (c === '⌫') {
          if (!escritas[actual] && actual > 0) actual--;
          else escritas[actual] = escritas[actual].slice(0, -1);
        } else if (c === ' ') {
          if (escritas[actual] && actual < ps.length - 1) actual++;
        } else if (escritas[actual].length < 14) escritas[actual] += c;
        pintar();
      };
      cajas.forEach((b, n) => (b.onclick = () => { actual = n; pintar(); }));
      const tecla = e => {
        if (!document.body.contains(el)) return document.removeEventListener('keydown', tecla);
        const k0 = e.key.toLowerCase(), k = keys.includes(k0) || exige(tema) ? k0 : sinTilde(k0);
        if (e.key === 'Backspace') pulsar('⌫');
        else if (e.key === 'Enter') { if (!comp.disabled) comp.click(); }
        else if (keys.includes(k)) pulsar(k);
        else return;
        e.preventDefault();
      };
      document.addEventListener('keydown', tecla);
      el.querySelectorAll('.jg-tecla').forEach(b => (b.onclick = () => pulsar(b.dataset.c)));
      pintar();
      comp.onclick = () => {
        document.removeEventListener('keydown', tecla);
        const ok = ps.every((p, n) => normaTecla(escritas[n], tema) === normaTecla(p, tema));
        PUSO = pegarSignos(limpio(el.querySelector('.jg-linea').innerText));
        el.querySelectorAll('button').forEach(b => (b.disabled = true));
        el.querySelector('.jg-comprobar').remove();
        el.querySelector('.jg-teclado').remove();
        const l = el.querySelector('.jg-linea');
        l.innerHTML = fraseHtml(ej.f, { tocar: true });
        l.classList.add(ok ? 'bien' : 'mal');
        JL.oir(ej.f);
        fin(ok);
      };
    },
    // 👂 escucha y responde: la pregunta y las respuestas, en la lengua de la pantalla
    pregunta(ej, el, fin) {
      el.innerHTML = `<p class="jg-consigna">${t('pregunta')}</p>${audioHtml()}
        <div class="jg-enunciado">${ej.q}</div>
        <div class="jg-ops">${ej.ops.map((o, i) => `<button class="jg-op" data-i="${i}">${o}</button>`).join('')}</div>`;
      activarAudio(lento => JL.oir(ej.f, lento), true);
      conComprobar(el, i => ej.ops[i] === ej.buena, ok => fin(ok));
    },
  };

  // ---------------------------------------------------------------- 🎬 conversación
  // Una historia entera en UN juego (9-dic, capturas de HelloChinese «Buscando a Wang Lin»).
  // niveles.js → conversacion: { titulo, es?, escena (emoji), objetivo, personajes: { id: { nombre, cara } }, pasos }
  //   { narra: 'texto' }                    la historia (en la lengua de la pantalla)
  //   { quien: 'id', dice: 'línea' }        habla un personaje (🔊 suena solo; 🌐 enseña la traducción)
  //   { yo: 'línea', malas: ['línea', …] }  eliges qué dices tú
  //   { yo: 'línea', monta: true }          lo montas con fichas
  // 💡 enseña la traducción de lo que tienes que decir. Un fallo se repite hasta acertarlo.
  function conversacion(l) {
    const cv = l.tema.juego.conversacion;
    pantalla(`
      ${barra(0, cv.pasos.length)}
      <div class="jg-cv-intro">
        <h2>${JL.tituloNodo(l)}</h2>
        <div class="jg-cv-escena grande">${cv.escena}</div>
        <div class="jg-cv-objetivo"><b>🚩 ${t('objetivo')}</b><p>${cv.objetivo}</p></div>
      </div>
      <div class="pie"><button class="primario" id="jgSig">${t('empezar')}</button></div>`);
    activarSalida();
    const S = { l, cv, i: 0, ultimo: null, intentos: 0, aciertos: 0, xp: 0, t0: Date.now() };
    DEV.S = S;
    $('#jgSig').onclick = () => pasoCv(S);
  }
  // un bocadillo: cara + nombre, 🌐 traducción y 🔊; data-p = el paso (para su frase)
  function burbujaCv(S, p) {
    const quien = p.quien ? S.cv.personajes[p.quien] : null;
    return `<div class="jg-cv-b ${quien ? '' : 'yo'}" data-p="${S.cv.pasos.indexOf(p)}">
      <div class="jg-cv-quien"><span class="jg-cv-cara">${quien ? quien.cara : JL.avatar || '🧑'}</span><b>${quien ? quien.nombre : t('tu')}</b>
        <button class="jg-cv-trad" title="🌐">🌐</button><button class="jg-v-oir jg-cv-oir" title="🔊">🔊</button></div>
      <div class="jg-cv-frase">${fraseHtml(p.f, { tocar: true })}</div>
      <div class="jg-trad jg-cv-t" hidden>${JL.tradFrase(p.f)}</div></div>`;
  }
  function activarBurbujas(S) {
    $$('.jg-cv-b').forEach(b => {
      const f = S.cv.pasos[+b.dataset.p].f, tr = b.querySelector('.jg-cv-t');
      b.querySelector('.jg-cv-oir').onclick = () => JL.oir(f);
      b.querySelector('.jg-cv-trad').onclick = () => (tr.hidden = !tr.hidden);
    });
  }
  function pasoCv(S) {
    const ps = S.cv.pasos;
    if (S.i >= ps.length) return llegar(() => final(S));
    const p = ps[S.i];
    const escena = `<div class="jg-cv-escena">${p.escena || S.cv.escena}</div>`;
    const sigue = () => { S.i++; pasoCv(S); };
    const pie = `<div class="pie"><button class="primario" id="jgSig">${t('continuar')}</button></div>`;
    const cab = barra(S.i, ps.length);
    if (p.narra) {
      pantalla(`${cab}<div class="jg-cv">${escena}<div class="jg-cv-narra">${p.narra}</div></div>${pie}`);
      activarSalida();
      return ($('#jgSig').onclick = sigue);
    }
    if (p.dice) {
      S.ultimo = p;
      pantalla(`${cab}<div class="jg-cv">${escena}${burbujaCv(S, p)}</div>${pie}`);
      activarSalida(); activarBurbujas(S);
      setTimeout(() => JL.oir(p.f), 250);
      return ($('#jgSig').onclick = sigue);
    }
    // te toca: eliges o montas lo que dices
    const antes = S.ultimo ? burbujaCv(S, S.ultimo) : '';
    const pista = `<button class="jg-cv-pista" id="jgPista" title="💡">💡</button><div class="jg-cv-pista-txt" hidden>${JL.tradFrase(p.f)}</div>`;
    const hecho = ok => {
      S.intentos++;
      if (ok) { S.aciertos++; S.xp += 2; } else contarFallo({ ctx: { l: S.l }, f: p.f });
      if (!ok) return setTimeout(() => pasoCv(S), 1100);   // se repite hasta acertarlo
      pantalla(`${cab}<div class="jg-cv">${escena}${antes}${burbujaCv(S, p)}</div>${pie}`);
      activarSalida(); activarBurbujas(S);
      JL.oir(p.f);
      $('#jgSig').onclick = sigue;
    };
    if (!p.monta) {
      const ops = barajar([p.f, ...p.fmalas]);
      pantalla(`${cab}<div class="jg-cv">${escena}${antes}
        <div class="jg-ops">${ops.map((o, i) => `<button class="jg-op jg-op-frase" data-i="${i}">${fraseHtml(o)}</button>`).join('')}</div>
        ${pista}</div>`);
      const el = $('.jg-cv');
      el.querySelectorAll('.jg-op').forEach(b => b.addEventListener('click', () => JL.oir(ops[+b.dataset.i])));
      conComprobar(el, i => ops[i] === p.f, hecho);
    } else {
      // fichas barajadas (nunca ya en orden); se tocan para ponerlas y se tocan puestas para quitarlas
      const trozos = p.f.trozos.map((x, i) => ({ ...x, id: i }));
      let banco = barajar(trozos);
      while (trozos.length > 1 && banco.every((x, i) => x.id === i)) banco = barajar(trozos);
      const puestas = [];
      const pintar = () => {
        $('.jg-cv-monta').innerHTML = `
          <div class="jg-linea jg-cv-linea">${puestas.map(x => `<button class="jg-ficha" data-q="${x.id}">${JL.fichaHtml(x)}</button>`).join('')}</div>
          <div class="jg-banco">${banco.map(x => {
            const usada = puestas.includes(x);
            return `<button class="jg-ficha ${usada ? 'usada' : ''}" data-id="${x.id}" ${usada ? 'disabled' : ''}>${JL.fichaHtml(x)}</button>`;
          }).join('')}</div>
          <div class="jg-comprobar"><button class="primario" id="jgComp" ${puestas.length === trozos.length ? '' : 'disabled'}>${t('comprobar')}</button></div>`;
        $$('.jg-banco .jg-ficha').forEach(b => (b.onclick = () => {
          const x = trozos[+b.dataset.id]; puestas.push(x); JL.decirTrozo(x); pintar();
        }));
        $$('.jg-cv-linea .jg-ficha').forEach(b => (b.onclick = () => { puestas.splice(puestas.indexOf(trozos[+b.dataset.q]), 1); pintar(); }));
        $('#jgComp').onclick = () => {
          const ok = puestas.every((x, i) => x.k === trozos[i].k);
          $('.jg-cv-linea').classList.add(ok ? 'bien' : 'mal');
          $$('.jg-cv-monta button').forEach(b => (b.disabled = true));
          hecho(ok);
        };
        encajarLuego();
      };
      pantalla(`${cab}<div class="jg-cv">${escena}${antes}<div class="jg-cv-monta"></div>${pista}</div>`);
      pintar();
    }
    activarSalida(); activarBurbujas(S);
    $('#jgPista').onclick = () => { const x = $('.jg-cv-pista-txt'); x.hidden = !x.hidden; encajarLuego(); };
    encajarLuego();
  }

  // ---------------------------------------------------------------- 📜 historia y examen
  // 22 «Historia y examen» (10-dic): una historia breve que se escucha (y se puede leer) y después un
  // examen de preguntas sobre ella.
  // niveles.js → historia: { titulo, escena (emoji), quien: { nombre, cara }, frases: ['línea', …],
  //   preguntas: [['pregunta', 'buena', 'mala', 'mala…'], …] }
  //   Preguntas y respuestas en la lengua de la pantalla (castellano: 'chino|español').
  const txtP = s => (JL.pantallaTxt ? JL.pantallaTxt(s) : String(s).split('|')[0]);
  function historia(l) {
    const hi = l.tema.juego.historia;
    pantalla(`
      ${barra(0, 10)}
      <div class="jg-cv-intro">
        <h2>${JL.tituloNodo(l)}</h2>
        <div class="jg-cv-escena grande">${hi.escena}</div>
        <div class="jg-cv-objetivo"><b>📜 ${t('historia')}</b><p>${t('escuchaHistoria')}</p></div>
      </div>
      <div class="pie"><button class="primario" id="jgSig">${t('empezar')}</button></div>`);
    activarSalida();
    const vistas = new Set(hi.fs.flatMap(f => f.trozos.map(kDe)).filter(k => JL.palabra(k)));
    const S = { l, hi, i: 0, q: 0, intentos: 0, aciertos: 0, xp: 0, t0: Date.now(), vistas };
    DEV.S = S;
    $('#jgSig').onclick = () => pasoHistoria(S);
  }
  function lineaHi(S, f, i) {
    return `<div class="jg-cv-b" data-i="${i}">
      <div class="jg-cv-quien"><span class="jg-cv-cara">${S.hi.quien.cara}</span><b>${S.hi.quien.nombre}</b>
        <button class="jg-cv-trad" title="🌐">🌐</button><button class="jg-v-oir jg-cv-oir" title="🔊">🔊</button></div>
      <div class="jg-cv-frase">${fraseHtml(f, { tocar: true })}</div>
      <div class="jg-trad jg-cv-t" hidden>${JL.tradFrase(f)}</div></div>`;
  }
  function activarLineas(S) {
    $$('.jg-cv-b').forEach(b => {
      const f = S.hi.fs[+b.dataset.i], tr = b.querySelector('.jg-cv-t');
      b.querySelector('.jg-cv-oir').onclick = () => JL.oir(f);
      b.querySelector('.jg-cv-trad').onclick = () => (tr.hidden = !tr.hidden);
    });
  }
  // la historia va saliendo frase a frase (cada una suena sola); después, el examen
  function pasoHistoria(S) {
    const fs = S.hi.fs, n = S.hi.preguntas.length, total = fs.length + n;
    if (S.i < fs.length) {
      const ultima = S.i === fs.length - 1;
      pantalla(`${barra(S.i, total)}
        <div class="jg-cv"><div class="jg-cv-escena">${S.hi.escena}</div>
          ${fs.slice(0, S.i + 1).map((f, i) => lineaHi(S, f, i)).join('')}</div>
        <div class="pie"><button class="primario" id="jgSig">${t(ultima ? 'alExamen' : 'continuar')}</button></div>`);
      activarSalida(); activarLineas(S);
      const bs = $$('.jg-cv-b');
      bs[bs.length - 1].scrollIntoView({ block: 'nearest' });
      // la frase se guarda YA: si pulsa «继续» antes de 250 ms, S.i ya ha avanzado (15-dic)
      const esta = fs[S.i];
      setTimeout(() => JL.oir(esta), 250);
      $('#jgSig').onclick = () => { S.i++; pasoHistoria(S); };
      return;
    }
    if (S.q >= n) return llegar(() => final(S));
    // la primera respuesta escrita es la buena; salen barajadas
    const [q, ...ops] = S.hi.preguntas[S.q];
    const orden = barajar(ops.map((o, i) => ({ o, i })));
    pantalla(`${barra(fs.length + S.q, total)}
      <div class="jg-ej">
        <p class="jg-consigna">${t('preguntaN', S.q + 1, n)}</p>
        <div class="jg-enunciado">${txtP(q)}</div>
        <details class="jg-hi-ver"><summary>📜 ${t('verHistoria')}</summary>${fs.map((f, i) => lineaHi(S, f, i)).join('')}</details>
        <div class="jg-ops">${orden.map((x, j) => `<button class="jg-op" data-i="${j}">${txtP(x.o)}</button>`).join('')}</div>
      </div>`);
    activarSalida(); activarLineas(S);
    const el = $('.jg-ej');
    conComprobar(el, j => orden[j].i === 0, ok => {
      S.intentos++;
      if (ok) { S.aciertos++; S.xp += 2; }
      el.insertAdjacentHTML('beforeend', `<div class="jg-comprobar"><button class="primario" id="jgSig">${t('continuar')}</button></div>`);
      $('#jgSig').onclick = () => { S.q++; pasoHistoria(S); };
    });
    encajarLuego();
  }

  // ---------------------------------------------------------------- ficha de una palabra tocada
  function hoja(k, temaId, sabidos = null) {   // sabidos: desde el cuaderno, el ejemplo sale de lo ya visto
    document.querySelectorAll('.jg-hoja-capa').forEach(x => x.remove());
    const tema = CURSO.find(x => x.id === temaId);
    const w = JL.buscar(k, tema);
    const gram0 = tema && tema.juego ? tema.juego.niveles.find(nv => (nv.gramDe || []).includes(k)) : null;
    // el truco de gramática NO sale si nombra lo que hay que poner en el hueco (regalaría la respuesta)
    const gram = gram0 && !nombra(gram0.gram, respuestasEnPantalla()) ? gram0 : null;
    // 11-dic: «la definición ha de explicar bien las palabras nuevas»: su dibujo, 🔊 y 🐢, el significado,
    // si es masculina o femenina (el artículo ya no va delante) y una frase del curso que la usa
    const dib = w && JL.dibujo ? JL.dibujo(w) : null;
    const gen = w && JL.generoDe ? JL.generoDe(w) : null;
    const ej = w ? ejemploDe(w, tema, sabidos) : null;
    const capa = document.createElement('div');
    capa.className = 'jg-hoja-capa';
    capa.innerHTML = `<div class="jg-hoja">
      ${w ? `<div class="jg-hoja-cab">
               ${dib ? `<div class="jg-hoja-dib${claseN(dib)}">${dib}</div>` : ''}
               <div class="jg-hoja-pal"><div class="jg-grande">${JL.palabraGrande(w)}</div><div class="jg-trad">${JL.tradPalabra(w)}</div></div>
               <div class="jg-hoja-oir"><button class="jg-v-oir" id="jgHojaOir">🔊</button><button class="jg-v-oir jg-hoja-lento" id="jgHojaLento">🐢</button></div>
             </div>
             ${gen ? `<span class="jg-hoja-gen ${gen.g}">${gen.html}</span>` : ''}
             ${ej ? `<button class="jg-hoja-ej" id="jgHojaEj"><span class="jg-hoja-ej-es">🔊 ${fraseHtml(ej, { nv: { nuevas: [w.k] } })}</span>
                       <span class="jg-hoja-ej-zh">${JL.tradFrase(ej)}</span></button>` : ''}`
          : `<div class="jg-grande">${esc(k)}</div>`}
      ${gram ? `<div class="jg-gram-txt">💡 ${Explica.juntas(gram.gram)}</div>` : ''}
      <button class="primario" id="jgHojaOk">${t('entiendo')}</button></div>`;
    document.body.appendChild(capa);
    if (w) {
      capa.querySelector('#jgHojaOir').onclick = () => JL.decir(w);
      capa.querySelector('#jgHojaLento').onclick = () => JL.decir(w, true);
      if (ej) capa.querySelector('#jgHojaEj').onclick = () => JL.oir(ej);
      JL.decir(w);
    }
    capa.onclick = e => { if (e.target === capa || e.target.id === 'jgHojaOk') capa.remove(); };
  }
  // 11-dic: lo que hay que poner en el hueco del ejercicio en pantalla (completa y escribe). La ficha de
  // otra palabra no puede nombrarlo: «buenas noches» enseñaba el truco «hasta mañana = 明天见», que era
  // justo la respuesta del hueco. Se devuelve en forma normalizada (minúsculas, sin signos).
  const plano = s => ` ${Lengua.norm(String(s).replace(/<[^>]*>/g, ' ')).replace(/[^\p{L}]+/gu, ' ').trim()} `;
  function respuestasEnPantalla() {
    const ej = document.querySelector('#jgEj') ? DEV.ej : null;
    if (!ej) return [];
    const trozos = ej.tipo === 'completa' ? (ej.huecos || []).map(i => ej.f.trozos[i])
      : ej.tipo === 'teclea' ? [ej.w || (ej.f && ej.f.trozos[ej.i]) || { txt: ej.resp }] : [];
    return trozos.filter(Boolean).flatMap(x => [x.txt, x.k].filter(Boolean)).map(s => plano(s).trim()).filter(Boolean);
  }
  const nombra = (texto, resps) => resps.some(r => plano(texto).includes(` ${r} `));

  // la frase de ejemplo: la más corta (de 2 fichas o más) del tema que la usa. NUNCA la del ejercicio en
  // pantalla ni la de sus opciones (su traducción regalaría la respuesta), ni una que lleve la del hueco
  function ejemploDe(w, tema, sabidos = null) {
    const ej = DEV.ej || {};
    const fuera = new Set([ej.f, ej.p, ...(ej.ops || [])].filter(Boolean).map(x => x.k));
    const resps = respuestasEnPantalla();
    // primero su tema; si no, cualquier tema del MISMO nivel (A1 con A1…), para no sacar frases difíciles
    const nivel = (w.tema || tema || {}).nivel;
    const mismos = CURSO.filter(x => x.juego && x.nivel === nivel);
    for (const tm of unico([tema, w.tema, ...mismos].filter(x => x && x.juego), x => x.id)) {
      const fs = tm.juego.niveles.filter(nv => !sabidos || sabidos.includes(nv)).flatMap(nv => nv.frases || [])
        .filter(f => f.trozos && f.trozos.length >= 2 && !fuera.has(f.k) && f.trozos.some(x => kDe(x) === w.k) && !nombra(f.txt, resps));
      if (fs.length) return fs.sort((a, b) => a.trozos.length - b.trozos.length)[0];
    }
    return null;
  }

  // 21-dic (punto 5): las palabras enseñadas hasta el juego de esta lección, incluido (para que la 💡 explique
  // solo lo visto). Un Set de claves tal cual se enseñan ('soy', 'buenos días'); null fuera del camino.
  const CONOCIDAS = new Map();
  function conocidas(l) {
    const ref = l && (l.nivel || (l.pool && l.pool[l.pool.length - 1]));
    if (!ref || !ref.orden) return null;
    if (!CONOCIDAS.has(ref.orden)) {
      const nvs = EN_ORDEN.slice(0, ref.orden);
      const s = new Set(nvs.flatMap(nv => nv.nuevas));
      // .vistas: TODAS las palabras que ya ha visto, sueltas: las enseñadas y las de las frases de esos juegos
      // («lo visto hasta esa lección, o lo que se enseña en esa lección»)
      const trocear = t => String(t || '').toLowerCase().replace(/[^\p{L}\s'-]/gu, ' ').split(/\s+/).filter(Boolean);
      s.vistas = new Set([...s].flatMap(trocear).concat(nvs.flatMap(nv => (nv.frases || []).flatMap(f => trocear(f.txt)))));
      CONOCIDAS.set(ref.orden, s);
    }
    return CONOCIDAS.get(ref.orden);
  }

  // _dev: solo para probar desde la consola (armar un juego y pintar un ejercicio suelto)
  return { integrar, caminoHtml, activarCamino, perfilHtml, activarPerfil, pedirNombre, abrir, empezar, conocidas,
           preparar, libre, repaso, coronasListas, puedeLibre: () => nivelesSabidos().length > 0,
           barra, llegar, sabidos: nivelesSabidos, ficha: (k, temaId) => hoja(k, temaId, nivelesSabidos()),   // 22-dic: para el cuaderno (cuaderno.js)
           _dev: Object.assign(DEV, { armar, PINTAR, jugar, vestir, dibujoDe, SIN_BOLA, leyenda, hoja, final, conSalto, saltar }) };
})();
