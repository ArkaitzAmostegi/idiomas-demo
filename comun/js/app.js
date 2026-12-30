// ============================================================
//  LA APP: inicio, lecciones, ejercicios y repaso (parte 听说 = oír y hablar)
//  La parte 拼写 (escribir) vive en escribir.js.
//  La comparten los dos cursos que se explican en chino (castellano e inglés); lo de cada uno, en MOTOR (js/motor.js).
//  Todo lo que ve ella está en chino; los comentarios, en castellano para el autor.
// ============================================================

const NOMBRE_NIVEL = { 1: 'A1', 2: 'A2', 3: 'B1', 4: 'B2' };
const TODOS_LOS_NIVELES = [1, 2, 3, 4].filter(n => CURSO.some(t => (t.nivel || 1) === n));

// ---------- del temario a una lista de lecciones ----------
// Línea de datos:  'español | 中文 | acepta'   (acepta = otras formas que puede oír el reconocedor)
function leerLinea(linea, tema, tipo, i) {
  const [txt, zh, acepta] = linea.split('|').map(s => s.trim());
  return {
    id: `${tema.id}${tipo[0]}-${i}`, txt, zh,
    toks: Lengua.palabras(Lengua.norm(txt)),
    acepta: acepta ? acepta.split(',') : [],
    palabra: tipo === 'palabras' && tema.cuenta !== false,   // cuenta como vocabulario del nivel
    tema,
  };
}

// Los temas vienen de varios ficheros (datos-a1.js, datos-a1-mas.js…): se ordenan por nivel
// para que el modo juego vaya A1 → A2 → B1 → B2 aunque un nivel se amplíe en otro fichero.
// Encima de eso manda UNIDADES (unidades.js): ordena el curso como los libros y fija el nivel.
(() => {
  const porIdT = Object.fromEntries(CURSO.map(t => [t.id, t]));
  const cuantasPorNivel = {};
  const ordenados = [];
  (typeof UNIDADES === 'undefined' ? [] : UNIDADES).forEach(u => {
    u.num = cuantasPorNivel[u.nivel] = (cuantasPorNivel[u.nivel] || 0) + 1;
    u.temas.forEach(id => {
      const t = porIdT[id];
      if (!t) return console.warn('unidades.js: no existe el tema', id);
      if (t.unidad) return console.warn('unidades.js: tema repetido', id);
      t.nivel = u.nivel; t.unidad = u; ordenados.push(t);
    });
  });
  CURSO.filter(t => !t.unidad).forEach(t => { console.warn('tema sin unidad:', t.id); ordenados.push(t); });
  CURSO.splice(0, CURSO.length, ...ordenados);
})();
CURSO.sort((a, b) => (a.nivel || 1) - (b.nivel || 1));   // sort estable: dentro del nivel, el orden de las unidades
const LECCIONES = [];
const temasPorNivel = {};
CURSO.forEach(tema => {
  tema.nivel = tema.nivel || 1;
  tema.num = tema.cuenta === false ? 0 : (temasPorNivel[tema.nivel] = (temasPorNivel[tema.nivel] || 0) + 1);
  tema.palabras = (tema.palabras || []).map((l, i) => leerLinea(l, tema, 'palabras', i));
  tema.frases = (tema.frases || []).map((l, i) => leerLinea(l, tema, 'frases', i));
  if (tema.palabras.length) LECCIONES.push({
    id: tema.id + 'p', tema, tipo: 'palabras', titulo: '单词', es: 'Palabras',
    intro: tema.intro, frases: tema.palabras,
  });
  if (tema.frases.length) LECCIONES.push({
    id: tema.id + 'f', tema, tipo: 'frases', titulo: '句子', es: 'Frases',
    intro: '现在把这些单词放进<b>真正的句子</b>里：听一听，排一排，再大声说出来。' + pr('Ahora mete esas palabras en frases de verdad: escúchalas, ordénalas y dilas en voz alta.'),
    frases: tema.frases,
  });
});
LECCIONES.forEach(l => l.frases.forEach(f => (f.leccion = l.id)));
const FRASES = LECCIONES.flatMap(l => l.frases);
const PALABRAS = FRASES.filter(f => f.palabra);

// ---------- lecciones extra de cada tema (cortas, ~7 ejercicios, solo con sus palabras) ----------
//   练 练习  — empareja, completa, construye…  (2 por tema; 3 si tiene más de 10 palabras)
//   听 听力  — solo oído: qué has oído, dónde va la fuerza, emparejar sonidos y dictado
//   说 口语  — decir en voz alta palabras y frases del tema
// Para «completa» hace falta saber en qué frases sale cada palabra: se indexan todos los
// trozos de 1 a 4 palabras seguidas de cada frase ('la familia' sale en 'quiero a mi familia'… no; en 'la familia es…' sí).
CURSO.forEach((t, i) => (t.idx = i));
const FRASES_DE = {};
LECCIONES.filter(l => l.tipo === 'frases').flatMap(l => l.frases).forEach(f => {
  const vistos = new Set();
  for (let n = 1; n <= 4; n++) for (let i = 0; i + n <= f.toks.length; i++) {
    const clave = f.toks.slice(i, i + n).join(' ');
    if (!vistos.has(clave)) { vistos.add(clave); (FRASES_DE[clave] = FRASES_DE[clave] || []).push(f); }
  }
});
const INTRO_EXTRA = {
  practica: '<b>短短的、各种各样的</b>练习：连线、填空、组句子。' + pr('Ejercicios cortos y variados: unir, completar, formar frases.'),
  oido: '全部<b>用耳朵</b>：听一听，找重音，把听到的句子排好。' + pr('Todo de oído: escucha, busca la sílaba fuerte y ordena lo que oyes.'),
  habla: '<b>大声说出来</b>！如果现在不方便说话，可以跳过。' + pr('¡Dilo en voz alta! Si ahora no puedes hablar, sáltalo.'),
};
const EXTRAS = {};
CURSO.forEach(tema => {
  if (tema.cuenta === false || tema.palabras.length < 3) return;
  const ws = tema.palabras, grande = ws.length > 10;
  const extra = (id, tipo, titulo, words) => ({
    id: tema.id + id, tema, tipo, titulo, intro: INTRO_EXTRA[tipo],
    es: { practica: 'Práctica', oido: 'Oído', habla: 'Pronunciar' }[tipo] + ((titulo.match(/ \d+$/) || [''])[0]),
    frases: [], words, muestra: words.slice(0, 4).map(w => w.txt).join(' · '),
  });
  const n = grande ? 3 : 2, trozo = Math.ceil(ws.length / n);
  const p = Array.from({ length: n }, (_, k) =>
    extra(`x${k + 1}`, 'practica', `练习 ${k + 1}`, grande ? ws.slice(k * trozo, (k + 1) * trozo) : ws));
  EXTRAS[tema.id] = [p[0], extra('o', 'oido', '听力', ws), p[1], extra('h', 'habla', '口语', ws), ...p.slice(2)];
});
{ // orden: 单词 → 句子 → 练习 1 → 听力 → 练习 2 → 口语 (→ 练习 3)
  const base = [...LECCIONES];
  LECCIONES.length = 0;
  CURSO.forEach(t => LECCIONES.push(...base.filter(l => l.tema === t), ...(EXTRAS[t.id] || [])));
}
// Los temas ya pasados al camino de HelloChinese (niveles.js) cambian sus lecciones por nodos.
// Va ANTES de leer el progreso, para que no se borren los ids nuevos.
if (typeof Juego !== 'undefined') Juego.integrar();
const porId = id => FRASES.find(f => f.id === id);
const leccionPorId = id => LECCIONES.find(l => l.id === id);

