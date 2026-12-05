const positions = [
  ['on', 'on', 'encima de, apoyado en', 'The ball is on the box.', 'La pelota está apoyada en la tapa.'],
  ['in', 'in', 'dentro de', 'The ball is in the box.', 'La pelota está dentro de la caja.'],
  ['under', 'under', 'debajo de', 'The ball is under the box.', 'La pelota está en el espacio que hay justo debajo de la caja.'],
  ['over', 'over', 'por encima de', 'The ball flies over the box.', 'La pelota pasa volando por encima de la caja.'],
  ['above', 'above', 'más arriba que', 'The ball is above the box.', 'La pelota está más alta que la caja, hacia un lado.'],
  ['below', 'below', 'más abajo que', 'The ball is below the box.', 'La pelota está más baja que la caja, hacia un lado.'],
  ['beside', 'next to', 'al lado de', 'The ball is next to the box.', 'La pelota está al lado de la caja.'],
  ['between', 'between', 'entre', 'The ball is between the boxes.', 'La pelota está entre las dos cajas.'],
  ['behind', 'behind', 'detrás de', 'The ball is behind the box.', 'La pelota está detrás de la caja y queda medio tapada.'],
  ['front', 'in front of', 'delante de', 'The ball is in front of the box.', 'La pelota está delante de la caja y tapa parte de ella.']
];

const contrasts = [
  ['On, over y above',
    'Usa on si la pelota está apoyada en la tapa. Usa over si la pelota pasa por encima de la caja o si algo está justo encima, como una lámpara sobre una mesa. Above destaca que algo está más alto y también sirve si queda hacia un lado. Si la pelota flota justo encima, puedes decir over o above.',
    'Put a blanket over the box.',
    'Pon una manta cubriendo la caja. En este caso sí puede haber contacto.'],
  ['Under y below',
    'Usa under para buscar algo en el espacio que queda debajo de un objeto. Usa below para comparar alturas o niveles. Si la pelota está justo debajo, las dos palabras pueden servir. Under destaca dónde buscar y below destaca que está más baja.',
    'The ball is below the blue line.',
    'La pelota está por debajo de la línea azul, aunque esté a un lado.']
];

