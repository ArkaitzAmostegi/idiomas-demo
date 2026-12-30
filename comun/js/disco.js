// =====================================================================================
//  💽 EL PROGRESO, TAMBIÉN EN EL DISCO (22-dic-2026, para la app del Mac de Lin)
//  Safari puede borrar lo guardado si pasa 7 días de uso sin entrar en el curso. La app «Hola» lleva un
//  servidor pequeño (mac/servidor.pl) que guarda una copia en un fichero de su Mac. Aquí:
//   · al abrir, si el navegador está vacío o el disco tiene algo más nuevo, se recupera del disco;
//   · mientras estudia, cada cambio va al disco a los 3 segundos.
//  Sin la app (ABRIR CURSO.bat) no hace nada: la página no lleva data-disco.
// =====================================================================================
const Disco = (() => {
  let ultimo = null;   // lo último que se sabe que está en el disco
  const sello = () => CLAVE.split('.')[0] + '.disco.v1';   // cuándo se guardó por última vez en el disco
  const miSello = () => { try { return +localStorage.getItem(sello()) || 0; } catch (_) { return 0; } };

  // Lo llama Copias.cargar(), ANTES de leer el progreso (por eso espera la respuesta)
  function traer() {
    try {
      if (document.documentElement.getAttribute('data-disco') !== '1') return;
      const x = new XMLHttpRequest();
      x.open('GET', '/_disco', false);
      x.send();
      if (x.status !== 200) return;      // si no se ha podido leer, tampoco se escribe encima
      const p = JSON.parse(x.responseText), bueno = p && Copias.abrirPaquete(x.responseText);
      if (bueno && (!Copias.hayAlgo() || (+p.sello || 0) > miSello())) {
        if (Copias.hayAlgo()) Copias.foto(true);
        Copias.meter(bueno.datos);
        localStorage.setItem(sello(), +p.sello || 0);
        ultimo = JSON.stringify(Copias.estado());
      }
      setInterval(llevar, 3000);
      document.addEventListener('visibilitychange', () => { if (document.hidden) llevar(); });
    } catch (e) { console.warn('disco', e); }
  }
  let yendo = false;
  async function llevar() {
    const datos = Copias.estado(), txt = JSON.stringify(datos);
    if (yendo || !datos.progreso || txt === ultimo) return;
    yendo = true;
    try {
      const s = Math.max(Date.now(), miSello() + 1);
      const r = await fetch('/_disco', { method: 'POST', headers: { 'X-Curso': '1', 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo: 'progreso', curso: CLAVE.split('.')[0], fecha: hoy(), sello: s, datos }) });
      if (r.ok) { ultimo = txt; localStorage.setItem(sello(), s); }
    } catch (_) {}                       // apagado: se vuelve a intentar a los 3 segundos
    yendo = false;
  }
  return { traer, llevar };
})();