// ---------- fechas ----------
const fechaISO = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const enDias = n => { const d = new Date(); d.setDate(d.getDate() + n); return fechaISO(d); };
const hoy = () => enDias(0);
const fechaBonita = iso => { const [a, m, d] = iso.split('-'); return `${+m}月${+d}日`; };

// ---------- progreso (se guarda en el navegador) ----------
const INTERVALOS = [1, 3, 7, 14, 30];  // días hasta el siguiente repaso, por caja
const CLAVE = MOTOR.curso + '.progreso.v1';
const P = (() => {
  const d = Copias.cargar() || {};   // hace la foto del día ANTES de tocar nada (copias.js, 22-dic)
  d.hechas = d.hechas || {};
  d.srs = d.srs || {};
  d.escritura = d.escritura || {};
  d.notas = d.notas || {};
  d.racha = d.racha || { ultimo: null, dias: 0 };
  // 22-dic: lo que esta versión no reconoce ya NO se borra: se aparta, y vuelve si el tema reaparece
  const ids = new Set(FRASES.map(f => f.id)), lecs = new Set(LECCIONES.map(l => l.id));
  Copias.ordenar(d, { srs: id => ids.has(id), hechas: id => lecs.has(id), notas: id => lecs.has(id) });
  return d;
})();
function guardar() { Copias.escribir(JSON.stringify(P)); }
function apuntarRacha() {
  if (P.racha.ultimo !== hoy()) {
    P.racha.dias = P.racha.ultimo === enDias(-1) ? P.racha.dias + 1 : 1;
    P.racha.ultimo = hoy();
  }
  Racha.premiar();   // 🔥 el día al calendario, el récord y las medallas (racha.js, 17-dic)
}
const rachaVisible = () => (P.racha.ultimo === hoy() || P.racha.ultimo === enDias(-1) ? P.racha.dias : 0);
Empezar.aplicar();   // lo elegido en la portada: nombre y nivel (empezar.js)
Racha.preparar();   // rellena P.dias / récord / medallas con lo que ya había (racha.js)
// 21-dic: los 🏆 Gran repaso nuevos en un tramo ya pasado se dan por hechos (no cierran el camino)
if (typeof Juego !== 'undefined' && Juego.preparar) Juego.preparar();
const pendientes = () => Object.entries(P.srs).filter(([, s]) => s.vence <= hoy()).map(([id]) => porId(id)).filter(Boolean);
const palabrasDelNivel = n => PALABRAS.filter(f => f.tema.nivel === n);
const palabrasSabidas = n => palabrasDelNivel(n).filter(f => P.hechas[f.leccion]).length;
function aciertosDelNivel(n) {
  const notas = LECCIONES.filter(l => l.tema.nivel === n && P.notas[l.id]).map(l => P.notas[l.id].ultima);
  return notas.length ? Math.round(notas.reduce((a, b) => a + b, 0) / notas.length) : null;
}

// ---------- utilidades ----------
const $app = document.getElementById('app');
const barajar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const azar = a => a[Math.floor(Math.random() * a.length)];
const $ = sel => $app.querySelector(sel);
const $$ = sel => [...$app.querySelectorAll(sel)];
function pantalla(html) { $app.classList.remove('prieto'); $app.innerHTML = html; window.scrollTo(0, 0); }   // «prieto»: ver encajar.css
const oir = (f, lento) => Voz.decir(Lengua.hablada(f.txt), lento);
const esHtml = (f, opts) => Lengua.html(f.txt, opts);
const sinRepetir = (ws, clave) => ws.filter((w, i) => ws.findIndex(x => clave(x) === clave(w)) === i);
const clave = f => f.toks.join(' ');
// Chip del género de una palabra: azul = masculino (el), rosa = femenino (la)
const chipGenero = f => {
  const g = Lengua.genero(f.txt);
  return g ? `<span class="chip g-${g}">${g === 'm' ? '阳性 · el' : '阴性 · la'}</span>` : '';
};

// 2 opciones falsas (primero de la misma lección) mezcladas con la buena: 3 en total.
// (5-dic: ejercicios FÁCILES; se aprende por repetición, no por dificultad)
// (se compara el chino sin lo de entre paréntesis: «桌子» y «桌子（重音在 me）» serían dos respuestas buenas)
const zhBase = z => z.replace(/（[^）]*）/g, '').trim();
function conDistractores(f, n = 2) {
  const vale = g => g !== f && zhBase(g.zh) !== zhBase(f.zh) && clave(g) !== clave(f);
  const misma = barajar(FRASES.filter(g => g.leccion === f.leccion && vale(g)));
  const resto = barajar(FRASES.filter(g => g.leccion !== f.leccion && vale(g)));
  return barajar([f, ...[...misma, ...resto].slice(0, n)]);
}

// ============================================================
//  INICIO: dos pestañas, 听说 (oír y hablar) y 拼写 (escribir)
// ============================================================
// La página SIEMPRE se abre en 听说 (las lecciones); la pestaña 拼写 no se recuerda
// (5-dic: al volver se abría en 拼写 y parecía que el inicio había cambiado).
let vista = 'hablar', nivel = 1;
try {
  nivel = +localStorage.getItem(MOTOR.curso + '.nivel') || 1;
} catch (_) {}
if (!TODOS_LOS_NIVELES.includes(nivel)) nivel = 1;
const ponerNivel = n => { nivel = n; try { localStorage.setItem(MOTOR.curso + '.nivel', nivel); } catch (_) {} };

function cabecera() {
  return `
    <header class="cabecera">
      <div class="titulo">
        <div><h1>${MOTOR.hola}</h1><p class="sub">${MOTOR.lenguaZh} · 每天一点点${pr(MOTOR.lenguaDe + ' · un poquito cada día')}</p></div>
      </div>
      <div class="cab-der">${Copias.botonHtml()}${Tiempo.botonHtml()}${Racha.botonHtml()}${Juego.perfilHtml()}</div>
    </header>
    ${Perfil.avisoHtml()}
    <nav class="pestanas">
      <button data-v="hablar" class="${vista === 'hablar' ? 'activa' : ''}">🗣️ 听说${pri('Oír y hablar')}</button>
      <button data-v="escribir" class="${vista === 'escribir' ? 'activa' : ''}">✍️ 拼写${pri('Escribir')}</button>
    </nav>
    <nav class="niveles">${TODOS_LOS_NIVELES.map(n =>
      `<button data-n="${n}" class="${n === nivel ? 'activo' : ''}">${nivelAbierto(n) ? '' : '🔒 '}${NOMBRE_NIVEL[n]}</button>`).join('')}</nav>`;
}
function activarPestanas() {
  Juego.activarPerfil();
  Tiempo.activarBoton(inicio);   // ⏱️ tiempo de estudio (tiempo.js, 17-dic)
  Racha.activarBoton(inicio);    // 🔥 racha, calendario y medallas (racha.js, 17-dic)
  $$('.pestanas button').forEach(b => (b.onclick = () => {
    vista = b.dataset.v;
    inicio();
  }));
  $$('.niveles button').forEach(b => (b.onclick = () => {
    ponerNivel(+b.dataset.n);
    inicio();
  }));
}

const ICONO_LECCION = { palabras: '词', frases: '句', practica: '练', oido: '听', habla: '说' };
const claseNota = p => (p >= 80 ? 'n-bien' : p >= 50 ? 'n-medio' : 'n-mal');

