// ============================================================
//  LENGUA: lo que el motor necesita saber del INGLÉS (14-dic-2026)
//
//  Copia del lengua.js del castellano, con tres diferencias:
//   - Sin género: «book» no es masculino ni femenino → genero() siempre null.
//   - Sin sílaba fuerte calculada: en inglés no hay reglas fiables (PHOto / phoTOgraphy),
//     así que no se marca nada; la voz ya la pronuncia bien.
//   - El APÓSTROFO es parte de la palabra: «I'm», «don't», «Tom's» son UNA ficha.
//     (También se acepta el apóstrofo tipográfico ’ y se pasa a ').
// ============================================================

const Lengua = (() => {
  const PUNTUACION = /[?!.,;:…"“”«»()—]/g;
  const recto = s => String(s).replace(/[’‘]/g, "'");

  const limpiar = s => recto(s).replace(PUNTUACION, '').replace(/\s+/g, ' ').trim();
  const norm = s => limpiar(s).toLowerCase();
  // las palabras se guardan sueltas («book», no «a book»); por si alguna llega con artículo
  const sinArticulo = s => String(s).replace(/^(the|a|an) (?=\S)/i, '');
  // el inglés no lleva tildes: se deja la función para que el motor no cambie
  const quitarTildes = s => String(s).normalize('NFD').replace(/\p{M}/gu, '');

  const silabas = palabra => ({ sils: [palabra], t: 0 });
  const genero = () => null;

  // Cada palabra en su <span translate="no"> (si el navegador traduce la página, el inglés no se toca)
  function html(texto) {
    const cuerpo = recto(texto).split(/(\s+)/).map(trozo => {
      if (/^\s+$/.test(trozo)) return trozo;
      const m = trozo.match(/^([^\p{L}\p{N}]*)([\p{L}\p{N}'’£-]+)([^\p{L}\p{N}]*)$/u);
      if (!m) return trozo;
      const [, antes, pal, despues] = m;
      const punt = s => (s ? `<span class="punt">${s}</span>` : '');
      return punt(antes) + pal + punt(despues);
    }).join('');
    return `<span translate="no">${cuerpo}</span>`;
  }

  // en castellano: «ca·MI·no»; en inglés se enseña la palabra tal cual
  const separado = texto => limpiar(texto);
  // -1 = «no hay sílaba fuerte que preguntar» (el ejercicio de la sílaba fuerte no sale)
  const palabraPrincipal = () => -1;

  const palabras = texto => limpiar(texto).split(' ').filter(Boolean);

  return { silabas, genero, html, separado, palabraPrincipal, palabras, limpiar, norm, quitarTildes, sinArticulo };
})();
