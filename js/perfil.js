// =====================================================================================
//  🐱 EL PERFIL «Mi perfil» (17-dic-2026: «¿por qué en el gato sale el pointer si no se clica?
//  si se puede clicar que aparezca algo, como relleno de perfil» → resumen + elegir dibujo + datos)
//
//  · El gato de la cabecera era un botón para cambiar el nombre; con el nombre fijo (Nora, 9-dic) se
//    quedó sin hacer nada. Ahora abre esta ficha.
//  · Tres partes:
//      1. Mi progreso  su resumen: nivel, palabras, lecciones, tiempo, racha, días y medallas.
//      2. Cambiar el dibujo  elegir el dibujo (el gatito u otro animal) y el color del círculo.
//      3. Mis datos  apodo (sale bajo el dibujo en la cabecera), cumpleaños (ese día el curso la
//                   felicita 🎂) y una frase suya.
//  · Se guarda en el progreso: P.perfil = { avatar, color, apodo, cumple: 'MM-DD', frase }.
//  (Mismo fichero en el castellano y en el inglés: lo único que cambia es el ejemplo de la frase.)
// =====================================================================================
const Perfil = (() => {
  const ANIMALES = ['🦊', '🐰', '🐼', '🐶', 'gatito', '🐻', '🐨', '🐹', '🐧', '🦄', '🐯', '🐸'];
  const COLORES = { blanco: '#ffffff', rosa: '#ffdeeb', lila: '#f3f0ff', menta: '#e6fcf5', melocoton: '#fff4e6', cielo: '#e7f5ff', limon: '#fff9db' };
  const esIngles = () => typeof CLAVE !== 'undefined' && CLAVE.startsWith('ingles');
  const datos = () => {
    const d = (P.perfil = P.perfil || {});
    // 25-dic: el gatito era el de antes; se le quita UNA vez. Si después lo vuelve a elegir, se queda
    if (!d.sinGatito) { d.sinGatito = true; if (d.avatar === 'gatito') delete d.avatar; }
    return d;
  };
  const limpio = s => String(s || '').replace(/[<>&"]/g, '').trim();
  const dosCifras = n => String(n).padStart(2, '0');
  const hoyMMDD = () => { const d = new Date(); return `${dosCifras(d.getMonth() + 1)}-${dosCifras(d.getDate())}`; };
  const esCumple = () => !!datos().cumple && datos().cumple === hoyMMDD();
  const nombre = () => limpio(datos().apodo) || JL.nombreFijo || P.nombre || '';

  // ---------------------------------------------------------------- el dibujo
  function dibujoHtml(avatar, grande = false) {
    const a = avatar || datos().avatar || ANIMAL_SUYO;
    const fondo = COLORES[datos().color] || COLORES.blanco;
    const dentro = animalHtml(a);
    return `<span class="jg-avatar dibujo ${grande ? 'pf-grande' : ''}" style="background:${fondo}">${dentro}</span>`;
  }
  // el botón de la cabecera (lo pide juego.js → perfilHtml)
  const botonHtml = () => `<button class="jg-perfil pf-boton" id="jgPerfil" title="Mi perfil · toca para ver tus datos">
      ${dibujoHtml()}${esCumple() ? '<span class="pf-tarta">🎂</span>' : ''}<span class="jg-nombre" translate="no">${nombre()}</span></button>`;
  function activarBoton(volver) {
    const b = document.getElementById('jgPerfil');
    if (b) b.onclick = () => pantalla(volver);
  }
  // el día de su cumpleaños, debajo de la cabecera
  const avisoHtml = () => (esCumple()
    ? `<div class="aviso pf-felicidades">🎂 ¡Feliz cumpleaños, <b>${nombre()}</b>! Hoy también un poquito 🎉</div>` : '');

  // ---------------------------------------------------------------- 1. el resumen
  function horas(seg) {
    const m = Math.floor(seg / 60), h = Math.floor(m / 60);
    return h ? `${h} h ${m % 60} min` : `${m} min`;
  }
  function resumenHtml() {
    const sig = primeraPendiente();
    const nivelAhora = sig ? NOMBRE_NIVEL[sig.tema.nivel] : '🎓';
    const palabras = TODOS_LOS_NIVELES.reduce((s, n) => s + palabrasSabidas(n), 0);
    const totalPal = TODOS_LOS_NIVELES.reduce((s, n) => s + palabrasDelNivel(n).length, 0);
    const lecciones = Object.keys(P.hechas).length;
    const seg = typeof Tiempo !== 'undefined' ? Tiempo.total() : 0;
    const medallas = (typeof Racha !== 'undefined' ? Racha.MEDALLAS : []).filter(m => (P.racha.medallas || {})[m.dias]);
    const tile = (icono, valor, que) => `<div class="pf-dato"><span class="pf-icono">${icono}</span><b>${valor}</b><small>${que}</small></div>`;
    return `<div class="pf-datos">
      ${tile('📚', nivelAhora, 'nivel actual')}
      ${tile('🔤', `${palabras}<small> / ${totalPal}</small>`, 'palabras aprendidas')}
      ${tile('✅', `${lecciones}<small> / ${LECCIONES.length}</small>`, 'lecciones hechas')}
      ${tile('⏱️', horas(seg), 'tiempo de estudio')}
      ${tile('🔥', `${rachaVisible()} ${rachaVisible() === 1 ? 'día' : 'días'}`, `racha · récord ${P.racha.record || 0}`)}
      ${tile('📅', `${Object.keys(P.dias || {}).length}`, 'días estudiados')}
    </div>
    <div class="pf-medallas">🏅 ${medallas.length ? medallas.map(m => `<span title="${m.dias} días">${m.icono}</span>`).join('') : '<small>Aún sin medallas: ¡3 días seguidos y llega la primera!</small>'}${
      ''}</div>`;
  }

  // ---------------------------------------------------------------- 2. el dibujo y el color
  function elegirHtml() {
    const d = datos(), actual = d.avatar || ANIMAL_SUYO, color = d.color || 'blanco';
    return `
      <div class="pf-animales">${ANIMALES.map(a => `<button class="pf-animal ${a === actual ? 'elegido' : ''}" data-a="${a}">${
        `<span class="pf-mini">${animalHtml(a)}</span>`}</button>`).join('')}</div>
      <div class="pf-colores">${Object.entries(COLORES).map(([k, c]) =>
        `<button class="pf-color ${k === color ? 'elegido' : ''}" data-c="${k}" style="background:${c}" aria-label="${k}"></button>`).join('')}</div>`;
  }

  // ---------------------------------------------------------------- 3. los datos
  function datosHtml() {
    const d = datos();
    const [mm, dd] = (d.cumple || '-').split('-');
    const opciones = (n, sel, suf) => `<option value="">—</option>` + Array.from({ length: n }, (_, i) => i + 1)
      .map(i => `<option value="${dosCifras(i)}" ${dosCifras(i) === sel ? 'selected' : ''}>${i}${suf}</option>`).join('');
    const ejemplo = 'Por ejemplo: ¡quiero viajar por Inglaterra!';
    return `
      <label class="pf-campo"><span>😊 Apodo<small>Así te llamará el curso</small></span>
        <input id="pfApodo" class="jg-input" maxlength="20" autocomplete="off" value="${limpio(d.apodo)}" placeholder="${JL.nombreFijo || ''}"></label>
      <label class="pf-campo"><span>🎂 Cumpleaños<small>Ese día el curso te felicita</small></span>
        <span class="pf-fecha"><select id="pfMes">${opciones(12, mm, 'mes')}</select><select id="pfDia">${opciones(31, dd, 'día')}</select></span></label>
      <label class="pf-campo"><span>💬 Mi frase<small>¿Por qué aprendes? ¿Cuál es tu meta?</small></span>
        <input id="pfFrase" class="jg-input" maxlength="60" autocomplete="off" value="${limpio(d.frase)}" placeholder="${ejemplo}"></label>
      <div class="centrado pf-guardar"><button class="primario" id="pfGuardar">💾 Guardar</button><span id="pfHecho"></span></div>`;
  }

  // ---------------------------------------------------------------- la pantalla
  function pantalla(volver) {
    speechSynthesis.cancel();
    const d = datos();
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="tiempo perfil">
        <div class="tiempo-cab"><button class="tiempo-volver" id="pfVolver">←</button><h2>🐾 Mi perfil</h2><span></span></div>
        <div class="dos-columnas">
          <div class="columna">
            <div class="tiempo-tarjeta pf-cabeza">
              ${dibujoHtml(null, true)}
              <div class="pf-quien"><b translate="no">${nombre()}</b>
                ${d.frase ? `<p class="pf-frase">“${limpio(d.frase)}”</p>` : ''}
                ${d.cumple ? `<small>🎂 ${+d.cumple.split('-')[1]} de ${MESES[d.cumple.split('-')[0] - 1]}</small>` : ''}</div>
            </div>
            <h3 class="rv-titulo">📈 Mi progreso</h3>
            ${resumenHtml()}
            <h3 class="rv-titulo">💾 Guardar mi progreso</h3>
            <div class="tiempo-tarjeta cp-tarjeta">${Copias.tarjetaHtml()}</div>
          </div>
          <div class="columna">
            <h3 class="rv-titulo">🎨 Cambiar el dibujo</h3>
            <div class="tiempo-tarjeta">${elegirHtml()}</div>
            <h3 class="rv-titulo">✏️ Mis datos</h3>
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
      document.getElementById('pfHecho').innerHTML = ` ✅ ¡Guardado!`;
    };
  }

  return { botonHtml, activarBoton, avisoHtml, pantalla, dibujoHtml };
})();
