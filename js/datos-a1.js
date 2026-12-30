// ============================================================
//  TEMARIO A1 DE INGLÉS (británico) — 1/3: «Los sonidos» + unidades 1 a 4
//  14-dic-2026: el curso de castellano de Nora, copiado para el inglés.
//
//  Cada línea:   "inglés | castellano | acepta"
//    - inglés: tal cual se escribe. Los sustantivos CONTABLES llevan «a / an» («a book»,
//      «an apple»): en pantalla salen sueltos y de ahí sale el ejercicio «¿a o an?».
//      Los incontables y los plurales, sin artículo («water», «glasses»).
//    - castellano: el significado. ÚNICO en todo el curso (si dos palabras se traducen igual,
//      la nota entre paréntesis las separa).
//    - acepta (opcional): otras formas que puede escribir el reconocedor de voz (cifras).
//  union: las palabras que UNEN la frase (the, and, is, don't, can…). union-a1.js las mete al
//    final del tema y les pone su nota de gramática (GRAM_UNION_A1).
//  Comillas DOBLES siempre: «I'm», «don't» llevan apóstrofo.
//  Inglés británico: rubber, mobile, flat, trousers, chips, autumn, shop assistant…
// ============================================================

const CURSO = [
  {
    id: 's00', nivel: 1, cuenta: false, icono: '🎵', titulo: 'Los sonidos', es: 'Sounds',
    intro: `En inglés <b>no se lee como se escribe</b>: escucha siempre cada palabra. Fíjate en lo que más nos cuesta: la th, la v y la w, la r inglesa, las vocales cortas y largas, y las consonantes del final.`,
    palabras: ["think|pensar (th = la z de «zapato»)", "this|esto (th = la d de «nada»)", "very|muy (v: dientes en el labio, no es la b)", "west|oeste (w = «u» rápida, sin g)",
      "light|luz (la gh no suena)", "right|derecha (r inglesa, sin vibrar)", "ship|barco (i corta)", "sheep|oveja (i larga)"],
  },
  // ---------------------------------------------------------- UNIDAD 1: First steps
  {
    // escrito a mano en niveles.js (NIVELES_JUEGO.a01): 7 juegos + conversación
    id: 'a01', nivel: 1, icono: '👋', titulo: '¡Hola! Soy…', es: "Hello! I'm…",
    intro: `Saludar, despedirte y decir quién eres. Para saludar, <b>Hello!</b> o <b>Hi!</b> Y se usan muchísimo <b>please</b> «por favor» y <b>thank you</b> «gracias».
            <b>I'm…</b> = Soy… «Yo» es <b>I</b>, siempre con mayúscula.`,
    palabras: ["hello|hola", "goodbye|adiós", "good morning|buenos días", "good afternoon|buenas tardes",
      "thank you|gracias", "please|por favor", "sorry|lo siento", "you're welcome|de nada",
      "good evening|buenas noches (al llegar)", "good night|buenas noches (al despedirte)", "see you|hasta luego", "OK|vale",
      "I|yo", "I'm|yo soy", "you|tú", "are|eres / son",
      "what's|qué es", "my|mi", "your|tu", "name|nombre", "nice to meet you|encantado/a de conocerte",
      "he|él", "she|ella", "is|es / está", "yes|sí",
      "where|dónde", "from|de (origen)", "Spain|España", "England|Inglaterra", "hi|hola (informal)", "and|y", "too|también"],
    frases: ["Hello! I'm Lucy.|¡Hola! Soy Lucy.", "Good morning, Tom.|Buenos días, Tom.", "Thank you! — You're welcome.|¡Gracias! — De nada.",
      "What's your name?|¿Cómo te llamas?", "My name is Anna.|Me llamo Anna.", "Nice to meet you!|¡Encantado/a de conocerte!",
      "Where are you from?|¿De dónde eres?", "I'm from Spain.|Soy de España.", "He is from England.|Él es de Inglaterra.",
      "Goodbye! See you!|¡Adiós! ¡Hasta luego!", "Good night, Tom.|Buenas noches, Tom. (al despedirte)", "I'm Anna and he is Tom.|Yo soy Anna y él es Tom."],
  },
  {
    id: 'a02', nivel: 1, icono: '🔢', titulo: 'Los números del 0 al 20', es: 'Numbers 0-20',
    intro: `A contar. <b>thirteen</b> (13) y <b>thirty</b> (30) se parecen mucho: del 13 al 19, el <b>-teen</b> del final se dice <b>largo y fuerte</b>.
            El 0, en un número de teléfono, suele decirse <b>oh</b>.`,
    palabras: ["zero|cero|0", "one|uno|1", "two|dos|2", "three|tres|3", "four|cuatro|4", "five|cinco|5", "six|seis|6", "seven|siete|7",
      "eight|ocho|8", "nine|nueve|9", "ten|diez|10", "eleven|once|11", "twelve|doce|12", "thirteen|trece|13", "fourteen|catorce|14",
      "fifteen|quince|15", "sixteen|dieciséis|16", "seventeen|diecisiete|17", "eighteen|dieciocho|18", "nineteen|diecinueve|19", "twenty|veinte|20",
      "a number|número", "how many|cuántos"],
    union: ["it's|es (una cosa)"],
    frases: ["One, two, three!|¡Uno, dos, tres!", "It's number seven.|Es el número siete.", "My number is eight.|Mi número es el ocho.",
      "Four and five is nine.|Cuatro y cinco son nueve.", "Ten and ten is twenty.|Diez y diez son veinte.", "How many? — Twelve.|¿Cuántos? — Doce.",
      "Is it thirteen or fourteen?|¿Es el trece o el catorce?", "It's fifteen, not sixteen.|Es el quince, no el dieciséis.", "Your number is eleven.|Tu número es el once.",
      "Six, seven, eight, nine, ten!|¡Seis, siete, ocho, nueve, diez!"],
  },
  {
    id: 'a03', nivel: 1, icono: '✏️', titulo: 'En el aula', es: 'In the classroom',
    intro: `Con una cosa sola, delante va <b>a</b>: <b>a pen</b>. Si la palabra empieza con sonido de vocal (a e i o u), va <b>an</b>: <b>an English book</b>.
            Pregunta: <b>What's this?</b> «¿Qué es esto?» Respuesta: <b>It's a pen.</b> «Es un boli.»`,
    palabras: ["a book|libro", "a pen|boli", "a pencil|lápiz", "a rubber|goma (de borrar)", "a ruler|regla", "a bag|bolso / bolsa", "a desk|escritorio",
      "a chair|silla", "a notebook|cuaderno", "a dictionary|diccionario", "a door|puerta", "a window|ventana", "a board|pizarra",
      "a teacher|profesor/a", "a student|estudiante", "a classroom|aula", "a computer|ordenador"],
    union: ["no|no (de respuesta)", "where's|dónde está", "a|un / una", "an|un / una (ante vocal)", "the|el / la", "this|esto (cerca)", "it|él / ella (una cosa)", "isn't|no es", "in|en (dentro)", "on|en (encima)"],
    frases: ["What's this?|¿Qué es esto?", "It's a pen.|Es un boli.", "It's a book.|Es un libro.", "This is my bag.|Este es mi bolso.",
      "Is this your pencil?|¿Es este tu lápiz?", "Yes, it is.|Sí, lo es.", "No, it isn't.|No, no lo es.",
      "It isn't a pen, it's a pencil.|No es un boli, es un lápiz.", "The teacher is in the classroom.|El profesor está en el aula.",
      "My book is on the desk.|Mi libro está en el escritorio.", "Is it a rubber or a ruler?|¿Es una goma o una regla?",
      "The computer is on the teacher's desk.|El ordenador está en el escritorio del profesor.", "This is my notebook and this is my dictionary.|Este es mi cuaderno y este es mi diccionario.",
      "Where's my pen? — It's in your bag.|¿Dónde está mi boli? — Está en tu bolso.", "The pen is in the bag.|El boli está en el bolso."],
  },
  {
    id: 'a04', nivel: 1, icono: '🙋', titulo: 'Frases para clase', es: 'Classroom English',
    intro: `Las que más vas a usar: <b>I don't understand.</b> «No entiendo.» <b>Can you repeat that, please?</b> «¿Puedes repetir eso, por favor?»
            <b>How do you say … in English?</b> «¿Cómo se dice … en inglés?» Para pedir algo, empieza por el verbo: <b>Open your book.</b>`,
    palabras: ["English|inglés", "understand|entender", "repeat|repetir", "spell|deletrear", "mean|significar", "say|decir", "slowly|despacio",
      "again|otra vez", "open|abrir", "close|cerrar", "listen|escuchar", "read|leer", "write|escribir", "look|mirar", "a question|pregunta",
      "a word|palabra", "a page|página", "an answer|respuesta"],
    union: ["don't|no (delante del verbo)", "can|poder (saber hacer)", "how|cómo", "do|palabra para preguntar (tú)", "that|eso (lejos)", "what|qué", "with|con", "at|en (un punto)"],
    frases: ["I don't understand.|No entiendo.", "Can you repeat that, please?|¿Puedes repetir eso, por favor?", "Can you say that again?|¿Puedes decir eso otra vez?",
      "Slowly, please.|Despacio, por favor.", "How do you spell that?|¿Cómo se deletrea eso?", "What does this word mean?|¿Qué significa esta palabra?",
      "How do you say “libro” in English?|¿Cómo se dice «libro» en inglés?", "Open your book at page ten.|Abre el libro por la página diez.",
      "Close the door, please.|Cierra la puerta, por favor.", "Listen and repeat.|Escucha y repite.", "Read the question and write the answer.|Lee la pregunta y escribe la respuesta.",
      "Look at the board.|Mira la pizarra.", "Sorry, I don't understand this word.|Lo siento, no entiendo esta palabra.",
      "Can you spell your name, please?|¿Puedes deletrear tu nombre, por favor?", "Read the word and write it.|Lee la palabra y escríbela."],
  },
  // ---------------------------------------------------------- UNIDAD 2: People and places
];
