// ============================================================
//  NIVELES DE JUEGO escritos a mano (los demás temas se montan solos: juego-curso.js)
//    nuevas — palabras que enseña (en minúscula, como Lengua.norm: "i'm", "good morning")
//    gram   — la ficha de gramática del primer juego
//    frases — 'inglés|castellano'; el GUION BAJO junta palabras en una sola ficha: 'Good_morning!'
//    dialogos [pregunta, respuesta, malas?] · trampas [posición, 'frase mal|castellano'] · preguntas
//  En inglés las frases van entre comillas DOBLES (apóstrofos: I'm, you're, what's).
// ============================================================

// todo lo que lleva data-decir suena al tocarlo (con la voz británica del navegador)
// 24-dic: con su imagen, si la tiene (la palabra va sin artículo: «cat» es «a cat»). En una fila, o todas o ninguna;
// un 0 detrás de la traducción es «aquí no»: watch es «ver, mirar», y su imagen es el reloj
const fotoSon = en => {
  const I = typeof IMAGENES === 'undefined' ? {} : IMAGENES, f = ['s00 ', '', 'a ', 'an ', 'the '].map(a => I[a + en.toLowerCase()]).find(Boolean);
  return f ? `<img class="foto" src="img/${f}.webp" alt="" draggable="false">` : '';
};
const sonar = (en, zh = '', foto = fotoSon(en)) => `<button class="jg-son${foto ? ' con-foto' : ''}" data-decir="${en}" translate="no">${foto}<span class="jg-son-es">${en}</span>${zh ? `<small>${zh}</small>` : ''}</button>`;
const fila = pares => {
  const todas = pares.every(([en, , si]) => si !== 0 && fotoSon(en));
  return `<div class="jg-son-palabras${todas && pares.length < 4 ? ' pocas' : ''}">${pares.map(([en, zh]) => sonar(en, zh, todas ? fotoSon(en) : '')).join('')}</div>`;
};
const caso = (letra, txt, en, zh) => `<div class="jg-caso"><b class="jg-caso-letra" translate="no">${letra}</b><div class="jg-caso-txt">${txt}</div>${sonar(en, zh)}</div>`;

