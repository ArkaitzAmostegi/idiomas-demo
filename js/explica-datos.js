// =====================================================================================
//  💡 EXPLICA · INGLÉS PARA Nora (23-dic-2026): las cosas de gramática que explica el botón «💡 Gramática»
//  (el motor está en explica.js). Copia de la del curso de inglés, con todo explicado desde el CASTELLANO.
//
//  Cada cosa:  id · boton · titulo · tag (qué es; la primera palabra es el grupo del cuaderno)
//              si  → RegExp sobre la frase «plana» (« i've never been to london ») o función (s, txt) → trozo | null
//              txt → la explicación, 1-3 frases cortas (260 letras como mucho)
//              zh  → la columna del CASTELLANO (se llama zh porque el motor la busca así), línea a línea con los ✔ de ej
//              ej  → la columna del inglés (✔ lo bueno, ✘ el error típico de alguien de España)
//              en ej, solo inglés: una línea con una palabra que el curso no ha enseñado todavía no se ve (explica.js → podarEj)
//  EL ORDEN ES LA PRIORIDAD: salen como mucho 4 por frase, las primeras de la lista.
// =====================================================================================

const EXPLICA_LENGUA = 'Inglés';

const EXPLICA_DATOS = (() => {
  const OK = s => `<span class="ok">✔</span> ${s}`;
  const NO = s => `<span class="no">✘</span> <s>${s}</s>`;
  const W = (...ws) => new RegExp(` (${ws.join('|')}) `, 'u');
  const lista = s => new Set(s.trim().split(/\s+/));
  const palabras = s => s.trim().split(' ');
  const primera = s => palabras(s)[0] || '';

  // pasados y participios irregulares (los de -ed se ven solos)
  const PASADO_IRR = lista(`went was were had did made said saw got came took gave found thought told became felt brought began kept held
    wrote stood heard meant met ran paid sat spoke led grew lost fell sent built understood drew broke spent rose drove bought wore chose
    sang swam won ate drank slept taught caught fought flew forgot froze hid knew rode rang sold stole threw woke fed slid stuck swore
    lent dug shook sank sprang struck wept`);
  const PARTICIPIO_IRR = lista(`been done gone seen eaten taken given known written spoken broken chosen driven forgotten frozen hidden
    ridden stolen thrown woken worn torn born made built bought brought caught found got had heard kept left lost met paid read said sent
    sold spent stood taught thought told understood won felt held become come run begun drunk sung swum flown grown drawn fallen shown`);
  // palabras en -ed que no son pasados, y adjetivos en -ed (tired, married…) que van con be
  const NO_ED = lista(`bed red need speed feed seed shed hundred sacred bred indeed wed weed greed bleed deed proceed succeed exceed fred ted
    ahead naked wicked rugged sled shred breed`);
  const ADJ_ED = lista(`tired bored interested excited married worried surprised closed crowded retired scared pleased disappointed
    embarrassed annoyed confused amazed frightened relaxed shocked delighted satisfied stressed exhausted divorced located based
    supposed used allowed engaged dressed lost finished done relieved polluted delayed broken haunted addicted endangered included furnished sorted knackered unexplained overworked self-employed open-minded`);
  const ADJ_ING = lista(`boring interesting exciting amazing relaxing tiring surprising annoying disappointing embarrassing frightening
    shocking confusing charming missing during morning evening thing something nothing anything everything building king ring spring
    ceiling wedding meeting feeling ending beginning shopping clothing sing bring swing wing sting string darling pudding`);
  const esPasado = w => PASADO_IRR.has(w) || (/[a-z]{2,}ed$/u.test(w) && !NO_ED.has(w) && !/eed$/u.test(w)); const trasAux = (ws, k) => { let j = k - 1; while (/^(i|you|he|she|we|they|never|ever|just|already|always|also|not)$/u.test(ws[j] || '')) j--; return /^(have|has|had|haven't|hasn't|hadn't|i've|you've|we've|they've|i'd|he'd|she'd|i'm|you're|he's|she's|it's|we're|they're|is|are|was|were|isn't|aren't|been|be)$/u.test(ws[j] || ''); };   // «have you booked», «has just started», «she's worked»: no son el pasado normal
  // 23-dic: para adj-delante: palabras que dicen cómo es una cosa, y las que NO son una cosa aunque vayan detrás
  const ADJ_COSA = lista(`red blue green yellow black white grey pink purple brown big small new old young long short good bad cheap expensive
    beautiful easy difficult fast slow nice great tall thin fat pretty handsome curly straight friendly funny kind clever strong happy sad warm
    different healthy famous popular important interesting boring dangerous noisy quiet clean dirty delicious sweet foreign homeless selfish
    serious horrible lovely wonderful terrible awful amazing huge tiny large heavy rich poor empty strange real favourite`);
  const NO_COSA = lista(`and or but than to for in on at of with from by as enough because so when if that i you he she it we they is are was were
    has does about too now today then please yes always sometimes perhaps however thanks here there again this his its us`);
  const VERBOS_IMP = lista(`open close come go look listen sit stand take turn give tell help wait let please don't be put get stop
    try call bring keep watch read write say repeat follow cross check pass show leave enjoy mind hurry speak`);

  const DATOS = [
    // ================================================================ tiempos
    { id: 'perfecto', boton: 'have + done', titulo: 'I have done · She has been (he hecho, ha estado)', tag: 'Tiempos',
      si: s => {
        s = s.replace(/ (?:would|wouldn't|should|shouldn't|must|might|may|could|couldn't|can't|will|won't|\p{L}+'ll)(?: (?:you|he|she|it|we|they|never|not))? have /gu, ' · '); /* «would have helped» = habría ayudado, no «he ayudado» */ const m = s.match(/ (?:(?:have|has|haven't|hasn't)(?: (?:you|we|they|he|she))?|i've|you've|we've|they've|(?:he's|she's|it's)(?= (?:never|just|already|been|worked|taught) ))(?: (?:never|ever|just|already|not|always|recently|finally))? (\p{L}+) /u);
        if (!m) return null;
        const w = m[1];
        if (w === 'got' || (/'s /u.test(m[0]) && ADJ_ED.has(w))) return null;   // have got = tener, no es un tiempo; «she's just tired» es be
        return PARTICIPIO_IRR.has(w) || (/[a-z]{2,}ed$/u.test(w) && !NO_ED.has(w)) ? m[0] : null;
      },
      txt: '<b>have / has</b> + participio (been, eaten) = nuestro «he estado, he comido». Si dices <b>cuándo</b> fue (yesterday, last year), no vale: va el pasado normal. Y para algo que <b>sigue</b> igual, «vivo aquí desde…» es <b>I\'ve lived</b> here…',
      zh: '<b>He estado</b> en Londres.<br>Ya <b>he comido</b>.<br><b>Vivo</b> aquí <b>desde hace</b> tres años.<br><b>Vivo</b> aquí <b>desde</b> 2020.',
      ej: `${OK('I <b>have been</b> to London.')}<br>${OK('I<b>\'ve</b> already <b>eaten</b>.')}<br>${OK('I<b>\'ve lived</b> here <b>for</b> three years.')}<br>${OK('I<b>\'ve lived</b> here <b>since</b> 2020.')}<br>${NO('I have been to London last year.')}<br>${NO('I live here since 2020.')}` },

    { id: 'pluscuam', boton: 'had + done', titulo: 'I had already gone (ya me había ido)', tag: 'Tiempos',
      si: s => {
        const m = s.match(/ (had|hadn't|i'd|he'd|she'd|we'd|they'd|you'd)( (never|ever|just|already|not|always))? (\p{L}+) /u);
        if (!m) return null;
        const w = m[4];
        return PARTICIPIO_IRR.has(w) && w !== 'better' || (/[a-z]{2,}ed$/u.test(w) && !NO_ED.has(w)) ? m[0] : null;
      },
      txt: '<b>had</b> + participio (left, eaten) = nuestro «había salido, había comido»: lo que pasó <b>antes</b> de otra cosa del pasado. Y detrás de <b>if</b> es nuestro «si hubiera»: If I <b>had known</b> = «si lo hubiera sabido».',
      zh: 'Cuando llegué, él ya <b>se había ido</b>.<br>Si lo <b>hubiera sabido</b>, te habría llamado.',
      ej: `${OK('When I arrived, he <b>had</b> already <b>left</b>.')}<br>${OK('If I <b>had known</b>, I would have called you.')}<br>${NO('When I arrived, he had already went.')}<br>${NO('If I would have known…')}` },

    { id: 'will', boton: 'will', titulo: 'will · won\'t (el futuro)', tag: 'Tiempos',
      si: W('will', "i'll", "you'll", "he'll", "she'll", "it'll", "we'll", "they'll", "that'll", "won't"),
      txt: '<b>will</b> + verbo = «lloverá, iré». También para lo que decides <b>en ese momento</b>: nosotros decimos «te ayudo» y el inglés, I<b>\'ll</b> help you. Es igual para todas las personas: detrás, <b>sin -s y sin to</b>. Con «no», <b>won\'t</b>.',
      zh: 'Mañana <b>lloverá</b>.<br>¡Te <b>ayudo</b>!',
      ej: `${OK('It <b>will rain</b> tomorrow.')}<br>${OK('I<b>\'ll help</b> you!')}<br>${NO('It will to rain.')} ${NO('I help you!')}` },

    { id: 'going-to', boton: 'going to', titulo: 'be going to + verbo (voy a…)', tag: 'Tiempos',
      si: s => {
        const m = s.match(/ (am|is|are|was|were|i'm|you're|he's|she's|it's|we're|they're|isn't|aren't|not) going to (\p{L}+) /u);
        return m && !['the', 'a', 'an', 'my', 'your', 'his', 'her', 'our', 'their', 'this', 'that', 'school', 'work', 'bed', 'church', 'london',
          'spain', 'china', 'england', 'paris', 'madrid', 'town', 'university', 'hospital'].includes(m[2]) ? m[0] : null;
      },
      txt: 'Es nuestro «voy a + verbo»: para planes y para lo que se ve venir. Lleva siempre <b>am / is / are</b>: I<b>\'m going to</b> study, no I go to study. Si detrás va <b>un sitio</b>, es ir de verdad: I\'m going to London.',
      zh: '<b>Voy a</b> estudiar inglés.<br><b>Va a</b> llover.',
      ej: `${OK('I<b>\'m going to</b> study English.')}<br>${OK('It<b>\'s going to</b> rain.')}<br>${NO('I going to study.')} ${NO('I go to study.')}` },

    { id: 'would', boton: 'would', titulo: 'would · I\'d like (-ría, quería)', tag: 'Tiempos',
      si: W('would', "wouldn't", "i'd like", "i'd love", "i'd rather", "you'd like", "we'd like", "he'd like", "she'd like", "they'd like", 'if i were'),
      txt: '<b>would</b> + verbo = nuestro «viajaría, compraría». Va en la parte <b>sin if</b>: If I were rich, I <b>would</b>… Y para pedir algo, <b>I\'d like</b> («quería, me gustaría») queda mucho mejor que I want.',
      zh: '<b>Quería</b> un café, por favor.<br>Si <b>fuera</b> rico/a, <b>viajaría</b>.',
      ej: `${OK('<b>I\'d like</b> a coffee, please.')}<br>${OK('If I <b>were</b> rich, I <b>would</b> travel.')}<br>${NO('I like a coffee, please.')}<br>${NO('If I would be rich, I would travel.')}` },

    { id: 'used-to', boton: 'used to', titulo: 'used to (antes sí, ahora no)', tag: 'Tiempos',
      si: s => (/ (am|is|are|was|were|be|been|get|getting|got|not|i'm|you're|he's|she's|we're|they're) used to /u.test(s) ? null /* «I'm used to getting up early» = estoy acostumbrado/a */ : (s.match(/ (used to|didn't use to|did you use to) /u) || [])[0]),
      txt: '<b>used to</b> + verbo = «antes vivía, antes jugaba»… y ya no. Solo sirve para el <b>pasado</b>. Para lo que sueles hacer <b>ahora</b>, el inglés dice <b>usually</b>.',
      zh: '<b>Antes vivía</b> en Madrid.<br><b>Suelo</b> levantarme a las siete.',
      ej: `${OK('I <b>used to</b> live in Madrid.')}<br>${OK('I <b>usually</b> get up at seven.')}<br>${NO('I use to get up at seven.')}` },

    { id: 'pasiva', boton: 'be + done', titulo: 'is made · was built (se hace, se construyó)', tag: 'Tiempos',
      si: s => {
        const m = s.match(/ (is|are|was|were|been|be|isn't|aren't|wasn't|weren't) (\p{L}+) /u);
        if (!m) return null;
        const w = m[2];
        if (ADJ_ED.has(w)) return null;
        return PARTICIPIO_IRR.has(w) && !['been', 'gone', 'done', 'had', 'got', 'lost', 'left', 'come', 'run', 'read'].includes(w)
          || (/[a-z]{2,}ed$/u.test(w) && !NO_ED.has(w) && !/eed$/u.test(w)) ? m[0] : null;
      },
      txt: 'Importa lo que pasa, no quién lo hace. Donde nosotros decimos «<b>se</b> construyó», el inglés pone <b>is / was</b> + participio (built, made). Primero va la cosa: <b>The bridge</b>… Quien lo hace va con <b>by</b>.',
      zh: 'El puente <b>se construyó</b> en 1890.<br><b>Fue escrito por</b> ella.',
      ej: `${OK('The bridge <b>was built</b> in 1890.')}<br>${OK('It <b>was written by</b> her.')}<br>${NO('Was built the bridge in 1890.')}` },

    { id: 'continuo', boton: 'be + -ing', titulo: 'I am eating (estoy comiendo)', tag: 'Tiempos',
      si: s => {
        const m = s.match(/ (am|is|are|was|were|i'm|you're|he's|she's|it's|we're|they're|isn't|aren't|wasn't|weren't|be|been)( not)? (\p{L}+ing) /u);
        return m && !ADJ_ING.has(m[3]) && m[3] !== 'going' ? m[0] : (s.match(/ (am|is|are|i'm|you're|he's|she's|we're|they're) going (home|out|back|away|now|to the|shopping|for) /u) || [])[0] || null;
      },
      txt: '«Estoy comiendo» = <b>am / is / are</b> + verbo con <b>-ing</b>: hacen falta las dos piezas. Para lo que pasa <b>ahora</b>, el castellano deja decir «¿qué haces?» o «llueve»; el inglés no: siempre con <b>-ing</b>.',
      zh: '<b>Estoy comiendo</b>.<br><b>Está durmiendo</b>.',
      ej: `${OK('I<b>\'m eating</b>.')}<br>${OK('She <b>is sleeping</b>.')}<br>${NO('I eating.')} ${NO('She sleeps now.')}` },

    { id: 'pasado', boton: 'past', titulo: 'went · played (fui, jugué)', tag: 'Tiempos',
      si: s => {
        // el pasado de be y de have va con su propio botón (be / have); aquí, los verbos
        const ws = palabras(s);
        const w = ws.find((w, k) => esPasado(w) && !['was', 'were', 'had'].includes(w) && !ADJ_ED.has(w) && !trasAux(ws, k)
          && !(w === 'fed' && ws[k + 1] === 'up')   // «fed up with» y «get my car fixed» tampoco son pasado
          && !(/^(fixed|repaired|painted|installed|serviced)$/u.test(w) && /^(get|getting|had|having)$/u.test(ws.slice(0, k).reverse().find(x => /^(get|getting|had|having|he|she|they|we|i)$/u.test(x)) || '')));
        if (w) return ` ${w} `;
        return (s.match(/ (didn't|did you|did he|did she|did they|did we|did it) /u) || [])[0] || null;
      },
      txt: 'Lo que ya pasó: muchos verbos llevan <b>-ed</b> (played) y otros cambian (went, ate). La forma es <b>la misma para todas las personas</b>. Para preguntar y negar va <b>did / didn\'t</b>, y el verbo vuelve a su forma normal.',
      zh: 'Ayer <b>fui</b> a Londres.<br><b>No</b> lo <b>vi</b>.',
      ej: `${OK('I <b>went</b> to London yesterday.')}<br>${OK('I <b>didn\'t watch</b> it.')}<br>${NO('I didn\'t watched it.')} ${NO('Did you went?')}` },

    // ================================================================ condicionales y verbos modales
    { id: 'if', boton: 'if', titulo: 'if (si)', tag: 'Conectores',
      si: W('if', 'unless'),
      txt: '<b>if</b> = «si». Lo que puede pasar va en <b>presente</b>, como en castellano: If it <b>rains</b>… Lo imaginado («si tuviera»), en <b>pasado</b>: If I <b>had</b>… Pegados a if no van will ni would. <b>unless</b> = «a no ser que».',
      zh: '<b>Si</b> llueve, no iré.<br><b>Si</b> tuviera tiempo, iría.',
      ej: `${OK('<b>If</b> it <b>rains</b>, I won\'t go.')}<br>${OK('<b>If</b> I <b>had</b> time, I\'d go.')}<br>${NO('If it will rain…')}<br>${NO('If I would have time…')}` },

    { id: 'can', boton: 'can', titulo: 'can · could (poder, saber)', tag: 'Verbos',
      si: W('can', "can't", 'cannot', 'could', "couldn't"),
      txt: '<b>can</b> es «poder» y también «saber hacer» algo (nadar, bailar). Detrás, el verbo tal cual: <b>sin to y sin -s</b>. <b>could</b> es «podía, pude» y también «podrías», para pedir algo con educación.',
      zh: '<b>Sé</b> nadar.<br>¿<b>Podrías</b> ayudarme?',
      ej: `${OK('I <b>can swim</b>.')}<br>${OK('<b>Could</b> you help me?')}<br>${NO('I can to swim.')} ${NO('I know swim.')}` },

    { id: 'must', boton: 'must / have to', titulo: 'must · have to (tener que)', tag: 'Verbos',
      si: W('must', "mustn't", 'have to', 'has to', 'had to', "don't have to", "doesn't have to", 'have got to', 'need to', 'needs to'),
      txt: '<b>must</b> y <b>have to</b> = «tener que». Detrás de must no va to. Al negar cambian mucho: <b>mustn\'t</b> = está prohibido; <b>don\'t have to</b> = no hace falta. Y <b>must be</b> también es «debe de ser, debe de estar».',
      zh: '<b>Tengo que</b> irme.<br><b>No se puede</b> fumar.<br><b>No hace falta</b> que vengas.',
      ej: `${OK('I <b>have to</b> go.')}<br>${OK('You <b>mustn\'t</b> smoke.')}<br>${OK('You <b>don\'t have to</b> come.')}<br>${NO('I must to go.')} ${NO('I have that go.')}` },

    { id: 'should', boton: 'should', titulo: 'should (deberías)', tag: 'Verbos',
      si: W('should', "shouldn't", 'ought to'),
      txt: '<b>should</b> + verbo = «deberías»: para dar un consejo. Es igual para todas las personas y detrás va el verbo tal cual, <b>sin to</b>: You should <b>go</b>.',
      zh: '<b>Deberías</b> ir al médico.',
      ej: `${OK('You <b>should see</b> a doctor.')}<br>${NO('You should to see a doctor.')}` },

    { id: 'want-to', boton: 'want to', titulo: 'want to · like + -ing (dos verbos seguidos)', tag: 'Frases',
      si: s => (s.match(/ (want|wants|wanted|need|needs|needed|hope|hopes|plan|plans|decided|decide|try|tried|forgot|learn|learned|learnt|would like|'d like|'d love) to (?!the |a |an |my |your |school |work |bed )/u)
        || s.match(/ (like|likes|love|loves|enjoy|enjoys|hate|hates|mind|finish|stop|stopped|started|keep|go|went) (\p{L}+ing) /u) || [])[0],
      txt: 'En castellano van pegados: «quiero ir». En inglés, unos verbos piden <b>to</b> (want <b>to</b> go) y otros <b>-ing</b> (enjoy swim<b>ming</b>). «Para» + verbo también es <b>to</b>, no for: <b>to</b> learn.',
      zh: 'Quiero <b>ir</b>.<br>Me gusta mucho <b>nadar</b>.<br>Estoy aquí <b>para aprender</b>.',
      ej: `${OK('I <b>want to</b> go.')}<br>${OK('I <b>enjoy swimming</b>.')}<br>${OK('I\'m here <b>to learn</b>.')}<br>${NO('I want go.')} ${NO('I enjoy to swim.')}<br>${NO('I\'m here for learn.')}` },

    // ================================================================ estructuras básicas
    { id: 'do-does', boton: 'do / does', titulo: 'Do you…? · I don\'t…', tag: 'Verbos',
      si: (s, txt) => (s.match(/ (don't|doesn't) /u) || (/^\s*(do|does) /u.test(s) && /\?/.test(txt) ? [` ${primera(s)} `] : null) || [])[0] || null,
      txt: 'Para preguntar y para decir que no, el inglés mete <b>do / does</b>, que no se traduce: <b>Do</b> you like…? I <b>don\'t</b> like… Con he, she, it va <b>does</b>, y entonces el verbo ya <b>no lleva -s</b>.',
      zh: '¿Te gusta el café?<br>A ella <b>no</b> le gusta.',
      ej: `${OK('<b>Do</b> you like coffee?')}<br>${OK('She <b>doesn\'t</b> like it.')}<br>${NO('You like coffee?')} ${NO('She doesn\'t likes it.')}` },

    { id: 'there-is', boton: 'there is', titulo: 'there is · there are (hay)', tag: 'Frases',
      si: W("there's", 'there is', 'there are', 'there was', 'there were', 'there will be', 'is there', 'are there', "there isn't", "there aren't", 'there has been', 'there have been'),
      txt: '«Hay» no cambia nunca, pero en inglés sí: <b>there is</b> si es una cosa y <b>there are</b> si son varias. Para «tener» se usa otro verbo, <b>have</b>: I have a cat.',
      zh: '<b>Hay</b> un libro en la mesa.<br><b>Tengo</b> un gato.',
      ej: `${OK('<b>There is</b> a book on the table.')}<br>${OK('I <b>have</b> a cat.')}<br>${NO('There is two books.')} ${NO('Is a book on the table.')}` },

    { id: 'tercera-s', boton: 'he + -s', titulo: 'he works · she likes', tag: 'Verbos',
      si: s => {
        const m = s.match(/ (he|she|it|(my|his|her|your) (mum|dad|mother|father|sister|brother|son|daughter|friend|husband|wife|boss|teacher|back|head|cat|dog|grandmother|grandfather)|tom|lucy|anna|ben)( (always|usually|often|sometimes|never|also|really|still|only|just))? (\p{L}+s) /u);
        const v = m && m[m.length - 1];
        return v && !['is', 'was', 'has', 'does', 'this', 'his', 'us', 'yes', 'bus', 'class', 'glass', 'always', 'sometimes', 'perhaps', 'its', 'pens', 'friends', 'parents', 'grandparents'].includes(v)
          && !/(ss|ous|ics)$/u.test(v) ? m[0] : (s.match(/ (he|she|it) (has|does|goes) /u) || [])[0] || null;
      },
      txt: 'En presente, el verbo inglés casi no cambia. Solo con <b>he, she, it</b> (él, ella, una cosa) lleva <b>-s</b>: he work<b>s</b>. Es lo que más se olvida. have → <b>has</b>, go → <b>goes</b>, do → <b>does</b>.',
      zh: 'Él <b>trabaja</b>.<br>A ella le <b>gustan</b> los gatos.',
      ej: `${OK('He <b>works</b>.')}<br>${OK('She <b>likes</b> cats.')}<br>${NO('He work.')} ${NO('She have a cat.')}` },

    { id: 'be-adj', boton: 'am / is / are', titulo: 'I am happy (ser, estar… y tener)', tag: 'Verbos',
      // una suma («Four and five is nine») o un número («My number is eight») no son edad ni adjetivo
      si: s => / (number|address|one|two|three|four|five|six|seven|eight|nine|ten) is /u.test(s) ? null : (s.match(/ (am|is|are|was|were|i'm|you're|he's|she's|it's|we're|they're|isn't|aren't|wasn't|weren't) (very|so|really|too|quite|a bit|not(?! \p{L}+ing )|always|never(?! (?:been|flown|seen|eaten) )) /u)
        || s.replace(/ (there|here) (is|are|was|were) /gu, ' ').match(/ (i'm|i am|he's|she's|you're|we're|they're|is|are|was|were) (\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hungry|thirsty|cold|hot|tired|happy|sad|busy|late|ready|sure|sorry|fine|ok|okay) /u) || [])[0],
      txt: '<b>am / is / are</b> valen para «ser» y para «estar»: I<b>\'m</b> happy. Y muchas cosas que nosotros «tenemos» (años, hambre, sed, frío) también van con ellos, nunca con have. Delante, siempre quién: <b>I</b>\'m…, <b>it</b>\'s…',
      zh: '<b>Estoy</b> feliz.<br><b>Tengo</b> treinta años.<br><b>Tengo</b> hambre.<br><b>Estoy</b> de acuerdo.',
      ej: `${OK('I <b>am</b> happy.')}<br>${OK('I<b>\'m</b> thirty.')}<br>${OK('I<b>\'m</b> hungry.')}<br>${OK('I <b>agree</b>.')}<br>${NO('I have thirty years.')} ${NO('I have hungry.')}<br>${NO('I\'m agree.')}` },

    // 23-dic: la edad y otros «tener». Solo sale donde no llega la de arriba («How old are you?», «I'm twenty-five», «you're right»)
    { id: 'be-tener', boton: 'tener = be', titulo: 'I\'m thirty · You\'re right (tener = be)', tag: 'Verbos',
      si: s => {
        if (DATOS.find(d => d.id === 'be-adj').si(s)) return null;
        return (s.match(/ how old (is|are|was|were) /u)
          || s.match(/ (is|are|was|were|i'm|you're|he's|she's|we're|they're) (twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)-(one|two|three|four|five|six|seven|eight|nine)(?! (pounds|euros|minutes|hours|days|degrees|people|percent)) /u)
          || s.match(/ (i'm|you're|he's|she's|we're|they're) (right|scared|lucky|in a hurry)(?! (now|here|there)) /u) || [])[0] || null;
      },
      txt: 'Los años, el hambre, la sed, el frío, la razón… Nosotros todo eso lo «tenemos»; en inglés va con <b>am / is / are</b>, nunca con have.',
      zh: '<b>Tengo</b> treinta <b>años</b>.<br>¿<b>Tienes</b> hambre?<br><b>Tienes</b> razón.',
      ej: `${OK('I<b>\'m</b> thirty <b>years old</b>.')}<br>${OK('<b>Are</b> you hungry?')}<br>${OK('You<b>\'re</b> right.')}<br>${NO('I have thirty years.')}<br>${NO('You have reason.')}` },

    { id: 'it-tiempo', boton: 'it\'s', titulo: 'It\'s raining · It\'s 3 o\'clock', tag: 'Frases',
      si: / (it's|it is|it was|it will be|is it|it isn't|it wasn't) (raining|snowing|cold|hot|warm|sunny|windy|cloudy|late|early|dark|\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|half|quarter|time|monday|tuesday|wednesday|thursday|friday|saturday|sunday|nice|lovely|freezing)(?! (?:pounds|pence|euros|years)) /u,
      txt: 'El tiempo que hace, la hora y los días llevan siempre <b>it</b> delante, aunque en castellano no pongamos nada: «llueve», «son las tres». Y lo que para nosotros «hace» (frío, calor), en inglés «es»: <b>it\'s</b> cold.',
      zh: '<b>Está</b> lloviendo.<br><b>Son</b> las tres.<br><b>Hace</b> mucho frío.',
      ej: `${OK('<b>It\'s</b> raining.')}<br>${OK('<b>It\'s</b> three o\'clock.')}<br>${OK('<b>It\'s</b> very cold.')}<br>${NO('Is raining.')} ${NO('Are the three.')}<br>${NO('It makes cold.')}` },

    { id: 'comparativo', boton: '-er than', titulo: 'bigger than · more … than (más … que)', tag: 'Comparar',
      si: / ((\p{L}+er|more \p{L}+|less \p{L}+|better|worse) than|as (?!soon |well )\p{L}+ as) /u,
      txt: 'Las palabras cortas llevan <b>-er</b> (tall<b>er</b>) y las largas, <b>more</b> delante; nunca las dos cosas. «Que» es <b>than</b>, no that. good → <b>better</b>, bad → <b>worse</b>. «Tan alto como» = <b>as</b> tall <b>as</b>.',
      zh: 'Es <b>más alto que</b> yo.<br>Esto es <b>mejor</b>.',
      ej: `${OK('He is <b>taller than</b> me.')}<br>${OK('This is <b>better</b>.')}<br>${NO('He is more tall that me.')} ${NO('more better')}` },

    { id: 'superlativo', boton: 'the -est', titulo: 'the biggest · the most … (el más…)', tag: 'Comparar',
      si: / the (?!forest |interest |west |rest |guest |test )(\p{L}+est|most \p{L}+|least \p{L}+|best|worst) /u,
      txt: '«El más…» = <b>the</b> + <b>-est</b> (the biggest); con palabras largas, <b>the most</b>. good → <b>the best</b>, bad → <b>the worst</b>. <b>the</b> vale para el, la, los y las. Y «del mundo» es <b>in</b> the world, no of.',
      zh: 'la ciudad <b>más grande</b><br><b>el más</b> bonito',
      ej: `${OK('<b>the biggest</b> city')}<br>${OK('<b>the most</b> beautiful')}<br>${NO('the most big city')} ${NO('the biggest of the world')}` },

    // ================================================================ pronombres y posesivos
    { id: 'pron-objeto', boton: 'me / him / her', titulo: 'I → me · he → him', tag: 'Pronombres',
      si: W('me', 'him', 'us', 'them'),
      txt: '«Me, lo, la, nos» van delante del verbo; en inglés van siempre <b>detrás</b>: I love <b>her</b> = la quiero. I → <b>me</b>, he → <b>him</b>, she → <b>her</b>, we → <b>us</b>, they → <b>them</b>. También detrás de for, with, to…',
      zh: 'Él <b>me</b> quiere.<br><b>Lo</b> llamé.',
      ej: `${OK('He loves <b>me</b>.')}<br>${OK('I called <b>him</b>.')}<br>${NO('He me loves.')} ${NO('I him called.')}` },

    { id: 'genitivo', boton: '\'s', titulo: 'Tom\'s book (el libro de Tom)', tag: 'Posesivos',
      si: s => {
        const m = s.match(/ (\p{L}+)'s /u);
        return m && !['he', 'she', 'it', 'that', 'what', 'there', 'let', 'who', 'where', 'how', 'here', 'when', 'why', 'this', 'everything', 'nothing', 'something', 'everyone', 'nobody', 'which', 'chemist', 'year', 'month'].includes(m[1]) ? m[0] : null;
      },
      txt: 'Al revés que en castellano: primero <b>de quién es</b>, con <b>\'s</b>, y luego la cosa: Tom<b>\'s</b> book. Con un nombre no se pone the delante. Si no es de una persona o un animal, se usa <b>of</b>: the end <b>of</b> the film.',
      zh: 'el libro <b>de Tom</b><br>el coche <b>de mi madre</b>',
      ej: `${OK('<b>Tom\'s</b> book')}<br>${OK('my <b>mum\'s</b> car')}<br>${NO('the book of Tom')} ${NO('the Tom\'s book')}` },

    { id: 'relativo', boton: 'who / which', titulo: 'the man who… (el hombre que…)', tag: 'Frases',
      si: s => {
        const ws = palabras(s), i = ws.findIndex((w, k) => k > 0 && ['who', 'which', 'whose'].includes(w)
          && !['and', 'or', 'but', 'so'].includes(ws[k - 1]));   // «…, and which platform is it?» es una pregunta
        return i > 0 ? ` ${ws[i]} ` : (s.match(/ (the|a|an) (\p{L}+) that (lives|lived|works|is|was|i|you|we|they|he|she) /u) || [])[0] || null;
      },
      txt: 'Nuestro «que» se reparte: <b>who</b> para personas y <b>which</b> para cosas; <b>that</b> vale para las dos. what aquí no sirve. Y <b>whose</b> es «cuyo».',
      zh: 'el hombre <b>que</b> vive aquí<br>el libro <b>que</b> compré',
      ej: `${OK('the man <b>who</b> lives here')}<br>${OK('the book <b>that</b> I bought')}<br>${NO('the man which lives here')} ${NO('the book what I bought')}` },

    { id: 'dice-que', boton: 'said that', titulo: 'He said (that)… (dijo que…)', tag: 'Frases',
      si: / (said|says|say|think|thinks|thought|know|knows|knew|hope|believe|believed|told (me|him|her|us|them)) that (?!$|again |please |in |word |to )/u,
      txt: '«Dijo <b>que</b>…» = He said <b>(that)</b>… Ese that se puede quitar, y casi siempre se quita. Al contar lo que dijo otro, el verbo va en pasado, como en castellano: is → <b>was</b>. «Me dijo» es He <b>told me</b>, no said me.',
      zh: 'Dijo <b>que estaba</b> cansado.<br>Creo <b>que sí</b>.',
      ej: `${OK('He said <b>(that)</b> he <b>was</b> tired.')}<br>${OK('I think <b>so</b>.')}<br>${NO('He said me that he was tired.')} ${NO('I think that yes.')}` },

    // ================================================================ cantidad y negación
    { id: 'some-any', boton: 'some / any', titulo: 'some · any · much · many (algo, mucho…)', tag: 'Cantidad',
      si: / (some|any(?! more )|much|many|how much|how many|a few|a little(?= \p{L})|a lot of|lots of) /u,
      txt: '<b>some</b> en frases normales; <b>any</b> al preguntar y al negar. «Mucho, cuánto»: con lo que se cuenta (libros), <b>many</b>; con lo que no (agua, dinero), <b>much</b>. <b>a lot of</b> vale para todo.',
      zh: 'Tengo <b>algo de</b> dinero.<br>¿Tienes <b>algo de</b> dinero?<br>¿<b>Cuántos</b> libros? ¿<b>Cuánta</b> agua?',
      ej: `${OK('I have <b>some</b> money.')}<br>${OK('Have you got <b>any</b> money?')}<br>${OK('<b>How many</b> books? <b>How much</b> water?')}<br>${NO('How much books?')}` },

    { id: 'not-any', boton: 'not … any', titulo: 'I don\'t have any / I have no… (no tengo nada)', tag: 'Negación',
      si: s => (s.match(/ (don't|doesn't|didn't|can't|won't|isn't|aren't|haven't|hasn't|not|never) (\p{L}+ ){0,3}?(anything|anybody|anyone|any(?! more )|anywhere|either) /u)
        || s.match(/ (nothing|nobody|no one|nowhere|none) /u) || [])[0],
      txt: '«<b>No</b> tengo <b>nada</b>» niega dos veces; el inglés, <b>una sola</b>. O pones don\'t y luego <b>any / anything</b>, o pones <b>nothing / nobody</b> y quitas el don\'t.',
      zh: '<b>No</b> tengo <b>nada</b>.<br><b>No</b> vino <b>nadie</b>.',
      ej: `${OK('I don\'t have <b>anything</b>. = I have <b>nothing</b>.')}<br>${OK('<b>Nobody</b> came.')}<br>${NO('I don\'t have nothing.')} ${NO('Nobody didn\'t come.')}` },

    // ================================================================ órdenes y conectores
    { id: 'imperativo', boton: 'órdenes', titulo: 'Sit down · Let\'s go (órdenes)', tag: 'Verbos',
      si: (s, txt) => {
        const p = primera(s);
        return VERBOS_IMP.has(p) && !/\?/.test(txt) ? ` ${p} ` : (s.match(/ let's /u) || [])[0] || null;
      },
      txt: 'Para decirle a alguien que haga algo: el <b>verbo tal cual</b> y sin nadie delante. Vale para tú, usted y vosotros. «No…» = <b>Don\'t</b> + verbo. «Vamos a…» = <b>Let\'s</b> + verbo. Con <b>please</b> queda más amable.',
      zh: '<b>Siéntate</b>, por favor.<br><b>No te preocupes</b>.<br><b>Vámonos</b>.',
      ej: `${OK('<b>Sit</b> down, please.')}<br>${OK('<b>Don\'t</b> worry.')}<br>${OK('<b>Let\'s</b> go.')}<br>${NO('No open the door.')}` },

    { id: 'also-too', boton: 'too / either', titulo: 'also · too · either · neither (también, tampoco)', tag: 'Adverbios',
      si: W('also', 'too', 'either', 'neither', 'so do i', 'me too', 'me neither', 'nor'),
      txt: '«También»: <b>also</b> va delante del verbo y <b>too</b>, al <b>final</b>. «Tampoco»: la frase con don\'t y <b>either</b> al final. «Yo también» = Me <b>too</b>; «yo tampoco» = Me <b>neither</b>. Y <b>too</b> big = «demasiado grande».',
      zh: 'A mí <b>también</b> me gusta.<br>A mí <b>tampoco</b> me gusta.<br>Es <b>demasiado</b> grande.',
      ej: `${OK('I like it <b>too</b>. = I <b>also</b> like it.')}<br>${OK('I don\'t like it <b>either</b>.')}<br>${OK('It\'s <b>too</b> big.')}<br>${NO('I don\'t like it too.')}` },

    { id: 'because-so', boton: 'because / so', titulo: 'because · so (porque, así que)', tag: 'Conectores',
      si: s => (s.replace(/ so far /gu, ' · ').match(/ (because|so|because of|that's why) /u) || [])[0],   // «so far» = hasta ahora
      txt: '<b>because</b> = «porque» y <b>so</b> = «así que». Detrás va la frase entera, sin comerse el <b>it</b>: because <b>it\'s</b> raining. Delante de una palabra como tired, <b>so</b> es «tan»: so tired = «tan cansado/a».',
      zh: 'No voy <b>porque</b> está lloviendo.<br>Está lloviendo, <b>así que</b> no voy.',
      ej: `${OK('I\'m not going <b>because</b> it\'s raining.')}<br>${OK('It\'s raining, <b>so</b> I\'m not going.')}<br>${NO('I\'m not going because is raining.')}` },

    { id: 'although-but', boton: 'but / although', titulo: 'but · although (pero, aunque)', tag: 'Conectores',
      si: W('but', 'although', 'though', 'even though', 'however'),
      txt: '<b>but</b> = «pero» y también «sino»; <b>although</b> = «aunque». Van en el mismo sitio que en castellano, pero detrás no te comas el <b>it</b>: «pero es caro» = but <b>it\'s</b> expensive.',
      zh: '<b>Aunque</b> estoy cansado/a, estoy feliz.<br>Me gusta, <b>pero</b> es caro.',
      ej: `${OK('<b>Although</b> I\'m tired, I\'m happy.')}<br>${OK('I like it, <b>but</b> it\'s expensive.')}<br>${NO('I like it, but is expensive.')}` },

    { id: 'when-while', boton: 'when / while', titulo: 'when · while · before · after (cuando, mientras…)', tag: 'Conectores',
      si: (s, txt) => {
        const ws = palabras(s), i = ws.findIndex((w, k) => (['while', 'until', 'before', 'after'].includes(w) && !(w === 'after' && /^(look|take)/u.test(ws[k - 1] || ''))) || (w === 'when' && !(k === 0 && /\?/.test(txt))));
        return i >= 0 ? ` ${ws[i]} ` : null;
      },
      txt: '<b>when</b> = «cuando», <b>while</b> = «mientras», <b>before</b> = «antes de», <b>after</b> = «después de», <b>until</b> = «hasta». Si hablas del futuro, detrás va el <b>presente</b>: «cuando llegue a casa» = when I <b>get</b> home.',
      zh: '<b>Cuando</b> era pequeño/a, …<br>Te llamaré <b>cuando llegue</b> a casa.',
      ej: `${OK('<b>When</b> I was a child, …')}<br>${OK('I\'ll call you <b>when</b> I get home.')}<br>${NO('When I was child, …')} ${NO('when I will get home')}` },

    // ================================================================ tiempo y lugar
    { id: 'in-on-at', boton: 'in / on / at', titulo: 'at 3 · on Monday · in May', tag: 'Preposiciones',
      si: / (at|on|in) (the )?(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon|night|midnight|the weekend|weekends|monday|tuesday|wednesday|thursday|friday|saturday|sunday|mondays|sundays|saturdays|january|february|march|april|may|june|july|august|september|october|november|december|spring|summer|autumn|winter|the morning|morning|the afternoon|the evening|christmas|my birthday|home|work|school) /u,
      txt: 'Nuestros «a» y «en» se reparten entre tres: <b>at</b> con la hora, <b>on</b> con los días, <b>in</b> con meses, estaciones y años. «El lunes» es <b>on</b> Monday, sin the. Y «en casa» va con <b>at</b>.',
      zh: '<b>a las</b> tres<br><b>el</b> lunes<br><b>en</b> mayo<br><b>en</b> casa',
      ej: `${OK('<b>at</b> three o\'clock')}<br>${OK('<b>on</b> Monday')}<br>${OK('<b>in</b> May')}<br>${OK('<b>at</b> home')}<br>${NO('the Monday')} ${NO('in Monday')}` },

    { id: 'hora', boton: 'o\'clock', titulo: 'three o\'clock · half past two', tag: 'Horas',
      si: W("o'clock", 'half past', 'quarter past', 'quarter to', 'past \\d+', 'to \\d+'),
      txt: 'En punto, <b>o\'clock</b>. «Las dos y media» = <b>half past</b> two. «Las tres menos cuarto» = <b>quarter to</b> three. Va al revés que en castellano: primero los minutos y luego la hora, y sin the.',
      zh: 'las tres <b>en punto</b><br>las dos <b>y media</b><br>las tres <b>menos cuarto</b>',
      ej: `${OK('three <b>o\'clock</b>')}<br>${OK('<b>half past</b> two')}<br>${OK('<b>quarter to</b> three')}<br>${NO('two and half')}` },

    { id: 'plural', boton: '-s', titulo: 'two books (más de uno)', tag: 'Plural',
      si: s => ([...s.matchAll(/ (two|three|four|five|six|seven|eight|nine|ten|twenty|hundred|many|some|a few|these|those|lots of|a lot of|all the|\d+) (\p{L}+s)(?= )/gu)].find(m => !['is', 'was', 'has', 'does', 'this', 'his', 'us', 'yes', 'bus', 'its', 'always', 'perhaps'].includes(m[2]) && !/(ss|ous)$/u.test(m[2]))
        || s.match(/ (two|three|four|five|many|these|those|\d+) (children|people|men|women|feet|teeth|mice) /u) || [])[0],
      txt: 'Como en castellano, para más de uno se añade <b>-s</b>: two book<b>s</b>. Pero algunos cambian enteros: child → <b>children</b>, man → <b>men</b>, person → <b>people</b>. A esos no se les pone otra -s.',
      zh: 'dos <b>libros</b><br>tres <b>niños</b>',
      ej: `${OK('two <b>books</b>')}<br>${OK('three <b>children</b>')}<br>${NO('three childrens')} ${NO('two mens')}` },

    // ================================================================ preguntas
    { id: 'pregunta-wh', boton: 'what / where…', titulo: 'Where do you live? (el orden)', tag: 'Preguntas',
      si: (s, txt) => (/\?/.test(txt) && /^\s*(what|where|when|why|how|who|which|whose)\b(?! (?:happened|won) )/u.test(s) ? ` ${primera(s)} ` : null),
      txt: 'La palabra de preguntar va la primera, como en castellano. Pero detrás hay que meter <b>do / does / is / can</b>… y luego la persona: <b>Where do you</b>…? Con solo el tono no basta.',
      zh: '¿<b>Dónde</b> vives?<br>¿<b>Cómo</b> te llamas?',
      ej: `${OK('<b>Where do you</b> live?')}<br>${OK('<b>What\'s</b> your name?')}<br>${NO('Where you live?')}` },

    { id: 'pregunta-yn', boton: 'Are you…?', titulo: 'Are you…? · Can you…?', tag: 'Preguntas',
      si: (s, txt) => (/\?/.test(txt) && /^\s*(are|is|am|was|were|can|could|will|would|have|has|did|shall|may|should)\b/u.test(s) ? ` ${primera(s)} ` : null),
      txt: 'En castellano preguntamos solo con el tono: «eres…», «¿eres…?». En inglés hay que <b>darle la vuelta</b>: You are → <b>Are you</b>…? Lo mismo con can, will, have, was…',
      zh: '¿<b>Eres</b> de España?<br>¿<b>Sabes</b> nadar?',
      ej: `${OK('<b>Are you</b> Spanish?')}<br>${OK('<b>Can you</b> swim?')}<br>${NO('You are Spanish?')} ${NO('You can swim?')}` },

    // ================================================================ 23-dic: fallos de siempre de quien habla castellano
    { id: 'people-are', boton: 'people', titulo: 'people are (la gente es)', tag: 'Plural',
      si: W('people'),
      txt: 'Para nosotros «la gente» es una; en inglés, <b>people</b> son <b>varios</b>: people <b>are</b>, people <b>have</b>, sin la -s de he, she, it. Y si hablas en general, sin the delante.',
      zh: 'Aquí la gente <b>es</b> simpática.<br>En el Reino Unido la gente <b>cena</b> pronto.',
      ej: `${OK('People <b>are</b> friendly here.')}<br>${OK('In the UK people <b>have</b> dinner early.')}<br>${NO('People is friendly here.')} ${NO('The people has dinner early.')}` },

    { id: 'verbo-prep', boton: 'listen to / look at', titulo: 'wait for · arrive at · talk to', tag: 'Preposiciones',
      si: / (look(s|ed|ing)? (at|for)|listen(s|ed|ing)? to|wait(s|ed|ing)? for|depend(s|ed)? on|arriv(e|es|ed|ing) at(?= (the|a|an|my|our) (?!weekend|end|moment))|(talk|speak)(s|ed|ing)? to|ask(s|ed|ing)? for|(pay|pays|paid|paying) for|think(s|ing)? (about|of)|laugh(s|ed|ing)? at|(good|bad) at|apply for|married to) /u,
      txt: 'Muchos verbos llevan detrás una palabrita, y pocas veces es la nuestra. A veces en castellano no hay ninguna (listen <b>to</b>, look <b>at</b>, wait <b>for</b>) y a veces es otra: talk <b>to</b> = hablar <b>con</b>. Apréndelo siempre todo junto.',
      zh: '<b>Estoy esperando</b> el autobús.<br><b>Llegamos a</b> la estación.<br><b>Se me dan bien</b> las mates.<br><b>Depende del</b> tiempo.',
      ej: `${OK('I\'m <b>waiting for</b> the bus.')}<br>${OK('We <b>arrived at</b> the station.')}<br>${OK('I\'m <b>good at</b> maths.')}<br>${OK('It <b>depends on</b> the weather.')}<br>${NO('I\'m waiting the bus.')} ${NO('We arrived to the station.')}<br>${NO('It depends of the weather.')}` },

    { id: 'adj-delante', boton: 'red car', titulo: 'a red car · big houses', tag: 'Adjetivos',
      // hace falta que vaya pegado a una cosa: «a red car», «long hair», «new shoes» (no «it's very cold»). Devuelve solo el adjetivo
      si: s => {
        for (const m of s.matchAll(/ (a|an|the|my|your|his|her|our|their|some|any|no|this|that|these|those|two|three|four|five|six|many|got|other|such a|a lot of|(?!(?:it|he|she|that|what|there|who|where|how|here)'s)\p{L}+'s) (?=(?:very |really |quite )?(\p{L}+) (\p{L}[\p{L}-]*) )/gu))
          if (ADJ_COSA.has(m[2]) && !NO_COSA.has(m[3])) return ` ${m[2]} `;
        for (const m of s.matchAll(/ (\p{L}+)(?= (hair|weather|food|clothes|people|children|men|women|\p{L}{3,}s) )/gu))
          if (ADJ_COSA.has(m[1]) && !NO_COSA.has(m[2]) && !/(ss|ous)$/u.test(m[2])) return ` ${m[1]} `;
        return null;
      },
      txt: 'La palabra que dice cómo es la cosa va <b>delante</b>: a <b>red</b> car = un coche rojo. Y no cambia nunca: vale igual para masculino, femenino y plural. Sin -s: <b>big</b> houses.',
      zh: 'un coche <b>rojo</b><br>dos casas <b>grandes</b>',
      ej: `${OK('a <b>red</b> car')}<br>${OK('two <b>big</b> houses')}<br>${NO('a car red')} ${NO('two bigs houses')}` },

    // ================================================================ lo de todas las frases (abajo del todo)
    { id: 'and', boton: 'and', titulo: 'and (y)', tag: 'Conectores',
      si: W('and'),
      txt: '<b>and</b> = «y», y no cambia nunca. Si hay varias cosas, solo va delante de la <b>última</b>: bread, milk <b>and</b> eggs. Si detrás empieza otra frase, no te comas quién: and <b>it\'s</b> hot.',
      zh: 'Hace sol <b>y</b> hace calor.<br>pan, leche <b>y</b> huevos',
      ej: `${OK('It\'s sunny <b>and</b> it\'s hot.')}<br>${OK('bread, milk <b>and</b> eggs')}<br>${NO('Is sunny and is hot.')}` },

    { id: 'or', boton: 'or', titulo: 'or (o)', tag: 'Conectores',
      si: W('or'),
      txt: '<b>or</b> = «o», y no cambia nunca. En una frase con «no», también es nuestro «ni»: I don\'t like tea <b>or</b> coffee = no me gusta ni el té ni el café.',
      zh: '¿Té <b>o</b> café?<br>hoy <b>o</b> mañana',
      ej: `${OK('Tea <b>or</b> coffee?')}<br>${OK('today <b>or</b> tomorrow')}` },

    { id: 'articulos', boton: 'a / an / the', titulo: 'a · an · the', tag: 'Artículos',
      si: W('a', 'an', 'the'),
      txt: '<b>a</b> = «un, una» (<b>an</b> si detrás suena una vocal: an apple, an hour). <b>the</b> = «el, la, los, las». Pero si hablas <b>en general</b>, el inglés no pone the: «me gustan los gatos» = I like cats.',
      zh: 'Tengo <b>un</b> gato. <b>El</b> gato está gordo.<br><b>una</b> manzana<br><b>La</b> vida es corta.',
      ej: `${OK('I have <b>a</b> cat. <b>The</b> cat is fat.')}<br>${OK('<b>an</b> apple')}<br>${OK('Life is short.')}<br>${NO('I like the cats.')}<br>${NO('The life is short.')}` },
  ];

  // ================================================================ 22-dic: ESCALONES
  // Copia del punto 5 del castellano. «la explicación tiene que ir acorde con el nivel enseñado
  // hasta esa lección, o que se va a enseñar en esa lección». La tarjeta de arriba es la COMPLETA; aquí:
  //   pide  → palabras que tienen que haberse visto para enseñar la completa
  //   capas → versiones más cortas, de la más fácil a la más larga (sale la más alta que ya se pueda)
  //   abre  → palabras del curso que abren la tarjeta aunque el trozo lleve otras («Tom's», «is going to rain»)
  const ESCALONES = {
    'going-to': { abre: ['going to'] }, if: { pide: ['if i had'], capas: [{ pide: [], mas: true, txt: '<b>if</b> = «si». Se usa como en castellano: hablando del futuro, detrás va el <b>presente</b> («si llueve», no «si lloverá»). Y no te comas el <b>it</b>: If <b>it</b> rains… <b>unless</b> = «a no ser que».', zh: '<b>Si</b> llueve, no iré.', ej: `${OK('<b>If</b> it rains, I won\'t go.')}<br>${NO('If rains, I won\'t go.')}<br>${NO('If it will rain…')}` }] },
    perfecto: { abre: ['been to', "i've"] },
    pluscuam: { abre: ['had left'], titulo: 'I had already left (ya me había ido)', pide: ['if i had known'], capas: [{ pide: [], mas: true, txt: '<b>had</b> + participio (left, eaten) = nuestro «había salido, había comido»: lo que pasó <b>antes</b> de otra cosa del pasado. <b>had</b> vale para todas las personas. Detrás va el participio: had <b>eaten</b>, no had ate.', zh: 'Cuando llegué, él ya <b>se había ido</b>.', ej: `${OK('When I arrived, he <b>had</b> already <b>left</b>.')}<br>${NO('When I arrived, he had already went.')}` }] },
    genitivo: { abre: ['my'], pide: ['the end of', 'a film'], capas: [
      { pide: [], txt: 'Al revés que en castellano: primero <b>de quién es</b>, con <b>\'s</b>, y luego la cosa: Tom<b>\'s</b> book. Con un nombre no se pone the delante.',
        zh: 'el libro <b>de Tom</b>', ej: `${OK('<b>Tom\'s</b> book')}<br>${NO('the Tom\'s book')}<br>${NO('the book of Tom')}` }] },
    'tercera-s': { abre: ['works'] },
    plural: { abre: ['these'], pide: ['people', 'men', 'person'], capas: [
      { pide: [], txt: 'Como en castellano, para más de uno se añade <b>-s</b>: two book<b>s</b>. «Este» también cambia: this book, <b>these</b> books. En cambio <b>the</b> no cambia nunca.',
        zh: 'dos <b>libros</b><br><b>estos</b> libros', ej: `${OK('two <b>books</b>')}<br>${OK('<b>these</b> books')}<br>${NO('this books')}` },
      { pide: ['children'], txt: 'Como en castellano, para más de uno se añade <b>-s</b>: two book<b>s</b>. Pero alguno cambia entero: child → <b>children</b>, y ya no lleva otra -s.',
        zh: 'dos <b>libros</b><br>tres <b>niños</b>', ej: `${OK('two <b>books</b>')}<br>${OK('three <b>children</b>')}<br>${NO('three childrens')}` }] },

    and: { pide: ['bread', 'milk', 'an egg', 'sunny', 'hot'], capas: [
      { pide: [], txt: '<b>and</b> = «y». Se usa igual que en castellano y no cambia nunca.',
        zh: 'Yo soy Anna <b>y</b> él es Tom.', ej: OK('I\'m Anna <b>and</b> he is Tom.') }] },
    or: { pide: ['tea', 'coffee', 'today', 'tomorrow'], capas: [
      { pide: [], txt: '<b>or</b> = «o». Se usa igual que en castellano y no cambia nunca.', zh: '¿Es trece <b>o</b> catorce?', ej: OK('Is it thirteen <b>or</b> fourteen?') }] },
    'pregunta-wh': { pide: ['where', 'what', 'do', 'does', 'can', 'live'], capas: [
      { pide: [], boton: 'what\'s', titulo: 'What\'s your name? (el orden)',
        txt: 'La palabra de preguntar va la primera, como en castellano. Solo que aquí no se pregunta «cómo te llamas», sino «cuál es tu nombre»: <b>What\'s</b> your name?',
        zh: '¿<b>Cómo</b> te llamas?', ej: OK('<b>What\'s</b> your name?') },
      { pide: ['where', 'from'], boton: 'what\'s / where', titulo: 'Where are you from? (el orden)',
        txt: 'La palabra de preguntar va la primera; luego <b>is / are</b>, y después la persona: <b>Where are you</b> from? El «de» de «de dónde» se va al final: <b>from</b>.',
        zh: '¿<b>De dónde</b> eres?<br>¿<b>Cómo</b> te llamas?', ej: `${OK('<b>Where are you</b> from?')}<br>${OK('<b>What\'s</b> your name?')}<br>${NO('From where are you?')} ${NO('Where you are from?')}` }, { pide: ['where', 'from', 'do', 'spell'], boton: 'what\'s / how do', titulo: 'How do you spell it? (el orden)', txt: 'La palabra de preguntar va la primera. Luego va <b>is / are</b> o <b>do / does</b>, y después la persona o la cosa: <b>How do you</b> spell it? Ese do no se traduce, pero no se puede quitar.', zh: '¿<b>De dónde</b> eres?<br>¿<b>Cómo</b> se escribe?', ej: `${OK('<b>Where are you</b> from?')}<br>${OK('<b>How do you</b> spell it?')}<br>${NO('How you spell it?')}` }] },
    'pregunta-yn': { pide: ['be', 'can', 'will', 'spanish', 'swim'], capas: [
      { pide: [], boton: 'Is…?', titulo: 'Is your name…?', txt: 'En castellano preguntamos solo con el tono. En inglés, además, <b>is / are</b> pasa al <b>principio</b>: Your name is Anna. → <b>Is</b> your name Anna?',
        zh: '¿<b>Te llamas</b> Anna?', ej: `${OK('<b>Is</b> your name Anna?')}<br>${NO('Your name is Anna?')}` },
      { pide: ['can', 'spell'], boton: 'Are you…?', titulo: 'Are you…? · Can you…?', txt: 'En castellano preguntamos solo con el tono. En inglés, además, <b>is / are / can</b> se ponen <b>delante</b> de la persona: You are Tom. → <b>Are you</b> Tom?',
        zh: '¿<b>Eres</b> Tom?<br>¿<b>Puedes</b> deletrear tu nombre?',
        ej: `${OK('<b>Are you</b> Tom?')}<br>${OK('<b>Can you</b> spell your name?')}<br>${NO('You are Tom?')}` }] },
    'also-too': { pide: ['also', 'either', 'neither', 'big'], capas: [
      { pide: [], boton: 'too', titulo: 'too (también)', txt: '<b>too</b> = «también». En castellano lo ponemos donde queremos; en inglés va al <b>final</b>.',
        zh: 'Yo <b>también</b> me alegro de conocerte.', ej: OK('Nice to meet you <b>too</b>!') },
      { pide: ['big'], boton: 'too', titulo: 'too (también, demasiado)', txt: '<b>too</b> al <b>final</b> de la frase es «también». Pero delante de una palabra como big, es «demasiado»: <b>too</b> big = «demasiado grande».',
        zh: 'Yo <b>también</b> me alegro de conocerte.<br>Es <b>demasiado</b> grande.', ej: `${OK('Nice to meet you <b>too</b>!')}<br>${OK('It\'s <b>too</b> big.')}` },
      { pide: ['also', 'like', 'big'], mas: true, boton: 'also / too', titulo: 'also · too (también, demasiado)', txt: 'Hay dos «también»: <b>also</b> va delante del verbo y <b>too</b>, al <b>final</b> de la frase. Pero ojo: <b>too</b> big = «demasiado grande».',
        zh: 'A mí <b>también</b> me gusta.<br>Es <b>demasiado</b> grande.', ej: `${OK('I like it <b>too</b>. = I <b>also</b> like it.')}<br>${OK('It\'s <b>too</b> big.')}<br>${NO('I like also dogs.')}` }] },
    'be-adj': { pide: ['am', 'happy', 'hungry', 'thirty'], capas: [
      { pide: [], boton: 'I\'m not', titulo: 'I\'m not … (no soy, no estoy)', txt: 'Para decir que no, <b>not</b> va <b>detrás</b> de is / are. En castellano el «no» va delante.', zh: '<b>No soy</b> Tom.', ej: `${OK('I\'m <b>not</b> Tom.')}<br>${NO('I\'m no Tom.')}` },
      { pide: ['thirty'], boton: 'I\'m / is / are', titulo: 'She\'s thirty (tiene treinta años)', txt: 'La edad en inglés no se «tiene»: se «es». Se dice con <b>I\'m / is / are</b> y el número, sin nada más.',
        zh: '<b>Tiene</b> treinta años.', ej: `${OK('She<b>\'s</b> thirty.')}<br>${NO('She\'s thirty years.')}` }, { pide: ['thirty', 'married'], boton: 'I\'m / is / are', titulo: 'I\'m not married · She\'s thirty', txt: '<b>I\'m / is / are</b> valen para «ser» y para «estar», y también para la edad. Para decir que no, <b>not</b> va <b>detrás</b>: I\'m <b>not</b> married.', zh: '<b>No estoy</b> casado/a.<br><b>Tiene</b> treinta años.', ej: `${OK('I\'m <b>not</b> married.')}<br>${OK('She<b>\'s</b> thirty.')}<br>${NO('I\'m no married.')}` },
      { pide: ['very', 'big'], boton: 'I\'m / is / are', titulo: 'It\'s very big (es muy grande)', txt: '<b>I\'m / is / are</b> valen para «ser» y para «estar», y también para la edad. Y siempre hay que decir quién o qué: «es muy grande» = <b>It</b>\'s very big.',
        zh: '<b>Es</b> muy grande.<br><b>Tiene</b> treinta años.', ej: `${OK('It<b>\'s</b> very big.')}<br>${OK('She<b>\'s</b> thirty.')}<br>${NO('Is very big.')}` }] },
    'be-tener': { abre: ['how old'], pide: ['years old', 'have', 'hungry', 'right'], capas: [
      { pide: [], boton: 'how old', titulo: 'How old…? (la edad)', txt: 'La edad en inglés no se «tiene»: se «es». Se pregunta con <b>how old</b> + <b>is / are</b> + la persona, y se contesta con <b>I\'m</b> y el número.',
        zh: '¿<b>Cuántos años tiene</b> ella?<br><b>Tengo</b> treinta años.', ej: `${OK('<b>How old is</b> she?')}<br>${OK('I<b>\'m</b> thirty.')}` },
      { pide: ['years old', 'twenty-five'], boton: 'how old', titulo: 'How old…? · I\'m thirty (la edad)', txt: 'La edad en inglés no se «tiene»: se «es». O dices solo el número o dices <b>years old</b> entero: years a secas no vale.',
        zh: '<b>Tengo</b> treinta años.<br><b>Tiene</b> treinta <b>años</b>.', ej: `${OK('I<b>\'m</b> thirty.')}<br>${OK('He<b>\'s</b> thirty <b>years old</b>.')}<br>${NO('I\'m thirty years.')}<br>${NO('I have thirty years.')}` }] },
    'some-any': { pide: ['some', 'any', 'much', 'many', 'a lot of', 'money'], capas: [
      { pide: [], boton: 'how many', titulo: 'how many (cuántos)', txt: '<b>how many</b> = «cuántos» y «cuántas». Va <b>delante</b>, como en castellano.', zh: '¿<b>Cuántos</b>? — Doce.', ej: OK('<b>How many</b>? — Twelve.') },
      { pide: ['some', 'any', 'bread', 'an egg'], boton: 'some / any', titulo: 'some · any (algo de, algunos)', txt: '<b>some</b> en frases normales; <b>any</b> al preguntar y al negar. En castellano muchas veces no ponemos nada: «¿tienes huevos?».',
        zh: 'Tengo <b>algo de</b> pan.<br>¿Tienes huevos?', ej: `${OK('I\'ve got <b>some</b> bread.')}<br>${OK('Have you got <b>any</b> eggs?')}<br>${NO('I haven\'t got some bread.')}` },
      { pide: ['some', 'any', 'much', 'many', 'an egg', 'bread'], boton: 'some / any', titulo: 'some · any · much · many',
        txt: '<b>some</b> en frases normales; <b>any</b> al preguntar y al negar. «Cuánto» se reparte: <b>how many</b> si se puede contar (huevos) y <b>how much</b> si no (pan, agua).',
        zh: '¿Tienes huevos?<br>¿<b>Cuántos</b> huevos? ¿<b>Cuánto</b> pan?', ej: `${OK('Have you got <b>any</b> eggs?')}<br>${OK('<b>How many</b> eggs? <b>How much</b> bread?')}<br>${NO('How much eggs?')}` }] },
    articulos: { pide: ['an', 'the', 'an apple', 'an hour', 'a cat', 'fat'], capas: [
      { pide: [], boton: 'a', titulo: 'a (un, una)', txt: '<b>a</b> vale para «un» y para «una»: en inglés las cosas no son masculinas ni femeninas. Ojo: one es solo el número.',
        zh: 'Es <b>un</b> boli.', ej: `${OK('It\'s <b>a</b> pen.')}<br>${NO('It\'s one pen.')}` },
      { pide: ['an', 'english'], boton: 'a / an', titulo: 'a · an (un, una)', txt: '<b>a</b> = «un» y «una». Si lo de detrás empieza sonando a <b>vocal</b>, se pone <b>an</b>: <b>an</b> English book.',
        zh: '<b>un</b> boli<br><b>un</b> libro de inglés', ej: `${OK('<b>a</b> pen')}<br>${OK('<b>an</b> English book')}<br>${NO('a English book')}` },
      { pide: ['the', 'a teacher'], boton: 'a / the', titulo: 'a · the', txt: '<b>a</b> = «un, una». <b>the</b> = «el, la, los, las»: una sola palabra para todo.',
        zh: '<b>un</b> profesor, <b>una</b> profesora<br><b>el</b> profesor, <b>la</b> profesora', ej: `${OK('<b>a</b> teacher')}<br>${OK('<b>the</b> teacher')}` },
      { pide: ['an', 'the', 'a teacher', 'english'], boton: 'a / an / the', titulo: 'a · an · the', txt: '<b>a</b> = «un, una» (<b>an</b> si detrás suena una vocal: <b>an</b> English book). <b>the</b> = «el, la, los, las». Para decir la profesión, el inglés pone <b>a</b>.',
        zh: '<b>un</b> profesor, <b>una</b> profesora<br><b>el</b> profesor, <b>la</b> profesora<br>Soy profesor/a.', ej: `${OK('<b>a</b> teacher')}<br>${OK('<b>the</b> teacher')}<br>${OK('I\'m <b>a</b> teacher.')}<br>${NO('I\'m teacher.')} ${NO('a English book')}` }] },
    'do-does': { pide: ['do', 'does', 'like', 'coffee'], capas: [
      { pide: [], boton: 'don\'t', titulo: 'I don\'t … (no …)', txt: 'Para decir que no, delante del verbo va <b>don\'t</b>. Con «no» a secas no vale.',
        zh: '<b>No</b> entiendo.', ej: `${OK('I <b>don\'t</b> understand.')}<br>${NO('I no understand.')}` },
      { pide: ['do'], boton: 'do / don\'t', titulo: 'Do you…? · I don\'t…', txt: 'Para <b>preguntar</b> se pone <b>do</b> delante; para <b>decir que no</b>, <b>don\'t</b>. En castellano no hay nada parecido, por eso se olvida tanto.',
        zh: '¿Entiendes?<br><b>No</b> entiendo.', ej: `${OK('<b>Do</b> you understand?')}<br>${OK('I <b>don\'t</b> understand.')}<br>${NO('You understand?')} ${NO('I no understand.')}` }] },
    can: { pide: ['could', 'swim', 'help'], capas: [
      { pide: [], titulo: 'can (poder)', txt: '<b>can</b> + verbo = «poder». Al preguntar, can va <b>delante</b>: <b>Can</b> you…? No basta con cambiar el tono.',
        zh: '¿<b>Puedes</b> repetir eso, por favor?', ej: `${OK('<b>Can</b> you repeat that, please?')}<br>${NO('You can repeat that, please?')}` },
      { pide: ['swim', 'dance'], titulo: 'can (poder, saber)', txt: '<b>can</b> es «poder» y también «saber hacer» algo (nadar, bailar). Detrás, el verbo tal cual: <b>sin to y sin -s</b>.',
        zh: '<b>Sé</b> nadar.<br>¿<b>Sabes</b> bailar?', ej: `${OK('I <b>can swim</b>.')}<br>${OK('<b>Can</b> you <b>dance</b>?')}<br>${NO('I can to swim.')} ${NO('I know swim.')}` }] },
    imperativo: { pide: ['sit down', 'let\'s'], capas: [
      { pide: [], titulo: 'Close the door, please. (órdenes)', txt: 'Para decirle a alguien que haga algo: el <b>verbo tal cual</b> y sin nadie delante. Vale igual para tú, usted y vosotros. Con <b>please</b> queda más amable.',
        zh: '<b>Cierra</b> la puerta, por favor.', ej: OK('<b>Close</b> the door, please.') },
      { pide: ['sit down', 'open'], titulo: 'Sit down · Don\'t open…', txt: 'Para decirle a alguien que haga algo: el <b>verbo tal cual</b> y sin nadie delante. Para «no abras, no cierres»: <b>Don\'t</b> + verbo. Con <b>please</b> queda más amable.',
        zh: '<b>Siéntate</b>, por favor.<br><b>No abras</b> la puerta.', ej: `${OK('<b>Sit</b> down, please.')}<br>${OK('<b>Don\'t</b> open the door.')}<br>${NO('No open the door.')}` }] },
    'although-but': { pide: ['although', 'tired', 'happy'], capas: [
      { pide: [], boton: 'but', titulo: 'but (pero)', txt: '<b>but</b> = «pero», y va en el mismo sitio que en castellano. Detrás, vuelve a decir <b>quién</b>: but <b>I</b> live…',
        zh: 'Soy de España, <b>pero</b> vivo en Londres.', ej: OK('I\'m from Spain, <b>but</b> I live in London.') }] },
    'it-tiempo': { pide: ['it\'s raining', 'o\'clock', 'cold'], capas: [
      { pide: [], titulo: 'It\'s hot · It\'s cold', txt: 'Para el tiempo que hace, el inglés empieza siempre con <b>it</b>. En castellano no ponemos nada delante («hace frío»), y por eso se nos olvida.',
        zh: '<b>Hace</b> mucho frío.', ej: `${OK('<b>It\'s</b> very cold.')}<br>${NO('Is very cold.')}` },
      { pide: ['o\'clock', 'cold'], titulo: 'It\'s cold · It\'s 3 o\'clock', txt: 'El tiempo que hace y la hora llevan siempre <b>it</b> delante. Y la hora va siempre con <b>is</b>, aunque nosotros digamos «<b>son</b> las tres».',
        zh: '<b>Son</b> las tres.<br><b>Hace</b> frío.', ej: `${OK('<b>It\'s</b> three o\'clock.')}<br>${OK('<b>It\'s</b> cold.')}<br>${NO('Are the three.')} ${NO('Is cold.')}` }] },
    continuo: { abre: ['doing'], pide: ['am', 'eating', 'sleeping'], capas: [
      { pide: [], boton: 'I\'m + -ing', titulo: 'I\'m wearing … (llevo puesto)', txt: 'La ropa que llevas <b>ahora</b> se dice con <b>I\'m / he\'s / she\'s</b> + verbo con <b>-ing</b>, como si fuera «estoy llevando». Hacen falta las dos piezas.',
        zh: '<b>Llevo</b> un abrigo.', ej: `${OK('I<b>\'m wearing</b> a coat.')}<br>${NO('I wearing a coat.')}` }, { pide: ['it\'s raining'], boton: 'be + -ing', titulo: 'It\'s raining (está lloviendo)', txt: 'Para lo que pasa <b>ahora</b>: <b>am / is / are</b> + verbo con <b>-ing</b>. Hacen falta las dos piezas. En castellano también vale «llueve»; en inglés hay que decir siempre «está lloviendo».', zh: '<b>Está lloviendo</b>.<br><b>Llevo</b> un abrigo.', ej: `${OK('It<b>\'s raining</b>.')}<br>${OK('I<b>\'m wearing</b> a coat.')}<br>${NO('It raining.')} ${NO('It rains now.')}` }] },
    'because-so': { pide: ['tired', 'it\'s raining', 'going to'], capas: [
      { pide: [], txt: '<b>because</b> = «porque» (la causa) y <b>so</b> = «así que» (lo que pasa después). Detrás de because no te comas el <b>it</b>: because <b>it\'s</b> cold. Pero <b>so</b> cold = «tan frío».',
        zh: 'Hace frío, <b>así que</b> llevo abrigo.<br>Llevo abrigo <b>porque</b> hace frío.', ej: `${OK('It\'s cold, <b>so</b> I\'m wearing a coat.')}<br>${OK('I\'m wearing a coat <b>because</b> it\'s cold.')}<br>${NO('I\'m wearing a coat because is cold.')}` }] },
    hora: { pide: ['half past', 'quarter to'], capas: [
      { pide: [], titulo: 'three o\'clock (las tres)', txt: 'La hora en punto: el número + <b>o\'clock</b>. Sin the, aunque nosotros digamos «<b>las</b> tres».', zh: 'las tres <b>en punto</b>', ej: `${OK('three <b>o\'clock</b>')}<br>${NO('the three o\'clock')}` }] },
    'in-on-at': { pide: ['monday', 'may', 'o\'clock'], capas: [
      { pide: [], boton: 'in / at', titulo: 'at three · in the morning', txt: 'Con la hora, <b>at</b>: a las tres. «Por la mañana» y «por la tarde» van con <b>in</b> the, pero «por la noche» es <b>at</b> night, sin the.',
        zh: '<b>a las</b> tres<br><b>por la</b> mañana<br><b>por la</b> noche', ej: `${OK('<b>at</b> three o\'clock')}<br>${OK('<b>in</b> the morning')}<br>${OK('<b>at</b> night')}<br>${NO('at the three')}` },
      { pide: ['monday', 'o\'clock'], titulo: 'at 3 · on Monday', txt: '<b>at</b> con la hora y <b>on</b> con los días. «El lunes» es <b>on</b> Monday, sin the. «Por la mañana» es <b>in</b> the morning.',
        zh: '<b>a las</b> tres<br><b>el</b> lunes<br><b>por la</b> mañana', ej: `${OK('<b>at</b> three o\'clock')}<br>${OK('<b>on</b> Monday')}<br>${OK('<b>in</b> the morning')}<br>${NO('the Monday')} ${NO('in Monday')}` }] },
    'when-while': { pide: ['while', 'was', 'a child', 'call', 'get home'], capas: [
      { pide: [], boton: 'when / after', titulo: 'when · before · after (cuando, antes, después)', txt: '<b>when</b> = «cuando», <b>before</b> = «antes de» y <b>after</b> = «después de». Ese «de» no se traduce: <b>after</b> dinner = después de cenar.',
        zh: '<b>Después de</b> cenar estudio inglés.<br><b>Cuando</b> hace frío, llevo abrigo.', ej: `${OK('<b>After</b> dinner I study English.')}<br>${OK('<b>When</b> it\'s cold, I wear a coat.')}<br>${NO('After of dinner I study English.')}` }] },
    'want-to': { abre: ['want to', 'like'], pide: ['want to', 'enjoy'], capas: [
      { pide: [], boton: 'like + -ing', titulo: 'like + -ing (me gusta hacer…)', txt: 'Detrás de like, love y hate, el segundo verbo lleva <b>-ing</b>: «leer» → read<b>ing</b>. Y se empieza por la persona: <b>I</b> like…, no «a mí me gusta».',
        zh: 'Me gusta <b>leer</b>.', ej: `${OK('I <b>like reading</b>.')}<br>${NO('I like read.')}` },
      { pide: ['want to', 'swimming'], boton: 'want to', titulo: 'want to · like + -ing', txt: 'En castellano van pegados: «quiero ir», «me gusta nadar». En inglés, want pide <b>to</b> (want <b>to</b> go) y like, mejor <b>-ing</b> (like swim<b>ming</b>). «Ir a nadar» también: <b>go</b> swim<b>ming</b>.',
        zh: 'Quiero <b>ir</b>.<br>Me gusta <b>nadar</b>.', ej: `${OK('I <b>want to</b> go.')}<br>${OK('I <b>like swimming</b>.')}<br>${NO('I want go.')}` }] },
    would: { pide: ['would', 'want', 'if', 'were', 'rich', 'travel'], capas: [
      { pide: [], boton: 'I\'d like', titulo: 'I\'d like … (quería…)', txt: 'Para pedir en un bar o en una tienda: <b>I\'d like</b>… = «quería, me gustaría». Suena educado.',
        zh: '<b>Quería</b> pan, por favor.', ej: OK('<b>I\'d like</b> some bread, please.') },
      { pide: ['would', 'want', 'coffee'], boton: 'I\'d like', titulo: 'I\'d like · Would you like…?', txt: 'Para pedir algo, <b>I\'d like</b>… («quería») suena mucho mejor que I want, que es muy seco. Para ofrecer: <b>Would you like</b>…? («¿quieres…?»).',
        zh: '<b>Quería</b> un café, por favor.<br>¿<b>Quieres</b> un café?', ej: `${OK('<b>I\'d like</b> a coffee, please.')}<br>${OK('<b>Would you like</b> a coffee?')}<br>${NO('I like a coffee, please.')}` }] },
    'pron-objeto': { pide: ['us', 'them', 'him', 'her'], capas: [
      { pide: [], txt: '«Me» y «lo» van delante del verbo; en inglés van siempre <b>detrás</b>. Y ahí I pasa a ser <b>me</b>, y he pasa a ser <b>him</b>.',
        zh: 'Él <b>me</b> quiere.', ej: `${OK('He loves <b>me</b>.')}<br>${NO('He me loves.')}` }] },
    must: { pide: ['must', 'mustn\'t', 'have to', 'smoke'], capas: [
      { pide: [], boton: 'need to', titulo: 'need to (necesitar, tener que)', txt: '<b>need to</b> + verbo = «necesito, tengo que». En castellano van pegados («necesito ir»); en inglés no te comas el <b>to</b>.', zh: '<b>Tengo que</b> irme.', ej: `${OK('I <b>need to</b> go.')}<br>${NO('I need go.')}` },
      { pide: ['have to', 'don\'t have to'], boton: 'have to', titulo: 'have to · need to (tener que)', txt: '<b>have to</b> + verbo = «tener que». Ojo al negar: <b>don\'t have to</b> no es «no debes», es <b>«no hace falta»</b>.',
        zh: '<b>Tengo que</b> irme.<br><b>No hace falta</b> que vengas.', ej: `${OK('I <b>have to</b> go.')}<br>${OK('You <b>don\'t have to</b> come.')}<br>${NO('I have that go.')}` }] },
    pasiva: { pide: ['made', 'built', 'written'], capas: [
      { pide: [], boton: 'was born', titulo: 'I was born (nací)', txt: '«Nacer» en inglés son dos palabras: <b>was born</b>, como si dijeras «fui nacido». No te comas el <b>was</b>.', zh: '<b>Nací</b> en España.', ej: `${OK('I <b>was born</b> in Spain.')}<br>${NO('I born in Spain.')}` }, { pide: ['made'], boton: 'be + done', titulo: 'is made (se hace)', txt: 'Importa lo que pasa, no quién lo hace. Donde nosotros decimos «<b>se</b> hace» o «lo <b>han</b> cancelado», el inglés pone <b>is / are / was</b> + participio (made, cancelled). «Nací» va igual: I <b>was born</b>.', zh: 'Estos coches <b>se hacen</b> en Japón.<br><b>Nací</b> en España.', ej: `${OK('These cars <b>are made</b> in Japan.')}<br>${OK('I <b>was born</b> in Spain.')}<br>${NO('These cars make in Japan.')} ${NO('I born in Spain.')}` }] },
    pasado: { abre: ['worked'], pide: ['went', 'ate', 'played', 'didn\'t', 'did'], capas: [
      { pide: [], boton: '-ed', titulo: 'worked (trabajé)', txt: 'Para lo que ya pasó, el verbo lleva <b>-ed</b>: work → work<b>ed</b>. Y es igual para todos: «trabajé, trabajaste, trabajó» es siempre <b>worked</b>.', zh: 'Ayer <b>trabajé</b>.',
        ej: `${OK('I <b>worked</b> yesterday.')}<br>${NO('I work yesterday.')}` }] },
    comparativo: { abre: ['bigger'], pide: ['more', 'better', 'worse', 'taller'], capas: [
      { pide: [], titulo: 'bigger than (más grande que)', txt: '«Más grande» es una sola palabra: big → big<b>ger</b>. El «más» ya va en el <b>-er</b>. Y «que» es <b>than</b>, no that.', zh: 'Londres es <b>más grande que</b> Oxford.', ej: `${OK('London is <b>bigger than</b> Oxford.')}<br>${NO('London is bigger that Oxford.')}` }] },
    superlativo: { abre: ['the biggest'], pide: ['the most', 'the best', 'the worst', 'the most beautiful'], capas: [
      { pide: [], titulo: 'the biggest (el más grande)', txt: '«La más grande» = <b>the</b> + la palabra con <b>-est</b>: <b>the biggest</b>. El «más» ya va en el -est, y <b>the</b> vale para el, la, los y las.', zh: 'la ciudad <b>más grande</b>', ej: `${OK('<b>the biggest</b> city')}<br>${NO('the more big city')}` }] },
    'not-any': { abre: ['anyone', 'any'], pide: ['anything', 'nothing', 'nobody'], capas: [
      { pide: [], titulo: 'not … any (nada de, ningún)', txt: 'En inglés, <b>una sola negación</b> por frase. Si ya has puesto haven\'t o don\'t, detrás va <b>any</b>, no «no».', zh: '<b>No</b> tengo dinero.', ej: `${OK('I haven\'t got <b>any</b> money.')}<br>${NO('I haven\'t got no money.')}` }, { pide: ['nothing', 'any'], titulo: 'nothing · not … any (nada, ningún)', txt: '«<b>No</b> hay <b>nada</b>» niega dos veces; el inglés, <b>una sola</b>: there\'s <b>nothing</b>. Si ya has puesto haven\'t o don\'t, detrás va <b>any</b>, no «no» ni nothing.', zh: '<b>No</b> hay <b>nada</b>.<br><b>No</b> tengo dinero.', ej: `${OK('There\'s <b>nothing</b>.')}<br>${OK('I haven\'t got <b>any</b> money.')}<br>${NO('There isn\'t nothing.')}` }] },
    'verbo-prep': { abre: ['listen to'], pide: ['listen to', 'waiting', 'talk to'], capas: [
      { pide: [], boton: 'look at', titulo: 'look at (mirar)', txt: '«Mirar algo» es look <b>at</b>. Ese <b>at</b> no se traduce, pero no se puede quitar.',
        zh: '<b>Mira</b> tu libro.', ej: `${OK('<b>Look at</b> your book.')}<br>${NO('Look your book.')}` },
      { pide: ['listen to'], boton: 'listen to / look at', titulo: 'listen to · look at (escuchar, mirar)', txt: 'Algunos verbos llevan detrás una palabrita que en castellano no está: listen <b>to</b> = escuchar, look <b>at</b> = mirar. No se traduce, pero no se puede quitar.',
        zh: '<b>Escucho</b> música.<br><b>Mira</b> esta foto.', ej: `${OK('I <b>listen to</b> music.')}<br>${OK('<b>Look at</b> this photo.')}<br>${NO('I listen music.')} ${NO('Look this photo.')}` },
      { pide: ['listen to', 'waiting'], boton: 'listen to / wait for', titulo: 'listen to · look at · wait for', txt: 'Algunos verbos llevan detrás una palabrita que en castellano no está: listen <b>to</b> = escuchar, look <b>at</b> = mirar, wait <b>for</b> = esperar. No se traduce, pero no se puede quitar.',
        zh: '<b>Escucho</b> música.<br>Estoy <b>esperando</b> el autobús.', ej: `${OK('I <b>listen to</b> music.')}<br>${OK('I\'m <b>waiting for</b> the bus.')}<br>${NO('I listen music.')} ${NO('I\'m waiting the bus.')}` }] },
    'adj-delante': { pide: ['a car', 'a house', 'big'], capas: [
      { pide: [], boton: 'red pen', titulo: 'a red pen (un boli rojo)', txt: 'La palabra que dice cómo es la cosa va <b>delante</b>, al revés que en castellano. Y no cambia nunca: sin femenino y sin -s.',
        zh: 'un boli <b>rojo</b><br>dos bolis <b>rojos</b>', ej: `${OK('a <b>red</b> pen')}<br>${OK('two <b>red</b> pens')}<br>${NO('a pen red')} ${NO('two reds pens')}` }] },
  };
  DATOS.forEach(d => Object.assign(d, ESCALONES[d.id] || {}));
  return DATOS;
})();