// ---------- modo juego: cada lección se abre al pasar la anterior ----------
// 23-dic: «Saltar aquí» en cada repaso (juego.js: saltar): «si lo hace bien, empieza desde ahí… siempre puede
// volver atrás, porque lo tiene sin hacer». P.saltos = { repaso: día }; lo que queda detrás se abre, pero NO se da por hecho.
// frontera = hasta dónde ha llegado: lo primero sin hacer detrás de su último salto (sin saltos, lo primero sin hacer)
function frontera() {
  let i = 0;
  if (P.saltos) for (let k = LECCIONES.length; k-- && !i;) if (P.saltos[LECCIONES[k].id]) i = k + 1;
  while (i < LECCIONES.length && P.hechas[LECCIONES[i].id]) i++;
  return i;
}
const primeraPendiente = () => LECCIONES[frontera()] || LECCIONES.find(l => !P.hechas[l.id]);
// por dónde va: eso mismo o, si ha vuelto a algo que se saltó, lo siguiente sin hacer de ahí
// (P.donde = el último sitio que ha jugado sin tenerlo hecho)
function porDondeVa() {
  const d = LECCIONES.findIndex(l => l.id === P.donde);
  return (d >= 0 && LECCIONES.slice(d, frontera()).find(l => !P.hechas[l.id])) || primeraPendiente();
}
function abierta(l) {
  if (!l) return false;
  // en el modo PRUEBA todo está abierto: para saltar a cualquier tema o nivel sin hacerlo todo
  if (PRUEBA) return true;
  return LECCIONES.indexOf(l) <= frontera();
}
const nivelAbierto = n => abierta(LECCIONES.find(l => l.tema.nivel === n));
const estrellas = p => { const n = p >= 90 ? 3 : p >= 70 ? 2 : 1; return '★'.repeat(n) + '☆'.repeat(3 - n); };

function inicio() {
  speechSynthesis.cancel();
  // el nombre es FIJO (JL.nombreFijo = Lin): no se pregunta (9-dic: «no hay que meter el nombre»)
  if (!P.nombre && !JL.nombreFijo) return Juego.pedirNombre(inicio);
  if (vista === 'escribir') return Escribir.inicio();
  const temas = CURSO.filter(t => t.nivel === nivel);
  const pend = pendientes().length;
  const siguiente = porDondeVa();
  const sabidas = palabrasSabidas(nivel), total = palabrasDelNivel(nivel).length;
  const media = aciertosDelNivel(nivel);
  let html = cabecera();

  if (!temas.length) {
    html += `<div class="aviso grande">🌱 <b>${NOMBRE_NIVEL[nivel]}</b> 正在准备中……<br>先把前面的学好吧！${pr('Se está preparando… ¡Aprende primero lo anterior!')}</div>`;
    pantalla(html); activarPestanas(); return;
  }
  html += `
    <div class="contador">
      <div class="fila"><b>${NOMBRE_NIVEL[nivel]} 词汇${pri('vocabulario')}</b><span>${sabidas} / ${total} 个单词${pri('palabras')}${media === null ? '' : ` · <b class="${claseNota(media)}">${media}%</b> 正确率${pri('aciertos')}`}</span></div>
      <div class="progreso"><div style="width:${total ? (100 * sabidas / total).toFixed(1) : 0}%"></div></div>
    </div>`;
  if (!nivelAbierto(nivel)) html += `<div class="aviso">🔒 学完 <b>${NOMBRE_NIVEL[nivel - 1]}</b> 以后才能打开 <b>${NOMBRE_NIVEL[nivel]}</b>。现在去学：${siguiente.tema.titulo} · ${siguiente.titulo}${pr(`Se abre al terminar ${NOMBRE_NIVEL[nivel - 1]}. Ahora toca: ${siguiente.tema.es || ''} · ${siguiente.es || ''}`)}
      <br>前面的都会了？点下面 🔀、⛽ 或 🏆 旁边的「<b>跳到这里</b>」。${pr('¿Ya sabes lo de antes? Pulsa «Saltar aquí» al lado de un 🔀, un ⛽ o un 🏆 de abajo.')}</div>`;
  if (pend) html += `<button class="boton-repaso" id="btnRepaso">🔁 复习 <b>${pend}</b> 个单词和句子${pr(`Repasar ${pend} palabras y frases`)}</button>`;
  else if (Object.keys(P.srs).length) {
    const prox = Object.values(P.srs).map(s => s.vence).sort()[0];
    html += `<div class="aviso ok">✅ 今天的复习做完啦！下次复习：<b>${fechaBonita(prox)}</b>${pr(`¡Repaso de hoy hecho! El próximo: ${prox.split('-').reverse().join('/')}`)}</div>`;
  }
  // 21-dic («ampliar el repaso»): 👑 los juegos que hoy pueden ganar otra corona,
  // y 🏋️ la práctica libre (un juego más, sin tope, con lo que ya sabe)
  if (typeof Juego !== 'undefined' && Juego.coronasListas) {
    const nc = Juego.coronasListas().length;
    if (nc) html += `<button class="boton-repaso corona" id="btnCoronas">👑 <b>${nc}</b> 个游戏可以拿新皇冠${pr(`${nc} juegos pueden ganar otra corona`)}</button>`;
    if (Juego.puedeLibre()) html += `<button class="boton-repaso libre" id="btnLibre">🏋️ 自由练习 · 再玩一局${pr('Práctica libre · una partida más')}</button>`;
  }

  html += Cuaderno.botonHtml();   // 📒 palabras aprendidas y gramática vista (cuaderno.js, 22-dic)
  let unidadActual = null;
  temas.forEach(tema => {
    const ls = LECCIONES.filter(l => l.tema === tema);
    if (tema.unidad && tema.unidad !== unidadActual) {
      unidadActual = tema.unidad;
      const u = unidadActual;
      html += `<div class="cabeza-unidad"><span class="u-num">第 ${u.num} 单元${pri(`Unidad ${u.num}`)}</span>
        <span class="u-titulo">${u.icono} ${u.titulo}</span><small class="es-titulo" translate="no">${u.es}</small></div>`;
    }
    if (tema.juego) { html += Juego.caminoHtml(tema); return; }   // tema con camino de juegos
    html += `<section class="unidad">
      <h2><span class="icono">${tema.icono}</span>${tema.num ? `<span class="num-tema">${tema.num}</span>` : ''}${tema.titulo}<small class="es-titulo" translate="no">${tema.es}</small></h2>
      <div class="lecciones dos">`;
    ls.forEach(l => {
      const hecha = !!P.hechas[l.id], sig = siguiente === l, cerrada = !abierta(l);
      const muestra = l.muestra || l.frases.slice(0, 4).map(f => Lengua.limpiar(f.txt)).join(' · ');
      const nota = P.notas[l.id];
      html += `
        <button class="leccion ${hecha ? 'hecha' : ''} ${sig ? 'siguiente' : ''} ${cerrada ? 'cerrada' : ''}" data-l="${l.id}" ${cerrada ? 'disabled title="学完前一课就能打开"' : ''}>
          <span class="estado">${hecha ? '✓' : sig ? '▶' : cerrada ? '🔒' : ICONO_LECCION[l.tipo]}</span>
          <span class="texto"><b>${l.titulo}${pri(l.es)}${nota ? ` <span class="estrellas">${estrellas(nota.ultima)}</span> <span class="nota ${claseNota(nota.ultima)}" title="上一次一次答对的比例（最好：${nota.mejor}%）">${nota.ultima}%</span>` : ''}</b><small translate="no">${muestra}</small></span>
        </button>`;
    });
    html += `</div></section>`;
  });

  // 13-dic: «al final de cada nivel quiero un acceso para el siguiente nivel».
  // Si aún no está abierto, se ve con candado; al pulsarlo se va igual y allí sale el aviso de 🔒.
  const otro = TODOS_LOS_NIVELES.find(n => n > nivel);
  if (otro) {
    const ya = nivelAbierto(otro);
    html += `<button class="siguiente-nivel ${ya ? '' : 'cerrado'}" id="btnOtroNivel" data-n="${otro}">
      <span class="sn-icono">${ya ? '🚀' : '🔒'}</span>
      <span class="sn-texto"><b>下一级：${NOMBRE_NIVEL[otro]}</b>${pri(`Siguiente nivel: ${NOMBRE_NIVEL[otro]}`)}
        <small>${ya ? '继续学习吧！' : `学完 ${NOMBRE_NIVEL[nivel]} 就能打开`}${pr(ya ? '¡Sigue aprendiendo!' : `Se abre al terminar ${NOMBRE_NIVEL[nivel]}`)}</small></span>
      <span class="sn-flecha">→</span>
    </button>`;
  }

  if (!Voz.puedeEntender()) html += `<div class="aviso">🎤 这个浏览器听不懂说话。口语练习请用 <b>Safari</b> 打开。${pr('Este navegador no entiende la voz: para hablar, ábrelo en Safari.')}</div>`;
  html += `<footer class="creditos">声音：<span class="nombre-voz">${Voz.letrero()}</span> ·学习进度保存在这个浏览器里${pr('el progreso se guarda en este navegador')}</footer>`;
  pantalla(html);
  activarPestanas();
  Juego.activarCamino();
  $$('.leccion').forEach(b => (b.onclick = () => empezarLeccion(b.dataset.l)));
  if ($('#btnRepaso')) $('#btnRepaso').onclick = empezarRepaso;
  Cuaderno.activarBoton(inicio);
  if ($('#btnLibre')) $('#btnLibre').onclick = () => Juego.libre();
  // 👑: al juego que más tiempo lleva esperando su corona (en su nivel), con su bocadillo abierto
  if ($('#btnCoronas')) $('#btnCoronas').onclick = () => {
    const l = Juego.coronasListas()[0];
    if (!l) return;
    if (l.tema.nivel !== nivel) { ponerNivel(l.tema.nivel); inicio(); }
    const b = document.querySelector(`.jg-nodo[data-l="${l.id}"]`);
    if (b) { b.scrollIntoView({ block: 'center' }); Juego.abrir(l, b); }
  };
  if ($('#btnOtroNivel')) $('#btnOtroNivel').onclick = e => {
    ponerNivel(+e.currentTarget.dataset.n);
    inicio();
  };
  // con 30-45 temas por nivel, la lección que toca puede estar muy abajo: se baja hasta ella
  const toca = $('.leccion.siguiente');
  if (toca && toca.getBoundingClientRect().top > innerHeight * 0.8) toca.scrollIntoView({ block: 'center' });
}

