// =====================================================================================
//  💡 EXPLICA: el botón de gramática de cada frase (19-dic-2026)
//  «cuando salgan cosas nuevas, que aparezca un botón con una pequeña explicación. No con las
//  palabras (esas ya se pulsan), sino cuando hay verbos, adverbios, conjunciones…», y que explique las
//  diferencias con el chino.
//
//  · En cada ejercicio con frase del camino (juego.js → siguiente → adornar) se buscan en la frase las cosas
//    de gramática de EXPLICA_DATOS (explica-datos.js, una lista por idioma). Si hay alguna, sale
//    «💡 语法» debajo de la frase; al pulsarlo sube una hoja: qué es, cómo se usa y 中文 frente al idioma.
//  · La primera vez que sale algo, el botón brilla y lleva «新». Se apunta en P.explica al abrir la hoja o al pasar al ejercicio siguiente (26-dic).
//  · Nunca chiva la respuesta: en los ejercicios con hueco se quita lo que toca la palabra escondida, y el
//    botón no nombra nada en los de hueco ni en los de oído.
//  · Este fichero es IGUAL en los cursos de castellano e inglés; lo de cada idioma va en explica-datos.js. El de
//    el curso de inglés es el mismo con los textos en castellano: lo que se cambie aquí se lleva también allí.
// =====================================================================================

