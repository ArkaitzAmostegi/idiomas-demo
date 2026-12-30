// ============================================================
//  JL: lo que el motor de juegos (juego.js) necesita saber del curso: INGLÉS explicado en CASTELLANO
//  (23-dic-2026; copia del curso de inglés que está en chino). La pantalla, en castellano; las frases, en inglés.
//
//  TODO ABIERTO: abrir la página con ?prueba
//    http://localhost:8774/?prueba
//  y se puede saltar a cualquier tema o nivel, sin candados. Solo mientras la dirección lleve ?prueba.
//  ABRIR CURSO.bat abre SIN ?prueba: como lo ve Nora.
// ============================================================
const PRUEBA = (() => {
  const q = new URLSearchParams(location.search).get('prueba');
  return q !== null && q !== '0';
})();
if (PRUEBA) document.documentElement.classList.add('con-prueba');
// 25-dic («a Nora quítale el gatito, ponle otro animalito; el gatito hay que rehacerlo también»): el suyo
// es el zorrito mientras no elija otro en «Mi perfil», y el gatito es ya un dibujo como los demás (img/emo/1f431.webp).
// Van dentro de un svg de 1em, como un emoji: crecen con el font-size de donde se pongan.
const ANIMAL_SUYO = '🦊';
const animalHtml = a => {
  const e = a === 'gatito' ? '🐱' : a, url = window.EMO && EMO.url(e);
  return `<svg class="gatito" viewBox="0 0 100 100" width="1em" height="1em" aria-hidden="true">${url
    ? `<image href="${url}" x="3" y="3" width="94" height="94"/>`
    : `<text x="50" y="55" font-size="76" text-anchor="middle" dominant-baseline="central">${e}</text>`}</svg>`;
};
const GATITO = animalHtml('gatito');
// 22-dic («que el gatito dependa del animal seleccionado como avatar»): el que la acompaña por todo el
// curso es el que haya elegido en «Mi perfil»
const animalElegido = () => {
  let a;
  try { a = P.perfil && P.perfil.avatar; } catch (_) {}   // mientras el curso se está cargando aún no hay progreso
  return animalHtml(a || ANIMAL_SUYO);
};

