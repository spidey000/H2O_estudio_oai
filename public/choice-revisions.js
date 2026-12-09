// Overrides for the current choice bank. Each pair is ordered [near, far]
// in Avanzado, or contains two peers in Inicial and Experto.
const revisedPairs = {
  'agua-identificar': {
    14: ['Evaporación', 'Precipitación'], 15: ['Congelación', 'Evaporación']
  },
  'agua-aplicar': {
    4: ['Del vapor que sale del vidrio', 'De la luz del baño'],
    5: ['Frío', 'Quedarse sin aire'],
    8: ['En el aire como gotas líquidas', 'En el suelo como agua líquida']
  },
  'plantas-identificar': {
    6: ['Nitrógeno', 'Sal del suelo'],
    7: ['Por el interior de las hojas, sin pasar por el tallo', 'Por la superficie exterior del tallo'],
    8: ['Germina cuando aparece el fruto', 'Germina cuando se abren las flores'],
    15: ['La hoja que sujeta la flor', 'La maceta'],
    16: ['El tallo que sostiene el fruto', 'La flor que aún no ha dado fruto'],
    17: ['La luz que fabrican las raíces', 'La luz que solo usan después de fabricar alimento']
  },
  'materiales-identificar': {
    5: ['El aluminio', 'La madera'], 13: ['Translúcida', 'Elástica'],
    16: ['Permeabilidad', 'Capacidad de absorber agua'],
    17: ['Plástica: conserva la forma estirada', 'Rígida: resiste el cambio de forma'],
    18: ['Es flexible: se dobla al recibir un golpe', 'Es tenaz: aguanta el golpe sin romperse']
  },
  'materiales-aplicar': {
    14: ['Una goma que no recupera su forma', 'Una varilla de cristal'],
    15: ['Una translúcida que apenas deja pasar la luz', 'Una de cartón grueso']
  },
  'cuerpo-identificar': {
    3: ['La piel', 'El estómago'], 4: ['El pulmón', 'El estómago'],
    13: ['Los omóplatos', 'Los huesos del pie'],
    16: ['La caja torácica, que rodea los pulmones', 'La cintura pélvica, que une el tronco a las piernas']
  },
  'ortografia-identificar': {
    1: ['hélice', 'visera'], 2: ['lluvia', 'chispa'], 3: ['vapor', 'botella'],
    4: ['erramienta', 'destornillador'], 5: ['camvio', 'montaje'], 6: ['tamvién', 'debajo']
  },
  'ortografia-aplicar': {
    1: ['dormir', 'beber'], 2: ['encima', 'delante'], 3: ['dormir', 'regar'],
    4: ['camvia', 'duerme'], 5: ['embía', 'duerme'], 6: ['umedad', 'batería'],
    10: ['mesa', 'luna'], 11: ['silla', 'guitarra'], 12: ['robot', 'cristal'],
    13: ['buela', 'lee'], 14: ['vatería', 'escalera'], 15: ['ora', 'altura']
  },
  'tildes-aplicar': {
    1: ['boton', 'mapas'], 2: ['lapiz', 'lámparas'], 3: ['musica', 'papeles'],
    5: ['cablé', 'pisos'], 10: ['avion', 'nubes'], 11: ['lampara', 'planos'], 12: ['paréd', 'pilas']
  },
  'lectura-identificar': {
    5: ['Encendió el dron', 'Apagó la luz'], 6: ['Rojo', 'Verde'],
    7: ['En el patio si llueve', 'Dentro solo si sale el sol'],
    14: ['Verde', 'Rojo'], 15: ['El reloj', 'La mesa'],
    16: ['Fuera porque el suelo está mojado', 'Dentro solo si el suelo está seco'],
    17: ['Bajo la mesa', 'Sobre la silla'],
    18: ['Primero encendió el dron', 'Primero desmontó las hélices']
  },
  'lectura-aplicar': {
    5: ['De recoger el huerto sin regarlo', 'De pilotar un dron'],
    13: ['De dibujar un mapa sin usarlo', 'De hacer un retrato'],
    17: ['Esperar a que cierre a las diez', 'Entrar antes de que abra a las diez']
  },
  'frases-aplicar': {
    1: ['el dron está listo.', '¿Está listo el dron?'],
    2: ['Está lista la batería?', '¡La batería ya está lista!'],
    3: ['el robot ya funciona.', '¿Cuánto pesa el robot?'],
    4: ['recoge', 'recogisteis'], 5: ['dibujan', 'dibujaré'],
    10: ['el casco brilla', '¡brilla el casco?'],
    11: ['Dónde está el mapa?', '¡Ya encontré el plano!'],
    12: ['Lo hemos conseguido!', '¿Cuándo salimos?']
  },
  dialogue: {
    here: ['No, they aren’t.', 'The suit is red.'],
    'stark-1': ['No, he isn’t.', 'It’s in the box.'],
    'stark-10': ['It’s next to the window.', 'It’s behind the door.'],
    'stark-11': ['They’re cooling down.', 'They’re being repaired.'],
    'stark-13': ['It’s silver.', 'It’s dark blue.'],
    'stark-14': ['He’s working.', 'He’s resting, but he’s awake.'],
    'stark-15': ['They’re behind the table.', 'They’re on the table.'],
    'stark-16': ['She’s at the tower.', 'She’s on her way to Wakanda.'],
    'stark-17': ['They’re Tony and Pepper.', 'They’re Rhodey and Shuri.']
  },
  'animal-descriptions-escucha': {
    6: ['No tiene alas.', 'Son de muchos colores.'],
    13: ['No son verdes.', 'Tiene dos alas.'],
    15: ['No tiene patas.', 'Son grandes y amistosos.']
  },
  'animal-rhythm-practica': {
    2: ['boat', 'chair'], 4: ['true', 'boat'], 5: ['see', 'bed'],
    6: ['fan', 'desk'], 13: ['toe', 'frog'], 14: ['die', 'clock']
  },
  'animals-that-help-escucha': {
    6: ['Los pescadores usan luces para pescar.', 'El perro guía espera junto a la calle.']
  },
  'animals-that-help-practica': {
    4: ['The fishermen.', 'The guide dogs.'], 6: ['Fishing rods.', 'Rugs.'],
    8: ['It slows down but keeps walking.', 'It walks straight across.'],
    9: ['Only people get fish.', 'Only the dolphins get fish.'],
    13: ['On a leaf.', 'In a boat.'], 14: ['Behind its owner.', 'Under a chair.'],
    16: ['Nectar.', 'Flower petals.']
  },
  'animal-questions-escucha': {
    14: ['¿Es silenciosa la ranita?', 'Las mariposas son azules.']
  },
  'animal-speaking-escucha': {
    1: ['Los loros imitan sonidos.', '¿Dónde están los gusanos?'],
    2: ['La serpiente es grande.', '¿Cómo se llama el perro?'],
    14: ['¿Te dan miedo las ranas grandes?', 'No me dan miedo los loros silenciosos.']
  },
  'animal-project-escucha': {
    15: ['Dobla la hoja en cuatro partes.', 'Dibuja un robot en la portada.']
  },
  'animal-project-practica': {
    5: ['Colour the page.', 'Draw a bedroom.'], 6: ['Two long legs.', 'Four big wings.'],
    9: ['Help feed animals.', 'Help count animals.'],
    17: ['Jump over water.', 'Jump from wall to wall.'], 18: ['Lost cats.', 'Lost rabbits.']
  },
  'bedroom-practica': {
    5: ['Posters', 'Clocks'], 7: ['Rugs', 'Blankets'], 8: ['Clocks', 'Speakers'],
    9: ['A wardrobe', 'A speaker'], 14: ['A mattress', 'A guitar'],
    17: ['A microphone', 'An alarm clock'], 18: ['A chair', 'A cupboard']
  },
  'bedroom-possessions-practica': {
    1: ['These are', 'Under'], 3: ['These are', 'Under'],
    10: ['These are', 'Under'], 12: ['These are', 'Under']
  },
  'where-we-sleep-escucha': {
    13: ['La hamaca está en el balcón.', 'Hay dos literas en la habitación.']
  },
  'bedroom-positions-practica': {
    4: ['In front of the cushions.', 'Above the window.'],
    8: ['Behind the bed.', 'Next to the bed.']
  },
  'bedroom-questions-escucha': {
    14: ['¿Hay un reloj nuevo?', 'Hay una caja vacía en la cama.']
  },
  'preposiciones-de-lugar-escucha': {
    1: ['La caja está vacía.', 'Debajo de la mesa hay una pelota.'],
    2: ['La caja está cerrada.', 'Sobre la alfombra hay una pelota.'],
    3: ['La caja está abierta.', 'La pelota rueda por el taller.'],
    4: ['La caja está vacía.', 'La pelota pasa volando sobre el banco.'],
    5: ['La mesa tiene cuatro patas.', 'La pelota está dentro de una bolsa.']
  }
};