// ============================================================
//  LECCIÓN: intro → conocer → ejercicios → fin
// ============================================================
function empezarLeccion(lid) {
  const l = leccionPorId(lid);
  if (l.juego) return Juego.abrir(l);
  const t = l.tema;
  const lista = l.words || l.frases;
  pantalla(`
    ${barraSuperior(0, 10)}
    <div class="intro">
      <p class="antetitulo">${t.icono} ${NOMBRE_NIVEL[t.nivel]}${t.num ? ` · 第 ${t.num} 课` : ''} · ${t.titulo} <span class="es-titulo" translate="no">${t.es}</span></p>
      <h2>${l.titulo}${pri(l.es)}</h2>
      <div class="explica">${l.intro}</div>
      <div class="lista-previa">${lista.map(f => `<span>${esHtml(f, { genero: f.palabra })}</span>`).join('')}</div>
      ${l.tipo === 'palabras' && lista.some(f => Lengua.genero(f.txt)) ? `<p class="leyenda-genero"><span class="g-m">蓝色 = 阳性 (el)</span> · <span class="g-f">粉色 = 阴性 (la)</span> · <span class="tonica">加粗</span>（下面有小括号）= 重音${pr('azul = masculino (el) · rosa = femenino (la) · negrita con corchete debajo = sílaba fuerte')}</p>` : ''}
    </div>
    <div class="pie"><button class="primario" id="empezar">开始 ✨${pri('Empezar')}</button></div>`);
  activarSalir();
  $('#empezar').onclick = () => COLA_EXTRA[l.tipo]
    ? empezarEjercicios({ tipo: 'leccion', l, cola: COLA_EXTRA[l.tipo](l) })
    : conocer(l, 0);
}

// 22-dic: la misma barra que en los juegos (el caminito del gatito, juego.js)
const barraSuperior = (hechas, total) => Juego.barra(hechas, total);
const activarSalir = () => ($('#salir').onclick = () => { speechSynthesis.cancel(); inicio(); });

// --- tarjeta de una palabra o frase nueva ---
function conocer(l, i) {
  if (i >= l.frases.length) return empezarEjercicios({ tipo: 'leccion', l, cola: colaDeLeccion(l) });
  const f = l.frases[i];
  pantalla(`
    ${barraSuperior(i, l.frases.length)}
    <p class="consigna">${l.tipo === 'palabras' ? '新单词' + pri('Palabra nueva') : '新句子' + pri('Frase nueva')} <small>${i + 1}/${l.frases.length}</small></p>
    <div class="tarjeta">
      <div class="texto-es grande">${esHtml(f, { genero: f.palabra })}</div>
      <div class="silabas" translate="no">${Lengua.separado(f.txt)}</div>
      ${f.palabra ? chipGenero(f) : ''}
      <div class="zh-sig">${zhP(f)}</div>
      ${Gramatica.html(f)}
      <div class="acciones">
        <button id="oir">🔊 听${pri('oír')}</button>
        <button id="lento">🐢 慢一点${pri('despacio')}</button>
      </div>
    </div>
    <div class="pie"><button class="primario" id="sig">下一个${pri('Siguiente')}</button></div>`);
  activarSalir();
  $('#oir').onclick = () => oir(f);
  $('#lento').onclick = () => oir(f, true);
  $('#sig').onclick = () => conocer(l, i + 1);
  oir(f);
}

// --- qué ejercicios salen ---
// 'acento': ¿dónde va la fuerza? solo si la palabra tiene 2 sílabas o más
const aptaAcento = f => Lengua.palabraPrincipal(f.txt) >= 0;
const aptaHabla = () => true;
const aptaOrdena = f => f.toks.length >= 3;

function colaDeLeccion(l) {
  const oirYAcento = [], construir = [], hablar = [];
  if (l.tipo === 'palabras') {
    l.frases.forEach(f => {
      oirYAcento.push({ tipo: 'escucha', f });
      construir.push({ tipo: 'traduce', f });
    });
    barajar(l.frases).slice(0, 4).forEach(f => hablar.push({ tipo: 'habla', f }));
  } else {
    l.frases.forEach(f => {
      oirYAcento.push({ tipo: 'escucha', f });
      construir.push({ tipo: aptaOrdena(f) ? 'ordena' : 'traduce', f });
      hablar.push({ tipo: 'habla', f });
    });
  }
  return [...barajar(oirYAcento), ...barajar(construir), ...barajar(hablar)];
}

// Frases del curso donde sale la palabra (todas sus palabras seguidas), del mismo nivel o anteriores
function frasesCon(words, tema) {
  const salen = [];
  sinRepetir(words, clave).forEach(w => (FRASES_DE[clave(w)] || []).forEach(f => {
    // nunca de un tema que aún no ha visto: su gramática no está explicada (6-dic-2026)
    if (f.tema.idx <= tema.idx) salen.push({ f, w });
  }));
  const prioridad = x => (x.f.tema === tema ? 0 : 1);
  return barajar(salen).sort((a, b) => prioridad(a) - prioridad(b));
}
const frasesDeLeccion = l => sinRepetir(frasesCon(l.words, l.tema).map(x => x.f), clave);

