// ============================================================
//  拼写 (ESCRIBIR): oye una palabra y la teclea
//
//  Solo salen palabras de lecciones ya hechas. Repaso por cajas (1/3/7/14/30 días),
//  como en la otra pestaña. Debajo del cuadro, botones para las letras que en un
//  teclado chino cuestan: á é í ó ú ñ ü ¿ ¡.
//  Con manga ancha (5-dic: fácil, se aprende repitiendo): si solo falla una tilde
//  o falta el artículo, cuenta como BIEN y se avisa. La caja enseña cuántas letras tiene.
// ============================================================

const Escribir = (() => {
  const POR_SESION = 8;
  const LETRAS = MOTOR.letras;

  // Las palabras YA APRENDIDAS: las mismas que enseña el cuaderno 📒 (22-dic: antes se buscaban en lecciones de
  // tipo «palabras», que ya no existen desde que todo va por juegos, y la pestaña salía siempre vacía).
  // Una sola vez cada una (la misma palabra puede estar en dos temas) y en el tema donde se aprendió.
  const temaDe = f => (LECCIONES.find(l => l.id === f.leccion) || f).tema;
  function disponibles() {
    const vistas = new Set();
    return PALABRAS.filter(f => {
      if (!P.hechas[f.leccion]) return false;
      const k = Lengua.norm(ver(f));
      return k && !vistas.has(k) && vistas.add(k);
    });
  }
  const estado = f => P.escritura[f.id];
  const tocaHoy = () => disponibles().filter(f => estado(f) && estado(f).vence <= hoy());
  const nuevas = () => disponibles().filter(f => !estado(f));

  function inicio() {
    const disp = disponibles(), toca = tocaHoy(), nuev = nuevas();
    let html = cabecera();
    if (!disp.length) {
      // 17-dic: los temas del camino ya no tienen lección «palabras» sino «aprender»: sin esto, con el progreso vacío se rompía
      const primera = LECCIONES.find(l => l.tipo === 'palabras' || l.tipo === 'aprender') || LECCIONES[0];
      html += `<div class="aviso grande">✍️ 先在 🗣️ 听说 里学完「${primera.tema.titulo}」的「单词」，<br>这里就会出现可以拼写的单词。${pr('Primero aprende las Palabras en 🗣️ Oír y hablar; luego salen aquí para escribirlas.')}</div>`;
      pantalla(html); activarPestanas(); return;
    }
    const sabidas = disp.filter(f => estado(f) && estado(f).caja >= 2).length;
    html += `
      <div class="contador">
        <div class="fila"><b>拼写${pri('Escribir')}</b><span>会拼 ${sabidas} / ${disp.length} 个单词${pri('sabes escribir')}</span></div>
        <div class="progreso"><div style="width:${(100 * sabidas / disp.length).toFixed(1)}%"></div></div>
      </div>
      <button class="boton-repaso" id="empezar" ${toca.length + nuev.length ? '' : 'disabled'}>
        ${toca.length + nuev.length ? `✍️ 开始拼写（${Math.min(POR_SESION, toca.length + nuev.length)} 个单词）${pri('Empezar a escribir')}` : '✅ 今天的拼写做完啦！' + pri('¡Escritura de hoy hecha!')}
      </button>
      <p class="pista centrado">${MOTOR.dictado[0]}${pr(MOTOR.dictado[1])}</p>`;
    const tema1 = new Map(disp.map(f => [f, temaDe(f)]));
    CURSO.filter(t => t.nivel === nivel).forEach(tema => {
      const ws = disp.filter(f => tema1.get(f) === tema);
      if (!ws.length) return;
      html += `<section class="unidad"><h2><span class="icono">${tema.icono}</span>${tema.titulo}<small class="es-titulo">${tema.es}</small></h2>
        <div class="rejilla-pal">${ws.map(f => {
          const e = estado(f), cls = !e ? 'nuevo' : e.caja >= 2 ? 'sabido' : 'aprendiendo';
          return `<span class="pal ${cls}" translate="no">${ver(f)}</span>`;
        }).join('')}</div></section>`;
    });
    pantalla(html);
    activarPestanas();
    if ($('#empezar')) $('#empezar').onclick = () => sesion([...barajar(toca), ...barajar(nuevas())].slice(0, POR_SESION));
  }

  // 10-dic: las palabras van sueltas, sin el/la/los/las: se ven, se oyen y se escriben así
  const ver = f => Lengua.sinArticulo(Lengua.limpiar(f.txt));
  const decir = (f, lento) => Voz.decir(Lengua.sinArticulo(Lengua.hablada(f.txt)), lento);
  // Pista en la caja: la primera letra y un guion por cada letra que falta ('casa' → 'c _ _ _')
  const pista = f => ver(f).split(' ').map((p, k) => [...p].map((c, i) => (k === 0 && i === 0 ? c : '_')).join(' ')).join('   ');

  function sesion(lista) {
    const resultados = [];
    const siguiente = i => {
      if (i >= lista.length) return Juego.llegar(() => resumen(resultados));
      const f = lista[i];
      pantalla(`
        ${barraSuperior(i, lista.length)}
        <p class="consigna">听写${pri('Dictado')} <small>${i + 1}/${lista.length}</small></p>
        <div class="audio"><button class="altavoz" id="oir">🔊</button><button id="lento">🐢</button></div>
        <div class="enunciado zh-txt pequeno">「${zhP(f)}」</div>
        <div class="pista-letras" translate="no" title="第一个字母和字母个数">${pista(f)}</div>
        <input class="teclear" id="caja" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="es" placeholder="在这里写……">
        <div class="letras">${LETRAS.map(c => `<button class="letra" data-c="${c}">${c}</button>`).join('')}</div>
        <div class="centrado"><button class="primario" id="comprobar">检查${pri('Comprobar')}</button></div>
        <div id="resultado" class="resultado"></div>
        <div class="pie" id="pie"></div>`);
      activarSalir();
      const caja = $('#caja');
      caja.focus();
      $('#oir').onclick = () => decir(f);
      $('#lento').onclick = () => decir(f, true);
      $$('.letra').forEach(b => (b.onclick = () => {
        const [a, z] = [caja.selectionStart, caja.selectionEnd];
        caja.value = caja.value.slice(0, a) + b.dataset.c + caja.value.slice(z);
        caja.focus();
        caja.setSelectionRange(a + 1, a + 1);
      }));
      const comprobar = () => {
        const escrito = Lengua.norm(caja.value), buena = Lengua.norm(ver(f));
        if (!escrito) return;
        const sinArt = s => Lengua.quitarTildes(s).replace(MOTOR.quitaArticulo, '');
        const exacto = escrito === buena;
        const casi = !exacto && sinArt(escrito) === sinArt(buena);   // tilde o artículo: vale, con aviso
        const ok = exacto || casi;
        caja.disabled = true;
        $$('.letra, #comprobar').forEach(b => (b.disabled = true));
        apuntar(f, ok);
        resultados.push({ f, ok });
        $('#pie').innerHTML = `
          <div class="veredicto ${ok ? 'bien' : 'mal'}">
            <div><b>${exacto ? '写对了！' + pri('¡Bien escrita!') : casi ? MOTOR.casi[0] + pri(MOTOR.casi[1]) : '不对哦' + pri('No es así')}</b>
              <div class="solucion">${Lengua.html(ver(f))} · ${zhP(f)}</div></div>
            <button class="primario" id="continuar">继续${pri('Continuar')}</button>
          </div>`;
        $('#continuar').focus();
        $('#continuar').onclick = () => siguiente(i + 1);
        decir(f);
      };
      $('#comprobar').onclick = comprobar;
      caja.onkeydown = e => { if (e.key === 'Enter') comprobar(); };
      decir(f);
    };
    siguiente(0);
  }

  function apuntar(f, ok) {
    const e = P.escritura[f.id] || { caja: -1 };
    e.caja = ok ? Math.min(e.caja + 1, INTERVALOS.length - 1) : 0;
    e.vence = enDias(INTERVALOS[Math.max(e.caja, 0)]);
    P.escritura[f.id] = e;
  }

  function resumen(resultados) {
    apuntarRacha();
    guardar();
    const bien = resultados.filter(r => r.ok).length;
    pantalla(`
      <div class="fin">
        <div class="confeti">✍️</div>
        <h2>拼写完成${pri('Escritura terminada')}</h2>
        <p class="cifra">${bien} / ${resultados.length} <small>写对了</small>${pri('bien escritas')}</p>
        <div class="resumen-pal">${resultados.map(r => `<span class="${r.ok ? 'bien' : 'mal'}" translate="no">${ver(r.f)}</span>`).join('')}</div>
        <p>🔥 连续学习 <b>${rachaVisible()}</b> 天${pr(`${rachaVisible()} días seguidos`)}</p>
      </div>
      <div class="pie"><button class="primario" id="inicio">首页${pri('Inicio')}</button></div>`);
    $('#inicio').onclick = () => { vista = 'hablar'; inicio(); };   // 首页 = las lecciones
  }

  return { inicio };
})();