const questions = [
  // Inicial: posiciones concretas alrededor de la caja.
  ['The ball is', 'on', 'the box.', 'La pelota está sobre la caja, apoyada en la tapa.',
    'Shuri deja la pelota apoyada en la tapa.', 'On indica que algo está apoyado en la superficie.', 'in', 'over'],
  ['The ball is', 'in', 'the box.', 'La pelota está dentro de la caja.',
    'Shuri abre la caja y mete la pelota.', 'In indica que la pelota está dentro.', 'on', 'under'],
  ['The ball is', 'under', 'the table.', 'La pelota está debajo de la mesa.',
    'Tony encuentra la pelota en el suelo, entre las patas de la mesa.', 'Under señala el espacio que hay debajo de la mesa.', 'on', 'above'],
  ['The ball is', 'next to', 'the box.', 'La pelota está al lado de la caja.',
    'Pepper deja la pelota a la derecha de la caja, a la misma altura.', 'Next to indica que algo está al lado.', 'in', 'above'],
  ['The ball is', 'between', 'two boxes.', 'La pelota está entre dos cajas.',
    'JARVIS ve una caja a cada lado de la pelota.', 'Between va con dos referencias. Aquí son las dos cajas.', 'behind', 'on'],

  // Avanzado: perspectiva, movimiento y altura.
  ['The ball is', 'behind', 'the box.', 'La pelota está detrás de la caja.',
    'Tony mira de frente. La caja le tapa parte de la pelota.', 'Behind indica que la pelota queda detrás de la caja desde donde mira Tony.', 'in front of', 'on'],
  ['The ball is', 'in front of', 'the box.', 'La pelota está delante de la caja.',
    'Desde donde mira Pepper, la pelota tapa la parte baja de la caja.', 'In front of indica que la pelota queda delante de la caja.', 'behind', 'under'],
  ['The ball flies', 'over', 'the box.', 'La pelota pasa volando por encima de la caja.',
    'JARVIS sigue la pelota. Vuela de un lado al otro por encima de la caja.', 'Over indica que la pelota cruza por encima de la caja.', 'on', 'under'],
  ['The light is', 'above', 'the door.', 'La luz está más arriba que la puerta.',
    'La luz de Shuri está más alta que la puerta y un poco a la izquierda.', 'Above compara alturas. La luz puede estar a un lado.', 'below', 'on'],
  ['The ball is', 'below', 'the blue line.', 'La pelota está por debajo de la línea azul.',
    'En la pantalla de JARVIS, la pelota aparece más baja que la línea azul y hacia la derecha.', 'Below indica una altura inferior. No hace falta estar justo debajo.', 'above', 'on'],

  // Experto: el contexto determina el sentido.
  ['Put a blanket', 'over', 'the box.', 'Pon una manta cubriendo la caja.',
    'Pepper quiere cubrir la tapa y los costados con una manta.', 'Over también significa que algo cubre otra cosa y puede tocarla.', 'under', 'in'],
  ['The blue mark is', 'below', 'the red mark.', 'La marca azul está más abajo que la roja.',
    'Tony ve dos marcas en la pared. La azul está más baja y a la izquierda.', 'Below compara la altura de las marcas, aunque estén a un lado.', 'above', 'on'],
  ['The robot rolls', 'under', 'the bench.', 'El robot pasa rodando por debajo del banco.',
    'El robot de Shuri cruza por el hueco que queda bajo el banco.', 'Under describe ese recorrido por el hueco bajo el banco.', 'on', 'over'],
  ['The lamp hangs', 'over', 'the table.', 'La lámpara cuelga justo encima de la mesa.',
    'La lámpara de Pepper cuelga del techo, justo encima del centro de la mesa.', 'Over también sirve para posiciones fijas, como esta lámpara suspendida encima de la mesa.', 'on', 'under'],
  ['The sticker is', 'on', 'the box.', 'La pegatina está pegada a la caja.',
    'Tony pega una pegatina en un lado de la caja.', 'On también indica contacto con una superficie vertical.', 'above', 'in']
];

const extraQuestions = [
  ['The helmet is', 'in', 'the cupboard.', 'El casco está dentro del armario.',
    'Pepper abre el armario y mete el casco.', 'In dice que está dentro.', 'on', 'next to'],
  ['The clock is', 'behind', 'the speaker.', 'El reloj está detrás del altavoz.',
    'Peter mira de frente. El altavoz le tapa casi todo el reloj.', 'Behind indica que el reloj queda detrás del altavoz.', 'in front of', 'under'],
  ['The mark is', 'above', 'the door.', 'La marca está más arriba que la puerta.',
    'Shuri pega la marca en la pared. Queda más alta que la puerta y un poco a la derecha.', 'Above compara alturas aunque la marca esté hacia un lado.', 'below', 'under']
];

const positionRow = ([before, answer, after, translation, , , ...other]) => [
  `${before} ${answer} ${after}`, translation, `${before} ___ ${after}`, answer, ...other
];

export const positionsLesson = [
  'preposiciones-de-lugar', 'Preposiciones de lugar', 'Ayuda a JARVIS a encontrar la pelota de prueba.',
  'Piensa dónde está la pelota con respecto al objeto. Fíjate si toca la superficie, si queda dentro, si está más alta o más baja, o si pasa por encima.',
  'The ball is on the box.',
  'Pon una pelota en tres sitios distintos y pregunta «Where is the ball?». Responde en voz alta con «The ball is…». Luego ponla entre dos cajas y explica dónde está.',
  ['Escucha las posiciones', 'Elige la preposición', 'Ordena y di la frase'],
  questions.map(positionRow),
  { positions, contrasts, itemsPerLevel: 5, extraRows: extraQuestions.map(positionRow),
    practiceNotes: [...questions, ...extraQuestions].map(([, , , , clue, tip]) => ({ clue, tip })) }
];
