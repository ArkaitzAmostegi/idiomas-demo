// ============================================================
//  EMPEZAR: el recado que deja la portada (comun/portada/portada.js): el nombre y por qué nivel empieza.
//  'idiomas.empezar' = { curso, nombre, nivel }. Sin «nivel», sigue donde estaba.
//    0 = de cero · 1 = el primer nivel, sin la guía de los sonidos · 2 o más = el principio de ese nivel
//  Usa lo mismo que «Saltar aquí» (P.saltos): lo de atrás queda abierto, pero NO se da por hecho.
//  Lo ya hecho no se toca. app.js lo llama nada más leer el progreso, antes de pintar nada.
// ============================================================
const Empezar = {
  aplicar() {
    const leer = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
    const curso = CLAVE.replace('.progreso.v1', ''), r = leer('idiomas.empezar'), perfil = leer('idiomas.perfil') || {};
    const mio = !!r && r.curso === curso;
    const nombre = String((mio && r.nombre) || P.nombre || perfil.nombre || '').replace(/[<>&"]/g, '').trim().slice(0, 20);
    if (nombre) P.nombre = nombre;
    if (!mio) return;
    if (Number.isInteger(r.nivel)) {
      const desde = r.nivel < 1 ? 0 : r.nivel === 1 ? 1 : LECCIONES.findIndex(l => l.tema.nivel === r.nivel);
      if (desde >= 0) {
        P.saltos = P.saltos || {};
        LECCIONES.forEach((l, i) => { if (i >= desde) delete P.saltos[l.id]; });   // si baja de nivel, los saltos de más adelante ya no cuentan
        if (desde) P.saltos[LECCIONES[desde - 1].id] = hoy();
        delete P.donde;
        try { localStorage.setItem(curso + '.nivel', Math.max(1, r.nivel)); } catch (_) {}
      }
    }
    guardar();
    try { localStorage.removeItem('idiomas.empezar'); } catch (_) {}
  },
};
