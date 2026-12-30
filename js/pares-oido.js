// =============================================================================
//  «¿Cuál has oído?» (15-dic-2026)
//  Suena UNA de dos palabras que se parecen y Nora toca la que ha oído: dos botones.
//  Son los sonidos que más fallan a quien habla castellano: vocal corta / larga, a / e / u, b / v,
//  sh / ch, y / j, la h que se oye, w / g, d / th, n / ng, m / n, la s del principio, los finales
//  que se pierden, -s y -ed, can / can't, 've y 'll, his / her…
//
//  Línea:  desde | inglés 1 | castellano 1 | inglés 2 | castellano 2 | qué sonido cambia
//  «desde» = a partir de qué tema sale el par (antes, no).
// =============================================================================
const PARES = `
a01|ship|barco|sheep|oveja|i corta / i larga
a01|sit|sentarse|seat|asiento|i corta / i larga
a01|fill|llenar|feel|sentir|i corta / i larga
a01|chip|patata frita|cheap|barato|i corta / i larga
a01|hill|colina|heel|talón|i corta / i larga
a01|fit|quedar bien (la ropa)|feet|pies|i corta / i larga
a01|full|lleno|fool|tonto/a|u corta / u larga
a01|pull|tirar (de algo)|pool|piscina|u corta / u larga
a01|bad|malo|bed|cama|a (entre a y e, boca abierta) / e
a01|man|hombre|men|hombres|a (entre a y e, boca abierta) / e
a01|sad|triste|said|dijo|a (entre a y e, boca abierta) / e
a01|pan|sartén|pen|boli|a (entre a y e, boca abierta) / e
a01|cat|gato|cut|cortar|a (entre a y e) / u (una a corta y seca)
a01|hat|gorro|hut|cabaña|a (entre a y e) / u (una a corta y seca)
a01|cap|gorra|cup|taza|a (entre a y e) / u (una a corta y seca)
a01|cot|cuna|caught|atrapó|o corta / o larga
a01|pot|olla|port|puerto|o corta / o larga
a01|walk|andar|work|trabajar|o larga / er larga (entre o y e)
a01|short|corto|shirt|camisa|o larga / er larga (entre o y e)
a01|berry|baya|very|muy|b (labios juntos) / v (dientes en el labio)
a01|boat|barca|vote|votar|b (labios juntos) / v (dientes en el labio)
a01|ban|prohibir|van|furgoneta|b (labios juntos) / v (dientes en el labio)
a01|best|el mejor|vest|camiseta interior|b (labios juntos) / v (dientes en el labio)
a01|bet|apuesta|vet|veterinario/a|b (labios juntos) / v (dientes en el labio)
a01|ship|barco|chip|patata frita|sh (como al mandar callar) / ch
a01|sheep|oveja|cheap|barato|sh (como al mandar callar) / ch
a01|share|compartir|chair|silla|sh (como al mandar callar) / ch
a01|shoes|zapatos|choose|elegir|sh (como al mandar callar) / ch
a01|wash|lavar|watch|reloj|al final, sh (como al mandar callar) / ch
a01|cash|dinero en efectivo|catch|coger|al final, sh (como al mandar callar) / ch
a01|yet|todavía|jet|avión a reacción|y (la i de «hielo») / j (d + y, con golpe)
a01|yolk|yema de huevo|joke|chiste|y (la i de «hielo») / j (d + y, con golpe)
a01|yell|gritar|gel|gel|y (la i de «hielo») / j (d + y, con golpe)
a01|hair|pelo|air|aire|con h (se oye el aire) / sin h
a01|heat|calor|eat|comer|con h (se oye el aire) / sin h
a01|hand|mano|and|y|con h (se oye el aire) / sin h
a01|high|alto|eye|ojo|con h (se oye el aire) / sin h
a01|hold|sujetar|old|viejo|con h (se oye el aire) / sin h
a01|his|su (de él)|is|es|con h (se oye el aire) / sin h
a01|wood|madera|good|bueno|w (labios de u, sin g) / g
a01|west|oeste|guest|invitado/a|w (labios de u, sin g) / g
a01|wait|esperar|gate|puerta de embarque|w (labios de u, sin g) / g
a01|day|día|they|ellos|d con golpe / th (la d de «nada»)
a01|den|guarida|then|luego|d con golpe / th (la d de «nada»)
a01|dare|atreverse|there|allí|d con golpe / th (la d de «nada»)
a01|sink|fregadero|think|pensar|s / th (nuestra z)
a01|mouse|ratón|mouth|boca|al final, s / th (nuestra z)
a01|tree|árbol|three|tres|t / th (nuestra z)
a01|free|gratis|three|tres|f / th (nuestra z)
a01|sleep|dormir|asleep|dormido/a|empieza en s / con una vocal delante
a01|state|estado|estate|finca|empieza en s / con una vocal delante
a01|thin|delgado|thing|cosa|al final, n / ng (la n de «tengo»)
a01|win|ganar|wing|ala|al final, n / ng (la n de «tengo»)
a01|sin|pecado|sing|cantar|al final, n / ng (la n de «tengo»)
a01|some|algunos|sun|sol|al final, m (labios cerrados) / n
a01|them|a ellos|then|luego|al final, m (labios cerrados) / n
a01|warm|cálido|warn|avisar|al final, m (labios cerrados) / n
a01|bed|cama|bet|apuesta|al final, d / t
a01|card|tarjeta|cart|carro|al final, d / t
a01|eyes|ojos|ice|hielo|al final, s que zumba / s normal
a01|rise|subir|rice|arroz|al final, s que zumba / s normal
a01|prize|premio|price|precio|al final, s que zumba / s normal
a01|go|ir|goat|cabra|al final, sin t / con t
a01|sea|mar|seat|asiento|al final, sin t / con t
a01|ten|diez|tent|tienda de campaña|al final, sin t / con t
a01|when|cuándo|went|fue|al final, sin t / con t
a01|car|coche|card|tarjeta|al final, sin d / con d
a01|my|mi|mine|mío|al final, sin n / con n
a01|tie|corbata|time|tiempo|al final, sin m / con m
a01|his name|el nombre de él|her name|el nombre de ella|his (de él) / her (de ella)
a12|his bag|el bolso de él|her bag|el bolso de ella|his (de él) / her (de ella)
a02|thirteen|trece|thirty|treinta|-teen (larga y con fuerza) / -ty (corta)
a06|fourteen|catorce|forty|cuarenta|-teen (larga y con fuerza) / -ty (corta)
a06|fifteen|quince|fifty|cincuenta|-teen (larga y con fuerza) / -ty (corta)
a06|sixteen|dieciséis|sixty|sesenta|-teen (larga y con fuerza) / -ty (corta)
a06|eighteen|dieciocho|eighty|ochenta|-teen (larga y con fuerza) / -ty (corta)
a08|book|libro|books|libros|al final, sin -s / con -s
a08|desk|escritorio|desks|escritorios|al final, -sk / -sks
a08|text|mensaje|texts|mensajes|al final, -t / -ts
a15|cat|gato|cats|gatos|al final, sin -s / con -s
a19|work|trabajo (yo)|works|trabaja (él, ella)|al final, sin -s / con -s de he y she
a19|speak|hablo (yo)|speaks|habla (él, ella)|al final, sin -s / con -s de he y she
a19|watch|miro (yo)|watches|mira (él, ella)|al final, sin -es / con -es de he y she
a22|I can swim.|Sé nadar.|I can't swim.|No sé nadar.|can (corta, sin fuerza) / can't (a larga)
a22|She can drive.|Sabe conducir.|She can't drive.|No sabe conducir.|can (corta, sin fuerza) / can't (a larga)
a22|We can dance.|Sabemos bailar.|We can't dance.|No sabemos bailar.|can (corta, sin fuerza) / can't (a larga)
a40|I play tennis.|Juego al tenis.|I played tennis.|Jugué al tenis.|sin -ed / con -ed, que suena d
a40|We walk home.|Vamos a casa andando.|We walked home.|Fuimos a casa andando.|sin -ed / con -ed, que suena t
a40|They cook a lot.|Cocinan mucho.|They cooked a lot.|Cocinaron mucho.|sin -ed / con -ed, que suena t
a40|I want a coffee.|Quiero un café.|I wanted a coffee.|Quería un café (antes).|sin -ed / con -ed, que suena id
a2_09|I visited London.|Visité Londres.|I've visited London.|He visitado Londres.|sin 've / con 've (una v flojita)
a2_09|They worked here.|Trabajaron aquí.|They've worked here.|Han trabajado aquí.|sin 've / con 've (una v flojita)
a2_12|I go to work.|Voy al trabajo.|I'll go to work.|Iré al trabajo.|sin 'll / con 'll (una l al final)
a2_12|They help us.|Nos ayudan.|They'll help us.|Nos ayudarán.|sin 'll / con 'll (una l al final)
`;

