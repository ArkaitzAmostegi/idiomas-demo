// =====================================================================================
//  🐱 EL PERFIL «我的» (17-dic-2026: «¿por qué en el gato sale el pointer si no se clica?
//  si se puede clicar que aparezca algo, como relleno de perfil» → resumen + elegir dibujo + datos)
//
//  · El gato de la cabecera era un botón para cambiar el nombre; con el nombre fijo (Lin, 9-dic) se
//    quedó sin hacer nada. Ahora abre esta ficha.
//  · Tres partes:
//      1. 我的进步  su resumen: nivel, palabras, lecciones, tiempo, racha, días y medallas.
//      2. 换个样子  elegir el dibujo (el gatito u otro animal) y el color del círculo.
//      3. 我的资料  apodo (sale bajo el dibujo en la cabecera), cumpleaños (ese día el curso la
//                   felicita 🎂) y una frase suya.
//  · Se guarda en el progreso: P.perfil = { avatar, color, apodo, cumple: 'MM-DD', frase }.
//  (Mismo fichero en el castellano y en el inglés: lo único que cambia es el ejemplo de la frase.)
// =====================================================================================
const Perfil = (() => {
  const ANIMALES = ['gatito', '🐰', '🐼', '🐶', '🦊', '🐻', '🐨', '🐹', '🐧', '🦄', '🐯', '🐸'];
  const COLORES = { blanco: '#ffffff', rosa: '#ffdeeb', lila: '#f3f0ff', menta: '#e6fcf5', melocoton: '#fff4e6', cielo: '#e7f5ff', limon: '#fff9db' };
  const esIngles = () => typeof CLAVE !== 'undefined' && CLAVE.startsWith('ingles');
  const datos = () => (P.perfil = P.perfil || {});
  const limpio = s => String(s || '').replace(/[<>&"]/g, '').trim();
  const dosCifras = n => String(n).padStart(2, '0');
  const hoyMMDD = () => { const d = new Date(); return `${dosCifras(d.getMonth() + 1)}-${dosCifras(d.getDate())}`; };
  const esCumple = () => !!datos().cumple && datos().cumple === hoyMMDD();
  const nombre = () => limpio(datos().apodo) || JL.nombreFijo || P.nombre || '';

  // ---------------------------------------------------------------- el dibujo
  function dibujoHtml(avatar, grande = false) {
    const a = avatar || datos().avatar || 'gatito';
    const fondo = COLORES[datos().color] || COLORES.blanco;
    const dentro = EMO.avatar(a) || (a === 'gatito' ? GATITO : `<span class="emoji-avatar">${a}</span>`);
    return `<span class="jg-avatar dibujo ${grande ? 'pf-grande' : ''}" style="background:${fondo}">${dentro}</span>`;
  }
  // el botón de la cabecera (lo pide juego.js → perfilHtml)
  const botonHtml = () => `<button class="jg-perfil pf-boton" id="jgPerfil" title="我的 · 点一下看你的资料">
      ${dibujoHtml()}${esCumple() ? '<span class="pf-tarta">🎂</span>' : ''}<span class="jg-nombre" translate="no">${nombre()}</span></button>`;
  function activarBoton(volver) {
    const b = document.getElementById('jgPerfil');
    if (b) b.onclick = () => pantalla(volver);
  }
  // el día de su cumpleaños, debajo de la cabecera
  const avisoHtml = () => (esCumple()
    ? `<div class="aviso pf-felicidades">🎂 生日快乐，<b>${nombre()}</b>！今天也学一点点吧 🎉${pr(`¡Feliz cumpleaños, ${nombre()}! Hoy también un poquito 🎉`)}</div>` : '');

  // ---------------------------------------------------------------- 1. el resumen
  function horas(seg) {
    const m = Math.floor(seg / 60), h = Math.floor(m / 60);
    return h ? `${h} 小时 ${m % 60} 分` : `${m} 分钟`;
  }
  function resumenHtml() {
    const sig = primeraPendiente();
    const nivelAhora = sig ? NOMBRE_NIVEL[sig.tema.nivel] : '🎓';
    const palabras = TODOS_LOS_NIVELES.reduce((s, n) => s + palabrasSabidas(n), 0);
    const totalPal = TODOS_LOS_NIVELES.reduce((s, n) => s + palabrasDelNivel(n).length, 0);
    const lecciones = Object.keys(P.hechas).length;
    const seg = typeof Tiempo !== 'undefined' ? Tiempo.total() : 0;
    const medallas = (typeof Racha !== 'undefined' ? Racha.MEDALLAS : []).filter(m => (P.racha.medallas || {})[m.dias]);
    const tile = (icono, valor, zh, es) => `<div class="pf-dato"><span class="pf-icono">${icono}</span><b>${valor}</b><small>${zh}${pri(es)}</small></div>`;
    return `<div class="pf-datos">
      ${tile('📚', nivelAhora, '现在的级别', 'nivel actual')}
      ${tile('🔤', `${palabras}<small> / ${totalPal}</small>`, '学会的单词', 'palabras aprendidas')}
      ${tile('✅', `${lecciones}<small> / ${LECCIONES.length}</small>`, '学完的课', 'lecciones hechas')}
      ${tile('⏱️', horas(seg), '一共学了', 'tiempo de estudio')}
      ${tile('🔥', `${rachaVisible()} 天`, `连续 · 最长 ${P.racha.record || 0} 天`, `racha · récord ${P.racha.record || 0}`)}
      ${tile('📅', `${Object.keys(P.dias || {}).length} 天`, '学习的天数', 'días estudiados')}
    </div>
    <div class="pf-medallas">🏅 ${medallas.length ? medallas.map(m => `<span title="${m.dias} 天">${m.icono}</span>`).join('') : '<small>还没有奖章：连续学 3 天就有第一个！</small>'}${
      medallas.length ? '' : pri('Aún sin medallas: ¡3 días seguidos y llega la primera!')}</div>`;
  }

  // ---------------------------------------------------------------- 2. el dibujo y el color
  function elegirHtml() {
    const d = datos(), actual = d.avatar || 'gatito', color = d.color || 'blanco';
    return `
      <div class="pf-animales">${ANIMALES.map(a => `<button class="pf-animal ${a === actual ? 'elegido' : ''}" data-a="${a}">${
        EMO.avatar(a) ? `<span class="pf-mini">${EMO.avatar(a)}</span>` : a === 'gatito' ? `<span class="pf-mini">${GATITO}</span>` : a}</button>`).join('')}</div>
      <div class="pf-colores">${Object.entries(COLORES).map(([k, c]) =>
        `<button class="pf-color ${k === color ? 'elegido' : ''}" data-c="${k}" style="background:${c}" aria-label="${k}"></button>`).join('')}</div>`;
  }

  // ---------------------------------------------------------------- 3. los datos
  function datosHtml() {
    const d = datos();
    const [mm, dd] = (d.cumple || '-').split('-');
    const opciones = (n, sel, suf) => `<option value="">—</option>` + Array.from({ length: n }, (_, i) => i + 1)
      .map(i => `<option value="${dosCifras(i)}" ${dosCifras(i) === sel ? 'selected' : ''}>${i}${suf}</option>`).join('');
    const ejemplo = esIngles() ? '例如：我想去英国旅行！' : '例如：我想去西班牙旅行！';
    return `
      <label class="pf-campo"><span>😊 昵称${pri('apodo')}<small>课程这样叫你${pri('así te llamará el curso')}</small></span>
        <input id="pfApodo" class="jg-input" maxlength="20" autocomplete="off" value="${limpio(d.apodo)}" placeholder="${JL.nombreFijo || ''}"></label>
      <label class="pf-campo"><span>🎂 生日${pri('cumpleaños')}<small>那天课程会祝你生日快乐${pri('ese día el curso te felicita')}</small></span>
        <span class="pf-fecha"><select id="pfMes">${opciones(12, mm, '月')}</select><select id="pfDia">${opciones(31, dd, '日')}</select></span></label>
      <label class="pf-campo"><span>💬 我的一句话${pri('mi frase')}<small>你为什么学？你的目标？${pri('¿por qué aprendes? ¿tu meta?')}</small></span>
        <input id="pfFrase" class="jg-input" maxlength="60" autocomplete="off" value="${limpio(d.frase)}" placeholder="${ejemplo}"></label>
      <div class="centrado pf-guardar"><button class="primario" id="pfGuardar">💾 保存${pri('Guardar')}</button><span id="pfHecho"></span></div>`;
  }

  // ---------------------------------------------------------------- la pantalla
  function pantalla(volver) {
    speechSynthesis.cancel();
    const d = datos();
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="tiempo perfil">
        <div class="tiempo-cab"><button class="tiempo-volver" id="pfVolver">←</button><h2>🐾 我的${pri('Mi perfil')}</h2><span></span></div>
        <div class="dos-columnas">
          <div class="columna">
            <div class="tiempo-tarjeta pf-cabeza">
              ${dibujoHtml(null, true)}
              <div class="pf-quien"><b translate="no">${nombre()}</b>
                ${d.frase ? `<p class="pf-frase">“${limpio(d.frase)}”</p>` : ''}
                ${d.cumple ? `<small>🎂 ${+d.cumple.split('-')[0]}月${+d.cumple.split('-')[1]}日</small>` : ''}</div>
            </div>
            <h3 class="rv-titulo">📈 我的进步${pri('Mi progreso')}</h3>
            ${resumenHtml()}
            <h3 class="rv-titulo">💾 保存我的进度${pri('Guardar mi progreso')}</h3>
            <div class="tiempo-tarjeta cp-tarjeta">${Copias.tarjetaHtml()}</div>
          </div>
          <div class="columna">
            <h3 class="rv-titulo">🎨 换个样子${pri('Cambiar el dibujo')}</h3>
            <div class="tiempo-tarjeta">${elegirHtml()}</div>
            <h3 class="rv-titulo">✏️ 我的资料${pri('Mis datos')}</h3>
            <div class="tiempo-tarjeta">${datosHtml()}</div>
          </div>
        </div>
      </div>`;
    window.scrollTo(0, 0);
    document.getElementById('pfVolver').onclick = volver;
    Copias.activarTarjeta();
    // dibujo y color: se guardan al momento y se ve el cambio (sin perder el sitio en la página)
    const repintar = () => { const y = window.scrollY; guardar(); pantalla(volver); window.scrollTo(0, y); };
    app.querySelectorAll('.pf-animal').forEach(b => (b.onclick = () => { d.avatar = b.dataset.a; repintar(); }));
    app.querySelectorAll('.pf-color').forEach(b => (b.onclick = () => { d.color = b.dataset.c; repintar(); }));
    document.getElementById('pfGuardar').onclick = () => {
      d.apodo = limpio(document.getElementById('pfApodo').value).slice(0, 20);
      d.frase = limpio(document.getElementById('pfFrase').value).slice(0, 60);
      const mes = document.getElementById('pfMes').value, dia = document.getElementById('pfDia').value;
      d.cumple = mes && dia ? `${mes}-${dia}` : '';
      repintar();
      document.getElementById('pfHecho').innerHTML = ` ✅ 保存好了${pri('¡Guardado!')}`;
    };
  }

  return { botonHtml, activarBoton, avisoHtml, pantalla, dibujoHtml };
})();