// 练习: empareja (significado) → completa → rápido → construye → empareja (oído) → completa → construye
function colaDePractica(l) {
  const ws = barajar(l.words);
  const sig = sinRepetir(sinRepetir(ws, clave), w => w.zh).slice(0, 4);
  const restoPrimero = [...ws.filter(w => !sig.includes(w)), ...ws.filter(w => sig.includes(w))];
  const oido = sinRepetir(restoPrimero, clave).slice(0, 4);
  const pool = frasesCon(l.words, l.tema), usadas = new Set(), huecos = [], monta = [];
  pool.forEach(x => {
    if (huecos.length < 2 && !usadas.has(x.f) && !huecos.some(e => e.w === x.w)) { usadas.add(x.f); huecos.push({ tipo: 'completa', f: x.f, w: x.w, l }); }
  });
  pool.forEach(x => { if (monta.length < 2 && !usadas.has(x.f) && aptaOrdena(x.f)) { usadas.add(x.f); monta.push({ tipo: 'construye', f: x.f, l }); } });
  const rapidas = barajar(ws);
  const rapido = () => {
    const f = rapidas.shift();
    if (!f) return null;
    return { tipo: azar(['escucha', 'traduce']), f };
  };
  const empareja = (grupo, modo) => (grupo.length >= 3 ? { tipo: 'empareja', modo, grupo, f: grupo[0] } : null);
  const cola = [empareja(sig, 'significado'), huecos[0], rapido(), monta[0],
                empareja(oido, 'oido'), huecos[1], monta[1]].filter(Boolean);
  while (cola.length < 6 && rapidas.length) cola.push(rapido());
  return cola;
}

// 听力: empareja sonidos → fuerza → qué has oído → dictado → fuerza → qué has oído → dictado
function colaDeOido(l) {
  const ws = barajar(l.words);
  const grupo = sinRepetir(ws, clave).slice(0, 4);
  const frases = frasesDeLeccion(l);
  const dictados = frases.filter(aptaOrdena).slice(0, 2);
  const oirFrases = frases.filter(f => !dictados.includes(f));
  const acentos = ws.filter(aptaAcento).slice(0, 2);
  const oirPalabras = ws.filter(w => !acentos.includes(w));
  const cola = [
    grupo.length >= 3 && { tipo: 'empareja', modo: 'oido', grupo, f: grupo[0] },
    acentos[0] && { tipo: 'acento', f: acentos[0] },
    oirFrases[0] && { tipo: 'escucha', f: oirFrases[0] },
    dictados[0] && { tipo: 'dictado', f: dictados[0] },
    acentos[1] && { tipo: 'acento', f: acentos[1] },
    oirPalabras[0] && { tipo: 'escucha', f: oirPalabras[0] },
    dictados[1] && { tipo: 'dictado', f: dictados[1] },
  ].filter(Boolean);
  oirPalabras.slice(1).forEach(f => { if (cola.length < 6) cola.push({ tipo: 'escucha', f }); });
  return cola;
}

// 口语: palabra, frase, palabra, frase… (4 palabras y 3 frases como mucho)
function colaDeHabla(l) {
  const todas = barajar(l.words), ws = todas.slice(0, 4);
  const fr = frasesDeLeccion(l).slice(0, 3);
  const cola = [];
  for (let i = 0; i < 4; i++) [ws[i], fr[i]].forEach(f => f && cola.push({ tipo: 'habla', f }));
  // si el tema casi no tiene frases con sus palabras, se completa con más palabras (mínimo 6)
  todas.slice(4).forEach(f => { if (cola.length < 6) cola.push({ tipo: 'habla', f }); });
  return cola;
}
const COLA_EXTRA = { practica: colaDePractica, oido: colaDeOido, habla: colaDeHabla };

// ============================================================
//  MOTOR DE EJERCICIOS (vale para lección y para repaso)
// ============================================================
function empezarEjercicios(S) {
  S.total = S.cola.length;
  S.bien = 0;
  S.fallos = 0;
  S.intentos = 0;              // ejercicios contestados por primera vez…
  S.aciertos = 0;              // …y cuántos de ellos bien (de aquí sale el %)
  S.resultado = {};
  siguienteEjercicio(S);
}

function siguienteEjercicio(S) {
  if (!S.cola.length) return Juego.llegar(() => finSesion(S));
  const ej = S.cola.shift();
  pantalla(`${barraSuperior(S.bien, S.total)}<div id="ejercicio"></div><div class="pie" id="pie"></div>`);
  activarSalir();
  const responder = (ok, solucion = '', { reintentar = true, cuenta = true, titulo = '' } = {}) => {
    const id = ej.f.id;
    if (cuenta) S.resultado[id] = (S.resultado[id] ?? true) && ok;
    $('#pie').innerHTML = `
      <div class="veredicto ${ok ? 'bien' : 'mal'}">
        <div><b>${ok ? azar(['太棒了！', '真棒！', '答对了！']) + pri('¡Muy bien!') : titulo || '不对哦' + pri('No era esa')}</b>${solucion ? `<div class="solucion">${solucion}</div>` : ''}</div>
        <button class="jg-v-oir" id="reoir" title="再听一次">🔊</button>
        <button class="primario" id="continuar">继续${pri('Continuar')}</button>
      </div>`;
    $('#reoir').onclick = () => oir(ej.f);   // el audio se puede volver a oír siempre
    $('#continuar').focus();
    $('#continuar').onclick = () => {
      if (cuenta && !ej.repetido) { S.intentos++; if (ok) S.aciertos++; }
      if (ok) S.bien++;
      else { S.fallos++; if (reintentar) { ej.repetido = true; S.cola.push(ej); } else S.bien++; }
      siguienteEjercicio(S);
    };
  };
  EJERCICIOS[ej.tipo](ej.f, $('#ejercicio'), responder, ej);
}

const solucionDe = f => `<span class="es-sol">${esHtml(f)}</span> · ${zhP(f)}`;

