// ============================================================
//  PALABRAS DE UNIÓN DEL A1 (the, a, and, is, don't, can…)
//  Cada tema trae su lista en «union» (datos-a1*.js). Aquí:
//   · se añaden al final de las palabras del tema (si el curso ya la tiene, no se repite);
//   · PALABRAS_UNION: juego-curso.js las reparte de una en una entre las palabras del tema;
//   · GRAM_UNION: la nota corta que sale en la tarjeta del juego que la enseña.
//  [castellano, nota corta]
// ============================================================

const GRAM_UNION_A1 = {
  'a': ['a + una cosa: a pen = un boli', 'a + una cosa'],
  'an': ['an, si empieza con sonido de vocal: an apple, an English book', 'an, delante de sonido de vocal'],
  'the': ['the = el, la, los, las: the teacher = el profesor', 'the: algo ya conocido'],
  'this': ['this = esto, este (cerca)', 'this = esto (cerca)'],
  'that': ['that = eso, ese (lejos)', 'that = eso (lejos)'],
  'these': ['these = estos (cerca, varios)', 'these = estos'],
  'those': ['those = esos (lejos, varios)', 'those = esos'],
  'it': ['it = él o ella, pero de una cosa o un animal', 'it = él / ella (una cosa)'],
  "it's": ["it's = it is = es: It's a pen.", "it's = it is"],
  "isn't": ["isn't = is not = no es: It isn't a pen.", "isn't = is not"],
  "aren't": ["aren't = are not = no son: They aren't my keys.", "aren't = are not"],
  'in': ['in = en, dentro: in the bag = en el bolso; in Spain = en España', 'in = dentro de / en'],
  'on': ['on = en, encima: on the desk = en el escritorio', 'on = encima de'],
  'at': ['at = en un punto: at home = en casa; at seven = a las siete', 'at = en (un punto) / a (la hora)'],
  "don't": ["don't + verbo = no: I don't understand. = No entiendo.", "don't + verbo = no"],
  "doesn't": ["Con él o ella, doesn't, y el verbo sin -s: She doesn't work.", "doesn't + verbo (él / ella)"],
  'can': ['can + verbo = poder, saber: I can swim. = Sé nadar.', 'can = poder / saber'],
  "can't": ["can't = cannot = no puedo, no sé", "can't = no puedo"],
  'how': ['how = cómo: How do you spell it?', 'how = cómo'],
  'what': ['what = qué: What is it?', 'what = qué'],
  'do': ['do, para preguntar: Do you like tea? = ¿Te gusta el té?', 'do: para preguntar'],
  'we': ['we = nosotros, nosotras', 'we = nosotros'],
  'they': ['they = ellos, ellas (y también cosas)', 'they = ellos'],
  'not': ['not = no: I am not… = I\'m not…', 'not = no'],
  'or': ['or = o: tea or coffee? = ¿té o café?', 'or = o'],
  'his': ['his = su (de él): his name = el nombre de él', 'his = de él'],
  'her': ['her = su (de ella): her name = el nombre de ella', 'her = de ella'],
  'our': ['our = nuestro, nuestra', 'our = nuestro'],
  'their': ['their = su (de ellos)', 'their = su (de ellos)'],
  "he's": ["he's = he is = él es", "he's = he is"],
  "she's": ["she's = she is = ella es", "she's = she is"],
  "I've got": ["I've got = I have got = tengo (muy británico)", "I've got = tengo"],
  "she's got": ["she's got = she has got = ella tiene", "she's got = tiene"],
  "haven't got": ["haven't got = no tengo: I haven't got a car.", "haven't got = no tengo"],
  'who': ['who = quién: Who\'s that? = ¿Quién es ese?', 'who = quién'],
  'but': ['but = pero: It\'s small but nice.', 'but = pero'],
  'very': ['very = muy: very big = muy grande', 'very = muy'],
  'some': ['some = algo de, unos (al afirmar): some bread', 'some = algo de / unos'],
  'any': ['any = algo de, algún (al preguntar y con «no»): any eggs?', 'any = algo de (al preguntar y con «no»)'],
  'much': ['much = mucho (lo que no se cuenta): not much sugar', 'much = mucho (no se cuenta)'],
  'many': ['many = muchos (lo que se cuenta): How many eggs?', 'many = muchos (se cuentan)'],
  "there's": ["there's = there is = hay (uno): There's a bank.", "there's = hay (uno)"],
  'there are': ['there are = hay (varios): There are two hotels.', 'there are = hay (varios)'],
  'me': ['me = me, a mí (detrás del verbo): Help me!', 'me = me / a mí'],
  'to': ['to = a, hacia: go to work = ir al trabajo', 'to = a (dirección)'],
  'for': ['for = para: a present for my mum', 'for = para'],
  'with': ['with = con: with my friends', 'with = con'],
  'by': ['by + transporte: by bus = en autobús', 'by bus = en autobús'],
  'every': ['every = cada: every day = todos los días', 'every = cada'],
  'then': ['then = luego, después', 'then = luego'],
  "didn't": ["didn't + verbo sin cambiar: I didn't go. = No fui.", "didn't + verbo = no (pasado)"],
  'going to': ['be going to + verbo: I\'m going to travel. = Voy a viajar.', 'going to = ir a (hacer algo)'],
  "I'd like": ["I'd like = I would like = quería (con educación)", "I'd like = quería"],
  'want to': ['want to + verbo: I want to learn. = Quiero aprender.', 'want to = querer (hacer algo)'],
  'when': ['when = cuándo, y también «cuando»: when I\'m sad = cuando estoy triste', 'when = cuándo / cuando'],
};

const PALABRAS_UNION = new Set();
const GRAM_UNION = {};

(() => {
  const norm = s => s.replace(/[’]/g, "'").replace(/[?!.,;:"()…]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const txtDe = l => norm(l.split('|')[0]), zhDe = l => (l.split('|')[1] || '').trim();
  // las del A2-B2 (union-mas.js) primero, para que la del A1 gane si una palabra está en las dos
  const todas = { ...(typeof GRAM_UNION_MAS !== 'undefined' ? GRAM_UNION_MAS : {}), ...GRAM_UNION_A1 };
  const notas = Object.fromEntries(Object.entries(todas).map(([k, v]) => [norm(k), v]));
  const hayTxt = new Set(), hayZh = new Set();
  CURSO.filter(t => t.cuenta !== false).forEach(t => (t.palabras || []).forEach(l => { hayTxt.add(txtDe(l)); hayZh.add(zhDe(l)); }));
  let n = 0;
  CURSO.forEach(t => {
    (t.union || []).forEach(l => {
      const k = txtDe(l), zh = zhDe(l);
      PALABRAS_UNION.add(k);
      if (notas[k]) GRAM_UNION[k] = notas[k];
      if (hayTxt.has(k)) return;
      if (hayZh.has(zh)) return console.warn('union-a1.js: el significado ya está cogido:', l);
      hayTxt.add(k); hayZh.add(zh);
      t.palabras = [...(t.palabras || []), l];
      n++;
    });
    // también las de unión que ya estaban entre las palabras (I, you, is, and…) llevan su nota
    (t.palabras || []).forEach(l => { const k = txtDe(l); if (notas[k] && !GRAM_UNION[k]) { GRAM_UNION[k] = notas[k]; PALABRAS_UNION.add(k); } });
  });
  console.info(`union-a1.js: ${n} palabras de unión añadidas`);
})();
