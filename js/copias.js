// =====================================================================================
//  💾 QUE NO SE PIERDA SU PROGRESO (22-dic-2026: «si le voy a pasar el programa y luego
//  hago actualizaciones no quiero que se pierda su progreso»)
//
//  El progreso vive en el navegador de Nora (localStorage), no en los ficheros del curso. Aquí, tres redes:
//
//   1. APARTAR en vez de borrar: lo que esta versión no reconoce (un tema que falta) se guarda en
//      P.aparte, y vuelve solo a su sitio el día que el tema reaparece. Antes se borraba al abrir.
//   2. FOTO de cada día: la primera vez que se abre (o se guarda) ese día, se copia el progreso TAL COMO
//      ESTABA, antes de que la versión nueva lo toque. Se quedan las 3 últimas y una por semana de las 2
//      semanas anteriores. Para volver a una: ficha 🐾 → «Volver a un día anterior».
//   3. FICHERO: descargar el progreso (💾 en la portada, Ctrl+S o en la ficha 🐾) y cargarlo (en la ficha). Es lo único que la salva si Safari borra
//      sus datos o si cambia la dirección del curso.
//
//  Las claves salen de CLAVE (app.js), así que el fichero vale igual para los otros cursos.
// =====================================================================================
const Copias = (() => {
  const curso = () => CLAVE.split('.')[0];
  const K = () => ({ progreso: CLAVE, tiempo: curso() + '.tiempo.v1', nivel: curso() + '.nivel' });
  const claveCopias = () => curso() + '.copias.v1';
  const claveFichero = () => curso() + '.fichero.v1';   // el día que descargó el último fichero
  const SECCIONES = ['srs', 'hechas', 'notas'];
  const lee = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const objeto = txt => { try { const o = JSON.parse(txt); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch (_) { return null; } };

  // ---------------------------------------------------------------- 1. apartar en vez de borrar
  // existe = { srs: id => ¿hay esa palabra o frase?, hechas: id => ¿hay esa lección?, notas: … }
  function ordenar(d, existe) {
    const ap = d.aparte = d.aparte || {};
    SECCIONES.forEach(s => {
      const act = d[s], cajon = ap[s] = ap[s] || {};
      Object.keys(cajon).forEach(id => { if (existe[s](id)) { if (!(id in act)) act[id] = cajon[id]; delete cajon[id]; } });
      Object.keys(act).forEach(id => { if (!existe[s](id)) { cajon[id] = act[id]; delete act[id]; } });
    });
  }

  // ---------------------------------------------------------------- 2. la foto de cada día
  const leerCopias = () => objeto(lee(claveCopias())) || {};
  const estado = () => Object.fromEntries(Object.entries(K()).map(([n, k]) => [n, lee(k)]));
  const semana = f => Math.floor((Date.parse(f + 'T12:00Z') / 864e5 + 3) / 7);
  // las 3 últimas + una por semana (la más reciente de cada una) de las 2 semanas anteriores a esas
  function podar(c) {
    const dias = Object.keys(c).sort().reverse(), quedan = dias.slice(0, 3), semanas = new Set(quedan.map(semana));
    dias.slice(3).forEach(d => { if (quedan.length < 5 && !semanas.has(semana(d))) { quedan.push(d); semanas.add(semana(d)); } });
    return Object.fromEntries(quedan.map(d => [d, c[d]]));
  }
  // siempre = true: aunque ya haya foto de hoy (antes de cargar un fichero o volver atrás)
  let fotoDe = null;   // el día de la última foto: así no se releen las copias en cada guardado
  function foto(siempre = false) {
    const h = hoy();
    if (fotoDe === h && !siempre) return;
    const c = leerCopias(), ahora = estado();
    if (!objeto(ahora.progreso)) return;
    if (!siempre) fotoDe = h;
    if (c[h] && !siempre) return;
    if (siempre) c.antes = ahora; else c[h] = ahora;   // «antes» no pisa la foto del día
    const { antes, ...dias } = c;
    const nuevo = podar(dias);
    if (antes) nuevo.antes = antes;
    for (;;) {   // ¿no cabe? fuera la más vieja, y otra vez
      try { localStorage.setItem(claveCopias(), JSON.stringify(nuevo)); return; } catch (_) {}
      const viejo = Object.keys(nuevo).sort()[0];
      if (!viejo) return;
      delete nuevo[viejo];
    }
  }
  // sin sitio en el navegador: fuera la foto más vieja. Devuelve false si ya no queda ninguna.
  function soltar() {
    const c = leerCopias(), viejo = Object.keys(c).sort()[0];
    if (!viejo) return false;
    delete c[viejo];
    try { localStorage.setItem(claveCopias(), JSON.stringify(c)); } catch (_) { return false; }
    return true;
  }
  // guardar el progreso: si no cabe, manda el progreso sobre las fotos
  function escribir(txt) {
    foto();
    for (;;) {
      try { localStorage.setItem(CLAVE, txt); return true; } catch (_) { if (!soltar()) return false; }
    }
  }
  // al abrir: el progreso guardado. Si está estropeado, se aparta y se usa la última foto buena
  function cargar() {
    if (typeof Disco !== 'undefined') Disco.traer();   // en la app del Mac, lo del disco (disco.js)
    const txt = lee(CLAVE), d = objeto(txt);
    if (d) { foto(); return d; }
    if (!txt) return null;
    try { localStorage.setItem(CLAVE + '.roto', txt); } catch (_) {}
    const c = leerCopias();
    const bueno = Object.keys(c).filter(k => k !== 'antes').sort().reverse().map(k => objeto(c[k].progreso)).find(Boolean);
    return bueno || null;
  }

  // ---------------------------------------------------------------- 3. el fichero
  const paquete = () => JSON.stringify({ tipo: 'progreso', curso: curso(), fecha: hoy(), datos: estado() });
  function descargar() {
    guardar();
    const url = URL.createObjectURL(new Blob([paquete()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = `${curso()}-${hoy()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    try { localStorage.setItem(claveFichero(), hoy()); } catch (_) {}
  }
  // 25-dic: con servidor.ps1, al fichero de la carpeta del curso; si no se puede, se descarga como siempre
  const enDisco = () => typeof Disco !== 'undefined' && Disco.activo();
  async function salvar() {
    if (enDisco() && await Disco.yaMismo()) return 'la carpeta del curso';
    descargar();
    return 'Descargas';
  }
  // ¿es un fichero de ESTE curso? → sus datos, o null
  function abrirPaquete(txt) {
    const p = objeto(txt);
    if (!p || p.tipo !== 'progreso' || p.curso !== curso() || !p.datos) return null;
    const d = objeto(p.datos.progreso);
    return d && objeto(JSON.stringify(d.hechas || null)) ? { fecha: String(p.fecha || ''), datos: p.datos } : null;
  }
  // cambia TODO por lo de esos datos y vuelve a abrir el curso (lo de ahora queda en la foto «antes»)
  function poner(datos) {
    foto(true);
    if (!meter(datos)) return false;
    location.reload();
    return true;
  }
  function meter(datos) {
    const ks = K();
    for (;;) {
      try { localStorage.setItem(ks.progreso, datos.progreso); break; } catch (_) { if (!soltar()) return false; }
    }
    ['tiempo', 'nivel'].forEach(n => {
      try { if (typeof datos[n] === 'string') localStorage.setItem(ks[n], datos[n]); } catch (_) {}
    });
    return true;
  }

  // ---------------------------------------------------------------- la tarjeta de la ficha 🐾
  const cuantas = txt => { const d = objeto(txt); return d ? Object.keys(d.hechas || {}).length : 0; };
  const fechaZh = f => (/^\d{4}-\d\d-\d\d$/.test(f) ? fechaBonita(f) : '');
  function tarjetaHtml() {
    const c = leerCopias(), ult = lee(claveFichero());
    const filas = Object.keys(c).sort((a, b) => (a === 'antes' ? -1 : b === 'antes' ? 1 : a < b ? 1 : -1));
    return `
      <p class="cp-txt">${enDisco() ? 'Tu progreso se guarda solo en la carpeta del curso, dentro de «progreso». Si cambias de ordenador, copia la carpeta entera.'
        : 'Guarda tu progreso en un fichero: si cambias de ordenador o el navegador borra los datos, con él lo recuperas.'}</p>
      <div class="cp-botones">
        <button class="primario" id="cpGuardar">💾 Guardar mi progreso</button>
        <button id="cpCargar">📂 Cargar un fichero</button>
        <input type="file" id="cpFichero" accept=".json,application/json" hidden>
      </div>
      <p class="cp-ultimo" id="cpUltimo">${enDisco() ? '' : ult ? `Último guardado: ${fechaZh(ult)}` : `Aún no has guardado ninguno`}</p>
      <div id="cpAviso"></div>
      ${filas.length ? `<details class="cp-antes"><summary>🕘 Volver a un día anterior</summary>
        ${filas.map(k => `<div class="cp-fila"><span>${k === 'antes' ? `Lo que había antes del último cambio` : fechaZh(k)}
          <small>✅ ${cuantas(c[k].progreso)} lecciones</small></span><button data-c="${k}">Volver</button></div>`).join('')}</details>` : ''}`;
  }
  function activarTarjeta() {
    const el = id => document.getElementById(id);
    const aviso = html => { el('cpAviso').innerHTML = `<div class="cp-aviso">${html}</div>`; };
    // antes de cambiar nada: cuánto hay ahora y cuánto habrá
    const preguntar = datos => {
      guardar();
      aviso(`<p>Ahora: ✅ ${cuantas(lee(CLAVE))} lecciones → pasarás a: ✅ ${cuantas(datos.progreso)}</p>
        <div class="cp-botones"><button class="primario" id="cpSi">Sí, cambiar</button><button id="cpNo">Cancelar</button></div>`);
      el('cpSi').onclick = () => { if (!poner(datos)) aviso(`❌ No hay sitio en el navegador`); };
      el('cpNo').onclick = () => { el('cpAviso').innerHTML = ''; };
    };
    el('cpGuardar').onclick = async () => { const d = await salvar(); if (el('cpUltimo')) el('cpUltimo').innerHTML = `✅ Guardado: está en ${d}`; };
    el('cpCargar').onclick = () => el('cpFichero').click();
    el('cpFichero').onchange = async e => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      const p = abrirPaquete(await f.text());
      if (p) preguntar(p.datos); else aviso(`❌ Este fichero no es un progreso de este curso`);
    };
    document.querySelectorAll('.cp-fila button').forEach(b => (b.onclick = () => preguntar(leerCopias()[b.dataset.c])));
  }

  // ---------------------------------------------------------------- 💾 guardar de un toque
  // 22-dic: «quiero una tecla/icono de acceso rápido para grabar, que no tenga que entrar en el perfil».
  // En la portada, debajo del cronómetro; y con Ctrl+S (⌘S en el Mac) desde cualquier pantalla.
  const botonHtml = () => `<button class="racha chip-boton cp-rapido" title="Guardar mi progreso · Ctrl+S / ⌘S" aria-label="Guardar mi progreso"><span class="cp-dib">💾</span><span class="cp-pal">Guardar</span></button>`;
  let quitar = 0;
  async function rapido() {
    const donde = await salvar();
    let m = document.querySelector('.cp-listo');
    if (!m) document.body.appendChild(m = Object.assign(document.createElement('div'), { className: 'cp-listo' }));
    m.setAttribute('role', 'status');
    m.innerHTML = `<b>✅ ¡Progreso guardado!</b><span>Está en ${donde}</span>`;
    m.classList.remove('sale'); void m.offsetWidth; m.classList.add('sale');
    clearTimeout(quitar); quitar = setTimeout(() => m.remove(), 3200);
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.cp-rapido')) rapido(); });
  // en captura y sin dejarla pasar: si no, en los ejercicios de teclear también escribiría una «s»
  addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || String(e.key).toLowerCase() !== 's') return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!e.repeat) rapido();
  }, true);

  return { botonHtml, ordenar, cargar, escribir, foto, tarjetaHtml, activarTarjeta, paquete, abrirPaquete, poner, podar,
           estado, meter, hayAlgo: () => !!objeto(lee(CLAVE)) };   // para disco.js
})();