const EJERCICIOS = {
  // ---- Oye, elige qué significa ----
  escucha(f, el, responder) {
    const ops = conDistractores(f);
    el.innerHTML = `
      <p class="consigna">你听到了什么？${pr('¿Qué has oído?')}</p>
      <div class="audio"><button class="altavoz" id="oir">🔊</button><button id="lento">🐢</button></div>
      <div class="opciones">${ops.map((o, i) => `<button class="opcion zh-txt" data-i="${i}">${zhP(o)}</button>`).join('')}</div>`;
    el.querySelector('#oir').onclick = () => oir(f);
    el.querySelector('#lento').onclick = () => oir(f, true);
    elegir(el, ops, f, responder);
    oir(f);
  },

  // ---- Ve el chino, elige el castellano ----
  traduce(f, el, responder) {
    const ops = conDistractores(f);
    el.innerHTML = `
      <p class="consigna">${MOTOR.lenguaZh}怎么说？${pr(`¿Cómo se dice en ${MOTOR.lenguaEs}?`)}</p>
      <div class="enunciado zh-txt">「${zhP(f)}」</div>
      <div class="opciones">${ops.map((o, i) => `
        <button class="opcion es-op" translate="no" data-i="${i}">${Lengua.limpiar(o.txt)}</button>`).join('')}</div>`;
    elegir(el, ops, f, responder, () => oir(f));
  },

  // ---- Oye, elige dónde va la fuerza (la sílaba tónica) ----
  acento(f, el, responder) {
    const k = Lengua.palabraPrincipal(f.txt);
    const pal = Lengua.palabras(f.txt)[k];
    const { sils, t } = Lengua.silabas(pal);
    const opcion = i => Lengua.separado(f.txt, { palabra: k, t: i });
    const idx = barajar(sils.map((_, i) => i)).filter(i => i !== t).slice(0, 1);   // solo 2 opciones
    const ops = barajar([t, ...idx]);
    el.innerHTML = `
      <p class="consigna">重音在哪里？<small>听一听，哪个音节最重</small>${pr('¿Dónde va la fuerza? Escucha qué sílaba suena más fuerte')}</p>
      <div class="audio"><button class="altavoz" id="oir">🔊</button><button id="lento">🐢</button></div>
      <div class="enunciado zh-txt pequeno">「${zhP(f)}」</div>
      <div class="opciones">${ops.map((o, i) => `<button class="opcion silabas-op" data-i="${i}">${opcion(o)}</button>`).join('')}</div>`;
    el.querySelector('#oir').onclick = () => oir(f);
    el.querySelector('#lento').onclick = () => oir(f, true);
    opcionesConComprobar(el, i => ops[i] === t, ok => responder(ok, `${opcion(t)} · ${zhP(f)}`));
    oir(f);
  },

  // ---- Ordena / construye (sobran 2 palabras) / dictado (se oye, no se lee) ----
  ordena(f, el, responder, ej = {}) {
    const piezas = Lengua.palabras(f.txt);
    const buenas = Lengua.palabras(Lengua.norm(f.txt));
    const sobran = false   // antes 'construye' metía 2 palabras de más; quitado para que sea fácil
      ? sinRepetir(barajar(ej.l.tema.palabras), clave)
          .flatMap(w => w.toks).filter(t => !buenas.includes(t))
          .filter((t, i, a) => a.indexOf(t) === i).slice(0, 2).map((h, k) => ({ h, i: 100 + k }))
      : [];
    let fichas = barajar([...piezas.map((h, i) => ({ h, i })), ...sobran]);
    if (fichas.every((p, k) => p.i === k)) fichas = [...fichas.slice(1), fichas[0]];
    // frases de 6 palabras o más: la primera ya viene puesta (se puede quitar)
    const puestas = piezas.length >= 6 ? [fichas.find(p => p.i === 0)] : [];
    fichas = fichas.filter(p => !puestas.includes(p));
    const dictado = ej.tipo === 'dictado';
    el.innerHTML = `
      <p class="consigna">${dictado ? '听写：把听到的排好' + pr('Dictado: ordena lo que oyes') : sobran.length ? '组成句子 <small>（有多余的词）</small>' + pr('Forma la frase (sobran palabras)') : '把句子排好' + pr('Ordena la frase')}</p>
      ${dictado
        ? `<div class="audio"><button class="altavoz" id="oir">🔊</button><button id="lento">🐢</button></div><div class="enunciado zh-txt pequeno">「${zhP(f)}」</div>`
        : `<div class="enunciado zh-txt">「${zhP(f)}」</div>`}
      ${Gramatica.html(f)}
      <div class="linea-respuesta" id="resp"></div>
      <div class="fichas" id="fichas"></div>
      <div class="centrado"><button class="primario" id="comprobar" disabled>检查${pri('Comprobar')}</button></div>`;
    const pintar = () => {
      const ficha = (p, donde) => `<button class="ficha" data-i="${p.i}" data-d="${donde}">${p.h}</button>`;
      el.querySelector('#resp').innerHTML = puestas.map(p => ficha(p, 'r')).join('');
      el.querySelector('#fichas').innerHTML = fichas.map(p => ficha(p, 'f')).join('');
      el.querySelector('#comprobar').disabled = sobran.length ? !puestas.length : fichas.length > 0;
      el.querySelectorAll('.ficha').forEach(b => (b.onclick = () => {
        const i = +b.dataset.i;
        if (b.dataset.d === 'f') { puestas.push(fichas.find(p => p.i === i)); fichas = fichas.filter(p => p.i !== i); }
        else { fichas.push(puestas.find(p => p.i === i)); puestas.splice(puestas.findIndex(p => p.i === i), 1); }
        pintar();
      }));
    };
    pintar();
    if (dictado) {
      el.querySelector('#oir').onclick = () => oir(f);
      el.querySelector('#lento').onclick = () => oir(f, true);
      oir(f);
    }
    el.querySelector('#comprobar').onclick = () => {
      el.querySelectorAll('.ficha, #comprobar').forEach(b => (b.disabled = true));
      const ok = Lengua.norm(puestas.map(p => p.h).join(' ')) === Lengua.norm(f.txt);
      oir(f);
      responder(ok, solucionDe(f));
    };
  },
  construye(f, el, responder, ej) { EJERCICIOS.ordena(f, el, responder, ej); },
  dictado(f, el, responder, ej) { EJERCICIOS.ordena(f, el, responder, ej); },

  // ---- Completa: la frase con un hueco; elige qué palabra del tema va ----
  completa(f, el, responder, ej) {
    const piezas = Lengua.palabras(f.txt);
    const n = ej.w.toks.length;
    const k = f.toks.findIndex((_, i) => f.toks.slice(i, i + n).join(' ') === clave(ej.w));
    const buena = { txt: piezas.slice(k, k + n).join(' ') };
    const enFrase = new Set(f.toks);
    const candidatas = sinRepetir([...barajar(ej.l.tema.palabras), ...barajar(palabrasDelNivel(ej.l.tema.nivel))], clave)
      .filter(w => w !== ej.w && !w.toks.every(t => enFrase.has(t)));
    const mismoLargo = candidatas.filter(w => w.toks.length === n);
    const falsas = [...mismoLargo, ...candidatas.filter(w => !mismoLargo.includes(w))].slice(0, 2)
      .map(w => ({ txt: Lengua.limpiar(w.txt) }));
    const ops = barajar([buena, ...falsas]);
    const fraseHtml = hueco => [...piezas.slice(0, k), hueco, ...piezas.slice(k + n)].join(' ');
    el.innerHTML = `
      <p class="consigna">填空${pr('Completa')}</p>
      <div class="frase-hueco" id="frase">${fraseHtml('<span class="hueco"></span>')}</div>
      <div class="enunciado zh-txt pequeno">「${zhP(f)}」</div>
      ${Gramatica.html(f)}
      <div class="opciones dos-col">${ops.map((o, i) => `<button class="opcion es-op" translate="no" data-i="${i}">${o.txt}</button>`).join('')}</div>`;
    opcionesConComprobar(el, i => ops[i] === buena, ok => {
      el.querySelector('#frase').innerHTML = fraseHtml(`<span class="hueco lleno" translate="no">${buena.txt}</span>`);
      oir(f);
      responder(ok, solucionDe(f));
    });
  },

  // ---- Empareja: 4 parejas; por significado (castellano ↔ chino) o por oído (🔊 ↔ castellano) ----
  empareja(f, el, responder, ej) {
    const oido = ej.modo === 'oido';
    const izq = barajar(ej.grupo), der = barajar(ej.grupo);
    el.innerHTML = `
      <p class="consigna">${oido ? '点 🔊 听一听，再连到对应的单词' + pr('Toca 🔊, escucha y únelo con su palabra') : '把单词和意思连起来' + pr('Une cada palabra con su significado')}</p>
      <div class="parejas">
        <div class="col">${izq.map((w, i) => oido
          ? `<button class="opcion par" data-lado="l" data-i="${i}">🔊</button>`
          : `<button class="opcion par es-op" data-lado="l" data-i="${i}">${esHtml(w, { genero: true })}</button>`).join('')}</div>
        <div class="col">${der.map((w, i) => oido
          ? `<button class="opcion par es-op" data-lado="r" data-i="${i}">${esHtml(w, { genero: true })}</button>`
          : `<button class="opcion par zh-txt" data-lado="r" data-i="${i}">${zhP(w)}</button>`).join('')}</div>
      </div>`;
    let elegida = { l: null, r: null }, fallos = 0, hechas = 0;
    const palabraDe = b => (b.dataset.lado === 'l' ? izq : der)[+b.dataset.i];
    el.querySelectorAll('.par').forEach(b => (b.onclick = () => {
      const lado = b.dataset.lado;
      if (elegida[lado]) elegida[lado].classList.remove('elegida');
      elegida[lado] = b;
      b.classList.add('elegida');
      if (oido && lado === 'l') oir(palabraDe(b));
      if (!elegida.l || !elegida.r) return;
      const [bl, br] = [elegida.l, elegida.r];
      elegida = { l: null, r: null };
      bl.classList.remove('elegida'); br.classList.remove('elegida');
      if (palabraDe(bl) === palabraDe(br)) {
        [bl, br].forEach(x => { x.classList.add('correcta'); x.disabled = true; });
        if (oido) bl.innerHTML = `🔊 <small>${zhP(palabraDe(bl))}</small>`;
        else oir(palabraDe(bl));
        if (++hechas === izq.length)
          responder(fallos <= 1, fallos ? `连错了 ${fallos} 次${pri(`${fallos} fallos`)}` : '', { reintentar: false, titulo: '完成了，有一点小错' + pri('Hecho, con algún fallo') });   // un fallo se perdona
      } else {
        fallos++;
        [bl, br].forEach(x => { x.classList.add('incorrecta'); setTimeout(() => x.classList.remove('incorrecta'), 600); });
      }
    }));
  },

  // ---- Habla: el micro la escucha y el reconocedor dice qué ha entendido ----
  // 13-dic (AUDITORÍA, prioridad alta 5): op.sinVer = 'oido' (se oye y se dice de memoria) o 'trad' (se ve
  // en chino y se dice en castellano). El castellano escrito se esconde hasta que contesta, o hasta que
  // toca «ver la frase» (curso fácil: si se atasca, puede mirar).
  habla(f, el, responder, op = {}) {
    const sinVer = op.sinVer;
    const consigna = sinVer === 'oido' ? `听一听，不看文字，自己说出来${pr('Escucha y dilo sin mirar')}`
      : sinVer === 'trad' ? `用${MOTOR.lenguaZh}说出来${pr('Dilo en ' + MOTOR.lenguaEs)}` : `大声说出来${pr('Dilo en voz alta')}`;
    el.innerHTML = `
      <p class="consigna">${consigna}</p>
      <div class="tarjeta">
        <div class="habla-texto"${sinVer ? ' hidden' : ''}>
          <div class="texto-es">${esHtml(f, { genero: f.palabra })}</div>
          <div class="silabas" translate="no">${Lengua.separado(f.txt)}</div>
        </div>
        <div class="zh-sig"${sinVer === 'oido' ? ' hidden' : ''}>${zhP(f)}</div>
        <div class="acciones"${sinVer === 'trad' ? ' hidden' : ''}><button id="oir">🔊 听${pri('oír')}</button><button id="lento">🐢 慢一点${pri('despacio')}</button></div>
        ${sinVer ? `<button class="enlace" id="verFrase">👀 看一下这句话${pri('Ver la frase')}</button>` : ''}
      </div>
      <div class="centrado"><button class="micro" id="micro">🎤 按一下，开始说${pri('Pulsa y habla')}</button></div>
      <div id="resultado" class="resultado"></div>
      <div class="centrado"><button class="enlace" id="saltar">现在不方便说话${pri('Ahora no puedo hablar')}</button></div>`;
    el.querySelector('#oir').onclick = () => oir(f);
    el.querySelector('#lento').onclick = () => oir(f, true);
    // enseñar el texto escondido (al contestar, al saltar o al pedirlo)
    const ensenar = () => {
      el.querySelectorAll('.habla-texto, .zh-sig, .acciones').forEach(x => (x.hidden = false));
      const v = el.querySelector('#verFrase'); if (v) v.remove();
    };
    if (sinVer) {
      el.querySelector('#verFrase').onclick = ensenar;
      const r0 = responder;
      responder = (...a) => { ensenar(); return r0(...a); };
      if (sinVer === 'oido') setTimeout(() => oir(f), 300);
    }
    el.querySelector('#saltar').onclick = () => responder(true, '跳过了：以后再练。' + pr('Saltado: lo practicarás otro día.'), { reintentar: false, cuenta: false });
    const btn = el.querySelector('#micro'), res = el.querySelector('#resultado');
    let escucha = null, intentos = 0;
    btn.onclick = async () => {
      if (escucha) { escucha.parar(); return; }
      speechSynthesis.cancel();
      btn.classList.add('grabando'); btn.innerHTML = '⏹ 正在听……（再按一下停止）' + pri('Escuchando… (toca para parar)');
      res.innerHTML = '';
      escucha = Voz.escuchar({ maxMs: f.toks.length > 2 ? 7000 : 4000 });
      const { alternativas, error } = await escucha.promesa;
      escucha = null;
      btn.classList.remove('grabando'); btn.innerHTML = '🎤 再说一次' + pri('Otra vez');
      if (error === 'not-allowed' || error === 'service-not-allowed') { res.innerHTML = `<div class="mal">没有麦克风权限。请在 Safari 的设置里允许这个网站使用麦克风。${pr('No hay permiso para el micro: permítelo en los ajustes de Safari.')}</div>`; return; }
      if (error === 'network') { res.innerHTML = `<div class="mal">语音识别需要网络。连上网以后再试一次。${pr('El reconocimiento de voz necesita internet.')}</div>`; return; }
      if (alternativas.length) intentos++;
      const veredicto = juzgarFrase(f, alternativas, intentos);
      res.innerHTML = veredicto.html;
      if (sinVer) ensenar();   // tras intentarlo, ya puede comparar con el texto
      if (veredicto.ok) return responder(true, solucionDe(f));
      res.insertAdjacentHTML('beforeend', `<div class="centrado"><button class="enlace" id="seguir">先跳过这一题${pri('Saltar esta')}</button></div>`);
      el.querySelector('#seguir').onclick = () => responder(false, solucionDe(f), { reintentar: false });
    };
  },
};

