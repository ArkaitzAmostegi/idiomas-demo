// ============================================================
//  ¿CUÁL VA? (inglés) — dos formas que se parecen; el error típico de quien habla castellano
//  Línea:  desde | frase con ___ | castellano | la buena | la mala
//  «desde» = el tema que lo explica: antes de ese tema, el par no sale.
//  Los grandes de un español: el sujeto que se calla (Is raining), have por be (I have 25, I have hungry),
//  a / the de más o de menos (I'm teacher, the life), adjetivos en plural o detrás (a bag red, blues),
//  la -s de he / she, el orden de las preguntas, las preposiciones (in / on / at, depends of, married with),
//  to / for / -ing (for save, can to swim), make / do, say / tell, for / since y los pasados irregulares.
//  La mala tiene que estar MAL de verdad en inglés británico, o no casar con el castellano que se ve.
// ============================================================

const CONTRASTES = `
a01|___ from Spain.|Soy de España.|I'm|Am
a02|___ number seven.|Es el número siete.|It's|Is
a03|It's ___ pen.|Es un boli.|a|an
a03|This ___ my bag.|Este es mi bolso.|is|are
a03|The book is ___ the desk.|El libro está encima del escritorio.|on|in
a03|The teacher is ___ the classroom.|El profesor está en el aula.|in|on
a03|It ___ a pen, it's a pencil.|No es un boli, es un lápiz.|isn't|no is
a04|It's ___ English book.|Es un libro de inglés.|an|a
a04|I ___ understand.|No entiendo.|don't|no
a04|___ repeat that, please?|¿Puedes repetir eso, por favor?|Can you|You can
a04|How ___ spell it?|¿Cómo se escribe?|do you|you
a04|Open your book ___ page ten.|Abre el libro por la página diez.|at|in
a04|Look ___ the board.|Mira la pizarra.|at|to
a05|___ from China.|Somos de China.|We're|Are
a05|I ___ in Madrid.|Vivo en Madrid.|live|am live
a05|I'm from ___.|Soy de España.|Spain|Spanish
a05|They're ___.|Son británicos.|British|Britishs
a05|He ___ American.|No es estadounidense.|isn't|not is
a06|___ twenty-five.|Tengo veinticinco años.|I'm|I have
a06|How ___ are you?|¿Cuántos años tienes?|old|years
a06|She's ___.|Tiene treinta años.|thirty years old|thirty years
a07|___ name is Tom.|Él se llama Tom.|His|Her
a07|___ name is Anna.|Ella se llama Anna.|Her|His
a07|This is ___ address.|Esta es nuestra dirección.|our|ours
a07|What's your ___?|¿Cuál es tu número de teléfono?|phone number|number phone
a08|___ are my keys.|Estas son mis llaves.|These|This
a08|Is ___ your umbrella?|¿Es este tu paraguas?|this|these
a08|What's that? — ___ my wallet.|¿Qué es eso? — Es mi cartera.|It's|Is
a08|These are my ___.|Estos son mis relojes.|watches|watchs
a09|It's ___.|Es un bolso rojo.|a red bag|a bag red
a09|My keys are ___.|Mis llaves son negras.|black|blacks
a10|It's ___ idea.|Es buena idea.|a good|good
a10|They're ___.|Son casas grandes.|big houses|bigs houses
a10|___ cold in the UK.|En el Reino Unido hace frío.|It's|Is
a11|My trousers ___ black.|Mi pantalón es negro.|are|is
a11|I'm ___ a coat.|Llevo puesto un abrigo.|wearing|wear
a11|My clothes ___ in the bag.|Mi ropa está en la bolsa.|are|is
a12|___ a brother.|Tengo un hermano.|I've got|Have got
a12|She ___ two daughters.|Tiene dos hijas.|has got|have got
a12|This is ___.|Esta es la hermana de Tom.|Tom's sister|the Tom's sister
a12|___ that? — It's my grandmother.|¿Quién es esa? — Es mi abuela.|Who's|Whose
a12|My ___ live in Madrid.|Mis padres viven en Madrid.|parents|fathers
a12|Have you got ___?|¿Tienes hijos?|children|childs
a13|She's got ___.|Tiene el pelo largo.|long hair|the hair long
a13|She's got ___ eyes.|Tiene los ojos azules.|blue|blues
a13|He's got ___.|Lleva barba.|a beard|beard
a13|___ — She's tall and thin.|¿Cómo es? — Es alta y delgada.|What does she look like?|How is she?
a14|___ hungry.|Tengo hambre.|I'm|I have
a14|___ you thirsty?|¿Tienes sed?|Are|Have
a14|___ cold! Where's my coat?|¡Tengo frío! ¿Dónde está mi abrigo?|I'm|I have
a14|He's ill, ___ he's sad.|Está malo, por eso está triste.|so|for that
a14|She's happy ___ it's her birthday.|Está contenta porque es su cumpleaños.|because|because of
a15|___ name is Mimi.|Su nombre es Mimi.|Its|It's
a15|I like ___.|Me gustan los animales (en general).|animals|the animals
a16|It's ___.|Son las siete y media.|half past seven|seven and half
a16|It's ___.|Son las nueve menos cuarto.|quarter to nine|nine less quarter
a16|See you ___ two o'clock!|¡Nos vemos a las dos!|at|to
a16|___ three o'clock.|Son las tres en punto.|It's|Are
a16|What ___ is it?|¿Qué hora es?|time|hour
a17|See you ___ Friday!|¡Nos vemos el viernes!|on|the
a17|I'm free ___ the weekend.|Estoy libre el fin de semana.|at|in
a18|I ___ up at seven.|Me levanto a las siete.|get|am get
a18|I ___ work on Sunday.|No trabajo el domingo.|don't|am not
a18|___ you study English every day?|¿Estudias inglés todos los días?|Do|Are
a18|I study English ___.|Estudio inglés todos los días.|every day|all the days
a18|I go to ___ at eight.|Voy al trabajo a las ocho.|work|the work
a18|I go to ___ at eleven.|Me acuesto a las once.|bed|the bed
a18|I ___ at six.|Me voy a casa a las seis.|go home|go to home
a18|I ___ at nine.|Ceno a las nueve.|have dinner|dinner
a18|I have a shower and ___ I have breakfast.|Me ducho y luego desayuno.|then|after
a19|She ___ in an office.|Trabaja en una oficina.|works|work
a19|He ___ to work by bus.|Va al trabajo en autobús.|goes|go
a19|She ___ breakfast at home.|Desayuna en casa.|has|have
a19|She doesn't ___ on Sunday.|No trabaja el domingo.|work|works
a19|___ he speak English?|¿Él habla inglés?|Does|Do
a19|My sister ___ at a university in Madrid.|Mi hermana estudia en una universidad de Madrid.|studies|studys
a19|He ___ TV every evening.|Ve la tele todas las noches.|watches|watchs
a19|She goes to work ___ bus.|Va al trabajo en autobús.|by|in
a20|___ early.|Siempre me levanto temprano.|I always get up|I get up always
a20|___ tired on Mondays.|Siempre estoy cansado/a los lunes.|I'm always|Always I'm
a20|How ___ do you study English?|¿Cada cuánto estudias inglés?|often|usually
a20|I ___ watch TV.|Nunca veo la tele.|never|don't never
a21|I like ___.|Me gusta leer.|reading|read
a21|She loves ___.|Le encanta cocinar.|cooking|cook
a21|I ___ shopping.|No me gusta ir de compras.|don't like|no like
a21|I ___ music every day.|Escucho música todos los días.|listen to|listen
a21|___ is my hobby.|La música es mi afición.|Music|The music
a21|I like ___.|Me gusta mucho esta canción.|this song very much|very much this song
a21|Dancing is ___!|¡Bailar es divertido!|fun|funny
a22|I can ___.|Sé nadar.|swim|to swim
a22|He ___ play the piano.|No sabe tocar el piano.|can't|doesn't can
a22|We play ___ in the park.|Jugamos al fútbol en el parque.|football|the football
a22|I ___ ride a bike.|Sé montar en bici.|can|know
a23|It's ___ again!|¡Está lloviendo otra vez!|raining|rain
a23|It's ___ today.|Hoy hace sol.|sunny|sun
a23|___ very cold in winter.|En invierno hace mucho frío.|It's|It does
a23|___ a lot in London.|En Londres llueve mucho.|It rains|Rains
a24|My birthday is ___ May.|Mi cumpleaños es en mayo.|in|on
a24|My birthday is ___ the third of June.|Mi cumpleaños es el tres de junio.|on|in
a25|I'd like ___ bread, please.|Quería algo de pan, por favor.|some|a
a25|We haven't got ___ cheese.|No tenemos nada de queso.|any|some
a25|How ___ eggs have we got?|¿Cuántos huevos tenemos?|many|much
a25|How ___ sugar?|¿Cuánto azúcar?|much|many
a25|I'd like ___.|Quería un sándwich de pollo.|a chicken sandwich|a sandwich of chicken
a26|It's ___ apple.|Es una manzana.|an|a
a26|I eat a lot of ___.|Como mucha fruta.|fruit|fruits
a26|I eat ___ vegetables.|Como muchas verduras.|a lot of|a lot
a27|___ a coffee, please.|Quería un café, por favor.|I'd like|I like
a27|___ the bill, please?|¿Nos trae la cuenta, por favor?|Can we have|We can have
a27|I'd like ___.|Quería un zumo de naranja.|an orange juice|a juice orange
a28|How much ___?|¿Cuánto cuesta?|is it|it is
a28|How much ___ these shoes?|¿Cuánto cuestan estos zapatos?|are|is
a28|Can I ___?|¿Me lo puedo probar?|try it on|try on it
a29|___ a bank in the square.|Hay un banco en la plaza.|There's|There are
a29|___ two hotels in my street.|Hay dos hoteles en mi calle.|There are|Are
a29|Is ___ a chemist's in the square?|¿Hay una farmacia en la plaza?|there|it
a29|There aren't ___ hotels here.|Aquí no hay hoteles.|any|no
a30|The café is ___ the museum.|La cafetería está enfrente del museo.|opposite|in front
a30|Turn ___ at the corner.|Gira a la derecha en la esquina.|right|to right
a30|It's next ___ the bank.|Está al lado del banco.|to|of
a30|It's ___ the station.|Está cerca de la estación.|near|near of
a31|We go to the airport ___ train.|Vamos al aeropuerto en tren.|by|in
a31|I go to school ___ foot.|Voy al colegio a pie.|on|at
a31|How ___ does it take?|¿Cuánto se tarda?|long|much
a31|I arrive ___ the station at ten.|Llego a la estación a las diez.|at|to
a32|I'm ___.|Estoy en casa.|at home|in home
a32|I live ___ the fifth floor.|Vivo en la quinta planta.|on|in
a32|My mum is in the ___.|Mi madre está en la cocina.|kitchen|chicken
a33|The cat is ___ the bed.|El gato está debajo de la cama.|under|down
a33|The picture is ___ the wall.|El cuadro está en la pared.|on|in
a33|The TV is ___ the sofa.|La televisión está delante del sofá.|in front of|in front
a34|___.|Soy profesor/a.|I'm a teacher|I'm teacher
a34|She's ___ engineer.|Es ingeniera.|an|a
a34|What ___ your mum do?|¿En qué trabaja tu madre?|does|do
a34|My grandmother is a very good ___.|Mi abuela es muy buena cocinera.|cook|cooker
a35|I want ___ English.|Quiero aprender inglés.|to learn|learn
a35|I need ___ an email.|Necesito enviar un correo electrónico.|to send|send
a35|I've got a new ___.|Tengo un trabajo nuevo.|job|work
a35|I've got a lot of ___.|Tengo muchos deberes.|homework|homeworks
a36|I wash ___ hands.|Me lavo las manos.|my|the
a36|My ___ are cold.|Tengo los pies fríos.|feet|foots
a36|I brush my ___ twice a day.|Me cepillo los dientes dos veces al día.|teeth|tooths
a37|You ___ see a doctor.|Deberías ir al médico.|should|should to
a37|My feet ___.|Me duelen los pies.|hurt|hurts
a37|I've got ___.|Me duele la cabeza.|a headache|headache
a37|I ___ ill today.|Hoy me encuentro mal.|feel|feel me
a38|I'm ___ dinner.|Estoy haciendo la cena.|cooking|cook
a38|What ___ doing?|¿Qué estás haciendo?|are you|you are
a38|Right now ___.|Ahora mismo estoy viendo la tele.|I'm watching TV|I watch TV
a38|I usually ___ at the office, but today I'm at home.|Normalmente trabajo en la oficina, pero hoy estoy en casa.|work|am working
a38|I'm ___ the bus.|Estoy esperando el autobús.|waiting for|waiting
a39|I ___ at home yesterday.|Ayer estuve en casa.|was|were
a39|They ___ at school yesterday.|Ayer no estaban en el colegio.|weren't|wasn't
a39|I ___ in Barcelona.|Nací en Barcelona.|was born|born
a39|It was my birthday ___.|Hace dos días fue mi cumpleaños.|two days ago|ago two days
a40|Yesterday I ___ to the supermarket.|Ayer fui al supermercado.|went|go
a40|I didn't ___ to work on Monday.|No fui al trabajo el lunes.|go|went
a40|___ you work yesterday?|¿Trabajaste ayer?|Did|Do
a40|What ___ yesterday?|¿Qué hiciste ayer?|did you do|you did
a40|Yesterday we ___ dinner at a Spanish restaurant.|Ayer cenamos en un restaurante español.|had|have
a40|She ___ her friends at the weekend.|Vio a sus amigos el fin de semana.|saw|see
a41|I'm going to ___ London.|Voy a visitar Londres.|visit|visiting
a41|___ going to stay at home.|Vamos a quedarnos en casa.|We're|We
a41|I'd like ___ to the UK.|Me gustaría viajar al Reino Unido.|to travel|travel
a41|I'm going to start a new job ___.|Voy a empezar un trabajo nuevo la semana que viene.|next week|the next week
a41|Everyone ___ going to the beach.|Todo el mundo va a la playa.|is|are
a2_01|What ___? — He's very shy.|¿Cómo es? — Es muy tímido.|is he like|does he like
a2_01|People ___ very friendly here.|Aquí la gente es muy simpática.|are|is
a2_01|I like ___ because he's funny.|Me cae bien porque es gracioso.|him|he
a2_01|She ___ a lot.|Nos ayuda mucho.|helps us|us helps
a2_02|Is this phone yours? — No, it isn't ___.|¿Este móvil es tuyo? — No, no es mío.|mine|my
a2_02|She got married ___ a doctor.|Se casó con un médico.|to|with
a2_02|She fell in love ___ Tom.|Se enamoró de Tom.|with|of
a2_02|I ___ her everything.|A ella se lo cuento todo.|tell|say
a2_03|My grandfather retired when he ___ sixty.|Mi abuelo se jubiló cuando tenía sesenta años.|was|had
a2_03|When I was ___, I lived in a small town.|Cuando era pequeño/a, vivía en un pueblo pequeño.|a child|child
a2_03|She ___ up in Barcelona.|Creció en Barcelona.|grew|growed
a2_03|He ___ a flat near the station.|Encontró un piso cerca de la estación.|found|finded
a2_04|Where did you ___ on holiday?|¿Adónde fuiste de vacaciones?|go|went
a2_04|How ___? — It was amazing!|¿Qué tal fue? — ¡Fue increíble!|was it|it was
a2_04|Last year we ___ in a small hotel.|El año pasado nos alojamos en un hotel pequeño.|stayed|stay
a2_04|I ___ a lot of photos.|Hice muchas fotos.|took|did
a2_05|I ___ walking home when it started to rain.|Iba andando a casa cuando empezó a llover.|was|were
a2_05|___ I was cooking, the phone rang.|Mientras estaba cocinando, sonó el teléfono.|While|Meanwhile
a2_06|London is ___ than Oxford.|Londres es más grande que Oxford.|bigger|more big
a2_06|My brother is taller ___ me.|Mi hermano es más alto que yo.|than|that
a2_06|This phone is ___ expensive than that one.|Este móvil es más caro que ese.|more|most
a2_06|Today the weather is ___ than yesterday.|Hoy hace mejor tiempo que ayer.|better|more good
a2_06|My cold is ___ today.|Hoy estoy peor del resfriado.|worse|more bad
a2_06|She isn't as tall ___ her sister.|No es tan alta como su hermana.|as|like
a2_07|It's the ___ building in the world.|Es el edificio más alto del mundo.|tallest|taller
a2_07|It's the most beautiful city ___ the world.|Es la ciudad más bonita del mundo.|in|of
a2_07|It's the ___ famous museum in the UK.|Es el museo más famoso del Reino Unido.|most|more
a2_07|___ is beautiful.|La vida es bonita.|Life|The life
a2_08|There's too ___ traffic in the city.|Hay demasiado tráfico en la ciudad.|much|many
a2_08|This street is ___ noisy.|Esta calle es demasiado ruidosa.|too|too much
a2_08|There aren't ___ in the village.|En el pueblo no hay suficientes autobuses.|enough buses|buses enough
a2_08|My parents live in the ___.|Mis padres viven en el campo.|countryside|field
a2_09|Have you ___ been to London?|¿Has estado alguna vez en Londres?|ever|sometimes
a2_09|I've never ___ fish and chips.|Nunca he comido pescado con patatas fritas.|eaten|ate
a2_09|She's ___ to Japan twice.|Ha estado en Japón dos veces.|been|went
a2_09|I went there ___ year.|Fui allí el año pasado.|last|the last
a2_10|I've ___ finished my homework.|Acabo de terminar los deberes.|just|yet
a2_10|Have you booked the hotel ___?|¿Has reservado ya el hotel?|yet|still
a2_10|She's ___ left.|Ya se ha ido.|already|yet
a2_10|I haven't paid ___.|Todavía no he pagado.|yet|already
a2_10|I'm ___ hungry.|Todavía tengo hambre.|still|yet
a2_11|It's ___ a girl who lives in London.|Trata de una chica que vive en Londres.|about|of
a2_11|I've watched every ___ of this series.|He visto todos los capítulos de esta serie.|episode|episodes
a2_11|Horror films are too ___.|Las películas de terror dan demasiado miedo.|scary|scared
a2_11|The news ___ very sad today.|Las noticias de hoy son muy tristes.|is|are
a2_12|I think ___ tomorrow.|Creo que mañana lloverá.|it'll rain|will rain
a2_12|I ___ tell anyone.|No se lo diré a nadie.|won't|not will
a2_12|The phone is ringing. — ___ it!|Está sonando el teléfono. — ¡Contesto yo!|I'll answer|I answer
a2_12|I ___ you'll come to my party.|Espero que vengas a mi fiesta.|hope|wait
a2_12|Will you call me when you ___ home?|¿Me llamarás cuando llegues a casa?|get|will get
a2_13|Would you like ___ to my party?|¿Te gustaría venir a mi fiesta?|to come|come
a2_13|Let's ___ to the cinema.|Vamos al cine.|go|to go
a2_13|Why ___ have dinner together?|¿Por qué no cenamos juntos?|don't we|we don't
a2_14|___ New Year's Eve we eat twelve grapes.|En Nochevieja comemos doce uvas.|On|In
a2_14|We give ___ presents.|Nos hacemos regalos.|each other|us
a2_14|Congratulations ___ your new job!|¡Enhorabuena por tu nuevo trabajo!|on|for
a2_15|We have ___ a uniform.|Tenemos que llevar uniforme.|to wear|that wear
a2_15|She ___ to get up at five.|Tiene que levantarse a las cinco.|has|have
a2_15|You ___ smoke here, it isn't allowed.|No debes fumar aquí, no está permitido.|mustn't|don't have to
a2_15|You ___ come, it's not important.|No hace falta que vengas, no es importante.|don't have to|mustn't
a2_16|I need some ___.|Necesito unos consejos.|advice|advices
a2_16|If I were you, ___ talk to your boss.|Yo en tu lugar hablaría con tu jefe.|I'd|I'll
a2_16|You shouldn't ___ so late.|No deberías trabajar hasta tan tarde.|work|to work
a2_17|I go to the gym three times ___ week.|Voy al gimnasio tres veces a la semana.|a|the
a2_17|I ___ exercise every day.|Hago ejercicio todos los días.|do|make
a2_17|I want to ___ weight.|Quiero adelgazar.|lose|loose
a2_18|It ___, it's too small.|No me queda bien, es demasiado pequeño.|doesn't fit|doesn't fits
a2_18|These trousers aren't ___.|Estos pantalones no son lo bastante largos.|long enough|enough long
a2_18|That colour really ___ you!|¡Ese color te sienta muy bien!|suits|fits
a2_19|Can I ___ your pen?|¿Puedo pedirte prestado el boli?|borrow|lend
a2_19|Can you ___ me ten pounds?|¿Me puedes prestar diez libras?|lend|borrow
a2_19|I spend too much money ___ clothes.|Gasto demasiado dinero en ropa.|on|in
a2_19|He ___ a lot in his new job.|Gana mucho en su trabajo nuevo.|earns|wins
a2_20|How much ___ have you got?|¿Cuánto equipaje tienes?|luggage|luggages
a2_20|We're ___ in Scotland.|Estamos de vacaciones en Escocia.|on holiday|of holidays
a2_20|The ___ to London was very long.|El viaje a Londres fue muy largo.|journey|travel
a2_20|I want to see ___ countries.|Quiero ver otros países.|other|others
a2_21|Where do I check ___?|¿Dónde facturo?|in|on
a2_21|Our flight was cancelled ___ the snow.|Nos cancelaron el vuelo por la nieve.|because of|because
a2_21|The plane ___ off at ten.|El avión despega a las diez.|takes|gets
a2_22|I'd like to book a double room ___ two nights.|Quería reservar una habitación doble para dos noches.|for|during
a2_22|What time do we have to check ___?|¿A qué hora tenemos que dejar la habitación?|out|off
a2_22|Could I have ___ towel, please?|¿Podría darme otra toalla, por favor?|another|other
a2_23|___ the onions in a pan.|Fríe las cebollas en una sartén.|Fry|To fry
a2_23|Bake the cake ___ forty minutes.|Hornea la tarta durante cuarenta minutos.|for|during
a2_23|___, cut the carrots.|Antes de nada, corta las zanahorias.|First of all|At first
a2_24|Are you ready ___?|¿Ya saben qué van a pedir?|to order|for order
a2_24|___ the steak, please.|Yo tomaré el filete, por favor.|I'll have|I have
a2_24|___ a coffee, please?|¿Me pone un café, por favor?|Can I have|Can you put me
a2_24|This sauce is too ___.|Esta salsa está demasiado salada.|salty|salt
a2_25|I ___ the washing-up every day.|Friego los platos todos los días.|do|make
a2_25|I ___ my bed every morning.|Hago la cama todas las mañanas.|make|do
a2_25|I hate ___ the ironing.|Odio planchar.|doing|do
a2_26|I ___ in a big house.|Antes vivía en una casa grande.|used to live|use to live
a2_26|The rent is eight hundred pounds ___ month.|El alquiler son ochocientas libras al mes.|per|for
a2_26|I'd like ___ room.|Me gustaría tener mi propia habitación.|my own|an own
a2_27|I'm applying ___ a job in a hotel.|Estoy solicitando un trabajo en un hotel.|for|to
a2_27|I'm good ___ languages.|Se me dan bien los idiomas.|at|in
a2_27|She's got a ___ in English.|Tiene la carrera de Filología Inglesa.|degree|career
a2_28|Maths ___ my favourite subject.|Las matemáticas son mi asignatura favorita.|is|are
a2_28|Did you ___ the exam?|¿Aprobaste el examen?|pass|approve
a2_28|I got a good ___.|Saqué buena nota.|mark|note
a2_29|My battery is ___.|Me he quedado sin batería.|dead|died
a2_29|I forgot my ___ again!|¡Se me olvidó la contraseña otra vez!|password|passport
a2_29|How do I turn ___ this computer?|¿Cómo enciendo este ordenador?|on|in
a2_30|We went ___ in the forest.|Fuimos de acampada al bosque.|camping|of camping
a2_30|I love ___.|Me encanta la naturaleza.|nature|the nature
a2_30|The trees are very ___.|Los árboles están muy verdes.|green|greens
a2_31|She speaks English very ___.|Habla inglés muy bien.|well|good
a2_31|She speaks ___.|Habla muy bien inglés.|English very well|very well English
a2_31|Please drive ___.|Por favor, conduce con cuidado.|carefully|careful
a2_31|He works very ___.|Trabaja muy duro.|hard|hardly
a2_31|Don't eat so ___!|¡No comas tan rápido!|fast|fastly
a2_32|If we win, we'll ___.|Si ganamos, lo celebraremos.|celebrate|to celebrate
a2_32|If it ___, they won't play.|Si llueve, no jugarán.|rains|will rain
a2_32|Who ___ the match?|¿Quién ganó el partido?|won|win
a2_32|Yesterday we ___ again!|¡Ayer perdimos otra vez!|lost|lose
b1_01|The film was boring, so I was ___.|La película era aburrida, así que me aburrí.|bored|boring
b1_01|She's very excited ___ her trip.|Está muy ilusionada con su viaje.|about|with
b1_01|Are you scared ___ spiders?|¿Te dan miedo las arañas?|of|to
b1_01|I'm ___ this rain!|¡Estoy harto/a de esta lluvia!|fed up with|fed up
b1_01|There ___ nothing to do.|No hay nada que hacer.|is|isn't
b1_02|I ___ it's a good idea.|No creo que sea una buena idea.|don't think|think no
b1_02|I ___ with you.|Estoy de acuerdo contigo.|agree|am agree
b1_02|I think ___ right.|Creo que tienes razón.|you're|you have
b1_02|It depends ___ the weather.|Depende del tiempo.|on|of
b1_02|___, London is too expensive.|Para mí, Londres es demasiado caro.|In my opinion|According to me
b1_03|I've lived here ___ three years.|Vivo aquí desde hace tres años.|for|since
b1_03|She's worked here ___ 2020.|Trabaja aquí desde 2020.|since|for
b1_03|How long ___ in London?|¿Cuánto hace que vives en Londres?|have you lived|do you live
b1_03|I ___ Anna for ten years.|Conozco a Anna desde hace diez años.|have known|know
b1_03|I've been ___ English for six months.|Llevo seis meses aprendiendo inglés.|learning|learn
b1_04|I used to ___ in the park.|Antes jugaba en el parque.|play|playing
b1_04|We ___ to have a car.|Antes no teníamos coche.|didn't use|don't use
b1_04|I ___ get up at seven.|Suelo levantarme a las siete.|usually|use to
b1_04|She doesn't live here ___.|Ya no vive aquí.|any more|already
b1_05|When I got to the station, the train ___ left.|Cuando llegué a la estación, el tren había salido.|had|has
b1_05|She had never ___ the sea before.|Nunca había visto el mar antes.|seen|saw
b1_05|I ___ the bus, so I was late.|Perdí el autobús, así que llegué tarde.|missed|lost
b1_06|___ the end, we got home at midnight.|Al final, llegamos a casa a medianoche.|In|At
b1_06|___ the end of the film, everyone was crying.|Al final de la película, todo el mundo estaba llorando.|At|In
b1_06|___ it was cold, we went to the beach.|Aunque hacía frío, fuimos a la playa.|Although|Even
b1_06|The police ___ here.|La policía está aquí.|are|is
b1_07|Paper ___ here.|Aquí se recicla papel.|is recycled|recycles
b1_07|Plastic bottles are ___ in factories.|Las botellas de plástico se hacen en fábricas.|made|make
b1_07|Too much food is ___ every day.|Cada día se desperdicia demasiada comida.|wasted|waste
b1_07|Turn off the lights ___ energy.|Apaga las luces para ahorrar energía.|to save|for save
b1_08|The castle was ___ over five hundred years ago.|El castillo se construyó hace más de quinientos años.|built|build
b1_08|Hamlet was written ___ Shakespeare.|Hamlet fue escrito por Shakespeare.|by|for
b1_08|Where ___ these photos taken?|¿Dónde se hicieron estas fotos?|were|was
b1_08|The telephone ___ in 1876.|El teléfono se inventó en 1876.|was invented|invented
b1_09|She's the woman ___ lives next door.|Es la mujer que vive al lado.|who|which
b1_09|This is the town ___ I was born.|Este es el pueblo donde nací.|where|that
b1_09|It's a machine ___ washes the dishes.|Es una máquina que lava los platos.|which|who
b1_09|He's the man ___ dog is very big.|Es el hombre cuyo perro es muy grande.|whose|that his
b1_09|That's ___ I wanted.|Eso es lo que quería.|what|that
b1_10|According ___ the news, it'll snow tomorrow.|Según las noticias, mañana nevará.|to|with
b1_10|Two people were ___ in the accident.|Dos personas resultaron heridas en el accidente.|injured|injure
b1_10|I read an article ___ Spain.|Leí un artículo sobre España.|about|of
b1_11|She ___ that she was tired.|Dijo que estaba cansada.|said|told
b1_11|He ___ me that he would call.|Me dijo que llamaría.|told|said
b1_11|He said that ___ call.|Dijo que llamaría.|he would|would
b1_11|They asked me ___ I was Spanish.|Me preguntaron si era de España.|if|that if
b1_11|She ___ me a question.|Me hizo una pregunta.|asked|made
b1_11|Can you explain ___?|¿Me lo puedes explicar?|it to me|me it
b1_12|Don't believe everything ___.|No te creas todo lo que lees.|you read|what you read
b1_12|I read books instead of ___ at my phone.|Leo libros en vez de mirar el móvil.|looking|look
b1_12|He left without ___ goodbye.|Se fue sin decir adiós.|saying|say
b1_13|If I won the lottery, I ___ buy a house.|Si me tocara la lotería, me compraría una casa.|would|will
b1_13|If I ___ more time, I'd learn the piano.|Si tuviera más tiempo, aprendería a tocar el piano.|had|would have
b1_13|What would you do if you ___ a millionaire?|¿Qué harías si fueras millonario/a?|were|are
b1_13|If I were you, I ___ do that.|Si yo fuera tú, no haría eso.|wouldn't|won't
b1_14|It might ___ later.|Puede que llueva más tarde.|rain|to rain
b1_14|We might ___ have enough time.|Puede que no tengamos tiempo suficiente.|not|don't
b1_14|She ___ be late because of the traffic.|Puede que llegue tarde por el tráfico.|may|maybe
b1_15|I'm thinking of ___ to another city.|Estoy pensando en mudarme a otra ciudad.|moving|move
b1_15|My dream is ___ in London.|Mi sueño es vivir en Londres.|to live|live
b1_15|Don't give ___!|¡No te rindas!|up|out
b1_16|She's in charge ___ the team.|Está a cargo del equipo.|of|for
b1_16|I work ___ home twice a week.|Teletrabajo dos veces por semana.|from|in
b1_16|The deadline is ___ Friday.|La fecha límite es el viernes.|on|in
b1_17|Hold ___, please.|Espere, por favor.|on|in
b1_17|Could you ask her ___ me back?|¿Podría pedirle que me devuelva la llamada?|to call|that call
b1_17|Who's calling? — ___ is Nora.|¿De parte de quién? — Soy Nora.|This|Here
b1_18|I enjoy ___ for my friends.|Disfruto cocinando para mis amigos.|cooking|to cook
b1_18|She decided ___ abroad.|Decidió estudiar en el extranjero.|to study|studying
b1_18|Would you mind ___ the window?|¿Te importaría abrir la ventana?|opening|to open
b1_18|I'm looking forward to ___ you!|¡Tengo muchas ganas de verte!|seeing|see
b1_18|I want ___.|Quiero que vengas.|you to come|that you come
b1_18|I'm used to ___ up early.|Estoy acostumbrado/a a levantarme temprano.|getting|get
b1_19|I've had a cough ___ yesterday.|Tengo tos desde ayer.|since|from
b1_19|I ___ a cough since Monday.|Tengo tos desde el lunes.|have had|have
b1_19|Take it ___ the chemist's.|Llévala a la farmacia.|to|at
b1_20|I cut ___ while I was cooking.|Me corté mientras estaba cocinando.|myself|me
b1_20|He hurt ___ playing football.|Se hizo daño jugando al fútbol.|himself|him
b1_20|She ___ on the ice.|Se resbaló en el hielo.|slipped|sliped
b1_21|I'm ___ tired that I can't think.|Estoy tan cansado/a que no puedo pensar.|so|such
b1_21|It was ___ a long day!|¡Fue un día tan largo!|such|so
b1_21|I couldn't fall ___.|No podía dormirme.|asleep|sleep
b1_22|My bike was ___ last night.|Anoche me robaron la bici.|stolen|robbed
b1_22|Someone ___ the bank.|Alguien atracó el banco.|robbed|stole
b1_22|The thief got ___ the next day.|Al ladrón lo detuvieron al día siguiente.|arrested|arrest
b1_23|I'm ___ there's a problem with my room.|Me temo que hay un problema con mi habitación.|afraid|afraid of
b1_23|I'd like to make a ___.|Quería poner una queja.|complaint|complain
b1_23|We apologise ___ the delay.|Nos disculpamos por el retraso.|for|by
b1_24|Could you tell me where ___?|¿Podría decirme dónde está la estación?|the station is|is the station
b1_24|It's cold today, ___?|Hoy hace frío, ¿verdad?|isn't it|isn't
b1_24|You live near here, ___ you?|Vives cerca de aquí, ¿verdad?|don't|aren't
b1_24|You went to the party, ___ you?|Fuiste a la fiesta, ¿verdad?|didn't|don't
b2_01|If I had known, I would have ___ you.|Si lo hubiera sabido, te habría ayudado.|helped|help
b2_01|If we ___ left earlier, we wouldn't have missed the train.|Si hubiéramos salido antes, no habríamos perdido el tren.|had|have
b2_01|I would have come if you ___ invited me.|Habría venido si me hubieras invitado.|had|would have
b2_02|I wish I ___ more free time.|Ojalá tuviera más tiempo libre.|had|have
b2_02|I wish I ___ speak English perfectly.|Ojalá pudiera hablar inglés perfectamente.|could|can
b2_02|I wish I'd ___ harder at school.|Ojalá hubiera estudiado más en el colegio.|studied|study
b2_02|I ___ you can come.|Espero que puedas venir.|hope|wish
b2_03|You should have ___ me!|¡Deberías habérmelo dicho!|told|tell
b2_03|I shouldn't have ___ so much.|No debería haber comido tanto.|eaten|ate
b2_03|I didn't do it ___ purpose.|No lo hice a propósito.|on|by
b2_03|I broke it ___ accident.|Lo rompí sin querer.|by|for
b2_04|She's not answering. She ___ be asleep.|No contesta. Debe de estar dormida.|must|can't
b2_04|That ___ be Tom, he's in Spain.|Ese no puede ser Tom, está en España.|can't|mustn't
b2_04|You must be ___ after your flight.|Debes de estar cansado/a después del vuelo.|tired|tiring
b2_05|The ground is wet. It must have ___.|El suelo está mojado. Debe de haber llovido.|rained|rain
b2_05|She can't have ___ us.|No puede habernos visto.|seen|saw
b2_05|He might ___ missed the bus.|Puede que haya perdido el autobús.|have|has
b2_06|Do you believe ___ ghosts?|¿Crees en los fantasmas?|in|on
b2_06|What ___!|¡Qué casualidad!|a coincidence|coincidence
b2_06|It felt ___ someone was watching me.|Era como si alguien me estuviera observando.|as if|like if
b2_07|This time next year I'll be ___ in London.|El año que viene por estas fechas estaré viviendo en Londres.|living|live
b2_07|Don't call at eight, I'll be ___ dinner.|No llames a las ocho, estaré cenando.|having|have
b2_07|___ you be using the car tonight?|¿Vas a usar el coche esta noche?|Will|Do
b2_08|By 2030 I'll have ___ university.|Para 2030 habré terminado la universidad.|finished|finish
b2_08|___ Friday we'll have completed the project.|Para el viernes habremos completado el proyecto.|By|For
b2_08|You've made a lot of ___!|¡Has hecho muchos progresos!|progress|progresses
b2_09|It's ___ that robots will replace some jobs.|Es probable que los robots sustituyan algunos empleos.|likely|probably
b2_09|Space travel is bound ___ become cheaper.|Seguro que los viajes espaciales se vuelven más baratos.|to|for
b2_09|They're doing ___ on climate change.|Están haciendo investigaciones sobre el cambio climático.|research|researches
b2_10|I had my hair ___ yesterday.|Me cortaron el pelo ayer.|cut|cutted
b2_10|I need to get my car ___.|Necesito llevar el coche a arreglar.|fixed|fix
b2_10|We're having the kitchen ___.|Nos están pintando la cocina.|painted|paint
b2_11|Can you look ___ my cat this weekend?|¿Puedes cuidar de mi gato este fin de semana?|after|for
b2_11|We've run out ___ milk.|Nos hemos quedado sin leche.|of|from
b2_11|I don't know this word, I'll ___.|No conozco esta palabra, la buscaré.|look it up|look up it
b2_11|He takes ___ his father.|Ha salido a su padre.|after|like
b2_12|___ the rain, we went for a walk.|A pesar de la lluvia, fuimos a dar un paseo.|Despite|Although
b2_12|___ I was tired, I finished the work.|A pesar de que estaba cansado/a, terminé el trabajo.|Even though|Despite
b2_12|In spite of ___ ill, she went to work.|Pese a estar enferma, fue a trabajar.|being|be
b2_12|It's expensive. ___, it's very good.|Es caro. Sin embargo, es muy bueno.|However|Although
b2_13|That car cost ___!|¡Ese coche costó un ojo de la cara!|an arm and a leg|an eye of the face
b2_13|Can you keep an eye ___ my bag?|¿Puedes echarle un ojo a mi bolso?|on|to
b2_13|I know the poem ___ heart.|Me sé el poema de memoria.|by|of
b2_13|I'm just pulling your ___.|Solo te estoy tomando el pelo.|leg|hair
b2_14|The exam was a piece of ___.|El examen fue pan comido.|cake|bread
b2_14|I'm a bit under the ___ today.|Hoy estoy un pelín pachucho/a.|weather|rain
b2_14|Football isn't really my cup of ___.|La verdad es que el fútbol no es lo mío.|tea|coffee
b2_15|It's hard to ___ a decision.|Es difícil tomar una decisión.|make|do
b2_15|Just ___ your best.|Tú solo da lo mejor de ti.|do|make
b2_15|Could you ___ me a favour?|¿Podrías hacerme un favor?|do|make
b2_15|That doesn't ___ sense.|Eso no tiene sentido.|make|have
b2_16|I'm self-employed, I work for ___.|Soy autónomo/a, trabajo por mi cuenta.|myself|my own
b2_16|Two hundred people were made ___.|Doscientas personas fueron despedidas por recortes.|redundant|redundancy
b2_16|I'd rather have more free time ___ more money.|Preferiría tener más tiempo libre que más dinero.|than|that
b2_17|He's ___ debt.|Tiene deudas.|in|with
b2_17|I'm ___ a tight budget this month.|Ando con el dinero justo este mes.|on|in
b2_17|Is it ___ it? — Yes, definitely.|¿Merece la pena? — Sí, sin duda.|worth|worthy
b2_17|Don't ___ your time!|¡No pierdas el tiempo!|waste|lose
b2_18|Wouldn't it be better ___ the train?|¿No sería mejor coger el tren?|to take|take
b2_18|Have you thought about ___ from home?|¿Has pensado en teletrabajar?|working|work
b2_18|She persuaded me ___.|Me convenció para que viniera.|to come|that I came
b2_18|He suggested ___ the train.|Propuso coger el tren.|taking|to take
b2_19|It's well worth ___.|Merece mucho la pena verlo.|seeing|to see
b2_19|The story is set ___ Victorian London.|La historia está ambientada en el Londres victoriano.|in|at
b2_19|The tickets are sold ___.|Las entradas están todas vendidas.|out|off
b2_20|We're raising money ___ a children's hospital.|Estamos recaudando dinero para un hospital infantil.|for|to
b2_20|Everyone can make a ___.|Todo el mundo puede marcar la diferencia.|difference|different
b2_20|We should help ___.|Deberíamos ayudar a las personas mayores.|the elderly|the elderlies
b2_20|___ people work from home.|Cada vez más gente teletrabaja.|More and more|Each time more
b2_21|You're supposed ___ wear a helmet.|Se supone que tienes que llevar casco.|to|for
b2_21|You'd better ___, the train leaves in five minutes.|Más te vale darte prisa, el tren sale en cinco minutos.|hurry|to hurry
b2_21|We'd better ___ be late.|Más nos vale no llegar tarde.|not|don't
b2_22|My sister can ___ a bit bossy.|Mi hermana a veces es un pelín mandona.|be|to be
b2_22|It was very thoughtful ___ you to bring flowers.|Fue muy atento de tu parte traer flores.|of|from
b2_22|He's quite ___, be careful what you say.|Es bastante sensible, ten cuidado con lo que dices.|sensitive|sensible
b2_23|I fell ___ with my best friend.|Me peleé con mi mejor amigo/a.|out|off
b2_23|They had an argument, but they made ___.|Tuvieron una discusión, pero hicieron las paces.|up|on
b2_23|It's not worth ___ about.|No merece la pena discutir por eso.|arguing|to argue
b2_23|They're always ___.|Siempre están discutiendo.|arguing|discussing
b2_24|You've come a long ___!|¡Has avanzado mucho!|way|road
b2_24|My English has ___ a lot.|Mi inglés ha mejorado mucho.|improved|improve
b2_24|From now ___, I'll speak English every day.|De ahora en adelante, hablaré inglés todos los días.|on|in
`;

