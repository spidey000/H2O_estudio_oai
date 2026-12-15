import { previousNounQuestions } from './noun-lesson-archive.js';

function classify(character, word, kind, category, otherCategory, tip, alternatives) {
  const otherKind = kind === 'Propio' ? 'Común' : 'Propio';
  return [
    `${character} prepara la ficha de «${word}». Escribe dos etiquetas: común o propio, y ${category} o ${otherCategory}.`,
    `${kind}, ${category}`, `${otherKind}, ${category}`, `${kind}, ${otherCategory}`, tip,
    [`${category}, ${kind.toLowerCase()}`, ...alternatives]
  ];
}

function analyze(character, article, word, tip) {
  const [gender, number] = {
    el: ['Masculino', 'singular'], la: ['Femenino', 'singular'],
    los: ['Masculino', 'plural'], las: ['Femenino', 'plural']
  }[article];
  const otherGender = gender === 'Masculino' ? 'Femenino' : 'Masculino';
  const otherNumber = number === 'singular' ? 'plural' : 'singular';
  return [
    `${character} anota «${article} ${word}». Escribe el género y el número de «${word}».`,
    `${gender} ${number}`, `${gender} ${otherNumber}`, `${otherGender} ${number}`, tip,
    [`${number} ${gender.toLowerCase()}`, `${gender} y ${number}`, `Género ${gender.toLowerCase()} y número ${number}`]
  ];
}

