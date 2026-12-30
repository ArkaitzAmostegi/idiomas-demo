// ============================================================
//  PORTADA: idioma nativo → nombre → qué quiere aprender → nivel (o examen) → al curso
//  Guarda 'idiomas.perfil' = { nombre, nativo, curso } y le deja al curso un recado,
//  'idiomas.empezar' = { curso, nivel, nombre }, que recoge al abrirse (comun/js/empezar.js).
// ============================================================
(() => {
  const POR_NIVEL = 10, APROBADO = 80;   // 10 preguntas por nivel; con el 80 % se pasa al siguiente
  const DE_CERO = 3;                     // en el primer nivel, con 3 aciertos o menos (lo que sale al azar) se empieza de cero
  const CEFR = ['A1', 'A2', 'B1', 'B2'], HSK = ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6'];
  // clave = con qué nombre guarda su progreso cada curso
  const CURSOS = {
    'castellano-ingles': { nativo: 'es', idioma: 'en', clave: 'castellano-ingles', niveles: CEFR, color: 'ingles', dibujo: '1f98a', nombre: 'Inglés', hasta: 'De cero a B2' },
    'castellano-chino': { nativo: 'es', idioma: 'zh', clave: 'chino', niveles: HSK, color: 'chino', dibujo: '1f43c', nombre: 'Chino', hasta: 'HSK 1 a 6' },
    'chino-castellano': { nativo: 'zh', idioma: 'es', clave: 'castellano', niveles: CEFR, color: 'castellano', dibujo: 'gatito', nombre: '西班牙语', hasta: '从零到 B2' },
    'chino-ingles': { nativo: 'zh', idioma: 'en', clave: 'ingles', niveles: CEFR, color: 'ingles', dibujo: '1f430', nombre: '英语', hasta: '从零到 B2' },
  };
  const TEXTOS = {
    es: {
      nombreQ: '¿Cómo te llamas?', nombrePh: 'Tu nombre', siguiente: 'Siguiente', atras: 'Volver',
      aprenderQ: n => `${n}, ¿qué quieres aprender?`, nivelQ: '¿Por dónde quieres empezar?',
      cero: 'Desde cero', ceroTxt: 'Todavía no sé nada',
      sabe: ['Sé saludar y poco más', 'Me defiendo con frases sencillas', 'Puedo hablar de mi vida y mis planes', 'Hablo con soltura y quiero más'],
      sabeHsk: ['Sé saludar y poco más', 'Me presento y pregunto cosas fáciles', 'Me defiendo con frases sencillas', 'Puedo hablar de mi vida y mis planes', 'Hablo con soltura', 'Leo casi de todo'],
      noSe: 'No sé qué nivel tengo', noSeTxt: `Haz un examen corto: ${POR_NIVEL} preguntas por nivel`,
      seguirAqui: 'Seguir donde estaba', seguirAquiTxt: 'Ya has empezado este curso',
      conserva: 'Si cambias de nivel, no pierdes lo que ya has hecho.',
      pregunta: (i, n) => `Pregunta ${i} de ${n}`, falta: 'Elige lo que falta', noLoSe: 'No lo sé',
      empiezas: n => `Empiezas en ${n}`, empiezasCero: 'Empiezas desde cero', aciertos: (a, n) => `${a} de ${n}`,
      bien: 'Lo de antes también queda abierto, por si quieres repasarlo.', bienCero: 'Paso a paso, desde los primeros sonidos.',
      empezar: 'Empezar', otroNivel: 'Elegir otro nivel',
      hola: n => `¡Hola, ${n}!`, seguir: 'Seguir', cambiarNivel: 'Cambiar de nivel', otroIdioma: 'Aprender otro idioma', datos: 'Cambiar mi nombre o mi idioma',
    },
    zh: {
      nombreQ: '你叫什么名字？', nombrePh: '你的名字', siguiente: '下一步', atras: '返回',
      aprenderQ: n => `${n}，你想学什么？`, nivelQ: '你想从哪里开始？',
      cero: '从零开始', ceroTxt: '我还什么都不会',
      sabe: ['只会打招呼', '会说简单的句子', '能聊自己的生活和计划', '说得比较流利，想更进一步'],
      noSe: '不知道自己的水平', noSeTxt: `做个小测试：每级 ${POR_NIVEL} 道题`,
      seguirAqui: '接着上次学', seguirAquiTxt: '你已经开始学这门课了',
      conserva: '换级别不会丢失已经学过的内容。',
      pregunta: (i, n) => `第 ${i} 题，共 ${n} 题`, falta: '选出缺少的词', noLoSe: '不知道',
      empiezas: n => `从 ${n} 开始`, empiezasCero: '从零开始', aciertos: (a, n) => `${n} 题对 ${a} 题`,
      bien: '前面的内容也都开放了，想复习随时可以。', bienCero: '从最基础的发音开始，一步一步来。',
      empezar: '开始', otroNivel: '选别的级别',
      hola: n => `你好，${n}！`, seguir: '继续学习', cambiarNivel: '换级别', otroIdioma: '学别的语言', datos: '修改名字或母语',
    },
  };

  const main = document.querySelector('main');
  const $ = s => main.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const barajar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const leer = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
  const poner = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };

  const yo = leer('idiomas.perfil') || {};
  if (!TEXTOS[yo.nativo]) delete yo.nativo;
  if (!CURSOS[yo.curso] || CURSOS[yo.curso].nativo !== yo.nativo) delete yo.curso;
  let elegido = yo.curso || null;          // el curso que se está eligiendo
  let resultado = null;                    // lo que ha salido en el examen
  let ronda = 0;                           // para que un examen abandonado no siga contando
  const T = () => TEXTOS[yo.nativo || 'es'];
  const curso = () => CURSOS[elegido];
  const empezado = id => { const p = leer(CURSOS[id].clave + '.progreso.v1'); return !!p && Object.keys(p.hechas || {}).length > 0; };
  const nombreNivel = n => curso().niveles[n - 1];
  const dibujo = (c, cls = 'pt-dibujo') => `<img class="${cls}" src="comun/portada/${c.dibujo}.webp" alt="">`;

  // ---------------------------------------------------------------- al curso
  function abrir(id, nivel) {
    yo.curso = id;
    poner('idiomas.perfil', yo);
    poner('idiomas.empezar', nivel === undefined ? { curso: CURSOS[id].clave, nombre: yo.nombre } : { curso: CURSOS[id].clave, nombre: yo.nombre, nivel });
    location.href = id + '/';
  }

  // ---------------------------------------------------------------- las pantallas
  const atras = () => `<button class="pt-atras" type="button" aria-label="${T().atras}">←</button>`;
  const opcion = (attr, b, s, cls = '') => `<button type="button" class="pt-op ${cls}" ${attr}><b>${b}</b>${s ? `<span>${s}</span>` : ''}</button>`;
  const PASOS = {
    nativo() {
      return { html: `<header><h1>Aprender jugando</h1><p lang="zh-CN">边玩边学</p></header>
        <h2>¿Qué idioma hablas? <span lang="zh-CN">你说什么语言？</span></h2>
        <div class="pt-lista dos">${opcion('data-n="es" lang="es"', 'Español', '', 'grande')}${opcion('data-n="zh" lang="zh-CN"', '中文', '', 'grande')}</div>`,
      listo() {
        main.querySelectorAll('[data-n]').forEach(b => (b.onclick = () => {
          if (yo.nativo !== b.dataset.n) { yo.nativo = b.dataset.n; delete yo.curso; elegido = null; }
          ir('nombre');
        }));
      } };
    },
    nombre() {
      return { html: `${atras()}<form class="pt-caja"><h2><label for="ptNombre">${T().nombreQ}</label></h2>
        <input id="ptNombre" maxlength="20" autocomplete="off" placeholder="${T().nombrePh}" value="${esc(yo.nombre || '')}">
        <button class="pt-si" type="submit">${T().siguiente}</button></form>`,
      listo() {
        const i = $('#ptNombre'), si = $('.pt-si'), vale = () => (si.disabled = !i.value.trim());
        i.oninput = vale; vale(); i.focus();
        $('form').onsubmit = e => {
          e.preventDefault();
          if (!i.value.trim()) return;
          yo.nombre = i.value.replace(/[<>&"]/g, '').trim() || yo.nombre || '';
          if (!yo.nombre) { i.value = ''; return vale(); }
          poner('idiomas.perfil', yo);
          ir('aprender');
        };
      } };
    },
    aprender() {
      return { html: `${atras()}<h2>${T().aprenderQ(esc(yo.nombre))}</h2><div class="cursos">${Object.entries(CURSOS).filter(([, c]) => c.nativo === yo.nativo).map(([id, c]) =>
        `<button type="button" class="curso ${c.color}" data-c="${id}">${dibujo(c, '')}<b>${c.nombre}</b><span>${c.hasta}</span></button>`).join('')}</div>`,
      listo() { main.querySelectorAll('[data-c]').forEach(b => (b.onclick = () => { elegido = b.dataset.c; ir('nivel'); })); } };
    },
    nivel() {
      const c = curso(), ya = empezado(elegido), sabe = c.niveles === HSK ? T().sabeHsk : T().sabe;
      return { html: `${atras()}<div class="pt-cab">${dibujo(c)}<h2>${T().nivelQ}</h2></div>
        ${ya ? `<div class="pt-lista">${opcion('data-seguir', T().seguirAqui, T().seguirAquiTxt, 'lleno')}</div>` : ''}
        <div class="pt-lista">${opcion('data-examen', T().noSe, T().noSeTxt, ya ? 'borde' : 'lleno')}</div>
        <div class="pt-lista dos">${opcion('data-l="0"', T().cero, T().ceroTxt)}${c.niveles.map((n, i) => opcion(`data-l="${i + 1}"`, n, sabe[i])).join('')}</div>
        ${ya ? `<p class="pt-nota">${T().conserva}</p>` : ''}`,
      listo() {
        main.querySelectorAll('[data-l]').forEach(b => (b.onclick = () => abrir(elegido, +b.dataset.l)));
        $('[data-examen]').onclick = () => ir('examen');
        if (ya) $('[data-seguir]').onclick = () => abrir(elegido);
      } };
    },
    examen() {
      return { html: `${atras()}<div id="ptExamen"></div>`, listo: () => examinar(0, []) };
    },
    resultado() {
      const { nivel, notas } = resultado;
      return { html: `<div class="pt-caja">${dibujo(curso())}<h2 class="pt-gran">${nivel ? T().empiezas(nombreNivel(nivel)) : T().empiezasCero}</h2>
        <ul class="pt-notas">${notas.map((a, i) => `<li><b>${nombreNivel(i + 1)}</b><i><u style="width:${100 * a / POR_NIVEL}%" class="${pasa(a) ? 'si' : ''}"></u></i><span>${T().aciertos(a, POR_NIVEL)}</span></li>`).join('')}</ul>
        ${nivel === 1 ? '' : `<p>${nivel ? T().bien : T().bienCero}</p>`}
        <button class="pt-si" type="button" id="ptEmpezar">${T().empezar}</button>
        <button class="pt-no" type="button" id="ptOtro">${T().otroNivel}</button></div>`,
      listo() {
        $('#ptEmpezar').onclick = () => abrir(elegido, nivel);
        $('#ptOtro').onclick = () => ir('nivel');
      } };
    },
    // quien ya ha entrado antes: directo a su curso
    hola() {
      const c = CURSOS[yo.curso];
      return { html: `<header><h1>${T().hola(esc(yo.nombre))}</h1></header>
        <div class="cursos uno"><button type="button" class="curso ${c.color}" id="ptSeguir">${dibujo(c, '')}<b>${T().seguir}</b><span>${c.nombre}</span></button></div>
        <div class="pt-enlaces"><button class="pt-no" type="button" data-ir="nivel">${T().cambiarNivel}</button><button class="pt-no" type="button" data-ir="aprender">${T().otroIdioma}</button><button class="pt-no" type="button" data-ir="nativo">${T().datos}</button></div>`,
      listo() {
        $('#ptSeguir').onclick = () => abrir(yo.curso);
        main.querySelectorAll('[data-ir]').forEach(b => (b.onclick = () => { elegido = yo.curso; ir(b.dataset.ir); }));
      } };
    },
  };

  // ---------------------------------------------------------------- el examen
  const pasa = a => 100 * a / POR_NIVEL >= APROBADO;
  function examinar(k, notas) {
    const mia = ++ronda, niveles = EXAMEN[curso().idioma];
    const qs = barajar(niveles[k]).slice(0, POR_NIVEL).map(l => {
      const [f, ...ops] = l.split('|'), [txt, py] = f.split('~');
      return { txt, py, buena: ops[0], ops: barajar(ops) };
    });
    const lengua = { en: 'en-GB', es: 'es-ES', zh: 'zh-CN' }[curso().idioma];
    const hueco = s => esc(s).replace('___', '<span class="pt-hueco">&nbsp;</span>');
    let i = 0, bien = 0;
    const pregunta = () => {
      const q = qs[i];
      $('#ptExamen').innerHTML = `<div class="pt-barra"><b>${nombreNivel(k + 1)}</b><i><u style="width:${100 * i / qs.length}%"></u></i></div>
        <p class="pt-cuenta">${T().pregunta(i + 1, qs.length)} · ${T().falta}</p>
        <p class="pt-frase" lang="${lengua}" tabindex="-1">${hueco(q.txt)}${q.py ? `<small>${hueco(q.py)}</small>` : ''}</p>
        <div class="pt-lista dos" lang="${lengua}">${q.ops.map((o, n) => {
          const [a, b] = q.py ? o.split(' ') : [o];
          return opcion(`data-o="${n}"`, esc(a), b && esc(b), 'resp');
        }).join('')}</div>
        <button class="pt-no" type="button" data-o="-1">${T().noLoSe}</button>`;
      const botones = main.querySelectorAll('[data-o]');
      botones.forEach(b => (b.onclick = () => {
        botones.forEach(x => (x.disabled = true));
        b.classList.add('puesta');
        if (q.ops[+b.dataset.o] === q.buena) bien++;
        setTimeout(() => { if (mia === ronda) siguiente(); }, 260);
      }));
      $('.pt-frase').focus({ preventScroll: true });
    };
    const siguiente = () => {
      if (++i < qs.length) return pregunta();
      const todas = [...notas, bien];
      if (pasa(bien) && k + 1 < niveles.length) return examinar(k + 1, todas);
      // aprobado el último examen: el nivel de después. Suspendido: ese mismo (o de cero, si no acierta casi nada del primero)
      resultado = { notas: todas, nivel: pasa(bien) ? k + 2 : k === 0 && bien <= DE_CERO ? 0 : k + 1 };
      ir('resultado', true);
    };
    pregunta();
  }

  // ---------------------------------------------------------------- ir de una pantalla a otra (la flecha del navegador también vale)
  function pintar(paso) {
    ronda++;
    if ((paso === 'resultado' && !resultado) || (['nivel', 'examen', 'resultado'].includes(paso) && !curso())) paso = primero();
    document.documentElement.lang = yo.nativo === 'zh' ? 'zh-CN' : 'es';
    const p = PASOS[paso]();
    main.className = 'pt-' + paso;
    main.innerHTML = p.html;
    scrollTo(0, 0);
    if ($('.pt-atras')) $('.pt-atras').onclick = () => history.back();
    p.listo();
  }
  function ir(paso, enSuSitio) {
    history[enSuSitio ? 'replaceState' : 'pushState']({ paso }, '');
    pintar(paso);
  }
  const primero = () => (yo.nombre && yo.curso ? 'hola' : 'nativo');
  addEventListener('popstate', e => pintar((e.state && e.state.paso) || primero()));
  // al volver del curso con la flecha, el navegador enseña la página guardada: se pinta de nuevo
  addEventListener('pageshow', e => { if (e.persisted) ir(primero(), true); });
  ir(primero(), true);
})();
