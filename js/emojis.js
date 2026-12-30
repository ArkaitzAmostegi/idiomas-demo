// ============================================================
//  EMOJIS: el dibujo de cada palabra concreta (ejercicio «Elige el dibujo» y la bola de la pregunta)
//  La clave es la palabra como la guarda el curso (Lengua.norm): «a book», «an apple», «water».
//  Solo dibujos SEGUROS (que no se confunden con otra palabra del curso).
// ============================================================

const EMOJIS = {
  // clase y cosas
  'a book': '📕', 'a pen': '🖊️', 'a pencil': '✏️', 'a ruler': '📏', 'a bag': '👜', 'a chair': '🪑', 'a notebook': '📓',
  'a door': '🚪', 'a window': '🪟', 'a teacher': '🧑‍🏫', 'a computer': '🖥️', 'a key': '🔑', 'a phone': '☎️',
  'a wallet': '👛', 'an umbrella': '☂️', 'a watch': '⌚', 'glasses': '👓', 'a camera': '📷', 'a bottle': '🍾',
  'a ticket': '🎫', 'a passport': '🛂', 'a newspaper': '📰', 'a laptop': '💻', 'money': '💰', 'a mobile': '📱',
  'a house': '🏠', 'a car': '🚗', 'a clock': '🕰️', 'a photo': '🖼️',
  // ropa
  'a t-shirt': '👕', 'a shirt': '👔', 'trousers': '👖', 'jeans': '👖', 'a dress': '👗', 'a coat': '🧥', 'shoes': '👞',
  'trainers': '👟', 'socks': '🧦', 'a hat': '🎩', 'a scarf': '🧣', 'a skirt': '👗',
  // familia y gente
  'a baby': '👶', 'a boy': '👦', 'a girl': '👧', 'a man': '👨', 'a woman': '👩', 'a family': '👨‍👩‍👧',
  'a grandmother': '👵', 'a grandfather': '👴', 'a beard': '🧔',
  // sentimientos
  'happy': '😊', 'sad': '😢', 'tired': '😴', 'angry': '😠', 'ill': '🤒', 'hungry': '🤤', 'excited': '🤩', 'worried': '😟',
  // animales
  'a cat': '🐱', 'a dog': '🐶', 'a bird': '🐦', 'a fish': '🐟', 'a horse': '🐴', 'a cow': '🐄', 'a pig': '🐷',
  'a sheep': '🐑', 'a chicken': '🐔', 'a rabbit': '🐰', 'a mouse': '🐭', 'a lion': '🦁', 'an elephant': '🐘',
  'a monkey': '🐒', 'a panda': '🐼', 'a duck': '🦆',
  // tiempo y calendario
  'sunny': '☀️', 'cloudy': '☁️', 'windy': '🌬️', 'foggy': '🌫️', "it's raining": '🌧️', "it's snowing": '🌨️', 'snow': '❄️',
  'the sun': '☀️', 'spring': '🌸', 'summer': '🏖️', 'autumn': '🍂', 'winter': '⛄', 'a birthday': '🎂', 'a party': '🎉',
  // tiempo libre
  'music': '🎵', 'a film': '🎬', 'football': '⚽', 'tennis': '🎾', 'basketball': '🏀', 'table tennis': '🏓',
  'the guitar': '🎸', 'play the piano': '🎹', 'swimming': '🏊', 'dancing': '💃', 'singing': '🎤', 'shopping': '🛍️',
  'reading': '📖', 'cooking': '🍳', 'ride a bike': '🚴', 'a game': '🎮', 'the cinema': '🎦',
  // comida y bebida
  'bread': '🍞', 'rice': '🍚', 'meat': '🥩', 'fish and chips': '🐟', 'an egg': '🥚', 'cheese': '🧀', 'butter': '🧈',
  'pasta': '🍝', 'soup': '🍲', 'a sandwich': '🥪', 'noodles': '🍜', 'an omelette': '🍳', 'chocolate': '🍫', 'salt': '🧂',
  'a biscuit': '🍪', 'an apple': '🍎', 'a banana': '🍌', 'an orange': '🍊', 'a lemon': '🍋', 'grapes': '🍇',
  'a strawberry': '🍓', 'a pear': '🍐', 'a watermelon': '🍉', 'a potato': '🥔', 'a tomato': '🍅', 'a carrot': '🥕',
  'an onion': '🧅', 'salad': '🥗', 'a mushroom': '🍄', 'tea': '🍵', 'coffee': '☕', 'milk': '🥛', 'water': '💧',
  'juice': '🧃', 'a cake': '🍰', 'ice': '🧊',
  // ciudad y transporte
  'a bank': '🏦', 'a post office': '🏤', 'a station': '🚉', 'a hospital': '🏥', 'a restaurant': '🍽️', 'a hotel': '🏨',
  'a museum': '🏛️', 'a church': '⛪', 'a bridge': '🌉', 'a map': '🗺️', 'a train': '🚆', 'a taxi': '🚕', 'a bike': '🚲',
  'a plane': '✈️', 'a boat': '⛵', 'a bus': '🚌', 'the underground': '🚇', 'an airport': '🛫', 'a school': '🏫',
  'a supermarket': '🛒', 'a shop': '🏪', 'a park': '🌳',
  // casa
  'a bed': '🛏️', 'a sofa': '🛋️', 'a mirror': '🪞', 'a shower': '🚿', 'a bath': '🛁', 'a plant': '🪴', 'a tv': '📺',
  'a kitchen': '🍳', 'a garden': '🏡', 'stairs': '🪜', 'a lift': '🛗', 'a lamp': '💡',
  // trabajo
  'a doctor': '🧑‍⚕️', 'a nurse': '👩‍⚕️', 'a cook': '🧑‍🍳', 'a police officer': '👮', 'a farmer': '🧑‍🌾', 'a meeting': '👥',
  // cuerpo y salud
  'an eye': '👁️', 'an ear': '👂', 'a nose': '👃', 'a mouth': '👄', 'teeth': '🦷', 'a hand': '✋', 'a leg': '🦵',
  'a foot': '🦶', 'an arm': '💪', 'medicine': '💊', 'a headache': '🤕', 'a cold': '🤧',
  // planes
  'a beach': '🏖️', 'the sea': '🌊', 'a mountain': '⛰️', 'a present': '🎁',
  // 15-dic: A2-B2
  'a wedding': '💒', 'a souvenir': '🗿', 'a tourist': '📸', 'an accident': '💥', 'a skyscraper': '🏙️', 'a village': '🏘️',
  'a farm': '🚜', 'a field': '🌾', 'an actor': '🎭', 'an actress': '🎭', 'a comedy': '😂', 'a horror film': '👻',
  'a robot': '🤖', 'fireworks': '🎆', 'a balloon': '🎈', 'a costume': '🦸', 'a carnival': '🎊', 'a candle': '🕯️', 'a Christmas card': '💌',
  'a seatbelt': '🚗', 'a sign': '🪧', 'the gym': '🏋️', 'sweets': '🍬', 'fast food': '🍔', 'a credit card': '💳',
  'a suitcase': '🧳', 'a backpack': '🎒', 'a flight': '✈️', 'a boarding pass': '🎫', 'a towel': '🛁', 'a pillow': '🛏️',
  'an oven': '♨️', 'a pan': '🍳', 'a knife': '🔪', 'a spoon': '🥄', 'a fork': '🍴', 'a plate': '🍽️', 'flour': '🌾',
  'a dessert': '🍰', 'a steak': '🥩', 'a dishwasher': '🍽️', 'a washing machine': '🧺', 'iron': '👔',
  'a charger': '🔌', 'a screen': '🖥️', 'an app': '📱', 'a video call': '📹', 'a forest': '🌲', 'a lake': '🏞️',
  'an island': '🏝️', 'a hill': '⛰️', 'a desert': '🏜️', 'a waterfall': '💦', 'a bear': '🐻', 'a wolf': '🐺',
  'a tree': '🌳', 'a flower': '🌸', 'go camping': '🏕️', 'a stadium': '🏟️', 'the Olympics': '🥇', 'a champion': '🏆',
  'a prize': '🏅', 'a toy': '🧸', 'a cartoon': '📺', 'a playground': '🛝', 'plastic': '🧴', 'solar panels': '☀️',
  'a bin': '🗑️', 'a castle': '🏰', 'a palace': '🏯', 'a statue': '🗽', 'a tower': '🗼', 'a newspaper': '📰',
  'a selfie': '🤳', 'a yacht': '🛥️', 'a mansion': '🏛️', 'the lottery': '🎰', 'an ambulance': '🚑', 'a plaster': '🩹',
  'a bruise': '🤕', 'a nightmare': '😱', 'a nap': '😴', 'a thief': '🦹', 'a prison': '🔒', 'a ghost': '👻', 'a UFO': '🛸',
  'a drone': '🚁', 'a hairdresser': '💇', 'a barber': '💈', 'a plumber': '🔧', 'a mechanic': '🔩', 'an electrician': '💡',
  'a gallery': '🖼️', 'a musical': '🎶', 'a sculpture': '🗿', 'a helmet': '⛑️', 'a mortgage': '🏠', 'a footprint': '👣',
  'a detective': '🕵️', 'a shadow': '👤', 'a fairy tale': '🧚',
};
window.DIBUJOS = {};