const Explica = (() => {
  const MAX = 4;   // como mucho 4 explicaciones por frase (el orden de EXPLICA_DATOS es la prioridad)
  // la frase en minúsculas, sin signos y con un espacio a cada lado: « hace sol y hace calor pero no llueve »
  const plano = s => ` ${String(s || '').toLowerCase().replace(/[’']/g, "'").replace(/[^\p{L}\p{N}'\s-]/gu, ' ').replace(/\s+/g, ' ').trim()} `;
  const palabrasDe = s => plano(s).trim().split(' ').filter(Boolean);

  // qué frase tiene cada ejercicio y qué palabras esconde (para no regalar la respuesta)
  const ARMAR = ['monta', 'completa', 'teclea', 'escribeFrase', 'habla'];
  const HUECO = ['completa', 'teclea', 'escribeFrase'];
  const SIN_NOMBRES = ['completa', 'teclea', 'escribeFrase', 'oirTrad', 'escena'];
  const NUNCA = ['cualVa', 'conjuga', 'genero', 'correcta', 'pregunta', 'parejas', 'emoji', 'palabra', 'deQue'];
  function fraseDe(ej) {
    if (!ej || NUNCA.includes(ej.tipo)) return null;
    if (ej.tipo === 'dialogo') return ej.p && ej.p.txt;           // solo lo que dice el otro (la respuesta es el ejercicio)
    if (ej.tipo === 'teclea' && ej.modo === 'palabra') return null;
    return ej.f && ej.f.txt;
  }
  function escondidas(ej) {
    const tr = (ej.f && ej.f.trozos) || [];
    const idx = ej.tipo === 'completa' ? ej.huecos || [] : ej.tipo === 'teclea' ? [ej.i] : [];
    if (ej.tipo === 'escribeFrase') return [];                      // se escribe entera: no hay una palabra escondida
    return idx.map(i => tr[i]).filter(Boolean).flatMap(x => palabrasDe(x.txt));
  }

  // ---- 21-dic: «la explicación tiene que ir acorde con el nivel enseñado hasta
  // esa lección, o que se va a enseñar en esa lección». `sabe` = las palabras enseñadas hasta este juego
  // (Juego.conocidas). Tres cosas:
  //  1. una tarjeta no sale hasta que se ha enseñado SU palabra (el «de» de «¡De nada!» no abre la de «de»)
  //  2. ESCALONES: it.capas = [{ pide: [palabras], txt, es, zh, ej, mas }, …] de lo más fácil a lo completo;
  //     la tarjeta de siempre es el último escalón (con it.pide). Sale el más alto que ya se pueda.
  //  3. filtro de seguridad: un ejemplo con una palabra del curso que aún no ha salido, no se enseña
  let DICC = null;
  const diccionario = () => {
    if (!DICC) {
      DICC = new Set();
      (typeof CURSO !== 'undefined' ? CURSO : []).forEach(t => (t.palabras || []).forEach(w =>
        palabrasDe(typeof w === 'string' ? w.split('|')[0] : w.txt).forEach(x => DICC.add(x))));
    }
    return DICC;
  };
  const TOKS = new WeakMap();
  // las palabras sueltas ya vistas: sabe.vistas (Juego.conocidas: enseñadas + las de las frases de esos juegos)
  const tokensDe = sabe => {
    if (sabe.vistas) return sabe.vistas;
    if (!TOKS.has(sabe)) TOKS.set(sabe, new Set([...sabe].flatMap(k => palabrasDe(k))));
    return TOKS.get(sabe);
  };
  const conoce = (sabe, k) => sabe.has(k) || tokensDe(sabe).has(k);
  // ¿usa este trozo de html alguna palabra que aún no ha salido? (los nombres propios no cuentan;
  // las terminaciones sueltas como «-aba» tampoco)
  function pasaDe(html, sabe) {
    if (!sabe || !html) return false;
    const tk = tokensDe(sabe), dic = diccionario();
    // <br> separa; las demás etiquetas no («blanc<b>a</b>» es «blanca»)
    const txt = String(html).replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '');
    // 23-dic: cada cacho de letras, apóstrofos y guiones, y de él la palabra si EMPIEZA por letra («-aba» no). Antes
    // era un solo patrón con «no precedido de…», que un Safari de antes de marzo de 2023 no entiende: ni cargaba el fichero
    for (const cacho of txt.replace(/’/g, "'").match(/[-'\p{L}]+/gu) || []) {
      const m = cacho.match(/^\p{L}[\p{L}']*(?![-\p{L}])/u);
      if (!m) continue;
      const w = m[0], l = w.toLowerCase();
      if (l.length < 2) continue;   // letras sueltas («A 比 B»)
      // el plural de una palabra vista también vale («amigos», «italianos», «países»)
      if (/[\u4e00-\u9fff]/u.test(w) || tk.has(l) || tk.has(l.replace(/'s$|'$/, '')) || tk.has(l.replace(/s$/, '')) || tk.has(l.replace(/es$/, ''))) continue;
      if (dic.has(l) || (w[0] === l[0] && l.length > 1)) return true;
    }
    return false;
  }
  // el escalón que toca: el más alto cuyas palabras ya se han enseñado
  function escalon(it, sabe) {
    const todos = [...(it.capas || []), { pide: it.pide || [], txt: it.txt, es: it.es, zh: it.zh, ej: it.ej, mas: true }];
    if (!sabe) return todos[todos.length - 1];
    return [...todos].reverse().find(c => (c.pide || []).every(k => conoce(sabe, k))) || todos[0];
  }
  // ejemplos ✔/✘ (una línea por <br>), sin los que se pasan de nivel; la columna 中文 se poda a la par
  // cuando va línea a línea con los ✔
  // 22-dic: la frase del ejercicio no se enseña nunca como ejemplo: en «Traduce esta frase» era la respuesta
  // (pasaba en 59 frases del castellano y 24 del inglés).
  // 24-dic: ni la palabra del hueco: en «Vivo en ___» salía el ejemplo «Vivo en China» (731 huecos de 31.399).
  // `no` = lo que no se puede enseñar en este ejercicio: la frase entera y lo escondido (noDecir)
  const suelto = html => String(html || '').replace(/<\/?(br|t[rdh])[^>]*>/g, ' ').replace(/<[^>]+>/g, '');
  const repite = (html, no) => [].concat(no || []).some(x => plano(suelto(html)).includes(plano(x)));
  function noDecir(ej) {
    const frase = ej.f && ej.f.txt;
    if (!frase) return [];
    const ps = palabrasDe(frase);
    // una palabra muy corta (a, de, las) sale en todas partes: cuenta junto a la de al lado («a las», «las tres»)
    return [frase, ...(HUECO.includes(ej.tipo) ? escondidas(ej) : []).flatMap(w => (w.length > 3 ? [w]
      : ps.flatMap((p, i) => (p === w ? [ps[i - 1] && `${ps[i - 1]} ${w}`, ps[i + 1] && `${w} ${ps[i + 1]}`] : [])).filter(Boolean)))];
  }
  function podarEj(c, sabe, no = null) {
    if (!c.ej || (!sabe && !no)) return c;
    const ej = String(c.ej).split('<br>'), zh = String(c.zh || '').split('<br>');
    const fuera = ej.map(l => pasaDe(l, sabe) || repite(l, no));
    const oks = ej.map((l, i) => i).filter(i => !/class="no"/.test(ej[i]));
    const zhFuera = zh.length === ej.length ? fuera : zh.length === oks.length ? oks.map(i => fuera[i]) : zh.map(() => false);
    if (fuera.every(Boolean)) return { ...c, ej: '', zh: '' };   // sin ejemplos, tampoco la columna 中文 sola
    return { ...c, ej: ej.filter((_, i) => !fuera[i]).join('<br>'), zh: zh.filter((_, i) => !zhFuera[i]).join('<br>') };
  }

  // las cosas de gramática de una frase: [{ item, cacho }]
  function buscar(txt, fuera = [], sabe = null) {
    if (!txt || typeof EXPLICA_DATOS === 'undefined') return [];
    const s = plano(txt), hay = [];
    for (const it of EXPLICA_DATOS) {
      let m = null;
      try { m = typeof it.si === 'function' ? it.si(s, txt) : (s.match(it.si) || [])[0]; } catch (e) { m = null; }
      if (!m) continue;
      const cacho = typeof m === 'string' ? m.trim() : '';
      if (fuera.length && palabrasDe(cacho).some(w => fuera.includes(w))) continue;   // tocaría la respuesta
      // 1. la palabra de la tarjeta tiene que estar enseñada ELLA, no dentro de una expresión («de nada»);
      //    it.abre = expresiones que SÍ abren la tarjeta («me gusta» abre la de gustar)
      if (sabe && cacho && !sabe.has(cacho) && !palabrasDe(cacho).every(w => sabe.has(w))
        && !(it.abre || []).some(k => sabe.has(k))) continue;
      hay.push({ it, cacho });
      if (hay.length >= MAX) break;
    }
    return hay;
  }

  // ¿la tarjeta (su título o su explicación) dice algo de lo que no se puede decir?
  const nombra = (it, sabe, no) => (c => repite(`${c.titulo || it.titulo || it.boton}<br>${c.txt}`, no))(escalon(it, sabe));

  let SALIO = { ej: null, ids: [] };
  const visto = id => !!(typeof P !== 'undefined' && P.explica && P.explica[id]);
  const prueba = es => (typeof pr === 'function' ? pr(es) : '');

  // el botón, debajo de la frase (o donde haya sitio); no hace nada si ya está puesto
  function poner(ej, el) {
    if (!el || el.querySelector('.ex-fila')) return;
    const sabe = typeof Juego !== 'undefined' && Juego.conocidas ? Juego.conocidas(ej.ctx && ej.ctx.l) : null;
    const no = noDecir(ej);
    const hay = buscar(fraseDe(ej), HUECO.includes(ej.tipo) ? escondidas(ej) : [], sabe)
      // 22-dic: si la explicación nombra la frase entera (o la palabra del hueco) y hay que ponerla, no sale
      .filter(h => !(ARMAR.includes(ej.tipo) && nombra(h.it, sabe, no)));
    if (!hay.length) return;
    // 26-dic: «nuevo», solo en el primer ejercicio en que sale; al pasar al siguiente ya no lo es, aunque no se haya abierto
    if (SALIO.ej !== ej) {
      if (typeof P !== 'undefined') SALIO.ids.forEach(id => ((P.explica = P.explica || {})[id] = 1));
      SALIO = { ej, ids: hay.map(h => h.it.id) };
    }
    const nuevo = hay.some(h => !visto(h.it.id));
    const conNombres = !SIN_NOMBRES.includes(ej.tipo) && !(ej.modo === 'oido');
    const fila = document.createElement('div');
    fila.className = 'ex-fila';
    fila.innerHTML = `<button class="ex-boton${nuevo ? ' ex-nuevo' : ''}" type="button">💡 语法${conNombres
      ? ` <small translate="no">${hay.map(h => escalon(h.it, sabe).boton || h.it.boton).join(' · ')}</small>` : ''}${nuevo ? ' <span class="ex-new">新</span>' : ''}</button>`;
    const sitio = el.querySelector('.jg-enunciado') || el.querySelector('.jg-chat') || el.querySelector('.jg-audio')
      || el.querySelector('.jg-con-fila') || el.querySelector('.jg-consigna');
    if (sitio) sitio.after(fila); else el.prepend(fila);
    fila.querySelector('button').onclick = e => { e.stopPropagation(); hoja(hay, fila, sabe, no); };
  }

  // 📖 19-dic: «quiero que se pueda apretar otro botón para una mayor explicación en todas esas
  // tarjetas». Los textos, en explica-mas.js (EXPLICA_MAS, mismo id); aquí, el botón y el despliegue.
  function mas(it, c = { mas: true }, sabe = null, no = null) {
    // el 📖 del escalón: el de explica-mas.js con la tarjeta completa, o el suyo propio (c.mas = {…})
    const m0 = c.mas === true ? typeof EXPLICA_MAS !== 'undefined' && EXPLICA_MAS[it.id] : c.mas;
    if (!m0) return '';
    // sin lo que se pasa de nivel; si se queda en casi nada, sin 📖
    const ok = x => !pasaDe(Array.isArray(x) ? x[0] : x, sabe) && !repite(Array.isArray(x) ? x[0] : x, no);
    const m = { ...m0, cuando: (m0.cuando || []).filter(ok), mal: (m0.mal || []).filter(x => ok(x[0]) && ok(x[1])),
      ej: (m0.ej || []).filter(ok), forma: m0.forma && ok(m0.forma) ? m0.forma : '', cn: m0.cn && ok(m0.cn) ? m0.cn : '' };
    if (m.cuando.length + m.mal.length + m.ej.length + (m.forma ? 1 : 0) + (m.cn ? 1 : 0) < 2) return '';
    const parte = (icono, zh, es, html) => (html ? `<div class="ex-m-parte"><div class="ex-m-t">${icono} ${zh}${prueba(es)}</div>${html}</div>` : '');
    const lista = xs => (xs && xs.length ? `<ul>${xs.map(x => `<li>${x}</li>`).join('')}</ul>` : '');
    return `<button class="ex-mas-btn" type="button">📖 详细讲解${prueba('Explicación completa')}</button>
      <div class="ex-mas" hidden>
        ${parte('🕐', '什么时候用', 'Cuándo se usa', lista(m.cuando))}
        ${parte('🔧', '怎么变', 'Cómo cambia', m.forma ? `<p>${m.forma}</p>` : '')}
        ${parte('🆚', '和中文不一样', 'Diferencia con el chino', m.cn ? `<p>${m.cn}</p>` : '')}
        ${parte('⚠️', '常见的错', 'Errores típicos', (m.mal || []).length ? `<ul class="ex-m-mal">${m.mal.map(([no, si]) =>
          `<li><span class="no">✘</span> <s translate="no">${no}</s><br><span class="ok">✔</span> <span translate="no">${si}</span></li>`).join('')}</ul>` : '')}
        ${parte('📝', '更多例句', 'Más ejemplos', (m.ej || []).length ? `<ul class="ex-m-ej">${m.ej.map(([es, zh]) =>
          `<li><span translate="no">${es}</span><small>${zh}</small></li>`).join('')}</ul>` : '')}
        ${m.es ? `<div class="ex-m-resumen">${prueba(m.es)}</div>` : ''}
      </div>`;
  }

  // «-s», «-ando», «(-ing)»…: que no se partan por el guion al final del renglón. Solo toca el texto, no las etiquetas
  const juntas = html => String(html || '').replace(/(^|>)([^<]+)/g, (_, a, txt) => a
    + txt.replace(/(^|[^-\p{L}\p{N}]|[\u4e00-\u9fff])(-\p{L}{1,10})(?![-\p{L}])/gu, '$1<span class="ex-nc">$2</span>'));

  // la hoja que sube desde abajo, un recuadro por cosa
  function hoja(hay, fila, sabe = null, no = null, suelta = false) {   // suelta: abierta desde el cuaderno
    const sec = ({ it }) => {
      const c = podarEj(escalon(it, sabe), sabe, no);
      return `<div class="ex-sec">
        <div class="ex-que"><span translate="no">${c.titulo || it.titulo || it.boton}</span> <span class="ex-tag">${it.tag}</span>${visto(it.id) ? '' : ' <span class="ex-new">新</span>'}</div>
        <div class="ex-txt">${c.txt}${prueba(c.es)}</div>
        ${c.zh || c.ej ? `<div class="ex-vs">
          <div class="ex-zh"><b class="ex-t">中文</b>${c.zh || ''}</div>
          <div class="ex-es" translate="no"><b class="ex-t">${EXPLICA_LENGUA}</b>${c.ej || ''}</div>
        </div>` : ''}
        ${mas(it, c, sabe, no)}
      </div>`;
    };
    const capa = document.createElement('div');
    capa.className = 'jg-hoja-capa';
    capa.innerHTML = `<div class="jg-hoja ex-hoja">
        <div class="ex-tit">${suelta ? `💡 语法${prueba('Gramática')}` : `💡 这句话的语法${prueba('La gramática de esta frase')}`}</div>
        <div class="ex-cuerpo">${juntas(hay.map(sec).join(''))}</div>
        <button class="primario" id="exOk">我明白了${prueba('Entiendo')}</button></div>`;
    document.body.appendChild(capa);
    capa.onclick = e => { if (e.target === capa || e.target.closest('#exOk')) capa.remove(); };
    // 📖 abre / cierra la explicación larga de su tarjeta
    capa.querySelectorAll('.ex-mas-btn').forEach(b => (b.onclick = e => {
      e.stopPropagation();
      const caja = b.nextElementSibling, abrir = caja.hidden;
      caja.hidden = !abrir;
      b.classList.toggle('abierto', abrir);
      if (abrir) caja.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }));
    // ya lo ha visto: el botón deja de brillar
    if (typeof P !== 'undefined') {
      P.explica = P.explica || {};
      hay.forEach(h => (P.explica[h.it.id] = 1));
      if (typeof guardar === 'function') guardar();
    }
    const b = fila && fila.querySelector('.ex-boton');
    if (b) { b.classList.remove('ex-nuevo'); const n = b.querySelector('.ex-new'); if (n) n.remove(); }
  }

  return { poner, buscar, hoja, juntas, _plano: plano, _escalon: escalon, _pasaDe: pasaDe, _podarEj: podarEj, _mas: mas, _noDecir: noDecir, _nombra: nombra };
})();
