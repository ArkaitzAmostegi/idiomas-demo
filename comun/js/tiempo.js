// =====================================================================================
//  ⏱️ TIEMPO DE ESTUDIO (17-dic-2026: «una zona donde pueda mirar el tiempo que ha
//  estado en el día haciendo ejercicios, el tiempo total, un gráfico por días, semanas, meses»)
//
//  · Cómo se cuenta: cada 5 s, si hay una LECCIÓN ABIERTA (no en la portada ni en ⏱️🔥🐾), la página está a la vista Y Lin ha tocado algo (o ha sonado
//    la voz) en el último minuto, se suman 5 s al día de hoy. Si deja el Mac abierto y se va,
//    a los 60 s deja de contar.
//  · Dónde se guarda: en ESTE navegador (localStorage «<curso>.tiempo.v1» = { '2026-12-17': segundos }),
//    aparte del progreso. Igual que la racha, solo se ve en el aparato donde estudia.
//  · Dónde se ve: el botón «⏱️ 12分» de la cabecera, al lado de la 🔥, abre la pantalla.
//  (Mismo fichero en el castellano y en el inglés: solo cambia la clave, que sale de CLAVE de app.js.)
// =====================================================================================
const Tiempo = (() => {
  const PASO = 5;            // segundos por tic
  const QUIETO = 60 * 1000;  // sin tocar nada durante 1 minuto = ya no está estudiando
  const clave = () => (typeof CLAVE !== 'undefined' ? CLAVE.split('.')[0] : 'curso') + '.tiempo.v1';
  const dosCifras = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${dosCifras(d.getMonth() + 1)}-${dosCifras(d.getDate())}`;

  // Lo contado y aún sin guardar vive en «pendiente». Al guardar se SUMA a lo que haya en el navegador
  // (leído en ese momento), así dos pestañas abiertas no se pisan el tiempo la una a la otra.
  let pendiente = {};
  const delNavegador = () => { try { return JSON.parse(localStorage.getItem(clave())) || {}; } catch (_) { return {}; } };
  const leer = () => {
    const d = delNavegador();
    Object.entries(pendiente).forEach(([k, s]) => (d[k] = (d[k] || 0) + s));
    return d;
  };
  const guardar = () => {
    if (!Object.keys(pendiente).length) return;
    try { localStorage.setItem(clave(), JSON.stringify(leer())); pendiente = {}; } catch (_) {}
  };

  // ---------------------------------------------------------------- contar
  let ultimo = Date.now();
  const actividad = () => (ultimo = Date.now());
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(ev => addEventListener(ev, actividad, { passive: true, capture: true }));
  // Solo cuenta HACIENDO EJERCICIOS (17-dic, «está contando el tiempo solo por estar en la
  // aplicación»). Las pantallas de menú llevan la cabecera (portada, pestaña 拼写) o son las del ⏱️ 🔥 🐾
  // (.tiempo): ahí no cuenta. Todo lo demás es una lección abierta: ejercicios, repaso, guía,
  // historia y el resultado del final. (22-dic: .md-izq = la portada en tres columnas, diseno.js:
  // ahí la cabecera ya no cuelga de #app y la portada volvía a contar.)
  const enEjercicio = () => {
    const app = document.getElementById('app');
    return !!(app && app.firstElementChild) && !app.querySelector(':scope > .cabecera, :scope > .tiempo, :scope > .md-izq');
  };
  let sinGuardar = 0;
  setInterval(() => {
    if ('speechSynthesis' in window && speechSynthesis.speaking) actividad();   // escuchar una historia también es estudiar
    if (document.visibilityState !== 'visible' || Date.now() - ultimo > QUIETO || !enEjercicio()) return;
    const hoy = iso(new Date());
    pendiente[hoy] = (pendiente[hoy] || 0) + PASO;
    if ((sinGuardar += PASO) >= 15) { sinGuardar = 0; guardar(); }
    const chip = document.getElementById('tiempoHoy');   // el botón de la cabecera se pone al día solo
    if (chip) chip.textContent = `⏱️ ${corto(hoySeg())}`;
  }, PASO * 1000);
  addEventListener('pagehide', guardar);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') guardar(); });

  // ---------------------------------------------------------------- sumar por periodos
  const segDe = (fecha, d = leer()) => d[iso(fecha)] || 0;
  const hoySeg = () => segDe(new Date());
  const total = () => Object.values(leer()).reduce((a, b) => a + b, 0);
  const diasConEstudio = () => Object.values(leer()).filter(s => s >= 60).length;
  const lunes = f => { const d = new Date(f); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
  const sumaEntre = (desde, hasta, datos = leer()) => {   // [desde, hasta)
    let s = 0;
    for (const d = new Date(desde); d < hasta; d.setDate(d.getDate() + 1)) s += segDe(d, datos);
    return s;
  };
  // las barras de cada vista: [{ etiqueta, detalle, seg, actual }] (el navegador se lee UNA vez)
  function barras(vista) {
    const datos = leer();
    const segDe_ = f => segDe(f, datos), sumaEntre_ = (a, b) => sumaEntre(a, b, datos);
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const out = [];
    if (vista === 'dias') {
      for (let i = 13; i >= 0; i--) {
        const d = new Date(hoy); d.setDate(d.getDate() - i);
        out.push({ etiqueta: `${d.getDate()}`, detalle: `${d.getMonth() + 1}月${d.getDate()}日 · 星期${'日一二三四五六'[d.getDay()]}`,
          detalleEs: `${d.getDate()}/${d.getMonth() + 1}`, seg: segDe_(d), actual: i === 0 });
      }
    } else if (vista === 'semanas') {
      const esta = lunes(hoy);
      for (let i = 11; i >= 0; i--) {
        const ini = new Date(esta); ini.setDate(ini.getDate() - 7 * i);
        const fin = new Date(ini); fin.setDate(fin.getDate() + 7);
        const dom = new Date(fin); dom.setDate(dom.getDate() - 1);
        out.push({ etiqueta: `${ini.getMonth() + 1}/${ini.getDate()}`, detalle: `${ini.getMonth() + 1}月${ini.getDate()}日 – ${dom.getMonth() + 1}月${dom.getDate()}日`,
          detalleEs: `semana del ${ini.getDate()}/${ini.getMonth() + 1} al ${dom.getDate()}/${dom.getMonth() + 1}`, seg: sumaEntre_(ini, fin), actual: i === 0 });
      }
    } else {
      for (let i = 11; i >= 0; i--) {
        const ini = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
        const fin = new Date(hoy.getFullYear(), hoy.getMonth() - i + 1, 1);
        out.push({ etiqueta: `${ini.getMonth() + 1}月`, detalle: `${ini.getFullYear()}年${ini.getMonth() + 1}月`,
          detalleEs: `${ini.getMonth() + 1}/${ini.getFullYear()}`, seg: sumaEntre_(ini, fin), actual: i === 0 });
      }
    }
    return out;
  }

  // ---------------------------------------------------------------- formato
  // corto: para la cabecera y las barras («25分», «1.5时»); largo: para las cifras grandes
  function corto(seg) {
    const m = Math.floor(seg / 60);
    if (m < 60) return `${m}分`;
    const h = m / 60;
    return `${h < 10 ? h.toFixed(1).replace(/\.0$/, '') : Math.round(h)}时`;
  }
  function largo(seg) {
    const m = Math.floor(seg / 60), h = Math.floor(m / 60);
    return h ? `${h} 小时 ${m % 60} 分钟` : `${m} 分钟`;
  }
  const largoEs = seg => { const m = Math.floor(seg / 60), h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : `${m} min`; };

  // ---------------------------------------------------------------- pantalla
  const VISTAS = [['dias', '按天', 'Por días'], ['semanas', '按周', 'Por semanas'], ['meses', '按月', 'Por meses']];
  let vista = 'dias';

  // el botón de la cabecera (va al lado de la 🔥)
  // (17-dic, «que se vea que es un botón») → sombra de caramelo + flechita ›
  const botonHtml = () => `<button class="racha chip-boton tiempo-chip" title="今天学习的时间 · 点一下看图表"><span id="tiempoHoy">⏱️ ${corto(hoySeg())}</span><span class="tiempo-flecha">›</span></button>`;
  function activarBoton(volver) {
    const b = document.querySelector('.tiempo-chip');
    if (b) b.onclick = () => pantallaTiempo(volver);
  }

  function graficoHtml(bs) {
    const max = Math.max(...bs.map(b => b.seg), 60);
    const maxI = bs.reduce((mi, b, i) => (b.seg > bs[mi].seg ? i : mi), 0);
    return `<div class="tg-grafico" data-v="${vista}" role="list">${bs.map((b, i) => {
      const alto = b.seg ? Math.max(3, 100 * b.seg / max) : 0;
      // etiqueta de valor solo en la barra actual y en la más alta (no un número en cada barra)
      const valor = b.seg && (b.actual || i === maxI) ? `<span class="tg-valor">${corto(b.seg)}</span>` : '';
      return `<button class="tg-col ${b.actual ? 'actual' : ''}" data-i="${i}" role="listitem" aria-label="${b.detalle}：${largo(b.seg)}">
        <span class="tg-zona">${valor}<span class="tg-barra ${alto ? '' : 'cero'}" style="height:${alto}%"></span></span>
        <span class="tg-etiqueta">${b.etiqueta}</span></button>`;
    }).join('')}</div>`;
  }

  function pantallaTiempo(volver) {
    speechSynthesis.cancel();
    guardar();
    const bs = barras(vista);
    const hoy = new Date();
    const semana = sumaEntre(lunes(hoy), new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1));
    const ult = bs[bs.length - 1];
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="tiempo">
        <div class="tiempo-cab"><button class="tiempo-volver" id="tVolver">←</button>
          <h2>⏱️ 学习时间${pri('Tiempo de estudio')}</h2><span></span></div>
        <div class="tiempo-cifras">
          <div class="tc tc-fuerte"><small>☀️ 今天${pri('hoy')}</small><b>${largo(hoySeg())}</b>${pr(largoEs(hoySeg()))}</div>
          <div class="tc"><small>📆 这周${pri('esta semana')}</small><b>${largo(semana)}</b>${pr(largoEs(semana))}</div>
          <div class="tc"><small>🌈 一共${pri('en total')}</small><b>${largo(total())}</b>${pr(`${largoEs(total())} · ${diasConEstudio()} días`)}</div>
        </div>
        <div class="tiempo-tarjeta tg-tarjeta">
          <nav class="tiempo-vistas">${VISTAS.map(([v, zh, es]) => `<button data-v="${v}" class="${v === vista ? 'activa' : ''}">${zh}${pri(es)}</button>`).join('')}</nav>
          ${graficoHtml(bs)}
          <p class="tg-detalle" id="tgDetalle"></p>
        </div>
        <p class="pista tiempo-nota">💡 只算做练习的时间：在首页不算，一分钟不动也不算。${pr('Solo cuenta el tiempo haciendo ejercicios: en la portada no cuenta, y si pasa un minuto sin tocar nada, tampoco.')}</p>
      </div>`;
    window.scrollTo(0, 0);
    // tocar (o pasar el ratón por) una barra: su fecha y su tiempo, debajo del gráfico
    const detalle = document.getElementById('tgDetalle');
    const mostrar = i => {
      const b = bs[i];
      app.querySelectorAll('.tg-col').forEach(c => c.classList.toggle('elegida', +c.dataset.i === i));
      detalle.innerHTML = `${b.detalle}：<b>${largo(b.seg)}</b>${pri(`${b.detalleEs}: ${largoEs(b.seg)}`)}`;
    };
    app.querySelectorAll('.tg-col').forEach(c => {
      c.onclick = () => mostrar(+c.dataset.i);
      c.onmouseenter = () => mostrar(+c.dataset.i);
    });
    mostrar(bs.indexOf(ult));
    app.querySelectorAll('.tiempo-vistas button').forEach(b => (b.onclick = () => { vista = b.dataset.v; pantallaTiempo(volver); }));
    document.getElementById('tVolver').onclick = volver;
  }

  return { botonHtml, activarBoton, pantalla: pantallaTiempo, hoySeg, total, barras, _datos: leer };
})();