const JL = (() => {
  // los textos de la pantalla
  const TXT = {
    guia: 'Explicación', terminar: 'Terminar',
    parada: 'Parada', aprender: 'Aprender', practicar: 'Practicar', mezcla: 'Mezcla',
    juego: (k, n) => `Juego ${k} de ${n}`,
    empezar: 'Empezar', repetir: 'Repetir', guardar: 'Guardar',
    nombreQ: '¿Cómo te llamas?', nombrePh: 'Tu nombre', cambiarNombre: 'Cambiar el nombre',
    // 11-dic: la leyenda fija debajo de la frase (opción A: las nuevas, en morado)
    leyendaNueva: '<span class="jg-ley-punto"></span>morado = palabra nueva · toca cualquiera y verás qué es',
    leyendaToca: '👆 toca una palabra y verás qué es',
    palabraNueva: 'Palabra nueva', siguiente: 'Siguiente', gramatica: 'Gramática', entiendo: 'Entendido',
    completa: 'Completa la traducción', queOiste: '¿Qué has oído?', traduce: 'Traduce esta frase',
    oirTrad: 'Elige lo que significa', dialogo: 'Elige la respuesta', dialogoAudio: 'Escucha y elige la respuesta',
    correcta: 'Elige la frase correcta', palabra: 'Elige la palabra',
    parejasOido: 'Une lo que oyes con su significado', parejasSig: 'Une las parejas',
    comprobar: 'Comprobar', continuar: 'Continuar',
    correctaEra: 'La respuesta correcta:',
    malPuesto: 'No es así', tuRespuesta: 'Has puesto:', errorAnt: 'Un fallo de antes',
    combo: n => `¡${n} seguidas!`, comboGrande: '¡10 seguidas! ¡Imparable!',
    perfecta: '¡Lección perfecta!', leccionCompleta: '¡Lección completada!',
    sinErrores: 'Ni un solo fallo.', hasCompletado: 'Lo fallado ha vuelto hasta acertarlo.',
    xp: 'Puntos', rapido: 'Velocidad', bienHecho: 'Bien hecho', enBlanco: 'Todo bien',
    // 9-dic: ejercicios de escribir, la pregunta y la conversación
    conversacion: 'Conversación', escribe: 'Escribe la palabra que falta',
    completaTrad: 'Escribe lo que falta en la traducción', tecleaPalabra: 'Escríbelo en inglés',
    pregunta: 'Escucha y contesta la pregunta', objetivo: 'Objetivo', tu: 'Tú',
    // los sitios de práctica sin palabras nuevas
    oido: 'De oído', escribir: 'Escribir', frases: 'Frases',
    emoji: 'Elige el dibujo',
    // 10-dic: los juegos 19-22 y el resumen final
    leeTrad: 'Elige la traducción correcta', deQue: '¿De qué habla?',
    escribeAqui: 'Escribe aquí la frase',
    buenTrabajo: '¡Buen trabajo!', loRepasado: 'Esto es lo que acabas de repasar:',
    escena: 'Escucha', escenaTrad: 'Elige la traducción de lo que has oído',
    historia: 'Historia', escuchaHistoria: 'Escucha la historia y luego contesta',
    alExamen: 'A las preguntas', verHistoria: 'Ver la historia',
    preguntaN: (k, n) => `Pregunta ${k} de ${n}`,
    // 13-dic: los juegos nuevos de la auditoría
    escribeFrase: 'Escribe la frase entera en inglés',
    hablaOido: 'Escucha y dilo sin mirar',
    hablaTrad: 'Dilo en inglés',
    verFrase: 'Ver la frase',
    conjuga: 'Elige la forma del verbo',
    cualVa: '¿Cuál va?',
    parOido: '¿Cuál has oído?',
    genero: '¿a o an?',
    // 21-dic (punto 7): ampliar el repaso — 👑 coronas, 🏋️ práctica libre, 🔁 repaso, 🏆 gran repaso
    granRepaso: 'Gran repaso',
    coronaHoy: k => `¡Hoy puedes ganar la corona ${k}!`,
    coronaEn: (k, d) => `La corona ${k}: dentro de ${d} ${d === 1 ? 'día' : 'días'}`,
    coronasTodas: '¡Las 3 coronas!',
    coronaGanada: (k, n) => `¡Corona ${k} de ${n}!`,
    libre: 'Práctica libre', libreHecha: '¡Una partida más!',
    repasoHoy: 'Repaso de hoy', repasoHecho: '¡Repaso de hoy hecho!',
    // 23-dic: «Saltar aquí» en los repasos (juego.js: saltar)
    saltarAqui: 'Saltar aquí',
    saltoQue: n => `¿Ya sabes todo lo de antes? Haz este repaso: con un ${n} % a la primera, empiezas desde aquí. Lo de antes también se abre: puedes volver cuando quieras.`,
    saltoSi: '¡Has saltado hasta aquí! 🎉',
    saltoDesde: x => `${x ? `Ahora empiezas en «${x.tipo === 'granRepaso' ? 'Gran repaso' : x.tipo === 'parada' ? 'Parada' : x.tema.titulo}». ` : ''}Lo de antes está abierto: puedes volver cuando quieras.`,
    saltoNo: 'Esta vez no ha salido, ¡no pasa nada! 💪',
    saltoNoTxt: (p, n) => `Has acertado a la primera el ${p} % y hace falta el ${n} %. Prueba otra vez o sigue por orden.`,
  };
  const t = (k, ...a) => { const v = TXT[k]; return typeof v === 'function' ? v(...a) : v || k; };
  const plano = t;

  // ---------- diccionario: todas las palabras del curso ----------
  let DIC = null;
  const dic = () => {
    if (DIC) return DIC;
    DIC = {};
    // primero las palabras que cuentan: «pero» es la palabra de unión, no el ejemplo de la guía de sonidos
    const porOrden = [...CURSO.filter(t => t.cuenta !== false), ...CURSO.filter(t => t.cuenta === false)];
    porOrden.forEach(tema => (tema.palabras || []).forEach(w => {
      const k = Lengua.norm(w.txt);
      // la clave (k) sigue siendo «la página» (así «la · página» de una frase la reconoce); lo que se
      // VE, se OYE y se TECLEA (txt) va sin artículo (10-dic)
      if (!DIC[k]) DIC[k] = { k, txt: Lengua.sinArticulo(Lengua.limpiar(w.txt)), trad: w.zh, id: w.id, tema };
    }));
    return DIC;
  };
  const ARTICULOS = ['the', 'a', 'an'];
  // «casa» (sin artículo, dentro de una frase) es la palabra del curso «la casa»
  const conArticulo = k => (dic()[k] ? k : (ARTICULOS.map(a => `${a} ${k}`).find(x => dic()[x]) || k));

  // En niveles.js el guion bajo junta palabras que van en UNA ficha: '¡Buenos_días!' → «Buenos días»
  function leer(linea, tema, suf) {
    const [crudo, zh, acepta] = linea.split('|').map(s => s.trim());
    const f = leerLinea([crudo.replace(/_/g, ' '), zh, acepta].filter(x => x !== undefined).join('|'), tema, 'frases', 0);
    f.id = tema.id + suf;
    f.k = Lengua.norm(f.txt);
    f.trad = f.zh;
    // 19-dic (del castellano): «buenos días… no son una palabra, son dos»: lo juntado con _ se
    // parte, cada palabra en su ficha; `g` = la expresión entera («thank you»: traducción, morado, dibujo)
    f.trozos = crudo.split(/\s+/).filter(Boolean).flatMap(pieza => {
      const [, pre, pal, post] = pieza.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u);
      const ws = pal.split('_').filter(Boolean);
      if (ws.length < 2) return [{ k: conArticulo(Lengua.norm(pal)), txt: pal, pre, post }];
      const g = conArticulo(Lengua.norm(ws.join(' ')));
      return ws.map((w, j) => ({ k: Lengua.norm(w), txt: w, pre: j ? '' : pre, post: j === ws.length - 1 ? post : '', g }));
    // inglés (14-dic): el «—» entre pregunta y respuesta («Thanks! — You're welcome.») no es una ficha:
    // se pega detrás de la anterior
    }).reduce((out, t) => {
      if (t.txt) out.push(t);
      else if (out.length) out[out.length - 1].post += ' ' + t.pre + t.post;
      return out;
    }, []);
    return f;
  }

  const palabra = k => dic()[k] || null;
  // el dueño de cada emoji: la primera palabra del curso que lo usa (el diccionario va en el orden del curso)
  let DUENO = null;
  const propio = (k, e) => {
    if (!e) return null;
    if (!DUENO) {
      DUENO = {};
      const E = typeof EMOJIS !== 'undefined' ? EMOJIS : {}, D = window.DIBUJOS || {};
      Object.values(dic()).forEach(w => { const x = E[w.k] || D[w.k]; if (x && !(x in DUENO)) DUENO[x] = w.k; });
    }
    return DUENO[e] === k ? e : null;
  };
  // en inglés «I» y los nombres propios (China, Monday, English) van SIEMPRE en mayúscula: no se bajan
  // 23-dic: tampoco los nombres que no son palabras del curso (Tom, UK, Paris, T-shirt): se apuntan solos los que salen con
  // mayúscula en mitad de una frase. Si también son una palabra corriente (new, street), en minúscula, como el resto.
  let PROPIOS = null;
  const propios = () => {
    if (PROPIOS) return PROPIOS;
    PROPIOS = new Set(['Eve', "Year's", 'New', 'Spring', 'Great', 'West', 'Manchester']);   // New Year, Spring Festival, Great Wall, West End: enteros
    CURSO.forEach(tema => (tema.frases || []).forEach(f => f.txt.replace(/([.!?…:”“])\s+/g, '$1\n').split(/\n|\s—\s/).forEach(or => or.replace(/^—\s*/, '').split(/\s+/).slice(1).forEach(x => {
      const w = x.replace(/[^\p{L}'’-]/gu, '');
      if (/^\p{Lu}/u.test(w) && !dic()[Lengua.norm(w)]) PROPIOS.add(w);
    }))));
    return PROPIOS;
  };
  const minus = s => (/^I('|$)/.test(s) || /^\p{Lu}{2,}/u.test(s) /* USA, UFO, TV */ || /^[A-Z]/.test((dic()[Lengua.norm(s)] || {}).txt || '') || propios().has(s.replace(/[^\p{L}'’-]/gu, '')) ? s : s.toLowerCase());

  // ---------- 9-dic: los temas sin niveles escritos a mano se montan SOLOS ----------
  // «haz ya para todo el de castellano, ponerlo como el primer nivel». 326 temas no se
  // escriben a mano: cada tema viejo pasa a ser UN nodo (con su símbolo) y dentro un juego por cada
  // ~4 palabras; sus frases van al juego que ya enseñó todas sus palabras.
  // (Sin diálogos, trampas ni preguntas escritas: esos ejercicios ceden el sitio a otros.)
  const POR_JUEGO = 4, POR_SITIO = 3;
  // «mi madre» también es la palabra nueva «la madre»
  const coincide = (nueva, k) => nueva === k || ARTICULOS.some(a => nueva === `${a} ${k}`);
  const conAcepta = (txt, o) => `${txt}|${o.zh}${o.acepta && o.acepta.length ? '|' + o.acepta.join(',') : ''}`;
  // junta con _ las palabras del curso que van en UNA ficha: 'Buenas noches, hasta mañana.' → 'Buenas_noches, hasta_mañana.'
  // 9-dic (4ª): el ARTÍCULO va en su propia ficha («la» · «casa»): montar frases es también elegir el artículo
  function juntar(txt) {
    const ps = txt.split(/\s+/).filter(Boolean), out = [];
    const esArticulo = p => ARTICULOS.includes(Lengua.norm(p)) && !!dic()[Lengua.norm(p)];
    for (let i = 0; i < ps.length;) {
      let n = Math.min(4, ps.length - i);
      for (; n > 1; n--) {
        const g = ps.slice(i, i + n);
        // sin puntuación por medio: «noches, hasta» no es una palabra
        const seguido = g.every((p, j) => (j === n - 1 || !/[^\p{L}]$/u.test(p)) && (j === 0 || !/^[^\p{L}]/u.test(p)));
        if (!seguido || esArticulo(g[0])) continue;
        const k = Lengua.norm(g.join(' '));
        if (dic()[k] || conArticulo(k) !== k) break;   // «fin de semana» = «el fin de semana»
      }
      out.push(ps.slice(i, i + n).join('_'));
      i += n;
    }
    return out.join(' ');
  }
  // palabras de unión (artículos, preposiciones, y/o/pero, pronombres, verbos conjugados): ampliar-a1.js
  const esUnion = w => typeof PALABRAS_UNION !== 'undefined' && PALABRAS_UNION.has(Lengua.norm(w.txt));
  // en cada juego, 3 palabras del tema y 1 de unión («2 sustantivos + 1 verbo + 1 de unión», 9-dic)
  function intercalar(ws) {
    const u = ws.filter(esUnion), r = ws.filter(w => !esUnion(w)), out = [];
    while (r.length || u.length) {
      out.push(...r.splice(0, 3));
      if (u.length) out.push(u.shift());
      if (!r.length) out.push(...u.splice(0));
    }
    return out;
  }
  // 22 «Historia y examen» (historias-a1.js): sus frases con las fichas juntas como las demás
  function historiaDe(id) {
    const h = typeof HISTORIAS !== 'undefined' ? HISTORIAS[id] : null;
    if (!h) return undefined;
    return { ...h, frases: h.frases.map(l => { const [es, ...resto] = l.split('|'); return [juntar(es), ...resto].join('|'); }) };
  }
  // 21-dic: «quita el límite de 4 por juego, a veces hay que
  // poner 6». Los temas con una serie (números, días, meses, colores, familia…) se cortan A MANO: la serie
  // entera o en trozos con sentido, de 3 a 6 palabras, y como mucho DOS adverbios de la misma familia por
  // juego. Tienen que salir TODAS las palabras del tema, una vez (si no, corte automático y aviso en consola).
  const CORTES = {
    a02: ['zero, one, two, three, four, five', "six, seven, eight, nine, ten, it's", 'eleven, twelve, a number, how many',
      'thirteen, fourteen, fifteen, not, or', 'sixteen, seventeen, eighteen, nineteen, twenty'],
    a06: ['thirty, forty, fifty, sixty, how old', 'seventy, eighty, ninety, a hundred, years old', 'twenty-one, twenty-five, a thousand, a million',
      'old, young, a year, a birthday, happy birthday', 'a man, a woman, a boy, a girl, a baby'],
    a09: ['a colour, red, blue, green, yellow', "black, white, grey, it isn't, very", 'orange, pink, purple, brown', 'light, dark, favourite'],
    a12: ['a family, a mother, a father, a mum, a dad, parents', "a brother, a sister, i've got, she's got", "a son, a daughter, a child, children, haven't got",
      "a husband, a wife, have you got, he's got", "a grandmother, a grandfather, who, who's", 'an aunt, an uncle, a cousin'],
    a16: ["a time, what time, o'clock, a clock, now", 'half past, quarter past, quarter to, to', 'an hour, a minute, almost',
      'in the morning, in the afternoon, in the evening, at night', 'midday, midnight, early, late'],
    a17: ['monday, tuesday, wednesday, thursday, friday', 'saturday, sunday, the weekend, at the weekend, free',
      'today, tomorrow, a day, a week, for', 'yesterday, tonight, every, every day, a class'],
    a20: ['always, usually, very much, a lot', 'often, sometimes, how often', 'never, once a week, twice a week, late for'],
    a23: ["the weather, what's the weather like, sunny, the sun", 'cloudy, windy, rainy, foggy', "rain, it's raining, snow, it's snowing",
      'a season, spring, summer, autumn, winter', 'warm, cool, the sky, a storm'],
    a24: ['january, february, march, april, may, june', 'july, august, september, october, november, december',
      "a month, when's, a holiday, christmas, there are", 'first, second, third, fourth, fifth, a date'],
    // los adverbios en -ly, de dos en dos y junto a su adjetivo (quick → quickly)
    a2_31: ['quick, quickly, careful, carefully', 'loud, loudly, quietly, hard', 'badly, very well, easily',
      'fluently, perfectly, so fast', 'happily, dangerously, a careful driver'],
  };
  // 21-dic: las palabras nuevas de adverbios.js no entran en el reparto (van directas a su juego)
  const aparte = w => typeof ADVERBIOS !== 'undefined' && ADVERBIOS.aparte.has(Lengua.norm(w.txt));
  function trozosDe(tema) {
    const pals = tema.palabras.filter(w => !aparte(w));
    const c = CORTES[tema.id];
    if (c) {
      const por = new Map(pals.map(w => [Lengua.norm(w.txt), w]));
      const gs = c.map(g => g.split(', ').map(k => por.get(k)));
      const usadas = gs.flat();
      if (usadas.every(Boolean) && new Set(usadas).size === usadas.length && usadas.length === pals.length) return gs;
      console.warn('CORTES: no cuadran las palabras de', tema.id);
    }
    const ws = intercalar(pals), n = Math.max(1, Math.round(ws.length / POR_JUEGO));
    return Array.from({ length: n }, (_, j) => ws.slice(Math.round(j * ws.length / n), Math.round((j + 1) * ws.length / n)));
  }
  function autoNiveles(curso, NJ) {
    let previas = [], prestada = 0;   // frases cortas del tema anterior, para prestar
    curso.forEach(tema => {
      if (NJ[tema.id] || tema.cuenta === false || !(tema.palabras || []).length) return;
      const trozos = trozosDe(tema);
      const corto = (g, f) => g.slice(0, 2).map(f).join(', ') + (g.length > 2 ? '…' : '');
      const niveles = trozos.map(g => ({
        titulo: corto(g, w => w.zh.split('(')[0].trim()),
        es: corto(g, w => Lengua.limpiar(w.txt)),
        nuevas: g.map(w => Lengua.norm(w.txt)),
        // cada palabra nueva es también una «frase» de una ficha (como «¡Hola!» en el primer tema)
        frases: g.map(w => conAcepta(w.txt.trim().replace(/\s+/g, '_'), w)),
      }));
      if (tema.intro) niveles[0].gram = tema.intro;   // la explicación del tema, en el primer juego
      // la explicación corta de cada palabra de unión, en el juego que la enseña
      niveles.forEach((nv, i) => {
        const notas = trozos[i].map(w => (typeof GRAM_UNION !== 'undefined' ? GRAM_UNION[Lengua.norm(w.txt)] : null)).filter(Boolean);
        if (notas.length) nv.gram = [nv.gram, ...notas.map(([zh]) => `<p>${zh}</p>`)].filter(Boolean).join('');
      });
      // cada frase, al juego que ya enseñó sus palabras del tema; las que solo usan palabras de antes,
      // de la más corta a la más larga a lo largo del tema (así cada juego tiene frases que montar
      // y la dificultad sube: «de lo más fácil a lo más complejo», 9-dic)
      const sueltas = [];
      (tema.frases || []).forEach(f => {
        const linea = juntar(f.txt);
        const ks = linea.split(' ').map(p => Lengua.norm(p.replace(/_/g, ' ')));
        let j = -1;
        niveles.forEach((nv, i) => { if (nv.nuevas.some(x => ks.some(k => coincide(x, k)))) j = i; });
        if (j < 0) sueltas.push([ks.length, linea, f]);
        else niveles[j].frases.push(conAcepta(linea, f));
      });
      // por su largo: 3 fichas → primer juego … 7 o más → último
      sueltas.forEach(([n, linea, f]) =>
        niveles[Math.max(0, Math.min(niveles.length - 1, Math.round((n - 3) / 4 * (niveles.length - 1))))].frases.push(conAcepta(linea, f)));
      // un juego sin ninguna frase de 3 fichas o más toma prestadas dos cortas del tema anterior
      // (ya aprendido): siempre hay algo que montar
      const fichas = l => l.split('|')[0].split(' ').length;
      niveles.forEach(nv => {
        if (nv.frases.some(l => fichas(l) >= 3)) return;
        for (let i = 0; i < 2 && previas.length; i++) nv.frases.push(previas[(prestada++) % previas.length]);
      });
      previas = niveles.flatMap(nv => nv.frases).filter(l => fichas(l) >= 3 && fichas(l) <= 5);
      // 9-dic (2ª): «cada sitio hasta 3 juegos, cada tema hasta 8 sitios»: los niveles van de 3 en 3
      // a sitios de aprender, con 👂 ✍️ 🧩 de práctica entre medias, y la Mezcla y la Parada del tema
      const sitios = [];
      for (let i = 0; i < niveles.length; i += POR_SITIO) sitios.push(niveles.slice(i, i + POR_SITIO).map((_, j) => i + j));
      NJ[tema.id] = {
        auto: true, juegos: { aprender: 1, practicar: 0 }, mezcla: 'Repaso', mezclaEs: 'Review', niveles, practicas: true,
        historia: historiaDe(tema.id),
        nodos: sitios.map((ns, s) => ({
          titulo: tema.titulo + (sitios.length > 1 ? ` ${s + 1}` : ''), es: tema.es + (sitios.length > 1 ? ` (${s + 1})` : ''),
          icono: tema.icono, niveles: ns,
        })),
      };
    });
  }

  // 21-dic (punto 8): cada palabra de ADVERBIOS.mover pasa al juego que enseña su «junto a».
  // Se llama después de montar los niveles y antes de numerar el camino (juego.js → integrar).
  function ajustarNiveles(curso, NJ) {
    if (typeof ADVERBIOS === 'undefined') return;
    const orden = (typeof UNIDADES !== 'undefined' ? UNIDADES.flatMap(u => u.temas) : curso.map(t => t.id)).filter(id => NJ[id]);
    const todos = orden.flatMap(id => (NJ[id].niveles || []).map(nv => ({ nv, id })));
    const pos = new Map(todos.map((x, i) => [x.nv, i]));
    const deLinea = l => Lengua.norm(String(l).split('|')[0].replace(/_/g, ' '));
    const usa = (l, k) => ` ${deLinea(l).replace(/[^\p{L}\s]/gu, ' ').replace(/\s+/g, ' ')} `.includes(` ${k} `);
    // la palabra tal como está en su tema (con su artículo, su significado y lo que acepta)
    const original = k => { const e = palabra(k); return e && (e.tema.palabras || []).find(x => x.id === e.id); };
    const rotulo = nv => {
      const ws = nv.nuevas.map(original).filter(Boolean);
      if (!ws.length) return;
      const corto = f => ws.slice(0, 2).map(f).join(', ') + (ws.length > 2 ? '…' : '');
      nv.titulo = corto(w => w.zh.split('(')[0].trim());
      nv.es = corto(w => Lengua.limpiar(w.txt));
    };
    ADVERBIOS.mover.forEach(([k, junto]) => {
      const a = todos.find(x => x.nv.nuevas.includes(junto)), w = original(k);
      if (!a || !w) return console.warn('adverbios.js: no encuentro', !w ? k : junto);
      const de = todos.find(x => x.nv.nuevas.includes(k));
      let ficha = conAcepta(w.txt.trim().replace(/\s+/g, '_'), w);
      if (de) {
        if (de.nv === a.nv) return;
        de.nv.nuevas = de.nv.nuevas.filter(x => x !== k);
        const i = de.nv.frases.findIndex(l => deLinea(l) === k);
        if (i >= 0) ficha = de.nv.frases.splice(i, 1)[0];
        // si el juego nuevo va DESPUÉS, las frases que la usan se van con ella (si no, saldría antes de enseñarse)
        if (pos.get(a.nv) > pos.get(de.nv)) todos.filter(x => x.id === de.id && pos.get(x.nv) < pos.get(a.nv)).forEach(x => {
          const van = x.nv.frases.filter(l => typeof l === 'string' && usa(l, k));
          x.nv.frases = x.nv.frases.filter(l => !van.includes(l));
          a.nv.frases.push(...van);
        });
        rotulo(de.nv);
      }
      a.nv.nuevas.push(k);
      a.nv.frases.splice(a.nv.nuevas.length - 1, 0, ficha);   // con las fichas de las otras nuevas, delante de las frases
      rotulo(a.nv);
    });
  }

  return {
    t, plano,
    ELOGIOS: ['¡Genial!', '¡Muy bien!', '¡Perfecto!', '¡Así se hace!', '¡Eso es!'],
    // 9-dic: «el nombre va a ser fijo; y el animal será un gatito, no un conejo»
    get mascota() { return animalElegido(); },   // 10-dic: el gatito va dibujado, ya no es el emoji 🐱
    get avatar() { return animalElegido(); },
    get nombreFijo() { return P.nombre; },
    separador: ' ',
    tituloTema: tema => `${tema.titulo} <small class="es-titulo" translate="no">${tema.es}</small>`,
    tituloNodo: l => {
      const d = l.tema.juego;
      const es = l.esTitulo ? l.esTitulo : l.grupo ? l.grupo.es : l.nivel ? l.nivel.es : l.tipo === 'mezcla' ? d.mezclaEs : l.tipo === 'guia' ? d.guiaEs
        : l.tipo === 'conversacion' ? d.conversacion.es : l.tipo === 'historia' ? d.historia.es : '';
      return l.titulo + (es ? ` <small class="es-titulo" translate="no">${es}</small>` : '');
    },
    leer, autoNiveles, ajustarNiveles,
    movidas: () => new Set(typeof ADVERBIOS === 'undefined' ? [] : ADVERBIOS.mover.map(([k]) => k)),
    // el nombre de un tema en una opción («¿De qué habla?»)
    nombreTema: x => `${x.icono || ''} ${x.titulo}`,
    pantallaTxt: s => String(s),   // las preguntas de las historias, tal cual
    // 5 «Traduce con dibujos» (emojis.js): el emoji de la palabra, si lo tiene
    // 19-dic: cada emoji es de UNA sola palabra (la primera del curso); las demás, sin emoji
    emoji: w => (typeof EMOJIS !== 'undefined' && w ? propio(w.k, EMOJIS[w.k]) : null),
    // 11-dic: el dibujo para la PREGUNTA (bola, Palabra nueva): el seguro o, si no, el de ambiente (emojis-a1-mas.js)
    // 24-dic: la IMAGEN de la palabra (img/ y js/imagenes.js, que los hace poner_imagenes.py), si la tiene; si no, su emoji de siempre
    foto: w => (w && typeof IMAGENES !== 'undefined' && IMAGENES[w.k] ? `<img class="foto" src="img/${IMAGENES[w.k]}.webp" alt="" draggable="false">` : null),
    // para «Elige el dibujo», solo las que se distinguen (js/imagenes-parecidas.js)
    fotoClara: w => (w && typeof PARECIDAS !== 'undefined' && PARECIDAS.vale(w) ? JL.foto(w) : null),
    fotosDeReserva: () => (typeof IMAGENES === 'undefined' ? [] : Object.keys(IMAGENES).map(palabra).filter(w => w && JL.fotoClara(w))),
    // «a chicken» (gallina) y «chicken» (pollo) se ven y suenan igual: tampoco salen juntas
    seConfunden: (a, b) => a.txt.toLowerCase() === b.txt.toLowerCase() || (typeof PARECIDAS !== 'undefined' && PARECIDAS.confunden(a.k, b.k)),
    dibujo: w => JL.foto(w) || (w && typeof EMOJIS !== 'undefined' ? propio(w.k, EMOJIS[w.k] || (window.DIBUJOS || {})[w.k]) : null),
    emojisDeReserva: () => (typeof EMOJIS === 'undefined' ? [] : Object.keys(EMOJIS).map(palabra).filter(w => w && propio(w.k, EMOJIS[w.k]))),
    palabra: (k, tema) => palabra(k),
    clave: w => w.k || Lengua.norm(w.txt),
    buscar: (k, tema) => palabra(k),
    palabrasParecidas: (x, tema) => (tema.palabras || []).map(w => palabra(Lengua.norm(w.txt))).filter(Boolean),
    trozosDePalabra: w => [{ k: w.k, txt: w.txt, pre: '', post: '' }],
    // ficha de sobra con la forma de las buenas: si la frase lleva el artículo en ficha aparte
    // («la» · «casa»), la de sobra va sin artículo («cocina»), para que no se delate sola
    comoFicha: (x, f) => (f.trozos.length > 1 && !f.trozos.some(t => /^(the|a|an) /i.test(t.txt))
      ? { ...x, txt: x.txt.replace(/^(the|a|an) /i, '') } : x),
    // cómo se VE y suena la palabra: «mañana» y «la mañana» son iguales en pantalla → nunca juntas
    sonido: w => Lengua.norm(w.txt),
    esDelTema: (k, tema) => {
      const w = dic()[k];
      return (w && w.tema === tema) || (tema.juego && tema.juego.niveles.some(nv => nv.nuevas.includes(k)));
    },
    sePuedeDecir: f => aptaHabla(f),
    oir: (f, lento) => Voz.decir(Lengua.limpiar(f.txt), lento),
    decir: (w, lento) => Voz.decir(w.txt, lento),
    decirTrozo: x => Voz.decir(x.txt),
    trozoHtml: x => Lengua.html(x.txt),
    // las fichas, en minúscula: la mayúscula delataría cuál va la primera
    fichaHtml: (x, grande) => `<span class="jg-ficha-in ${grande ? 'grande' : ''}"><span class="jg-hz">${Lengua.html(minus(x.txt))}</span></span>`,
    palabraGrande: w => `<span class="jg-ficha-in grande"><span class="jg-hz">${Lengua.html(w.txt)}</span></span>`,
    tradPalabra: w => w.trad,
    // 11-dic: la ficha de la palabra dice su género con su artículo (en pantalla la palabra va suelta)
    // en inglés no hay género: la ficha de la palabra no lleva género
    generoDe: () => null,
    tradFrase: f => f.zh,
    // escribir (9-dic): se teclea la palabra en español, con sus tildes; el hueco va vacío
    teclear: x => x.txt.toLowerCase(),
    pistaHueco: () => '',
    letras: 'abcdefghijklmnopqrstuvwxyz',
    // 11-dic: «a la hora de escribir, que no haya que poner los acentos hasta que estos sean
    // explicados». Hoy ningún tema explica cuándo se escribe la tilde, así que no se exige en ningún sitio:
    // «mama» vale por «mamá» (la ñ sí: es otra letra). Cuando haya un tema que lo explique, aquí se pone
    // «desde ese tema» (recibe el tema del juego).
    exigeTildes: tema => false,
    espacio: 'espacio',   // 19-dic: la tecla del espacio con su nombre
  };
})();
