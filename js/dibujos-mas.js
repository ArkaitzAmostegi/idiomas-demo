// =====================================================================================
//  22-dic: punto 6 del castellano, copiado al inglés. «para algunas palabras se pueden usar
//  dos emoticonos… Incluso para frases cortas», «no hace falta dibujar todas, solo las que sean claras».
//   · DOS   → palabras que UN emoji no dice y DOS sí (1️⃣2️⃣ doce, 📅1️⃣ lunes, 🗓️1️⃣ enero).
//             Se suman a EMOJIS solo si la palabra aún no tiene dibujo.
//   · FRASES_DIBUJO → la frase CORTA (4 palabras como mucho, juego.js FRASE_CORTA) dibujada entera.
//             La clave es la frase EXACTA como está en el curso.
// =====================================================================================
(() => {
  const DOS = {
    // números: las cifras, como se escriben
    'eleven': '1️⃣1️⃣', 'twelve': '1️⃣2️⃣', 'thirteen': '1️⃣3️⃣', 'fourteen': '1️⃣4️⃣', 'fifteen': '1️⃣5️⃣', 'sixteen': '1️⃣6️⃣',
    'seventeen': '1️⃣7️⃣', 'eighteen': '1️⃣8️⃣', 'nineteen': '1️⃣9️⃣', 'twenty': '2️⃣0️⃣', 'twenty-one': '2️⃣1️⃣', 'twenty-five': '2️⃣5️⃣',
    'thirty': '3️⃣0️⃣', 'forty': '4️⃣0️⃣', 'fifty': '5️⃣0️⃣', 'sixty': '6️⃣0️⃣', 'seventy': '7️⃣0️⃣', 'eighty': '8️⃣0️⃣', 'ninety': '9️⃣0️⃣',
    // la semana: 📅 + su número, como en chino (1 = lunes); el domingo, 7
    'monday': '📅1️⃣', 'tuesday': '📅2️⃣', 'wednesday': '📅3️⃣', 'thursday': '📅4️⃣', 'friday': '📅5️⃣', 'saturday': '📅6️⃣', 'sunday': '📅7️⃣',
    // los meses: 🗓️ + su número, como en chino 
    'january': '🗓️1️⃣', 'february': '🗓️2️⃣', 'march': '🗓️3️⃣', 'april': '🗓️4️⃣', 'may': '🗓️5️⃣', 'june': '🗓️6️⃣', 'july': '🗓️7️⃣',
    'august': '🗓️8️⃣', 'september': '🗓️9️⃣', 'october': '🗓️🔟', 'november': '🗓️1️⃣1️⃣', 'december': '🗓️1️⃣2️⃣',
    // cosas que un solo emoji no dice
    'fish and chips': '🐟🍟', 'orange juice': '🍊🥤',
  };
  if (typeof EMOJIS !== 'undefined') Object.entries(DOS).forEach(([k, e]) => { if (!EMOJIS[k] && !(window.DIBUJOS || {})[k]) EMOJIS[k] = e; });

  window.FRASES_DIBUJO = {
    // saludos
    'Hello, good morning!': '👋🌅', 'Hi! Goodbye!': '👋👋', 'Thank you, goodbye!': '🙏👋',
    // de dónde (sin banderas: en Windows salen como letras, «GB»)
    "I'm from Spain.": '🙋💃', "I'm from England.": '🙋💂', 'She is from Spain.': '👩💃', 'He is from England.': '👨💂',
    "I'm Spanish.": '🙋💃', "We're from China.": '👫🐼', "They're British.": '👫💂',
    // números y edades
    'One, two, three!': '1️⃣2️⃣3️⃣', "It's number seven.": '7️⃣', 'My number is eight.': '🙋8️⃣', 'How many? — Twelve.': '❓1️⃣2️⃣',
    "She's thirty.": '👩3️⃣0️⃣🎂', "He's forty years old.": '👨4️⃣0️⃣🎂', "I'm twenty-five.": '🙋2️⃣5️⃣🎂',
    "It's my birthday!": '🙋🎂🎉', "He's young, he's twenty-one.": '👦2️⃣1️⃣🎂',
    // clase y cosas
    "It's a pen.": '🖊️', "It's a book.": '📕', 'This is my bag.': '👜🙋', 'Is this your pencil?': '✏️❓', 'Slowly, please.': '🐢🙏',
    'Close the door, please.': '🚪🔒🙏', 'Sit down, please.': '🪑🙏', "I don't understand.": '🤷‍♀️❓',
    "What's your phone number?": '☎️🔢❓', "What's your email address?": '📧❓', 'Two tickets, please.': '🎫🎫🙏',
    'These are my keys.': '🔑🔑🙋', 'Is this your umbrella?': '☂️❓', 'Are those your glasses?': '👓❓', 'My wallet is empty!': '👛🚫💰',
    'My bag is black.': '👜⚫', 'My umbrella is purple.': '☂️💜', 'This phone is new.': '☎️✨', "It's a small camera.": '📷🤏',
    'This book is cheap.': '📕🏷️🪙', "It's a big house.": '🏠🏠🏠', 'My trousers are black.': '👖⚫', 'Are those your trainers?': '👟❓',
    // familia, cómo estoy
    "She's got two daughters.": '👩👧👧', 'Have you got children?': '👧👦❓', "He's tall and strong.": '🧍‍♂️📏💪',
    "I'm hungry.": '😋🍽️', "I'm very tired.": '😩💤', "I'm hungry and thirsty.": '😋🍽️💧', "I'm so excited!": '🤩🎉', 'Smile, please!': '😄📸',
    // animales
    "I've got a cat.": '🙋🐱', 'I like animals.': '🐶🐱❤️', 'These birds are yellow.': '🐦🐦💛', 'Look! A monkey!': '👀🐒',
    // horas y días
    'What time is it?': '🕐❓', "It's three o'clock.": '🕒', "It's half past seven.": '🕢', "Sorry, I'm late!": '⏰🏃🙏',
    'Today is Monday.': '📅1️⃣', 'See you on Friday!': '👋📅5️⃣', 'Christmas is in December.': '🎄🗓️1️⃣2️⃣',
    // aficiones
    'I like reading.': '📖❤️', 'He hates swimming.': '🏊😖', 'She loves dancing.': '💃❤️', "I don't like shopping.": '🛍️👎',
    'I love music!': '🎵❤️', "I can't dance.": '🚫💃', 'I can swim.': '🏊👍', 'He never cooks.': '🚫👨‍🍳', 'The ball is red.': '⚽🔴',
    // el tiempo
    "It's sunny and warm.": '☀️😊', "It's raining again!": '🌧️☔', "It's hot in summer.": '🏖️🥵',
    // comida
    'I love Spanish food.': '🥘🍳❤️', "I don't eat meat.": '🚫🥩', 'I eat an apple every day.': '🍎📅', 'Do you like bananas?': '🍌❓',
    "I don't like onions.": '🧅👎', 'A tomato salad, please.': '🍅🥗🙏', 'Tea with milk, please.': '🍵🥛🙏',
    // compras y sitios
    "They're twenty pounds.": '2️⃣0️⃣💷', "What's the price?": '🏷️❓', "Sorry, we're closed.": '🏪🔒', 'Go across the bridge.': '🚶🌉',
    'Which platform? — Platform two.': '🚉❓2️⃣', 'The road is long.': '🛣️📏',
    // el cuerpo
    'Open your mouth.': '👄😮', 'My feet are cold.': '🦶🥶', 'Wash your hands, please.': '🧼🙌', 'I feel ill today.': '🤒',
    "She's got a temperature.": '👩🤒🌡️', "She's sleeping right now.": '👩💤', "We're studying English together.": '👫📖💂',
  };
  // 26-dic: «no quiero esas imágenes diferentes para la misma palabra». Las frases de arriba, con la IMAGEN de la palabra
  // que nombran (la misma que al enseñarla) y, detrás, los emoticonos que dicen lo demás: 'a cat+🙋'. La pone juego.js
  // (dibujoPalabras). Los números, las horas y los días no están: su palabra lleva ya el mismo emoticono que la frase
  window.FRASES_PALABRA = {
    'We\'re from China.': 'china+👫',
    'Hello, good morning!': 'hello+good morning', 'Hi! Goodbye!': 'hi+goodbye', 'Thank you, goodbye!': 'thank you+goodbye', 'I\'m hungry.': 'hungry',
    'I\'m very tired.': 'tired', 'I\'m hungry and thirsty.': 'hungry+thirsty', 'Sorry, I\'m late!': 'sorry+late', 'It\'s raining again!': 'it\'s raining',
    'It\'s sunny and warm.': 'sunny', 'I feel ill today.': 'ill', 'She\'s got a temperature.': 'a temperature', 'Sorry, we\'re closed.': 'closed',
    'I like reading.': 'reading+❤️', 'I can swim.': 'swim+👍', 'I can\'t dance.': 'dance+🚫', 'I\'m from England.': 'england+🙋',
    'He is from England.': 'england+👨', 'Slowly, please.': 'slowly+🙏', 'It\'s my birthday!': 'a birthday+🙋🎉', 'It\'s a pen.': 'a pen',
    'It\'s a book.': 'a book', 'This is my bag.': 'a bag+🙋', 'Is this your pencil?': 'a pencil+❓', 'Close the door, please.': 'a door+🔒🙏',
    'What\'s your phone number?': 'a phone+🔢❓', 'What\'s your email address?': 'an email+❓', 'Two tickets, please.': 'a ticket+2️⃣🙏',
    'These are my keys.': 'a key+🙋', 'Is this your umbrella?': 'an umbrella+❓', 'Are those your glasses?': 'glasses+❓',
    'Are those your trainers?': 'trainers+❓', 'Have you got children?': 'children+❓', 'My wallet is empty!': 'a wallet+🚫💰', 'My bag is black.': 'a bag+⚫',
    'My umbrella is purple.': 'an umbrella+💜', 'This phone is new.': 'a phone+✨', 'This book is cheap.': 'a book+🏷️🪙',
    'It\'s a big house.': 'a house+🏠🏠🏠', 'It\'s a small camera.': 'a camera+🤏', 'My trousers are black.': 'trousers+⚫', 'I\'ve got a cat.': 'a cat+🙋',
    'Look! A monkey!': 'a monkey+👀', 'These birds are yellow.': 'a bird+💛', 'He hates swimming.': 'swimming+👨👎', 'She loves dancing.': 'dancing+❤️',
    'I don\'t like shopping.': 'shopping+👎', 'I love music!': 'music+❤️', 'It\'s hot in summer.': 'summer+🥵', 'The ball is red.': 'a ball+🔴',
    'I don\'t eat meat.': 'meat+🚫', 'Do you like bananas?': 'a banana+❓', 'I don\'t like onions.': 'an onion+👎', 'A tomato salad, please.': 'salad+🍅🙏',
    'Tea with milk, please.': 'tea+milk+🙏', 'What\'s the price?': 'the price+❓', 'Go across the bridge.': 'a bridge+🚶', 'The road is long.': 'a road+📏',
    'Open your mouth.': 'a mouth+😮', 'My feet are cold.': 'a foot+🥶', 'Wash your hands, please.': 'a hand+🧼🙏', 'They\'re British.': 'british+👫',
    'He\'s young, he\'s twenty-one.': 'young+2️⃣1️⃣', 'Sit down, please.': 'sit down+🙏', 'I don\'t understand.': 'understand+🚫',
    'She\'s got two daughters.': 'a daughter+2️⃣', 'He\'s tall and strong.': 'tall+strong', 'Smile, please!': 'smile+📸',
    'I like animals.': 'an animal+❤️', 'Christmas is in December.': 'christmas+🗓️1️⃣2️⃣', 'He never cooks.': 'cook+👨🚫',
    'I eat an apple every day.': 'an apple+📅', 'Which platform? — Platform two.': 'a platform+2️⃣❓', 'She\'s sleeping right now.': 'sleeping+👩',
    'We\'re studying English together.': 'studying+👫💂', 'I\'m from Spain.': 'spain+🙋', 'She is from Spain.': 'spain+👩', 'I\'m Spanish.': 'spanish+🙋',
    'I\'m so excited!': 'excited+🎉',
  };
})();