const NIVELES_JUEGO = {
  // «Sounds»: el PRIMER tema. No son ejercicios: una GUÍA corta para leer y escuchar, sin scroll.
  // Lo que le cuesta a quien habla castellano: v (no es b), w (no es gu), h, j/y, sh/ch, r, vocales cortas y largas,
  // la s del principio sin «e» delante, las consonantes del final y las vocales flojas. La th sorda ya la tenemos: la z.
  s00: {
    guiaTitulo: 'Los sonidos', guiaEs: 'Sounds',
    guia: [
      {
        titulo: 'Letras y sonidos',
        html: `<p>El inglés tiene <b>26 letras</b> (no hay ñ). Y ojo: <b>no se lee como se escribe</b>. La letra se llama de una forma y
                 dentro de la palabra suena de otra. Toca y escucha.</p>
               ${fila([['A', 'la letra A'], ['E', 'la letra E'], ['I', 'la letra I'], ['O', 'la letra O'], ['U', 'la letra U']])}
               ${fila([['cat', 'gato'], ['bed', 'cama'], ['sit', 'sentarse'], ['hot', 'caliente'], ['cup', 'taza']])}
               <p class="jg-ojo">💡 Por eso cada palabra nueva <b>se escucha</b>: no te fíes de cómo está escrita.</p>`,
      },
      {
        titulo: 'La th: dos sonidos que ya sabes',
        html: `<p>La lengua, <b>entre los dientes</b>. A veces suena como la <b>z de «zapato»</b>:</p>
               ${fila([['think', 'pensar'], ['three', 'tres'], ['thank you', 'gracias']])}
               <p>Y otras, como la <b>d de «nada»</b> (la suave, la de en medio):</p>
               ${fila([['this', 'esto'], ['the', 'el, la, los, las'], ['mother', 'madre']])}
               <p class="jg-ojo">⚠️ No es una t ni una s: <b translate="no">think</b> ≠ <span translate="no">sink</span>.</p>`,
      },
      {
        titulo: 'La v no es la b, y la w no es «gu»',
        html: `${caso('v', 'Los <b>dientes de arriba tocan el labio</b> de abajo y vibra. En castellano b y v suenan igual; en inglés, no.', 'very', 'muy')}
               ${caso('w', 'Una <b>u</b> muy rápida, con los labios redondos: «uí». Sin g delante: no es «güí».', 'we', 'nosotros')}
               ${fila([['berry', 'baya (con b)'], ['very', 'muy (con v)'], ['window', 'ventana'], ['seven', 'siete']])}`,
      },
      {
        titulo: 'La h y la j',
        html: `${caso('h', '<b>Sí suena</b>: es un soplo suave, como echar vaho en un cristal. No raspa como nuestra j.', 'hello', 'hola')}
               ${caso('j', 'Como la <b>ch</b>, pero con voz. No es la y de «yo»: esa se escribe con <b translate="no">y</b>, <b translate="no">yes</b>.', 'job', 'trabajo')}
               ${fila([['house', 'casa'], ['happy', 'feliz'], ['yes', 'sí'], ['jacket', 'chaqueta']])}`,
      },
      {
        titulo: 'La r',
        html: `${caso('r', 'La lengua <b>no toca nada</b> y no vibra; los labios, un poco redondos.', 'red', 'rojo')}
               ${fila([['right', 'derecha'], ['room', 'habitación'], ['three', 'tres']])}
               <p class="jg-ojo">⚠️ En inglés británico la <b>r del final no se dice</b>: la vocal se alarga y ya está.</p>
               ${fila([['car', 'coche'], ['teacher', 'profesor/a'], ['four', 'cuatro']])}`,
      },
      {
        titulo: 'Sh y ch',
        html: `<p><b translate="no">ch</b> es la nuestra, la de «chico». <b translate="no">sh</b> es el sonido de <b>mandar callar</b>: «¡shhh!». Si las cambias, cambia la palabra:</p>
               ${fila([['ship', 'barco'], ['chip', 'patata frita']])}
               ${fila([['shoes', 'zapatos'], ['choose', 'elegir']])}
               ${fila([['wash', 'lavar'], ['watch', 'ver, mirar', 0]])}`,
      },
      {
        titulo: 'Vocales cortas y largas',
        html: `<p>En castellano hay cinco vocales; en inglés, muchas más. Algunas palabras <b>solo cambian</b> en que la vocal es <b>corta</b> y floja,
                 o <b>larga</b> y tensa:</p>
               ${fila([['ship', 'barco (corta)'], ['sheep', 'oveja (larga)']])}
               ${fila([['sit', 'sentarse (corta)'], ['seat', 'asiento (larga)']])}
               ${fila([['full', 'lleno (corta)'], ['fool', 'tonto (larga)']])}`,
      },
      {
        titulo: 'El principio y el final de la palabra',
        html: `<p>Al principio, la <b>s</b> va sola, <b>sin una «e» delante</b>: <b translate="no">Spain</b>, no «espéin».</p>
               ${fila([['Spain', 'España'], ['stop', 'parar'], ['school', 'colegio']])}
               <p>Al final, las consonantes <b>se dicen</b>, no se comen. La <b>-s</b> del plural, tampoco:</p>
               ${fila([['bed', 'cama'], ['five', 'cinco'], ['book', 'libro'], ['books', 'libros']])}`,
      },
      {
        // 19-dic: la marca de la sílaba no sale hasta aquí (las páginas de antes van sin-tonica)
        explicaTonica: true,
        titulo: 'La sílaba fuerte y las palabras flojas',
        html: `<p>No hay tildes: hay que <b>oír</b> dónde va la fuerza. El resto se dice muy flojo.</p>
               <p class="jg-ojo">💡 Desde ahora, la sílaba fuerte irá en <b>negrita</b> y con un corchete: <span class="tonica" translate="no">tea</span><span translate="no">cher</span>.</p>
               ${fila([['teacher', 'profesor/a'], ['computer', 'ordenador'], ['banana', 'plátano']])}
               <p>Las palabras pequeñas (<b translate="no">a, the, to, of</b>) pasan <b>rápido y flojito</b>:</p>
               ${fila([['a cup of tea', 'una taza de té'], ['go to the shop', 'ir a la tienda']])}`,
      },
    ],
  },

  // a01 «Hello! I'm…»: saludar, dar las gracias, presentarse, de dónde eres. 7 juegos + conversación.
  // Nombres de ejemplo: Lucy, Tom, Anna.
  a01: {
    mezcla: 'Todo junto', mezclaEs: 'All of it',
    juegos: { aprender: 1, practicar: 0 },
    practicas: true,
    nodos: [
      { titulo: 'Saludar y dar las gracias', es: 'Hello and thank you', icono: '👋', niveles: [0, 1, 2] },
      { titulo: 'Decir quién eres', es: "I'm…", icono: '🙋', niveles: [3, 4] },
      { titulo: '¿Quién es? ¿De dónde?', es: 'Who is he? Where from?', icono: '🌍', niveles: [5, 6] },
    ],
    niveles: [
      {
        titulo: '¡Hola!', es: 'Hello!',
        nuevas: ['hello', 'hi', 'goodbye', 'good morning'],
        gram: `<b translate="no">Hello!</b> vale siempre; <b translate="no">Hi!</b>, con amigos y gente conocida.<br>
               <b translate="no">Good morning</b> es «buenos días», y se dice hasta las doce.<br>
               <b translate="no">Goodbye</b> = adiós.`,
        gramDe: ['hello', 'hi', 'good morning'],
        frases: [
          "Hello!|¡Hola!",
          "Hi!|¡Hola! (a un amigo)",
          "Goodbye!|¡Adiós!",
          "Good_morning!|¡Buenos días!",
          "Hello, good_morning!|¡Hola, buenos días!",
          "Hi! Goodbye!|¡Hola! ¡Adiós!",
        ],
        dialogos: [[3, 3, [2, 1]], [0, 0, [2, 3]]],
        trampas: [[3, "Morning good!|¡Buenos días!"], [2, "Bye good!|¡Adiós!"]],
        preguntas: [
          [3, '¿Qué hora del día es, más o menos?', 'Por la mañana', 'Por la noche'],
          [2, '¿Qué hace esta persona?', 'Se despide', 'Saluda'],
        ],
      },
      {
        titulo: '¡Gracias!', es: 'Thank you!',
        nuevas: ['thank you', 'please', 'sorry', "you're welcome"],
        gram: `Si te dicen <b translate="no">thank you</b>, contesta <b translate="no">you're welcome</b> (de nada).<br>
               <b translate="no">please</b> suele ir al final. Los británicos dicen <b>please</b> y <b>sorry</b> a todas horas: mucho más que nosotros.`,
        gramDe: ['thank you', "you're welcome", 'please'],
        frases: [
          "Thank_you!|¡Gracias!",
          "You're_welcome!|¡De nada!",
          "Please.|Por favor.",
          "Sorry!|¡Perdón!",
          "Thank_you, goodbye!|¡Gracias, adiós!",
          "Hello! Sorry!|¡Hola! ¡Perdón!",
        ],
        dialogos: [[0, 1], [4, 1]],
        trampas: [[1, "Welcome you're!|¡De nada!"], [0, "You thank!|¡Gracias!"]],
        preguntas: [
          [3, '¿Qué hace esta persona?', 'Pide perdón', 'Da las gracias'],
          [0, '¿Qué hace esta persona?', 'Da las gracias', 'Pide perdón'],
        ],
      },
      {
        titulo: '¡Hasta luego!', es: 'See you!',
        nuevas: ['good afternoon', 'good evening', 'good night', 'see you', 'ok'],
        gram: `Para saludar: <b translate="no">Good afternoon</b> (por la tarde) y <b translate="no">good evening</b> (al anochecer).<br>
               ⚠️ <b translate="no">Good night</b> es solo para <b>despedirte</b> por la noche, no para llegar.<br>
               <b translate="no">See you!</b> = ¡hasta luego! <b translate="no">OK</b> = vale.`,
        gramDe: ['good evening', 'good night', 'see you', 'ok'],
        frases: [
          "Good_afternoon!|¡Buenas tardes!",
          "Good_evening!|¡Buenas noches! (al llegar)",
          "Good_night!|¡Buenas noches! (al despedirte)",
          "See_you!|¡Hasta luego!",
          "OK, see_you!|Vale, ¡hasta luego!",
          "Good_night, see_you!|¡Buenas noches, hasta luego!",
          "OK, thank_you.|Vale, gracias.",
        ],
        dialogos: [
          [3, 4, ["Hello!|¡Hola!", "You're_welcome!|¡De nada!"]],
          [2, 5, ["Good_morning!|¡Buenos días!", "Sorry!|¡Perdón!"]],
        ],
        trampas: [[2, "Night good!|¡Buenas noches! (al despedirte)"], [3, "You see!|¡Hasta luego!"]],
        preguntas: [
          [2, '¿Qué hora del día es?', 'Por la noche', 'Por la mañana'],
          [0, '¿Qué hora del día es?', 'Por la tarde', 'Por la mañana'],
        ],
      },
      {
        // 21-dic: el trío entero aquí — I am / you are / he is
        titulo: 'Yo, tú, él', es: 'I, you, he',
        nuevas: ['i', "i'm", 'you', 'are', 'he', 'is', 'and'],
        gram: `<b translate="no">I</b> = yo, siempre con <b>mayúscula</b>. <b translate="no">I'm</b> = I am = soy.<br>
               ⚠️ En castellano decimos «soy Lucy»; en inglés <b>hay que poner siempre quién</b>: <b translate="no">I'm Lucy</b>.<br>
               <b translate="no">you are</b> = tú eres, <b translate="no">he is</b> = él es. Para devolver la pregunta: <b translate="no">And you?</b>`,
        gramDe: ['i', "i'm", 'you', 'are', 'he', 'is'],
        frases: [
          "I'm Lucy.|Soy Lucy.",
          "I'm Tom.|Soy Tom.",
          "You are Tom.|Tú eres Tom.",
          "And you?|¿Y tú?",
          "I'm Tom. And you?|Soy Tom. ¿Y tú?",
          "Hello! I'm Anna.|¡Hola! Soy Anna.",
          "He is Tom.|Él es Tom.",
          "I'm Anna. He is Tom.|Soy Anna. Él es Tom.",
          "You are Lucy. He is Tom.|Tú eres Lucy. Él es Tom.",
        ],
        dialogos: [[4, 0, [2, 3]]],
        trampas: [[0, "Lucy I'm.|Soy Lucy."], [2, "Tom you are.|Tú eres Tom."], [6, "He Tom is.|Él es Tom."]],
        preguntas: [
          [1, '¿Quién habla?', 'Tom', 'Lucy'],
          [5, '¿Quién habla?', 'Anna', 'Tom'],
          [6, '¿De quién se habla?', 'Tom', 'Anna'],
        ],
      },
      {
        titulo: '¿Cómo te llamas?', es: "What's your name?",
        nuevas: ["what's", 'your', 'name', 'my'],
        gram: `Para preguntar el nombre: <b translate="no">What's your name?</b> — <b translate="no">My name is Lucy.</b><br>
               <b translate="no">my</b> = mi, <b translate="no">your</b> = tu. <b translate="no">what's</b> = what is.`,
        gramDe: ["what's", 'my', 'your'],
        frases: [
          "What's your name?|¿Cómo te llamas?",
          "My name is Lucy.|Me llamo Lucy.",
          "Your name is Tom.|Te llamas Tom.",
          "Is your name Anna?|¿Te llamas Anna?",
          "Hello, my name is Anna.|Hola, me llamo Anna.",
        ],
        dialogos: [[0, 1, [2, 3]]],
        trampas: [[1, "Name my is Lucy.|Me llamo Lucy."], [0, "What's name your?|¿Cómo te llamas?"]],
        preguntas: [
          [1, '¿Cómo se llama?', 'Lucy', 'Anna'],
          [0, '¿Qué quiere saber esta persona?', 'Tu nombre', 'De dónde eres'],
        ],
      },
      {
        titulo: 'Ella', es: 'She',
        nuevas: ['she', 'yes', 'nice to meet you', 'too'],
        gram: `<b translate="no">she</b> = ella, y lleva <b translate="no">is</b>, igual que <b translate="no">he</b>: <b translate="no">She is Lucy.</b><br>
               Al conocer a alguien: <b translate="no">Nice to meet you!</b> Y te contestan: <b translate="no">Nice to meet you too!</b>`,
        gramDe: ['she', 'nice to meet you', 'too'],
        frases: [
          "He is Tom.|Él es Tom.",
          "She is Lucy.|Ella es Lucy.",
          "Is she Anna?|¿Ella es Anna?",
          "Yes, she is Anna.|Sí, ella es Anna.",
          "Nice_to_meet_you!|¡Encantado/a de conocerte!",
          "Nice_to_meet_you too!|¡Igualmente, encantado/a!",
          "I'm Lucy and he is Tom.|Soy Lucy y él es Tom.",
        ],
        dialogos: [[2, 3, ["And you?|¿Y tú?", "You're_welcome!|¡De nada!"]], [4, 5, ["Goodbye!|¡Adiós!", "Sorry!|¡Perdón!"]]],
        trampas: [[1, "She Lucy is.|Ella es Lucy."], [0, "Is Tom he.|Él es Tom."]],
        preguntas: [
          [0, '¿De quién se habla?', 'De un chico', 'De una chica'],
          [1, '¿De quién se habla?', 'De una chica', 'De un chico'],
        ],
      },
      {
        titulo: '¿De dónde eres?', es: 'Where are you from?',
        nuevas: ['where', 'from', 'spain', 'england'],
        gram: `<b translate="no">Where are you from?</b> = ¿de dónde eres? — <b translate="no">I'm from Spain.</b><br>
               Los países, con <b>mayúscula</b>, como en castellano.<br>
               ⚠️ El <b translate="no">from</b> se queda <b>al final</b>, y primero <b translate="no">are</b>: ❌ <span translate="no">From where you are?</span>`,
        gramDe: ['where', 'from', 'spain', 'england'],
        frases: [
          "Where are you from?|¿De dónde eres?",
          "I'm from Spain.|Soy de España.",
          "I'm from England.|Soy de Inglaterra.",
          "She is from Spain.|Ella es de España.",
          "He is from England.|Él es de Inglaterra.",
          "I'm from Spain too.|Yo también soy de España.",
        ],
        dialogos: [[0, 1, ["Nice_to_meet_you!|¡Encantado/a de conocerte!", "My name is Lucy.|Me llamo Lucy."]], [0, 2, ["Yes!|¡Sí!", "And you?|¿Y tú?"]]],
        trampas: [[1, "From I'm Spain.|Soy de España."], [0, "Where you are from?|¿De dónde eres?"]],
        preguntas: [
          [2, '¿De dónde es esta persona?', 'De Inglaterra', 'De España'],
          [3, '¿De dónde es ella?', 'De España', 'De Inglaterra'],
        ],
      },
    ],
    // 🎬 la conversación entera, al final del bloque
    conversacion: {
      titulo: 'Un compañero nuevo', es: 'A new classmate', escena: '🏫',
      objetivo: 'Conoce a un compañero nuevo en la clase de inglés.',
      personajes: { p: { nombre: 'Tom', cara: '👦' } },
      pasos: [
        { narra: 'Hoy es tu primer día de clase de inglés. Un chico se sienta a tu lado.' },
        { quien: 'p', dice: "Hi! Good_morning!|¡Hola! ¡Buenos días!" },
        { yo: "Hello, good_morning!|¡Hola, buenos días!", malas: ["Good_night!|¡Buenas noches! (al despedirte)", "You're_welcome!|¡De nada!"] },
        { quien: 'p', dice: "I'm Tom. What's your name?|Soy Tom. ¿Cómo te llamas?" },
        { yo: "My name is Nora.|Me llamo Nora.", monta: true },
        { quien: 'p', dice: "Hello, Nora! Where are you from?|¡Hola, Nora! ¿De dónde eres?" },
        { yo: "I'm from Spain. And you?|Soy de España. ¿Y tú?", malas: ["I'm Tom. And you?|Soy Tom. ¿Y tú?", "See_you!|¡Hasta luego!"] },
        { quien: 'p', dice: "I'm from England. Nice_to_meet_you!|Soy de Inglaterra. ¡Encantado de conocerte!" },
        { yo: "Nice_to_meet_you too!|¡Igualmente, encantado/a!", malas: ["Sorry!|¡Perdón!", "Please.|Por favor."] },
        { narra: 'Se acaba la clase.', escena: '🔔' },
        { quien: 'p', dice: "Goodbye, Nora! See_you!|¡Adiós, Nora! ¡Hasta luego!" },
        { yo: "See_you, Tom!|¡Hasta luego, Tom!", monta: true },
      ],
    },
  },
};
