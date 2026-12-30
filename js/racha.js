// =====================================================================================
//  🔥 LA RACHA, CON UTILIDAD (17-dic-2026: «hay que darle una utilidad a ese fuego, ¿se gana
//  en algún sitio? ¿de dónde viene, para qué sirve?» → la pantalla de racha + los premios, combinados)
//
//  · Cómo se gana (no cambia): terminar UNA lección, repaso o ejercicio de escribir al día → +1 si ayer
//    también estudió; si se salta un día, vuelve a 1. Lo apunta apuntarRacha() de app.js.
//  · Lo nuevo, todo dentro del progreso P (app.js):
//      P.dias            = { '2026-12-18': 1, … }   los días que estudió (para el calendario)
//      P.racha.record    = la racha más larga que ha tenido
//      P.racha.medallas  = { 3: '2026-12-20', 7: … }  cuándo ganó cada medalla
//      P.racha.aviso     = la última medalla ganada y aún NO vista (el 🔥 lleva un puntito hasta que la mira)
//  · Las medallas salen del RÉCORD, no de la racha actual: si un día se le corta, no pierde las ganadas
//    (cursos fáciles: nada de castigos).
//  · Pantalla: 🔥 de hoy + récord + días en total, la regla explicada, el calendario del mes (‹ › para
//    ir a otros meses) y la vitrina de medallas.
//  (Mismo fichero en el castellano y en el inglés.)
// =====================================================================================
const Racha = (() => {
  const MEDALLAS = [
    { dias: 3,   icono: '🌱', zh: 'Brote' },
    { dias: 7,   icono: '🌸', zh: 'Una semana' },
    { dias: 14,  icono: '🍀', zh: 'Dos semanas' },
    { dias: 30,  icono: '🌟', zh: 'Un mes' },
    { dias: 50,  icono: '🎀', zh: 'Cincuenta días' },
    { dias: 100, icono: '🏅', zh: 'Cien días' },
    { dias: 200, icono: '💎', zh: 'Doscientos días' },
    { dias: 365, icono: '👑', zh: 'Un año entero' },
  ];
  const dosCifras = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${dosCifras(d.getMonth() + 1)}-${dosCifras(d.getDate())}`;
  const diasEs = n => (n === 1 ? '1 día' : `${n} días`);   // el texto de prueba en castellano
  const MES_LARGO = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const bonita = f => { const [, m, d] = f.split('-'); return `${+d} ${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][m - 1]}`; };

  // ---------------------------------------------------------------- datos
  // Se llama al arrancar (para rellenar lo de antes) y cada vez que se apunta la racha.
  function preparar() {
    P.dias = P.dias || {};
    P.racha.medallas = P.racha.medallas || {};
    if (!Object.keys(P.dias).length) {
      // rellenar lo que ya había: los días en que terminó alguna lección + los de la racha en curso
      Object.values(P.hechas).forEach(f => { if (/^\d{4}-\d\d-\d\d$/.test(f)) P.dias[f] = 1; });
      if (P.racha.ultimo && P.racha.dias) {
        const d = new Date(P.racha.ultimo + 'T12:00');
        for (let i = 0; i < P.racha.dias; i++) { P.dias[iso(d)] = 1; d.setDate(d.getDate() - 1); }
      }
    }
    P.racha.record = Math.max(P.racha.record || 0, P.racha.dias || 0);
  }
  // Tras apuntar la racha: el día al calendario, el récord y las medallas nuevas.
  function premiar() {
    preparar();
    P.dias[hoy()] = 1;
    P.racha.record = Math.max(P.racha.record, P.racha.dias);
    MEDALLAS.forEach(m => {
      if (P.racha.record >= m.dias && !P.racha.medallas[m.dias]) {
        P.racha.medallas[m.dias] = hoy();
        P.racha.aviso = m.dias;
      }
    });
  }

  // ---------------------------------------------------------------- el botón de la cabecera
  const botonHtml = () => `<button class="racha chip-boton racha-chip" title="Días seguidos · toca para ver las medallas">🔥 ${rachaVisible()}${
    P.racha.aviso ? '<span class="racha-nuevo">!</span>' : ''}<span class="tiempo-flecha">›</span></button>`;
  function activarBoton(volver) {
    const b = document.querySelector('.racha-chip');
    if (b) b.onclick = () => { mes = null; pantallaRacha(volver); };
  }

  // ---------------------------------------------------------------- calendario
  let mes = null;   // el primer día del mes que se está mirando
  function calendarioHtml() {
    const hoyD = new Date(); hoyD.setHours(12, 0, 0, 0);
    if (!mes) mes = new Date(hoyD.getFullYear(), hoyD.getMonth(), 1, 12);
    const huecos = (mes.getDay() + 6) % 7;   // la semana empieza en lunes
    const diasMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
    let celdas = '';
    for (let i = 0; i < huecos; i++) celdas += '<span class="rc-dia vacio"></span>';
    let estudiados = 0;
    for (let d = 1; d <= diasMes; d++) {
      const f = iso(new Date(mes.getFullYear(), mes.getMonth(), d));
      const si = !!P.dias[f];
      if (si) estudiados++;
      celdas += `<span class="rc-dia ${si ? 'si' : ''} ${f === hoy() ? 'hoy' : ''}" title="${bonita(f)}">${si ? '🔥' : d}</span>`;
    }
    const esteMes = mes.getFullYear() === hoyD.getFullYear() && mes.getMonth() === hoyD.getMonth();
    return `
      <div class="rc-cab">
        <button class="rc-flecha" id="rcAntes">‹</button>
        <b>${MES_LARGO[mes.getMonth()]} de ${mes.getFullYear()}</b>
        <button class="rc-flecha" id="rcDespues" ${esteMes ? 'disabled' : ''}>›</button>
      </div>
      <div class="rc-semana">${'LMXJVSD'.split('').map(c => `<span>${c}</span>`).join('')}</div>
      <div class="rc-mes">${celdas}</div>
      <p class="rc-pie">Este mes: <b>${diasEs(estudiados)}</b></p>`;
  }

  // ---------------------------------------------------------------- vitrina de medallas
  function vitrinaHtml(nueva) {
    const ahora = rachaVisible();
    return `<div class="rv-medallas">${MEDALLAS.map(m => {
      const f = P.racha.medallas[m.dias];
      if (f) return `<div class="rv-medalla ganada ${+nueva === m.dias ? 'nueva' : ''}">
          <span class="rv-icono">${m.icono}</span><b>${m.dias} días</b><small>${m.zh}</small>
          <small class="rv-fecha">${bonita(f)}</small></div>`;
      const faltan = m.dias - ahora;
      return `<div class="rv-medalla">
          <span class="rv-icono">${m.icono}</span><b>${m.dias} días</b><small>${m.zh}</small>
          <small class="rv-fecha">🔒 ${faltan === 1 ? 'falta 1 día' : `faltan ${faltan} días`}</small></div>`;
    }).join('')}</div>`;
  }

  // ---------------------------------------------------------------- la pantalla
  function pantallaRacha(volver) {
    speechSynthesis.cancel();
    preparar();
    const nueva = P.racha.aviso;          // se ve una vez, con brillo, y se apaga
    if (nueva) { delete P.racha.aviso; guardar(); }
    const ahora = rachaVisible(), hechoHoy = P.racha.ultimo === hoy();
    const total = Object.keys(P.dias).length;
    const medNueva = MEDALLAS.find(m => m.dias === +nueva);
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="tiempo racha-pantalla">
        <div class="tiempo-cab"><button class="tiempo-volver" id="rVolver">←</button>
          <h2>🔥 Racha</h2><span></span></div>
        ${medNueva ? `<div class="aviso ok rv-aviso">🎉 ¡Medalla nueva! ${medNueva.icono} <b>${medNueva.zh}</b></div>` : ''}
        <!-- 17-dic («que no haya que scrollear, que ocupe más pantalla»): dos columnas en pantalla ancha -->
        <div class="dos-columnas">
          <div class="columna">
            <div class="tiempo-cifras">
              <div class="tc tc-fuerte"><small>Ahora</small><b>🔥 ${diasEs(ahora)}</b></div>
              <div class="tc"><small>Récord</small><b>🏆 ${diasEs(P.racha.record)}</b></div>
              <div class="tc"><small>En total</small><b>📅 ${diasEs(total)}</b></div>
            </div>
            <div class="tiempo-tarjeta rc-regla">
              <p>📖 Cada día que terminas una lección, el fuego sube <b>+1</b>. Si un día no estudias, vuelve a empezar. <b>¡Las medallas no se pierden!</b></p>
              <p class="rc-hoy ${hechoHoy ? 'hecho' : ''}">${hechoHoy
                ? `✅ ¡El fuego de hoy ya está encendido!`
                : `⏳ Hoy aún no: termina una lección y sube +1.`}</p>
            </div>
            <h3 class="rv-titulo">🏅 Medallas</h3>
            ${vitrinaHtml(nueva)}
          </div>
          <div class="columna">
            <div class="tiempo-tarjeta rc-calendario" id="rcCal">${calendarioHtml()}</div>
          </div>
        </div>
      </div>`;
    window.scrollTo(0, 0);
    const activarCal = () => {
      const mover = n => { mes = new Date(mes.getFullYear(), mes.getMonth() + n, 1, 12); document.getElementById('rcCal').innerHTML = calendarioHtml(); activarCal(); };
      document.getElementById('rcAntes').onclick = () => mover(-1);
      document.getElementById('rcDespues').onclick = () => mover(1);
    };
    activarCal();
    document.getElementById('rVolver').onclick = volver;
  }

  return { preparar, premiar, botonHtml, activarBoton, pantalla: pantallaRacha, MEDALLAS };
})();
