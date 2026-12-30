// ============================================================
//  CONJUGAR EN INGLÉS (14-dic-2026; 15-dic: diez tiempos, del A1 al B2) — «Elige la forma del verbo»
//  Mismo juego que en el castellano (juego.js: HACER.conjuga / PINTAR.conjuga), con 5 personas
//  (I, you, he/she, we, they). Cada tiempo entra en el tema que lo explica:
//    presente      a19   Every day she ___ (work)          → works
//    continuo      a38   Right now they ___ (cook)         → are cooking
//    pasado        a40   Yesterday I ___ (go)              → went
//    pasadoCont    a2_05 At eight last night we ___ (eat)  → were eating
//    perfecto      a2_09 So far she ___ (see)              → has seen
//    futuro        a2_12 Tomorrow they ___ (come)          → will come
//    perfCont      b1_03 Since this morning I ___ (wait)   → have been waiting
//    pluscuam      b1_05 By the time I arrived, he ___ (leave) → had left
//    condicional   b1_13 If I were rich, we ___ (travel)   → would travel
//    futPerfecto   b2_08 By 2030 she ___ (finish)          → will have finished
//  Los verbos salen solos del temario: toda palabra del curso que esté en la lista es un verbo.
// ============================================================

const CONJUGAR = (() => {
  // verbo → [pasado, participio] de los irregulares
  const IRREG = {
    go: ['went', 'gone'], have: ['had', 'had'], get: ['got', 'got'], read: ['read', 'read'], write: ['wrote', 'written'],
    swim: ['swam', 'swum'], run: ['ran', 'run'], sing: ['sang', 'sung'], eat: ['ate', 'eaten'], drink: ['drank', 'drunk'],
    buy: ['bought', 'bought'], pay: ['paid', 'paid'], wear: ['wore', 'worn'], sleep: ['slept', 'slept'], wake: ['woke', 'woken'],
    say: ['said', 'said'], understand: ['understood', 'understood'], mean: ['meant', 'meant'], take: ['took', 'taken'],
    teach: ['taught', 'taught'], send: ['sent', 'sent'], see: ['saw', 'seen'], meet: ['met', 'met'], fly: ['flew', 'flown'],
    drive: ['drove', 'driven'], speak: ['spoke', 'spoken'], hurt: ['hurt', 'hurt'], do: ['did', 'done'], come: ['came', 'come'],
    make: ['made', 'made'], put: ['put', 'put'],
    // 15-dic: los del A2-B2
    grow: ['grew', 'grown'], become: ['became', 'become'], find: ['found', 'found'], fall: ['fell', 'fallen'],
    break: ['broke', 'broken'], ring: ['rang', 'rung'], bring: ['brought', 'brought'], spend: ['spent', 'spent'],
    lend: ['lent', 'lent'], cut: ['cut', 'cut'], win: ['won', 'won'], lose: ['lost', 'lost'], steal: ['stole', 'stolen'],
    forgive: ['forgave', 'forgiven'], burn: ['burnt', 'burnt'], bleed: ['bled', 'bled'], quit: ['quit', 'quit'],
    leave: ['left', 'left'], keep: ['kept', 'kept'], tell: ['told', 'told'], think: ['thought', 'thought'],
    know: ['knew', 'known'], give: ['gave', 'given'], forget: ['forgot', 'forgotten'], hear: ['heard', 'heard'],
    feel: ['felt', 'felt'], oversleep: ['overslept', 'overslept'],
  };
  const REGULARES = ('work live like love hate watch study cook start finish listen play dance open close look repeat ' +
    'spell walk learn help need want call visit travel stay wait wash ' +
    // 15-dic: los del A2-B2
    'retire happen drop invite celebrate decorate smoke worry relax try save earn borrow owe afford pack unpack ' +
    'boil fry bake mix add order tidy hoover iron rent hire pass fail revise download charge practise agree disagree ' +
    'remember realise recycle protect describe post share follow upload block imagine achieve succeed enjoy mind ' +
    'avoid decide refuse pretend recover twist slip breathe meditate rob arrest complain apologise replace regret ' +
    'blame guess solve disappear predict complete develop fix deliver install persuade convince negotiate suggest ' +
    'donate hurry argue shout trust betray improve invest promote resign volunteer queue injure').split(' ');
  // se dobla la consonante final: run → running, travel → travelling (británico)
  const DOBLA = new Set('run swim get shop stop sit put travel cut win quit drop slip rob regret forget'.split(' '));
  const VERBOS = new Set([...Object.keys(IRREG), ...REGULARES]);

  // «get up» → se conjuga «get» y se deja «up»
  const partir = inf => { const [v, ...resto] = inf.split(' '); return [v, resto.length ? ' ' + resto.join(' ') : '']; };
  function s3(v) {
    if (v === 'have') return 'has';
    if (v === 'go' || v === 'do') return v + 'es';
    if (/(s|sh|ch|x|z)$/.test(v)) return v + 'es';
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
    return v + 's';
  }
  function ing(v) {
    if (/ie$/.test(v)) return v.slice(0, -2) + 'ying';
    if (/[^e]e$/.test(v) && v !== 'be') return v.slice(0, -1) + 'ing';
    if (DOBLA.has(v)) return v + v.slice(-1) + 'ing';
    return v + 'ing';
  }
  function regular(v) {
    if (/e$/.test(v)) return v + 'd';
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ied';
    if (DOBLA.has(v)) return v + v.slice(-1) + 'ed';
    return v + 'ed';
  }
  const pasado = v => IRREG[v] ? IRREG[v][0] : regular(v);
  const participio = v => IRREG[v] ? IRREG[v][1] : regular(v);
  const pronombres = ['I', 'you', 'he / she', 'we', 'they'];
  const todos = x => [x, x, x, x, x];
  function formas(inf) {
    const [v, resto] = partir(inf);
    const g = ing(v) + resto, p = pasado(v) + resto, pp = participio(v) + resto;
    return {
      presente: [inf, inf, s3(v) + resto, inf, inf],
      continuo: [`am ${g}`, `are ${g}`, `is ${g}`, `are ${g}`, `are ${g}`],
      pasado: todos(p),
      pasadoCont: [`was ${g}`, `were ${g}`, `was ${g}`, `were ${g}`, `were ${g}`],
      perfecto: [`have ${pp}`, `have ${pp}`, `has ${pp}`, `have ${pp}`, `have ${pp}`],
      futuro: todos(`will ${inf}`),
      perfCont: [`have been ${g}`, `have been ${g}`, `has been ${g}`, `have been ${g}`, `have been ${g}`],
      pluscuam: todos(`had ${pp}`),
      condicional: todos(`would ${inf}`),
      futPerfecto: todos(`will have ${pp}`),
      ing: g,
    };
  }
  const esVerbo = s => VERBOS.has(partir(s)[0]) && (partir(s)[1] === '' || /^ (up|home)$/.test(partir(s)[1]));
  return { formas, pronombres, esVerbo };
})();