// ¿El reconocedor ha escrito lo que quería decir? Se juzga con manga ancha (5-dic:
// «quiero que la pronunciación sea más fácil de pasar»):
//   · sin tildes, mayúsculas ni signos;
//   · por SONIDO, no por letra: b=v, h muda, ll=y, c/z=s, qu=k, ge/gi=j, rr=r
//     (el reconocedor a veces escribe una palabra que suena igual pero se escribe distinto);
//   · el artículo es opcional: «familia» vale por «la familia»;
//   · basta con un 70 % de parecido (antes 80 %);
//   · al tercer intento, si ya se parece (50 %), se da por buena: mejor seguir que atascarse.
const UMBRAL_HABLA = 0.7, UMBRAL_TERCER_INTENTO = 0.5;
const ARTICULO = /^(el|la|los|las|un|una|unos|unas) /;
const comoSuena = s => Lengua.quitarTildes(Lengua.norm(s)).toLowerCase()
  .replace(/[^a-zñ ]/g, '').replace(/\s+/g, ' ').trim()
  .replace(/h/g, '').replace(/v/g, 'b').replace(/ll/g, 'y').replace(/rr/g, 'r')
  .replace(/qu/g, 'k').replace(/c([eiy])/g, 's$1').replace(/c/g, 'k').replace(/z/g, 's')
  .replace(/g([ei])/g, 'j$1').replace(/gu([ei])/g, 'g$1');

