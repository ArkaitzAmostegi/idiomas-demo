// =====================================================================================
//  «ELIGE EL DIBUJO» CON IMÁGENES (24-dic-2026): cuáles valen para elegir y cuáles NO pueden salir juntas.
//  Una madre y una mamá, el pollo y la comida, el sol y el verano… con cuatro imágenes delante habría dos buenas.
//  ⚠️ Mirado palabra a palabra solo para los niveles de REVISADOS. Las imágenes de los demás salen en todo lo otro
//  (palabra nueva, preguntas, cuaderno), pero aquí siguen con sus emojis hasta que se añadan sus parecidas y su nivel.
// =====================================================================================
const PARECIDAS = (() => {
  const REVISADOS = [1, 2, 3, 4];   // 1 = A1, 2 = A2, 3 = B1, 4 = B2

  // Se elige entre COSAS: las que llevan artículo (a book), las que ya tenían su emoji seguro y estas, que no llevan ni uno ni otro.
  // Fuera quedan los verbos, los saludos y los contrarios: «eat» y «have lunch» son la misma niña comiendo.
  const SIN_ARTICULO = `spain, england, china, france, japan, london, madrid, barcelona, red, blue, green, yellow, black, white, orange,
    pink, purple, brown, grey, jeans, clothes, christmas, chicken, fish and chips, sugar, food, fruit, vegetables, feet, rain, cash,
    fireworks, sushi, flour, sweets, luggage, sauce, nuts, solar panels, wild animals, rock music, traffic, virtual reality, fast food, ingredients, plastic, paper`;

  // Ninguna con ninguna de las de su línea
  const GRUPOS = [
    // clase y cosas
    'a book, a dictionary, a page, reading', 'a notebook, a page, a form, a letter', 'a pen, a form', 'a mirror, a window',
    'a classroom, a board, a class, a teacher, a student, an exam, a school', 'a desk, a table, a classroom, an office',
    'a table, a café, a restaurant', 'a chair, a classroom, an office, a café, a restaurant',
    'a phone, a mobile', 'a computer, a laptop, an email, an office', 'a letter, an email, a post office',
    'a wallet, a purse, money, cash, a card, a cash machine', 'a pound, money, cash, the bill', 'a bag, a purse, shopping', 'a passport, a visa',
    'a ticket, a single ticket, a return ticket, a ticket office, a card', 'a receipt, the bill, a form, a letter', 'a watch, a clock',
    'a lamp, an idea', 'an idea, a book, a notebook, a page', 'a menu, a newspaper, a book, reading', 'a student, a notebook', 'an exam, a pen',
    'a grandfather, a book, reading', 'a photo, a holiday', 'a child, football, a game', 'a present, a box',
    'a present, christmas, a birthday', 'a photo, a beach, the sea, summer', 'a picture, a photo, a museum', 'a plan, a week, the weekend, a date',
    // ropa
    'trousers, jeans', 'a coat, a jacket', 'shoes, trainers, the price', 'a t-shirt, a shirt, a size', 'a scarf, a sore throat', 'a scarf, winter, snow',
    'a wardrobe, a shirt, a dress', 'a jumper, a shelf',
    // casa
    'a house, a home, an address', 'a flat, a building, a hotel, a balcony, a floor, the ground floor, a city', 'a bedroom, a bed',
    'a bathroom, a bath, a shower, a sink, a mirror', 'a kitchen, a cooker, a fridge, a sink, a cupboard, cooking, a cook',
    'a living room, a sofa, a tv, a carpet', 'a wardrobe, a cupboard, a bedroom', 'a garden, a park, a plant, spring, autumn',
    'a shelf, a bookshop, a library, a book', 'a shelf, a cupboard', 'a wall, a room', 'a living room, a flat, a picture', 'a picture, a sofa, a wall', 'a clock, a lamp',
    'a door, a lift, a post office', 'a duck, a bath', 'teeth, a bathroom', 'a glass, ice, a tablet', 'a house, a garden', 'a mother, a kitchen', 'christmas, a living room, a holiday', 'ill, a bed',
    // la calle y los viajes
    'a street, a road, a square, a town, a city, a corner', 'a town, a church', 'a bank, a museum, a university, a school, a library',
    'a shop, a supermarket, a market, shopping, a shop assistant, a customer, a bookshop, a receipt',
    "the chemist's, medicine, a tablet, a hospital", 'a hospital, a doctor, a nurse', 'a restaurant, a café, a waiter, a menu, a meal, a cook', 'a hotel, a receptionist',
    'a train, a station, a platform, the underground, a ticket office', 'a bus, a bus stop, a driver, london', 'a clock, london', 'a car, a taxi, a trip', 'a road, a trip, foggy',
    'a road, a car', 'a road, ride a bike', 'a road, a street, london', 'a street, shopping', 'a square, a market', 'a shop, a café, a restaurant', 'a park, a father',
    'a building, a corner, an office', 'a company, a hotel, the ground floor', 'an engineer, a bridge', 'a plane, the sky', 'a holiday, an airport', 'a boy, an airport',
    'foggy, a street, a town, sunny', 'a library, reading, a student', "the chemist's, a doctor, a shop assistant", 'a pound, the price', 'a receptionist, a key',
    'the bill, a waiter, a restaurant, a wallet', 'a building, an address, london', 'a building, a church, barcelona', 'a university, stairs', 'japan, a mountain', 'spain, a town', 'england, a house',
    'a boat, ship, the sea, a river, a bridge', 'a plane, an airport', 'a bike, ride a bike', 'a journey, a map, a trip, a holiday',
    'the uk, england, london, a language', 'spain, madrid, barcelona, a language', 'france, a language', 'the usa, a city',
    // el tiempo
    'a holiday, a beach, the sea, summer, sunny', 'the sun, sunny, the sky, summer, the weather', 'cloudy, the sky, the weather, foggy, a storm, rain', 'sunny, spring',
    "rain, it's raining, a storm, the weather, an umbrella", "snow, it's snowing, winter, the weather, a mountain", 'windy, autumn, a storm, the weather',
    'a storm, the sea', 'winter, ice', "sad, rain, it's raining",
    // comida
    'a cup, tea, coffee, a café', 'a glass, water, milk, juice, orange juice, a drink', 'a bottle, milk, medicine', 'juice, orange juice, an orange',
    'a chicken, chicken', 'chicken, meat, fish and chips', 'a tomato, salad', 'a strawberry, a cake', 'a drink, a café', 'butter, cheese', 'a mouse, cheese', 'white, milk', 'brown, chocolate', 'orange, an orange, orange juice, juice', 'tea, a sore throat',
    'a drink, a waiter', 'a biscuit, a grandmother', 'fish and chips, a fish, a lemon', 'water, swimming', 'pasta, noodles', 'sugar, salt', 'a cake, a piece of, a birthday, a party',
    // aficiones
    'football, a ball, a team, a leg', 'basketball, a ball, a team', 'a song, singing, music, a concert, dancing', 'a film, the cinema',
    'a party, dancing, a concert', 'the weekend, a family, a park, a trip',
    // trabajo
    'a boss, a manager, a businessman, a meeting, a colleague, an office, a company', 'a boss, a businessman, an accountant, a lawyer', 'an accountant, an office',
    'a team, a meeting, a manager', 'a meeting, a laptop', 'a manager, a teacher', 'a dentist, a doctor', 'a businessman, a city', 'a dentist, teeth, a toothache, a mouth',
    // cuerpo y cómo estoy
    'a hand, a finger, an arm', 'a foot, a leg, feet', 'a body, a back, a stomach, a stomach ache', 'a head, a face, a headache', 'a neck, a sore throat',
    'a cold, a cough, a sore throat, a temperature, ill, a headache', 'medicine, a tablet, a temperature, a cold', 'happy, excited', 'sad, worried, tired', 'sad, angry', 'worried, a clock', 'happy, a birthday, a dog, a pet', 'happy, a party, a present',
    'a nose, a finger', 'a neck, an animal', 'blue, white',
  ];

  // La primera con cada una de las demás: un gato es un animal, pero un gato y una vaca sí se distinguen
  const DENTRO = [
    'an animal: a cat, a dog, a bird, a fish, a horse, a cow, a pig, a sheep, a chicken, a rabbit, a mouse, a lion, an elephant, a monkey, a panda, a duck, a pet',
    'a pet: a cat, a dog, a rabbit, a fish, a bird, a mouse', 'a bird: a duck, a chicken',
    'a colour: red, blue, green, yellow, black, white, orange, pink, purple, brown, grey',
    'clothes: a t-shirt, a shirt, a jumper, trousers, jeans, a skirt, a dress, a coat, a jacket, a scarf, a hat, socks, shoes, a wardrobe, a size',
    'food: bread, rice, meat, chicken, fish and chips, an egg, cheese, butter, pasta, soup, a sandwich, noodles, an omelette, chocolate, a biscuit, a cake, a meal, fruit, vegetables, salad',
    'food: an apple, a banana, an orange, a lemon, grapes, a strawberry, a pear, a watermelon, a potato, a tomato, a carrot, an onion, a mushroom, a fridge, a market, a restaurant',
    'a meal: soup, an egg, bread, rice, meat, chicken, pasta, noodles, salad, an omelette, a sandwich, fish and chips, food', 'a ball: football, basketball, tennis, table tennis',
    'fruit: an apple, a banana, an orange, a lemon, grapes, a strawberry, a pear, a watermelon, a market',
    'vegetables: a potato, a tomato, a carrot, an onion, a mushroom, salad, a market',
    'a drink: tea, coffee, a cup, a bottle', 'water: a sink, a bath, a river, a bridge, a boat, the sea, a beach, a tablet', 'music: the guitar, play the piano',
    'a sport: football, basketball, tennis, table tennis, swimming, ride a bike, a ball, a team, trainers, a leg',
    'a desk: a student, an exam, a boss, a colleague, an accountant, tired',
    'a hobby: a picture, reading, swimming, cooking, dancing, singing, shopping, the guitar, play the piano, football, tennis, basketball, table tennis, ride a bike, a game, a camera, a song',
    'a season: spring, summer, autumn, winter, snow, a park', 'the weather: windy, snow, sunny',
    'a room: a bedroom, a living room, a kitchen, a bathroom, a classroom, an office, a window, a flat, a carpet, a floor',
    'a home: a garden, a flat, a living room', 'a house: a town', 'a wardrobe: a t-shirt, trousers, a skirt, jeans, a coat, a jacket',
    'a street: a bus stop, a building, a taxi', "a shop: the chemist's, a size, the price",
    'a journey: a train, a plane, an airport, a single ticket, a return ticket, a car', 'a trip: a train, a plane, an airport, a single ticket, a return ticket',
    'a plan: a board, a notebook, a wall',
    'a building: a bank, a school, a hospital, a church, a university, a company, a station, a post office, a supermarket, a house, a home, a town, a square',
    'a country: spain, england, china, france, japan, the uk, the usa',
    'a city: london, madrid, barcelona, a building', 'a face: a head, a beard, a nose, a mouth, an eye, teeth, an ear, happy, sad, angry',
    'a head: a beard, a nose, an ear, happy, sad, angry',
    'a job: a doctor, a nurse, an engineer, a cook, a driver, a police officer, a farmer, a lawyer, an accountant, a designer, a manager, a businessman, a waiter, a teacher',
    'a job: a receptionist, a shop assistant, a hairdresser, a dentist, a boss, a colleague',
  ];

  // Llevan artículo, pero no son una cosa que se pueda señalar («the same» son dos manzanas)
  const NO_VALEN = `the same, a piece of,
    the biggest, the tallest, the cheapest, the oldest, the best, the worst, the most beautiful, the most famous, the most popular, the fastest, the ending, the future, a good idea, a bad idea, a problem, a rule, a law, a mark, a degree,
    a career, a group, a brand, a receptionist at, a month's rent, a reservation for, a night, a view, an advert, a careful driver, an accident, a diet, a subject, an adventure, a foreign country, a reservation, a dish,
    an opinion, an advantage, a disadvantage, an option, a noise, the environment, a chance, an ambition, a goal, a challenge, a deadline, a task, a promotion, a pay rise, a project, a bad line, a symptom, a relief, a favour, a mistake,
    a complaint, an apology, a delay, the truth, a lie, a secret, a message, the one on the left, a person, a dream, a crime, an emergency, the press, a report, a comment, a follower, a link, a profile, a charity, a client, a day off,
    an allergy, an infection, a nap, a nightmare, a tool, an invention, a machine, a stranger, a roof, a story, once upon a time, a fire,
    an opportunity, a turning point, a different path, a mess, a decision, a suspect, a reason, a coincidence, a superstition, a sound, a prediction, a milestone, a phase, an expert, a repair, a quote, a piece of cake, a salary increase,
    a bonus, a qualification, an internship, a pension, a budget, the cost of living, a bargain, a compromise, a deal, a suggestion, a seller, a review, a performance, a community, the elderly, an area, a gap, a custom, an argument,
    a misunderstanding, an accent, a native speaker, the next step, a clue, a legend, a mystery, the ground, a device, a loan, a mortgage, a fairy tale, a show`;
  // Personas a secas: «a man» también es el cocinero, y el padre lleva barba. En las otras tres no sale nadie
  const GENTE = `a man, a woman, a boy, a girl, a baby, a child, children, parents, a family, a mother, a father, a mum, a dad, a son, a daughter,
    a brother, a sister, a husband, a wife, a grandmother, a grandfather, a cousin, an aunt, an uncle, a friend, a colleague, a customer, a boss, a body, a beard,
    a boyfriend, a girlfriend, a neighbour, a classmate, a flatmate, a guest, a tourist, an employee, an employer, a landlord, a tenant, a teenager, a couple, a fan, a champion, a player, a millionaire, a witness, an audience`;
  // Cómo está: una niña que sonríe también es «happy». Las otras tres, o son caras de estas o no sale nadie
  const ANIMO = 'happy, sad, tired, hungry, angry, ill, worried, excited';
  // Un color, solo entre colores: el coche también es rojo
  const COLORES = 'red, blue, green, yellow, black, white, orange, pink, purple, brown, grey';
  // La ropa, lejos de las personas: van todas vestidas. Y el cuerpo igual: todas tienen manos y nariz
  const ROPA = 'a t-shirt, a shirt, a jumper, trousers, jeans, a skirt, a dress, a coat, a jacket, shoes, trainers, socks, a hat, a scarf, clothes, glasses, a uniform, a costume';
  const CUERPO = 'a head, a face, an eye, an ear, a nose, a mouth, teeth, a neck, an arm, a hand, a finger, a leg, a foot, feet, a back, a stomach, a body, an ankle, a wrist';

  // A2, B1 y B2 (25-dic-2026): por campos. Dos palabras del mismo campo no salen juntas NUNCA, también con las del A1.
  // Se pierde alguna opción buena, pero no hay dos dibujos que valgan.
  const CAMPOS = [
    // gente
    `a boyfriend, a girlfriend, a couple, a wedding, a love story, a husband, a wife, a neighbour, a classmate, a flatmate, a guest, a friend, a teenager, a dinner party`,
    // campo y viajes a la naturaleza
    `a village, the countryside, a field, a farm, a farmer, a forest, a tree, a flower, a hill, a valley, a lake, an island, the coast, a waterfall, a desert, the top, a river, the sea,
     a beach, a mountain, a park, a garden, a plant, a resort, a foreign country, an adventure, a view, a playground, a pool, a footprint, a boat, a yacht, ship, summer, spring, a holiday, a bridge, solar panels`,
    `wild animals, an animal, a bear, a wolf, a lion, an elephant, a monkey, a panda, a dog, a cat, a spider, a desert, a forest`,
    // ciudad y edificios
    `the city centre, a skyscraper, a city, a building, a street, a road, a square, a town, a village, traffic, a sign, a parking fine, a car, a taxi, a bus, london, a driverless car, a seatbelt, a factory,
     a tower, a castle, a palace, a statue, a mansion, a house, a home, a church, a museum, a flat, a corner, a prison, a department store, a hotel, a landlord, a tenant, a roof, a brolly`,
    // cine, música y noticias
    `a comedy, a horror film, an action film, a love story, a series, an episode, a programme, the news, a director, an actor, an actress, a singer, a film, the cinema, a tv, a cartoon, a drama, a musical,
     a stage, an audience, a concert, a show, rock music, music, a song, a hobby, a podcast, an interview, a journalist, a president, the government, an election, a costume, a party, a job interview, a story, a fairy tale, a performance`,
    // fiestas
    `an invitation, a dinner party, a festival, fireworks, a christmas card, a carnival, a balloon, a costume, a candle, a party, a birthday, christmas, a cake, a card, a present, a letter, a box, a parcel, a voucher, a wedding, a guest, the lottery`,
    // tiendas y dinero
    `a sale, a discount, a changing room, a refund, a shop, shopping, a shop assistant, a customer, a receipt, the price, a department store, a voucher, a supermarket, a market, the bill, the electricity bill, a tip, a salary,
     a bank account, a credit card, a card, a key card, money, cash, a cash machine, a wallet, a purse, a bank, a pound, a millionaire, the lottery, a loan, a mortgage, a parking fine, a bag, a dress, a seller, a client`,
    // papeles y libros
    `a contract, a cv, a prescription, a timetable, a test, an exam, a recipe, a menu, a newspaper, an article, a headline, a tabloid, a guidebook, a book, a form, a letter, a page, a notebook, a dictionary, reading, a boarding pass,
     a ticket, a single ticket, a return ticket, a passport, a visa, a story, a fairy tale, a poem, evidence, paper, a map, a reservation, a diet, the electricity bill, a parking fine, a receipt, the bill, an invitation, a pen, an advert, a journalist, a mark, a report`,
    // viajes
    `a suitcase, a backpack, luggage, a bag, a tourist, a tour, a guide, a guidebook, a flight, a gate, a seat, a window seat, an aisle seat, a boarding pass, an airport, a plane, a trip, a journey, a holiday, a train, a station, a platform, a bus,
     a souvenir, a resort, a passport, a visa, a map, the sky, a drone, a ticket, a single ticket, a return ticket, an adventure, a foreign country`,
    // casa
    `a single room, a double room, a spare room, a bedroom, a bed, a pillow, a towel, a bathroom, a bath, a shower, a sink, a hotel, a receptionist, a key card, a key, a room, a living room, a flat, a home, a house, a sofa, a pool, a boiler, a flatmate, a tenant, a landlord, a nightmare`,
    `an oven, a pan, a pot, a knife, a spoon, a fork, a plate, a cooker, a kitchen, a dishwasher, a washing machine, a fridge, a dish, a chef, a cook, cooking, ingredients, flour, a recipe, a sink, a cupboard, a glass, a cup, a boiler`,
    `a starter, a main course, a dessert, a dish, a steak, sauce, meat, chicken, a meal, food, a cake, salad, soup, sushi, fast food, fish and chips, sweets, chocolate, a biscuit, nuts, ingredients, pasta, noodles, rice, an egg, an omelette, a sandwich,
     a restaurant, a waiter, a plate, a pan, a pot, a fish, a tip, vegetables, fruit, a diet, a dinner party, a menu, flour, sugar, bread, a market, a chef, a cook, a tomato, a spoon, a fork, a knife`,
    `the rubbish, a bin, plastic, paper, a bottle`,
    // trabajo y estudio
    `a job, a job interview, an employee, an employer, an office, a boss, a manager, a colleague, a client, a presentation, a meeting, a meeting room, a businessman, an accountant, a lawyer, a cv, a contract, a team, a company, a desk, a landlord, an interview, a computer, a laptop, a president, the government`,
    `a head teacher, a teacher, a subject, a test, a timetable, a classroom, a class, a classmate, a student, an exam, a school, a board, a desk, a uniform, a university, a library, a presentation, an advert`,
    // pantallas
    `a website, a password, an app, the battery, a screen, the internet, the wifi, a video call, a charger, a phone, a mobile, the telephone, a computer, a laptop, a tv, a selfie, a hashtag, an email, a camera, a photo, a device, a podcast`,
    `a robot, artificial intelligence, virtual reality, a drone, a device, a machine, an invention, a scientist, a toy, a game, a factory, a driverless car, a computer`,
    // salud
    `the gp, a doctor, a nurse, a dentist, a hospital, an ambulance, an injection, a pill, a tablet, medicine, the chemist's, a check-up, a rash, a runny nose, an operation, a plaster, a bruise, an ankle, a wrist, a prescription, a scientist,
     a cold, a cough, a sore throat, a temperature, a headache, a stomach ache, a toothache, a foot, feet, a leg, a hand, an arm, a finger, a nose, a back, a body, ill, an emergency`,
    // policía y miedo
    `a police officer, a thief, a burglar, a criminal, a witness, a prison, a court, a pickpocket, a detective, a lawyer, a castle, evidence, a footprint, a stranger, a parking fine, a wallet, a suspect, a crime`,
    `a ghost, a ufo, a shadow, a spider, a castle, a horror film, a costume, the planet, the world, the sky, a rabbit, an animal`,
    // oficios y averías
    `a barber, a hairdresser, a beard, a mirror, a mechanic, a plumber, an electrician, a pipe, a boiler, a tool, a machine, an engineer, a designer, a factory, a sink, a bathroom, a car, a driver, a roof, a bottle, water, a washing machine, a helmet`,
    // arte
    `a painting, a picture, an exhibition, a gallery, an artist, a sculpture, a masterpiece, a statue, a museum, a photo, a palace, a colour, a wall, a hobby, a sofa`,
    // deporte
    `a match, a player, a race, a champion, a prize, a fan, a stadium, a draw, the olympics, a coach, a team, football, a ball, basketball, tennis, table tennis, the gym, a sport, swimming, ride a bike, a bike, a helmet, trainers, a game, a yacht, a pool, a scarf, a hat, a target`,
    // sueltas
    `a brolly, an umbrella, rain, it's raining, a storm, the weather`, `a candle, a lamp, an idea`, `a toy, a child, a baby, a ball, a box, football, a birthday, a playground, a present`, `a parcel, a post office, a box, a present, a driver`,
    `a helmet, a bike, ride a bike, a road, a police officer, a hat`, `a chef, a kitchen, a restaurant, a waiter, a hat`, `a robot, a job`, `a towel, a pool, a beach, swimming`, `food`,
    `a chef, a scientist, a singer, a detective, a barber, a mechanic, a plumber, an electrician, a journalist, a coach, a guide, an artist, an actor, an actress, a director, a head teacher, the gp, a job, an engineer, a designer, a president, a boss`,
    `a uniform, a police officer, a nurse, a driver, a student, a cook, a chef, a waiter`, `the ground, a garden, a plant, a field`, `a mansion, a millionaire, a pool, a yacht, money, a palace`,
  ];

  // Lo que se ve DE FONDO (25-dic-2026, mirando los dibujos uno a uno): preguntan la primera, y en la imagen de las otras también sale.
  // «a tree» no puede llevar al lado a «a back», que tiene árboles detrás. Solo en ese sentido: con «a back», el árbol sí puede salir.
  const SE_VE = [
    'a tree: an actress, an address, an animal, an apple, an artist, autumn, a back, a ball, basketball, a bear, a bird, a boyfriend, a bruise, a bus, a bus stop, a car, cash, a cat, a chicken',
    'a tree: china, christmas, a christmas card, a church, the city centre, cloudy, a company, a couple, a cow, a department store, a dog, a drone, an elephant, england, a father, a festival',
    "a tree: a floor, football, france, a girlfriend, grapes, the ground floor, a helmet, a horse, an idea, it's snowing, japan, jeans, a journey, a lion, a mansion, a monkey, a mouse",
    'a tree: a mushroom, a neck, an onion, a panda, a pig, a platform, a rabbit, ride a bike, a road, a season, a sheep, a sign, a skyscraper, snow, spain, a spare room, a sport, a square',
    'a tree: a stadium, a statue, a storm, a strawberry, a street, a target, tennis, a tower, a town, traffic, a train, trainers, a trip, an umbrella, a wall, a wedding, wild animals, a window',
    'a tree: windy, winter, a wolf',
    'a seat: an action film, an audience, autumn, a barber, a bruise, a bus stop, a carpet, a chair, the cinema, a classroom, a comedy, a concert, a driver, a fan, a flat, a gallery',
    'a seat: a horror film, a library, a living room, a love story, a magazine, a meeting room, an office, a painting, a park, a picture, a seatbelt, a shadow, a sofa, a stage, a table',
    'a screen: an accountant, an action film, a bank account, a bookshop, a cartoon, a cash machine, the cinema, a colleague, a comedy, a contract, a credit card, a cv, a dentist, a doctor',
    'a screen: a draw, an episode, the gym, a horror film, a job, a living room, a love story, a meeting, the news, an office, a passport, a presentation, a programme, a salary, a series',
    'a screen: a visa',
    'paper: an accountant, black, blue, a boss, brown, a christmas card, a colleague, an election, an engineer, green, grey, an idea, a job interview, a magazine, a meeting, orange, a pencil',
    'paper: a phone, pink, a plan, purple, red, a rubber, a ruler, a runny nose, a ticket office, white, yellow',
    'a field: a ball, cloudy, a cow, a dad, a dog, a drone, england, football, a horse, a journey, a leg, a match, a rabbit, rain, a road, a sheep, the sky, a sport, the sun, a target, a train',
    'a field: a ufo, the weather',
    'the countryside: a car, a chicken, a church, cloudy, a cow, a drone, england, a horse, a pig, a rabbit, rain, ride a bike, a road, a sheep, a sign, the sky, the sun, a town, a train',
    'the countryside: a trip, a ufo',
    'a hill: an address, a car, china, a church, the city centre, a cow, a dog, england, a festival, a horse, a pig, ride a bike, a road, a sheep, spain, a town, a train, a trip, the weather',
    'a flower: a balcony, cloudy, a dinner party, a dog, a dress, england, a guest, the guitar, a husband, japan, a love story, madrid, a magazine, a plate, a season, a wall, a wedding',
    'a flower: a window',
    'the city centre: a bus stop, a businessman, a carnival, a company, a floor, france, the ground floor, a guidebook, madrid, a police officer, a race, a selfie, shopping, a tourist',
    'a toy: a bath, a dad, an injection, jeans, a journey, plastic, a return ticket, a shadow, a single ticket, a souvenir, a sport, summer, a target, a voucher',
    'an oven: a bin, bread, cheese, chicken, chocolate, an egg, a lemon, a mother, nuts, an orange, the rubbish, salt, vegetables',
    'a tower: an actor, barcelona, china, the coast, a floor, france, the ground floor, a guidebook, japan, a souvenir, spain, a tour',
    'a village: an address, a festival, foggy, a market, a mouse, ride a bike, a scarf, a season, snow, spain, a storm, a trip',
    'a farm: a chicken, cloudy, a cow, england, a horse, a pig, a season, a sheep, the sun, a ufo',
    'a living room: a balloon, a cartoon, an episode, the news, a programme, a robot, a series, a shadow, virtual reality',
    'a lake: a castle, a couple, a duck, fireworks, a photo, a picture, a trip, winter', 'a pillow: ill, a lamp, a picture, a pill, a stomach ache, a temperature, a toothache, a wardrobe',
    'plastic: a ball, a bath, a card, a drink, a game, ice, orange juice, summer', 'a plate: the bill, butter, a café, coffee, hungry, a newspaper, a stomach, tea',
    'a backpack: a landlord, a pickpocket, a school, a selfie, a tenant, a thief, a website', 'a dessert: a birthday, a comedy, a fridge, a guest, a recipe, a toothache, a wedding',
    'a door: a gate, a guest, a key card, a landlord, a parcel, a suitcase, a tenant', 'a forest: an actress, autumn, a bird, china, a mushroom, a rabbit, winter',
    'a park: a boyfriend, a bruise, a couple, a girlfriend, a helmet, a statue, a target', 'the coast: fish and chips, a flight, a photo, spain, sunny, the uk',
    'a painting: a carpet, a coat, fruit, pasta, a souvenir, a table', 'a pot: cheese, ice, a mother, an orange, salt, tea',
    'a skyscraper: an action film, a businessman, a company, a floor, the ground floor, a selfie', 'a street: an ambulance, a carnival, a detective, a race, a thief, a witness',
    'the news: an article, a headline, a menu, a newspaper, a tabloid', 'a table: an article, the government, a knife, a meeting room, the wifi',
    "a uniform: an aisle seat, the chemist's, fast food, a prison, a window seat", 'water: a lake, a pill, plastic, a pool, a waterfall', 'an animal: a farm, a sculpture, the sea, a sign',
    'a bag: flour, plastic, sweets, a witness', 'a bed: a check-up, medicine, a toy, a uniform', 'a bedroom: a costume, medicine, a toy, a uniform',
    'a camera: a director, a drone, an interview, a tourist', 'a chair: a balloon, a meeting room, a seat, a stage', 'a festival: a concert, excited, the olympics, a race',
    'a lamp: a burglar, a double room, a shadow, a single room', 'luggage: a drama, a landlord, a millionaire, a tenant', 'a sign: a gate, a hashtag, a sale, the sky',
    'the sky: fireworks, a masterpiece, the sea, a skyscraper', 'a stage: dancing, a festival, the lottery, singing', 'a suitcase: a drama, a landlord, a millionaire, a tenant',
    'sunny: a desert, a footprint, a pool, solar panels', 'a towel: ill, plastic, summer, a washing machine', 'a valley: england, a picture, a town, a trip',
    'wild animals: a neck, a rabbit, the sea, a sign', 'a bear: england, an injection, a toy', 'a castle: an actor, spain, a tour', 'dancing: a carnival, a festival, a musical',
    'fast food: a flatmate, a fridge, hungry', 'a fish: a bear, the sea, virtual reality', 'a garden: a neighbour, a palace, a target', 'a gate: a field, madrid, a pear',
    'a horse: a farm, a sculpture, a statue', 'a house: a millionaire, a neighbour, solar panels', 'a kitchen: a bin, a plaster, the rubbish', 'a knife: butter, cheese, hungry',
    'a love story: a brother, a café, dancing', 'a resort: a hotel, a mansion, swimming', 'a sculpture: a guide, madrid, the usa', 'the sea: a flight, a masterpiece, a painting',
    'a shop: an employee, a souvenir, sweets', 'a statue: a guide, madrid, the usa', 'traffic: an ambulance, a bus stop, a police officer', 'a voucher: a return ticket, a single ticket, a ticket',
    'the world: a country, the internet, the news', 'a balloon: happy, a race', 'a beach: a flight, plastic', 'a bin: foggy, a hand', 'a bird: the sea, a statue', 'a board: a coach, a meeting room',
    'bread: an employee, an employer', 'a bridge: a castle, a love story', 'a brolly: a coat, a tour', 'a building: a resort, a stadium', 'a café: an article, a tip',
    'a car: an ambulance, a millionaire', 'cash: an employee, an employer', 'a chef: an employee, an employer', 'a church: a tourist, a wedding', 'clothes: a uniform, a washing machine',
    'coffee: an article, a tip', 'a court: a bank, a university', 'a cow: a farm, a ufo', 'a detective: an episode, a series', 'a dog: an episode, a series', 'a drink: fast food, a robot',
    "an employee: the chemist's, fast food", 'a floor: an ankle, a department store', 'a glass: a pill, a robot', 'ingredients: a carrot, a potato', 'an island: a flight, sunny',
    'a match: an article, a leg', 'a mirror: a changing room, a costume', 'money: an employee, an employer', 'music: a carnival, a festival', 'a musical: dancing, singing',
    'a palace: an actor, a university', 'a pan: cheese, ice', 'a photo: a cv, a guidebook', 'the planet: a country, the internet', 'a present: a prize, a souvenir', 'a river: a bear, a castle',
    'a room: a gallery, a meeting room', 'a salary: an employee, an employer', 'sauce: brown, red', 'a sheep: a farm, a hill', 'singing: a musical, a singer', 'a sofa: a balloon, a shadow',
    'a spoon: medicine, salt', 'a square: a festival, a tourist', 'the sun: a masterpiece, solar panels', 'sweets: a newspaper, a toothache', 'a timetable: a week, the weekend',
    'a window: a burglar, a window seat', 'an app: a bank account', 'an apple: a bin', 'a ball: the lottery', 'a banana: a bin', 'a boarding pass: a ticket office', 'a boat: a painting',
    'a book: a driverless car', 'a cake: a recipe', 'a carnival: a festival', 'a carpet: a cartoon', 'a cat: a cartoon', 'a chicken: a farm', 'a city: a selfie', 'a clock: a tower',
    'a company: a factory', 'a concert: a festival', 'a couple: a drama', 'a cup: an article', 'a desert: sunny', 'a desk: a poem', 'a double room: a wardrobe', 'a driver: a driverless car',
    'excited: an audience', 'a family: an exhibition', 'flour: salt', 'a fork: a farmer', 'fruit: a bin', 'a game: the lottery', 'glasses: an article', 'the government: a university',
    'happy: an audience', 'a head teacher: a manager', 'a hotel: a resort', 'an idea: the electricity bill', 'a jacket: a discount', 'jeans: an ankle', 'juice: a robot', 'the lottery: a ticket',
    'a magazine: a tabloid', 'a main course: a stomach', 'a map: a pickpocket', 'a market: a pickpocket', 'a mobile: a bank account', 'a mountain: a website', 'a mouse: a cartoon',
    'a museum: a guide', 'a notebook: a classmate', 'an office: a salary', 'an onion: a pot', 'orange juice: a robot', 'a pencil: a test', 'a performance: an audience', 'a pet: a shadow',
    'a phone: a bank account', 'a pig: a farm', 'a player: a leg', 'a playground: a school', 'a prize: a present', 'reading: a driverless car', 'a road: an ambulance', 'a rubber: a test',
    'sad: a bruise', 'shopping: a witness', 'a show: an audience', 'a singer: singing', 'a souvenir: a photo', 'a stadium: a leg', 'stairs: a department store', 'summer: plastic',
    'a teenager: an airport', 'the telephone: a bank account', 'a ticket: the lottery', 'the top: the sky', 'a town: a festival', 'an umbrella: a tour', 'a wall: a pipe', 'a wardrobe: a uniform',
    'a week: a timetable', 'a window seat: a seatbelt', 'a yacht: a photo',
  ];

  const lista = s => s.split(',').map(x => x.replace(/\s+/g, ' ').trim());
  const juntas = new Set(), apunta = (a, b) => juntas.add(`${a}|${b}`).add(`${b}|${a}`);
  [...GRUPOS, ...CAMPOS].map(lista).forEach(g => g.forEach((a, i) => g.slice(i + 1).forEach(b => apunta(a, b))));
  DENTRO.forEach(l => { const [a, resto] = l.split(':'); lista(resto).forEach(b => apunta(a, b)); });
  const seVe = new Set(SE_VE.flatMap(l => { const [a, resto] = l.split(':'); return lista(resto).map(b => `${a}|${b}`); }));
  const [gente, animo, colores, ropa, cuerpo, cosas, fuera] = [GENTE, ANIMO, COLORES, ROPA, CUERPO, SIN_ARTICULO, NO_VALEN].map(x => new Set(lista(x)));
  const saleAlguien = b => typeof CON_GENTE !== 'undefined' && CON_GENTE.has(b);
  return {
    vale: w => REVISADOS.includes(w.tema.nivel) && !fuera.has(w.k) && (/^(a|an|the) /.test(w.k) || cosas.has(w.k) || (w.tema.nivel === 1 && typeof EMOJIS !== 'undefined' && !!EMOJIS[w.k])),   // del A2 en adelante, solo las cosas
    // ¿se podría señalar la imagen de «b» cuando se pregunta por «a»?
    confunden: (a, b) => juntas.has(`${a}|${b}`) || seVe.has(`${a}|${b}`) || (colores.has(a) && !colores.has(b))
      || (saleAlguien(b) && (gente.has(a) || ropa.has(a) || (animo.has(a) && !animo.has(b)) || (cuerpo.has(a) && !cuerpo.has(b)))),
    // para comprobar que están todas en el curso
    todas: [...new Set([...juntas].map(x => x.split('|')[0]).concat([...seVe].flatMap(x => x.split('|')), ...[gente, animo, colores, ropa, cuerpo, cosas, fuera].map(x => [...x])))],
  };
})();
