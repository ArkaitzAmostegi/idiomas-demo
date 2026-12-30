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
    { dias: 3,   icono: '🌱', zh: '小苗',   es: 'Brote' },
    { dias: 7,   icono: '🌸', zh: '一个星期', es: 'Una semana' },
    { dias: 14,  icono: '🍀', zh: '两个星期', es: 'Dos semanas' },
    { dias: 30,  icono: '🌟', zh: '一个月',  es: 'Un mes' },
    { dias: 50,  icono: '🎀', zh: '五十天',  es: 'Cincuenta días' },
    { dias: 100, icono: '🏅', zh: '一百天',  es: 'Cien días' },
    { dias: 200, icono: '💎', zh: '两百天',  es: 'Doscientos días' },
    { dias: 365, icono: '👑', zh: '一整年',  es: 'Un año entero' },
  ];
  const dosCifras = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${dosCifras(d.getMonth() + 1)}-${dosCifras(d.getDate())}`;
  const diasEs = n => (n === 1 ? '1 día' : `${n} días`);   // el texto de prueba en castellano
  const bonita = f => { const [, m, d] = f.split('-'); return `${+m}月${+d}日`; };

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
  const botonHtml = () => `<button class="racha chip-boton racha-chip" title="连续学习的天数 · 点一下看奖章">🔥 ${rachaVisible()}${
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
        <b>${mes.getFullYear()}年${mes.getMonth() + 1}月</b>
        <button class="rc-flecha" id="rcDespues" ${esteMes ? 'disabled' : ''}>›</button>
      </div>
      <div class="rc-semana">${'一二三四五六日'.split('').map(c => `<span>${c}</span>`).join('')}</div>
      <div class="rc-mes">${celdas}</div>
      <p class="rc-pie">这个月学了 <b>${estudiados}</b> 天${pri(`este mes: ${diasEs(estudiados)}`)}</p>`;
  }

  // ---------------------------------------------------------------- vitrina de medallas
  function vitrinaHtml(nueva) {
    const ahora = rachaVisible();
    return `<div class="rv-medallas">${MEDALLAS.map(m => {
      const f = P.racha.medallas[m.dias];
      if (f) return `<div class="rv-medalla ganada ${+nueva === m.dias ? 'nueva' : ''}">
          <span class="rv-icono">${m.icono}</span><b>${m.dias} 天</b><small>${m.zh}${pri(m.es)}</small>
          <small class="rv-fecha">${bonita(f)}</small></div>`;
      const faltan = m.dias - ahora;
      return `<div class="rv-medalla">
          <span class="rv-icono">${m.icono}</span><b>${m.dias} 天</b><small>${m.zh}${pri(m.es)}</small>
          <small class="rv-fecha">🔒 还差 ${faltan} 天${pri(`faltan ${faltan}`)}</small></div>`;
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
          <h2>🔥 连续学习${pri('Racha')}</h2><span></span></div>
        ${medNueva ? `<div class="aviso ok rv-aviso">🎉 新奖章：${medNueva.icono} <b>${medNueva.dias} 天 · ${medNueva.zh}</b>！${pr(`¡Medalla nueva: ${medNueva.es}!`)}</div>` : ''}
        <!-- 17-dic («que no haya que scrollear, que ocupe más pantalla»): dos columnas en pantalla ancha -->
        <div class="dos-columnas">
          <div class="columna">
            <div class="tiempo-cifras">
              <div class="tc tc-fuerte"><small>现在${pri('ahora')}</small><b>🔥 ${ahora} 天</b>${pr(`${diasEs(ahora)} seguido${ahora === 1 ? '' : 's'}`)}</div>
              <div class="tc"><small>最长${pri('récord')}</small><b>🏆 ${P.racha.record} 天</b>${pr(diasEs(P.racha.record))}</div>
              <div class="tc"><small>一共${pri('en total')}</small><b>📅 ${total} 天</b>${pr(`${diasEs(total)} estudiado${total === 1 ? '' : 's'}`)}</div>
            </div>
            <div class="tiempo-tarjeta rc-regla">
              <p>📖 每天学完<b>一课</b>，火就 <b>+1</b>。一天不学，火就从头开始。<b>奖章不会丢！</b>${
                pr('Cada día que terminas una lección, el fuego sube +1. Si un día no estudias, vuelve a empezar. ¡Las medallas no se pierden!')}</p>
              <p class="rc-hoy ${hechoHoy ? 'hecho' : ''}">${hechoHoy
                ? `✅ 今天的火已经点着了！${pri('¡El fuego de hoy ya está encendido!')}`
                : `⏳ 今天还没学：学完一课，火就 +1。${pri('Hoy aún no: termina una lección y sube +1.')}`}</p>
            </div>
            <h3 class="rv-titulo">🏅 奖章${pri('Medallas')}</h3>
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
