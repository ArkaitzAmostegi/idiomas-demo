// ============================================================
//  ADVERBIOS · INGLÉS (22-dic-2026): cuándo entra cada adverbio (copia del castellano, punto 8)
//
//  Medido en este curso: ningún adverbio sale en una frase antes de enseñarse (se arregló el 18-dic,
//  palabras-mas.js). Solo faltaba «of course», que salía y no se enseñaba. Las familias amontonadas
//  (today, tomorrow, yesterday en el mismo juego; los de -ly) se reparten en los CORTES de juego-curso.js.
//
//  · NUEVAS: palabras que el curso no tenía. Van al FINAL de su tema (no se mueven los ids guardados).
//  · MOVER: [palabra, junto a]: la palabra se enseña en el juego que enseña «junto a» (JL.ajustarNiveles).
// ============================================================

const ADVERBIOS = {
  nuevas: {
    a2_24: ['of course|por supuesto'],     // «Can we have the bill, please? — Of course.»
  },
  mover: [
    ['of course', 'order'],
  ],
};

(() => {
  Object.entries(ADVERBIOS.nuevas).forEach(([id, ls]) => {
    const t = CURSO.find(x => x.id === id);
    if (!t) return console.warn('adverbios.js: no existe el tema', id);
    t.palabras = [...(t.palabras || []), ...ls];
  });
  // las nuevas no entran en el reparto normal de su tema (juego-curso.js → trozosDe)
  ADVERBIOS.aparte = new Set(Object.values(ADVERBIOS.nuevas).flat().map(l => l.split('|')[0].trim().toLowerCase()));
})();