function juzgarFrase(f, alternativas, intento = 1) {
  if (!Voz.puedeEntender()) return { ok: true, html: `<div class="bien">这个浏览器听不了，自己对比一下读音吧。${pr('Este navegador no puede escuchar: compara tú la pronunciación.')}</div>` };
  if (!alternativas.length) return { ok: false, html: `<div class="mal">没听清楚。靠近麦克风，再试一次。${pr('No te he oído bien. Acércate al micro y prueba otra vez.')}</div>` };
  const objetivos = [f.txt, ...f.acepta].map(comoSuena).flatMap(o => (ARTICULO.test(o) ? [o, o.replace(ARTICULO, '')] : [o]));
  let mejor = { p: -1, txt: '' };
  alternativas.forEach(a => {
    const oido = comoSuena(a);
    [oido, oido.replace(ARTICULO, '')].forEach(x => objetivos.forEach(o => {
      const p = parecido(x, o); if (p > mejor.p) mejor = { p, txt: a };
    }));
  });
  const ok = mejor.p >= UMBRAL_HABLA || (intento >= 3 && mejor.p >= UMBRAL_TERCER_INTENTO);
  const casi = ok && mejor.p < UMBRAL_HABLA;
  const html = `<div class="${ok ? 'bien' : 'mal'}">我听到的是${pri('He oído')}：<b translate="no">${mejor.txt}</b>
                ${casi ? ' —— 差不多了，继续加油！✅' : ok ? ' ✅' : mejor.p >= 0.5 ? ' —— 差一点！再慢一点试试。' : ' —— 再试一次，慢慢说。'}${pr(casi ? '¡Casi! Sigue así.' : ok ? '' : mejor.p >= 0.5 ? '¡Por poco! Prueba más despacio.' : 'Otra vez, despacio.')}</div>`;
  return { ok, html };
}

// Parecido entre dos textos (0 a 1) por la subsecuencia común más larga
function parecido(a, b) {
  a = [...a]; b = [...b];
  if (!a.length && !b.length) return 1;
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return (2 * dp[a.length][b.length]) / (a.length + b.length);
}

// Opciones en dos pasos: tocar una la MARCA (se puede cambiar, por si se tocó sin querer) y
// «检查» la da por buena. «hay que dar opción a cambiar, o corregir».
//   esBuena(i)  → ¿la opción i es la correcta?
//   alComprobar → lo que pasa al comprobar (rellenar el hueco, oír…), tras pintar los colores
function opcionesConComprobar(el, esBuena, alComprobar) {
  el.insertAdjacentHTML('beforeend', `<div class="centrado"><button class="primario" id="comprobar" disabled>检查${pri('Comprobar')}</button></div>`);
  const comprobar = el.querySelector('#comprobar');
  let elegida = null;
  el.querySelectorAll('.opcion').forEach(b => (b.onclick = () => {
    if (elegida) elegida.classList.remove('elegida');
    elegida = b;
    b.classList.add('elegida');
    comprobar.disabled = false;
  }));
  comprobar.onclick = () => {
    if (!elegida) return;
    comprobar.disabled = true;
    elegida.classList.remove('elegida');
    marcarOpciones(el, esBuena, elegida);
    alComprobar(esBuena(+elegida.dataset.i));
  };
}

function elegir(el, ops, f, responder, alResponder) {
  opcionesConComprobar(el, i => ops[i] === f, ok => {
    if (alResponder) alResponder();
    responder(ok, solucionDe(f));
  });
}
function marcarOpciones(el, esBuena, elegida) {
  el.querySelectorAll('.opcion').forEach(o => {
    o.disabled = true;
    if (esBuena(+o.dataset.i)) o.classList.add('correcta');
    else if (o === elegida) o.classList.add('incorrecta');
  });
}

// ============================================================
//  REPASO ESPACIADO
// ============================================================
function empezarRepaso() {
  // 21-dic: el repaso con el motor de juegos (18 tipos, dibujos, el diseño nuevo); si no hay nada que ese
  // motor sepa jugar, el de antes
  if (typeof Juego !== 'undefined' && Juego.repaso && Juego.repaso(pendientes())) return;
  const frases = barajar(pendientes()).slice(0, 15);
  const cola = frases.map(f => {
    const tipos = ['escucha', 'traduce', 'habla'];
    if (aptaAcento(f)) tipos.push('acento');
    if (aptaOrdena(f)) tipos.push('ordena');
    return { tipo: azar(tipos), f };
  });
  empezarEjercicios({ tipo: 'repaso', cola });
}

function finSesion(S) {
  apuntarRacha();
  let titulo, siguiente = null;
  if (S.tipo === 'leccion') {
    if (!P.hechas[S.l.id]) P.donde = S.l.id;
    P.hechas[S.l.id] = hoy();
    S.l.frases.forEach(f => { if (!P.srs[f.id]) P.srs[f.id] = { caja: 0, vence: enDias(INTERVALOS[0]) }; });
    titulo = `${S.l.tema.titulo} · ${S.l.titulo} ✓`;
    siguiente = porDondeVa();
  } else {
    Object.entries(S.resultado).forEach(([id, ok]) => {
      const s = P.srs[id] || { caja: 0 };
      s.caja = ok ? Math.min(s.caja + 1, INTERVALOS.length - 1) : 0;
      s.vence = enDias(INTERVALOS[s.caja]);
      P.srs[id] = s;
    });
    titulo = '复习完成' + pri('Repaso terminado');
  }
  const aciertos = S.intentos ? Math.round(100 * S.aciertos / S.intentos) : null;
  if (S.tipo === 'leccion' && aciertos !== null) {
    const antes = P.notas[S.l.id];
    P.notas[S.l.id] = { ultima: aciertos, mejor: Math.max(aciertos, antes ? antes.mejor : 0) };
  }
  guardar();
  pantalla(`
    <div class="fin">
      <div class="confeti">${azar(['🎉', '🌸', '💖', '🦄', '🌈'])}</div>
      <h2>${titulo}</h2>
      ${S.tipo === 'leccion' && aciertos !== null ? `<p class="estrellas grandes">${estrellas(aciertos)}</p>` : ''}
      ${aciertos !== null ? `<p class="cifra">${aciertos}% <small>一次答对</small>${pr('acertado a la primera')}</p>`
                          : `<p class="pista">这次没有分数：你跳过了口语。能说话的时候再来拿星星吧！${pr('Sin nota esta vez: te saltaste el hablar.')}</p>`}
      ${S.tipo === 'leccion' && siguiente && siguiente.tema.nivel > S.l.tema.nivel ? `<p>🔓 解锁了 <b>${NOMBRE_NIVEL[siguiente.tema.nivel]}</b>！${pr(`¡${NOMBRE_NIVEL[siguiente.tema.nivel]} abierto!`)}</p>` : ''}
      <p>🔥 连续学习 <b>${rachaVisible()}</b> 天${pr(`${rachaVisible()} días seguidos`)}</p>
      ${S.tipo === 'leccion' && S.l.tipo === 'palabras' && S.l.tema.cuenta !== false
        ? `<p>📘 ${NOMBRE_NIVEL[S.l.tema.nivel]}：已经学会 <b>${palabrasSabidas(S.l.tema.nivel)}</b> / ${palabrasDelNivel(S.l.tema.nivel).length} 个单词${pri('palabras sabidas')}</p>
           <p class="pista">这些单词已经可以在 ✍️ 拼写 里练习了。${pr('Ya puedes practicar estas palabras en ✍️ Escribir.')}</p>` : ''}
    </div>
    <div class="pie">
      <button id="inicio">首页${pri('Inicio')}</button>
      ${siguiente ? `<button class="primario" id="sigLeccion">下一课：${siguiente.tema.titulo} · ${siguiente.titulo}${pri('Siguiente')}</button>` : ''}
    </div>`);
  $('#inicio').onclick = inicio;
  if (siguiente) $('#sigLeccion').onclick = () => empezarLeccion(siguiente.id);
}

inicio();