// ------------------------------------------------------------------ el juego
const CONJUGA = (() => {
  // en orden de aparición en el curso
  const DESDE = { presente: 'a19', continuo: 'a38', pasado: 'a40', pasadoCont: 'a2_05', perfecto: 'a2_09', futuro: 'a2_12',
    perfCont: 'b1_03', pluscuam: 'b1_05', condicional: 'b1_13', futPerfecto: 'b2_08' };
  // la marca de tiempo que hace que SOLO valga una forma
  const MARCA = {
    presente: [['Every day', 'Cada día'], ['Usually', 'Normalmente'], ['On Sundays', 'Los domingos']],
    continuo: [['Right now', 'Ahora mismo'], ['At the moment', 'En este momento'], ['Look!', '¡Mira!']],
    pasado: [['Yesterday', 'Ayer'], ['Last week', 'La semana pasada'], ['Last night', 'Anoche']],
    pasadoCont: [['At eight last night', 'Anoche a las ocho (estaba en ello)'], ['At this time yesterday', 'Ayer a esta hora (estaba en ello)']],
    perfecto: [['So far', 'Hasta ahora'], ['Up to now', 'Hasta el momento']],
    futuro: [['One day', 'Algún día'], ['In ten years', 'Dentro de diez años'], ['Tomorrow', 'Mañana']],
    perfCont: [['Since this morning', 'Desde esta mañana (y sigue)'], ['Since nine o\'clock', 'Desde las nueve (y sigue)']],
    pluscuam: [['By the time I arrived,', 'Para cuando llegué (ya había pasado)'], ['Before that day,', 'Antes de ese día (ya había pasado)']],
    condicional: [['If I were rich,', 'Si yo fuera rico/a (imaginando)'], ['In an ideal world,', 'En un mundo ideal (imaginando)']],
    futPerfecto: [['By 2030', 'Para 2030 (ya estará hecho)'], ['By the end of the year', 'Para finales de año (ya estará hecho)']],
  };
  const NOMBRE = { presente: 'presente', continuo: 'está pasando ahora', pasado: 'pasado', pasadoCont: 'estaba pasando',
    perfecto: 'he hecho', futuro: 'futuro', perfCont: 'llevo un rato haciéndolo', pluscuam: 'había hecho',
    condicional: 'haría', futPerfecto: 'habré hecho' };
  // formas que con esa marca TAMBIÉN valdrían: nunca salen de opción falsa
  // («Every day she would work» vale como hábito pasado; «One day she will have finished» también vale)
  const TAMBIEN = { presente: ['condicional', 'pasado'], pasado: ['pasadoCont', 'pluscuam', 'condicional'], pasadoCont: ['pasado', 'pluscuam'],
    perfecto: ['perfCont'], perfCont: ['perfecto'], futuro: ['continuo', 'condicional', 'futPerfecto'],
    pluscuam: ['pasado', 'pasadoCont'], condicional: ['futuro'], futPerfecto: ['futuro'] };
  // verbos de ESTADO: no van en las formas -ing («I'm wanting», «she's been knowing» están mal)
  const ESTADO = new Set(('like love hate want need understand mean hurt know believe remember realise agree disagree ' +
    'owe afford mind regret trust prefer see hear').split(' '));
  const CON_ING = new Set(['continuo', 'pasadoCont', 'perfCont']);
  const PERS = [[['I', 'yo']], [['you', 'tú']], [['he', 'él'], ['she', 'ella']], [['we', 'nosotros']], [['they', 'ellos']]];
  const azar = xs => xs[Math.floor(Math.random() * xs.length)];
  const barajar = xs => xs.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

  // 22-dic: verbos que con «I / you / we» no tienen sentido («Every day I bleed», «Yesterday you happened»)
  const FUERA = new Set(['happen', 'mean', 'hurt', 'grow up', 'retire', 'become', 'afford', 'mind', 'disappear',
    'boil', 'injure', 'burn', 'twist', 'bleed', 'charge', 'breathe']);

  let cache = null;
  function datos() {
    if (cache) return cache;
    const orden = CURSO.filter(t => t.nivel);
    const pos = id => orden.findIndex(t => t.id === id);
    const desde = Object.fromEntries(Object.entries(DESDE).map(([t, id]) => [t, pos(id) < 0 ? Infinity : pos(id)]));
    const verbos = [];
    orden.forEach((t, i) => (t.palabras || []).forEach(w => {
      const s = (typeof w === 'string' ? w.split('|')[0] : w.txt).trim();
      if (CONJUGAR.esVerbo(s) && !FUERA.has(s) && !verbos.some(v => v.inf === s)) verbos.push({ inf: s, pos: i, zh: typeof w === 'string' ? w.split('|')[1] : w.zh });
    }));
    return (cache = { orden, pos, desde, verbos });
  }

  function ejercicio(c) {
    const { pos, desde, verbos } = datos();
    const aqui = pos(c.l.tema.id);
    if (aqui < 0 || aqui < desde.presente) return null;
    const vs = verbos.filter(v => v.pos <= aqui);
    if (vs.length < 3) return null;
    const tiempos = Object.keys(DESDE).filter(t => desde[t] <= aqui).sort((a, b) => desde[a] - desde[b]);
    const ultimo = tiempos[tiempos.length - 1];          // el que se está aprendiendo sale la mitad de las veces
    const tiempo = Math.random() < 0.5 ? ultimo : azar(tiempos);
    const aptos = CON_ING.has(tiempo) ? vs.filter(v => !ESTADO.has(v.inf)) : vs;
    const cerca = aptos.filter(v => v.pos >= aqui - 3);
    const v = azar(cerca.length && Math.random() < 0.6 ? cerca : aptos);
    const p = Math.floor(Math.random() * 5);
    const F = CONJUGAR.formas(v.inf);
    const buena = F[tiempo][p];
    // las otras: el mismo verbo en otros tiempos ya enseñados (primero los más recientes, que son los que
    // se confunden), la otra persona del presente y la -ing suelta (el error típico: «she working»)
    const vetados = new Set([tiempo, ...(TAMBIEN[tiempo] || [])]);
    const otros = tiempos.filter(t => !vetados.has(t)).reverse().map(t => F[t][p]);
    const pool = [...otros.slice(0, 2), F.presente[p === 2 ? 0 : 2], F.ing, ...otros.slice(2), F.continuo[(p + 1) % 5], F.presente[p]];
    const ops = [];
    for (const x of pool) { if (x !== buena && !ops.includes(x)) ops.push(x); if (ops.length === 3) break; }
    if (ops.length < 2) return null;
    const [pron, pronZh] = azar(PERS[p]);
    const [marca, marcaZh] = azar(MARCA[tiempo]);
    return {
      tipo: 'conjuga', tiempo, inf: v.inf, infZh: v.zh, persona: p, pron, pronZh, marca, marcaZh, nombreZh: NOMBRE[tiempo],
      buena, ops: barajar([buena, ...ops]),
      clave: `${v.inf}·${tiempo}·${p}`,
      solucion: `${marca} ${pron} <b>${buena}</b>`, ctx: c,
    };
  }
  return { ejercicio, datos };
})();