export const nounLesson = [
  'sustantivos', 'Los sustantivos', 'Pepper necesita tu ayuda para ordenar las fichas del taller Stark.',
  [
    'Un sustantivo nombra a una persona, un animal, un lugar, una cosa o una actividad. «Estación» es común y «Portugal» es propio. Los nombres propios, como «Clara», llevan mayúscula. Prueba con el, la, los o las para averiguar el género y el número de un sustantivo común. Singular significa uno y plural, más de uno.',
    'Pepper escribe «la mochila». «Mochila» es un sustantivo común, femenino y singular. «Las mochilas» sigue en femenino y pasa a plural. Compara «la estación» y «las estaciones». «El tenis» es masculino singular. «Clara» es un nombre propio de persona y «Portugal», de país.'
  ],
  ['Encuentra el sustantivo', 'Distingue qué nombra cada palabra y reconoce los nombres propios.', [
    // Inicial
    ['Pepper abre una mochila. ¿Qué palabra nombra un objeto?', 'mochila', 'abre', 'una', 'La mochila es el objeto que Pepper abre.'],
    ['Clara saluda a Pepper. ¿Cuál es el nombre de quien saluda?', 'Clara', 'saluda', 'a', '«Clara» es el nombre propio de la persona que saluda.'],
    ['Tony juega al tenis. ¿Qué palabra nombra el deporte?', 'tenis', 'juega', 'al', '«Tenis» es el nombre del deporte.'],
    ['Shuri espera en la estación. ¿Qué palabra nombra el lugar donde espera?', 'estación', 'espera', 'en', 'La estación es el lugar donde espera Shuri.'],
    ['JARVIS señala Portugal. ¿Qué palabra es el nombre de un país?', 'Portugal', 'señala', 'el', '«Portugal» nombra un país concreto.'],
    ['Pepper anota «los conejos saltan». ¿Qué palabra nombra a los animales?', 'conejos', 'saltan', 'los', '«Conejos» nombra a los animales y «saltan» dice qué hacen.'],
    ['Shuri revisa el termómetro. ¿Qué palabra nombra el objeto que revisa?', 'termómetro', 'revisa', 'el', 'El termómetro es el objeto que mide la temperatura.'],
    ['Lucía llega al taller de Tony. ¿Cómo se llama la persona que llega?', 'Lucía', 'llega', 'al', '«Lucía» es el nombre de la persona que llega.'],
    ['Rhodey practica natación. ¿Qué palabra nombra la actividad?', 'natación', 'practica', 'ayer', '«Natación» es el nombre del deporte que practica.'],
    ['JARVIS escribe «la tortuga avanza». ¿Qué palabra nombra al animal?', 'tortuga', 'avanza', 'la', 'La tortuga es el animal que avanza.'],
    ['JARVIS escribe «cruza el puente». ¿Qué palabra nombra lo que hay que cruzar?', 'puente', 'cruza', 'el', 'El puente es lo que hay que cruzar.'],
    ['Pepper prepara el viaje a Roma. ¿Qué palabra nombra la ciudad?', 'Roma', 'prepara', 'el', '«Roma» es el nombre propio de una ciudad.'],
    // Avanzado
    ['En «Clara guarda la linterna en el armario», ¿qué sustantivo nombra la cosa que guarda?', 'linterna', 'armario', 'guarda', 'La linterna es lo que Clara guarda. El armario es donde la deja.'],
    ['JARVIS anota «Portugal es un país». ¿Qué sustantivo común también sirve para hablar de Italia?', 'país', 'Portugal', 'es', '«País» sirve para muchos lugares distintos.'],
    ['Pepper escribe «Milo es un hámster». ¿Cuál es el nombre propio?', 'Milo', 'hámster', 'es', '«Milo» identifica a ese animal en particular.'],
    ['Shuri dice «otra estación está cerca del parque». ¿Qué sustantivo nombra dónde paran los trenes?', 'estación', 'parque', 'cerca', 'Los trenes paran en la estación.'],
    ['En «la piloto recibe a Nuria», ¿qué sustantivo común dice a qué se dedica una persona?', 'piloto', 'Nuria', 'recibe', '«Piloto» puede nombrar a muchas personas. «Nuria» es un nombre propio.'],
    ['En «Tony deja el cuaderno junto al visor», ¿qué sustantivo nombra lo que dejó Tony?', 'cuaderno', 'visor', 'deja', 'Tony dejó el cuaderno. El visor ya estaba allí.'],
    ['JARVIS oye «Eva juega al tenis». ¿Qué sustantivo común nombra el deporte?', 'tenis', 'Eva', 'juega', '«Tenis» nombra el deporte y «Eva» nombra a la persona.'],
    ['Pepper anota «un loro llamado Kiwi». ¿Qué sustantivo común dice qué animal es?', 'loro', 'Kiwi', 'llamado', '«Loro» sirve para cualquier loro. «Kiwi» es el nombre propio de este.'],
    ['En «Sevilla es una ciudad», Shuri busca el nombre propio. ¿Cuál es?', 'Sevilla', 'ciudad', 'es', '«Sevilla» identifica una ciudad concreta.'],
    ['En «Tony va al hangar con las botas», ¿qué sustantivo nombra el lugar al que va?', 'hangar', 'botas', 'va', 'El hangar es el lugar al que se dirige Tony.'],
    ['En «Irene dibuja un campamento», ¿qué sustantivo común nombra un lugar?', 'campamento', 'Irene', 'dibuja', 'El campamento es un lugar. «Irene» nombra a la persona que dibuja.'],
    ['En «Pepper ve dos delfines desde el muelle», ¿qué sustantivo nombra a los animales?', 'delfines', 'muelle', 've', '«Delfines» nombra a los animales. El muelle es el lugar desde el que mira Pepper.'],
    // Experto
    classify('Pepper', 'Clara', 'Propio', 'persona', 'lugar', '«Clara» es el nombre propio de una persona.', ['Nombre propio de persona', 'Sustantivo propio de persona']),
    classify('JARVIS', 'Portugal', 'Propio', 'país', 'ciudad', '«Portugal» es el nombre propio de un país.', ['Nombre propio de país', 'Nombre propio de un país']),
    classify('Shuri', 'estación', 'Común', 'lugar', 'objeto', 'Aquí la estación es el lugar donde paran los trenes. «Estación» sirve para muchas distintas.', ['Sustantivo común de lugar', 'Nombre común de lugar']),
    classify('Tony', 'tenis', 'Común', 'deporte', 'objeto', '«Tenis» es un sustantivo común que nombra un deporte.', ['Sustantivo común que nombra un deporte', 'Nombre común de un deporte']),
    classify('Pepper', 'mochila', 'Común', 'objeto', 'lugar', 'Una mochila es un objeto. La palabra sirve para cualquier mochila.', ['Sustantivo común que nombra un objeto', 'Nombre común de un objeto']),
    classify('Rhodey', 'Nube (la perra de rescate)', 'Propio', 'animal', 'persona', '«Nube» es el nombre propio de esa perra.', ['Nombre propio de animal', 'Nombre propio de un animal']),
    classify('JARVIS', 'Valencia', 'Propio', 'ciudad', 'país', '«Valencia» es el nombre propio de una ciudad.', ['Nombre propio de ciudad', 'Nombre propio de una ciudad']),
    classify('Shuri', 'zorro', 'Común', 'animal', 'objeto', '«Zorro» es un sustantivo común que sirve para cualquier zorro.', ['Sustantivo común de animal', 'Nombre común de un animal']),
    classify('Pepper', 'mecánica (la persona que arregla motores)', 'Común', 'persona', 'lugar', 'Aquí «mecánica» nombra a quien arregla motores y sirve para distintas personas.', ['Sustantivo común de persona', 'Nombre común de persona']),
    classify('Tony', 'voleibol', 'Común', 'deporte', 'lugar', '«Voleibol» es el nombre común de un deporte.', ['Sustantivo común que nombra un deporte', 'Nombre común de un deporte']),
    classify('Rhodey', 'paraguas', 'Común', 'objeto', 'animal', 'Un paraguas es un objeto. La palabra sirve para cualquier paraguas.', ['Sustantivo común que nombra un objeto', 'Nombre común de un objeto']),
    classify('JARVIS', 'Irene', 'Propio', 'persona', 'animal', '«Irene» es el nombre propio de la persona que firma el plano.', ['Nombre propio de persona', 'Sustantivo propio de persona'])
  ], previousNounQuestions[0]],
  ['Analiza género y número', 'Usa el, la, los o las para descubrir el género y si hay uno o varios.', [
    // Inicial
    ['Pepper revisa «la mochila». ¿Qué género tiene «mochila»?', 'Femenino', 'Plural', 'Singular', '«La mochila» es de género femenino.'],
    ['Tony practica «el tenis». ¿Qué género tiene «tenis»?', 'Masculino', 'Singular', 'Plural', 'Se dice «el tenis». Su género es masculino.'],
    ['Shuri dibuja «los conejos». ¿En qué número está «conejos»?', 'Plural', 'Masculino', 'Femenino', '«Los conejos» indica más de un conejo.'],
    ['JARVIS marca «la estación». ¿En qué número está «estación»?', 'Singular', 'Masculino', 'Femenino', '«La estación» se refiere a una sola estación.'],
    ['¿Qué artículo pone Pepper delante de «tornillos» si hay varios?', 'los', 'el', 'una', 'Decimos «los tornillos».'],
    ['¿Qué artículo pone Shuri delante de «linternas» si hay varias?', 'las', 'la', 'un', 'Decimos «las linternas».'],
    ['JARVIS escribe «el guante». ¿Qué género tiene «guante»?', 'Masculino', 'Plural', 'Singular', 'El artículo «el» acompaña a «guante», que es masculino.'],
    ['Rhodey anota «la pared». ¿Qué género tiene «pared»?', 'Femenino', 'Singular', 'Plural', 'Se dice «la pared». Su género es femenino aunque termine en d.'],
    ['Pepper etiqueta «las cuerdas». ¿En qué número está «cuerdas»?', 'Plural', 'Masculino', 'Femenino', 'Hay varias cuerdas. Por eso está en plural.'],
    ['Shuri escribe «el sensor». ¿En qué número está «sensor»?', 'Singular', 'Masculino', 'Femenino', 'Aquí hay un solo sensor.'],
    ['¿Qué artículo pone JARVIS delante de «tijeras» si usa el, la, los o las?', 'las', 'el', 'los', 'Se dice «las tijeras».'],
    ['¿Qué artículo pone Tony delante de «puente» si usa el, la, los o las?', 'el', 'las', 'los', 'Se dice «el puente».'],
    // Avanzado
    ['Pepper tiene «la mochila». ¿Qué etiqueta escribe si ahora hay varias?', 'las mochilas', 'la mochila', 'el maletín', 'En plural, «la mochila» pasa a «las mochilas».'],
    ['Shuri guarda «los guantes». ¿Qué etiqueta escribe si queda solo uno?', 'el guante', 'los guantes', 'la linterna', '«El guante» es masculino singular.'],
    ['JARVIS cambia «la estación» a plural. ¿Qué escribe?', 'las estaciones', 'la estación', 'el andén', 'Al pasar a plural, cambian el artículo y el sustantivo.'],
    ['Tony ve «los lápices». Si queda solo uno, ¿qué etiqueta escribe?', 'el lápiz', 'los lápices', 'la goma', 'Decimos «el lápiz» para uno y «los lápices» para varios.'],
    ['Pepper apunta «las cintas». ¿Cuál es su género y número?', 'Femenino plural', 'Femenino singular', 'Común, nombra un objeto', '«Las» indica femenino plural.'],
    ['Shuri cuenta «los tornillos». ¿Cuál es el género y número de «tornillos»?', 'Masculino plural', 'Masculino singular', 'Común, nombra un objeto', '«Los tornillos» es masculino plural.'],
    ['¿Cómo cambia JARVIS «la pared» a plural?', 'las paredes', 'la pared', 'el techo', 'Después de la d añadimos -es: «paredes».'],
    ['En la caja de Rhodey quedan «los relojes». ¿Qué escribe si queda uno?', 'el reloj', 'los relojes', 'la pila', '«El reloj» es singular. El plural lleva -es: «relojes».'],
    ['Pepper tiene «la llave». ¿Qué escribe si encuentra varias?', 'las llaves', 'la llave', 'el candado', '«La llave» pasa a «las llaves».'],
    ['JARVIS lee «el problema». ¿Cuál es su género y número?', 'Masculino singular', 'Masculino plural', 'Común, nombra una dificultad', '«Problema» acaba en a, pero decimos «el problema».'],
    ['Pepper etiqueta «la mano» de la armadura. ¿Cuál es su género y número?', 'Femenino singular', 'Femenino plural', 'Común, nombra una parte del cuerpo', '«Mano» termina en o y es femenino: «la mano».'],
    ['JARVIS encuentra «los peces». ¿Qué escribe si solo hay uno?', 'el pez', 'los peces', 'la tortuga', 'En singular se escribe «el pez». En plural, la z cambia a c: «los peces».'],
    // Experto
    analyze('Pepper', 'la', 'maleta', '«La maleta» es femenino singular. En plural sería «las maletas».'),
    analyze('Tony', 'el', 'tenis', '«El tenis» está en singular aunque la palabra termine en s.'),
    analyze('Shuri', 'las', 'estaciones', '«Las estaciones» es femenino plural. Aquí señala varias.'),
    analyze('JARVIS', 'los', 'tornillos', '«Los tornillos» es masculino plural. En singular se dice «el tornillo».'),
    analyze('Pepper', 'las', 'paredes', '«Las paredes» es femenino plural. En singular se dice «la pared».'),
    analyze('Rhodey', 'los', 'problemas', '«Los problemas» es masculino plural, aunque en singular termina en a.'),
    analyze('Shuri', 'la', 'mano', '«La mano» es femenino singular, aunque termina en o.'),
    analyze('JARVIS', 'el', 'paraguas', '«El paraguas» es masculino singular. Para varios diríamos «los paraguas».'),
    analyze('Tony', 'los', 'peces', '«Los peces» es masculino plural. Para uno se dice «el pez».'),
    analyze('Pepper', 'las', 'llaves', '«Las llaves» es femenino plural. Para una sola llave usamos «la».'),
    analyze('Shuri', 'el', 'sensor', '«El sensor» es masculino singular. Para varios se dice «los sensores».'),
    analyze('Rhodey', 'la', 'red', '«La red» es femenino singular. En plural se dice «las redes».')
  ], previousNounQuestions[1]]
];