export const revisedPrompts = {
  'ortografia-aplicar:2': 'El robot está más bajo que el tablero. «El robot está ___ de la mesa».',
  'ortografia-aplicar:4': 'Tony sustituye la pieza. Completa: «Tony ___ la pieza dañada».',
  'ortografia-aplicar:10': 'Tony se calza antes de salir. Completa: «Tony se pone la ___ antes de salir».',
  'ortografia-aplicar:12': 'Groot cuida sus plantas. Completa: «Groot riega el ___».',
  'ortografia-aplicar:13': 'La nave está en el aire. Completa: «La nave ___ bajo las nubes».',
  'bedroom-practica:5': '¿Qué puedes tomar con una cámara para guardar imágenes de los Vengadores?',
  'bedroom-practica:7': '¿Qué cojines hacen más cómoda una silla? Elige el nombre en inglés.',
  'bedroom-practica:9': '¿En qué mueble de trabajo puede apoyar Shuri el informe mientras escribe?',
  'bedroom-practica:17': '¿Qué aparato conectado a la tableta amplifica su música para toda la habitación?'
};

// Expand short labels only when the shared form teaches the distinction.
export const revisedFrames = {
  'agua-identificar:7': ['El vapor se vuelve agua líquida (condensación)', 'El vapor se vuelve hielo (deposición)', 'El agua líquida se vuelve hielo (congelación)'],
  'agua-identificar:9': ['El agua líquida pasa a vapor (evaporación)', 'El agua líquida pasa a hielo (congelación)', 'El vapor pasa a agua líquida (condensación)'],
  'agua-identificar:16': ['El agua líquida pasa al aire como vapor', 'El agua líquida cae al suelo en gotas', 'El vapor pasa a gotas sobre la tela'],
  'plantas-identificar:7': ['Por el interior del tallo, hacia las hojas', ...revisedPairs['plantas-identificar'][7]],
  'plantas-identificar:8': ['Germina cuando sale la primera raíz', ...revisedPairs['plantas-identificar'][8]],
  'plantas-identificar:16': ['El fruto que contiene las semillas', ...revisedPairs['plantas-identificar'][16]],
  'plantas-identificar:17': ['La luz que reciben del entorno', ...revisedPairs['plantas-identificar'][17]],
  'materiales-identificar:7': ['Elasticidad: recupera su forma al soltarla', 'Plasticidad: conserva su forma estirada al soltarla', 'Rigidez: se resiste a cambiar de forma al estirarla'],
  'materiales-identificar:17': ['Elástica: recupera la forma al soltarla', ...revisedPairs['materiales-identificar'][17]],
  'materiales-identificar:18': ['Es frágil: se rompe al recibir un golpe', ...revisedPairs['materiales-identificar'][18]],
  'cuerpo-identificar:16': ['La columna vertebral, que sostiene el tronco', ...revisedPairs['cuerpo-identificar'][16]],
  'lectura-identificar:7': ['Dentro porque llueve', ...revisedPairs['lectura-identificar'][7]],
  'lectura-identificar:16': ['Dentro porque el suelo está mojado', ...revisedPairs['lectura-identificar'][16]],
  'lectura-identificar:18': ['Primero comprobó las hélices', ...revisedPairs['lectura-identificar'][18]],
  'lectura-aplicar:17': ['Esperar a que abra a las diez', ...revisedPairs['lectura-aplicar'][17]]
};

export function revisedDistractors(mode, id) {
  return revisedPairs[mode]?.[id];
}