const PARES_OIDO = (() => {
  const items = PARES.trim().split('\n').map(linea => {
    const [desde, a, za, b, zb, nota] = linea.split('|');
    return { desde, a: { txt: a, zh: za }, b: { txt: b, zh: zb }, nota };
  });
  const azar = xs => xs[Math.floor(Math.random() * xs.length)];

  // como en «¿Cuál va?»: los pares ya permitidos; los de los 5 últimos temas salen más a menudo
  function ejercicio(c) {
    const { pos } = CONJUGA.datos();
    const aqui = pos(c.l.tema.id);
    if (aqui < 0) return null;
    const vale = items.filter(x => { const p = pos(x.desde); return p >= 0 && p <= aqui; });
    if (!vale.length) return null;
    const cerca = vale.filter(x => pos(x.desde) >= aqui - 5);
    const it = azar(cerca.length && Math.random() < 0.5 ? cerca : vale);
    const suena = Math.random() < 0.5 ? it.a : it.b;           // cuál de las dos se oye
    const ops = Math.random() < 0.5 ? [it.a, it.b] : [it.b, it.a];
    return {
      tipo: 'parOido', ops, buena: suena, nota: it.nota,
      clave: 'parOido·' + it.a.txt + '|' + it.b.txt,
      solucion: `<b>${suena.txt}</b>`, solucionZh: suena.zh, ctx: c,
    };
  }
  return { ejercicio, items };
})();