const CUAL_VA = (() => {
  const items = CONTRASTES.trim().split('\n').map(linea => {
    const [desde, frase, zh, buena, ...malas] = linea.split('|');
    return { desde, frase, zh, buena, malas };
  });
  const barajar = xs => xs.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const azar = xs => xs[Math.floor(Math.random() * xs.length)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  function ejercicio(c) {
    const { pos } = CONJUGA.datos();
    const aqui = pos(c.l.tema.id);
    if (aqui < 0) return null;
    // los pares ya explicados; el del tema que se está estudiando (o los 5 temas anteriores) sale más a menudo
    const vale = items.filter(x => { const p = pos(x.desde); return p >= 0 && p <= aqui; });
    if (!vale.length) return null;
    const cerca = vale.filter(x => pos(x.desde) >= aqui - 5);
    const it = azar(cerca.length && Math.random() < 0.6 ? cerca : vale);
    return {
      tipo: 'cualVa', frase: it.frase, zh: it.zh, buena: it.buena, ops: barajar([it.buena, ...it.malas]),
      clave: it.frase + '|' + it.buena,   // «Me gusta ___.» sale con chocolate y con arroz: son dos pares
      txt: it.frase.replace('___', it.buena),
      solucion: esc(it.frase).replace('___', `<b>${esc(it.buena)}</b>`), solucionZh: esc(it.zh), ctx: c,
    };
  }
  return { ejercicio, items };
})();
