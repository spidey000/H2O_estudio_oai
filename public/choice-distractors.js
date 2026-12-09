// Reviewed distractors in the order of the question IDs in each level.
// Advanced contributes one nearby distractor. Expert contributes two.
const advancedIds = ['4', '5', '6', '13', '14', '15'];
const expertIds = ['7', '8', '9', '16', '17', '18'];

const variants = {
  'agua-identificar': [
    ['Congelación del agua', 'Fusión del hielo', 'Condensación del vapor', 'Fusión del hielo', 'Evaporación del agua', 'Congelación del agua'],
    [['Condensación sin gotas', 'Evaporación'], ['Gotitas congeladas', 'Gotitas que se convierten en vapor'], ['Evaporación del hielo sin pasar por líquido', 'Condensación del vapor'], ['Evaporación hacia el interior de la tela', 'Condensación sobre la tela'], ['Precipitación hacia arriba', 'Precipitación en forma de vapor'], ['Fusión en la que el agua se hace hielo', 'Congelación del agua']]
  ],
  'agua-aplicar': [
    ['Del vapor que sale del vidrio', 'Frío', 'Evaporación, lluvia y condensación', 'En una bandeja a la sombra', 'Del vapor del interior del vaso', 'La mete en la nevera sin congelar'],
    [['El paño y la cantidad de luz', 'El paño y la cantidad de sombra'], ['En el aire como hielo', 'En la tierra como vapor'], ['Observar un vaso seco sin hielo en una habitación húmeda', 'Observar un vaso con hielo en una habitación sin vapor de agua'], ['Evaporación y congelación', 'Condensación y congelación'], ['Hacia el mar a través del cielo', 'Hacia la cima del monte sin dejar el río'], ['Dos paños iguales con distinta cantidad de agua', 'Dos paños de distinto tamaño con la misma cantidad de agua']]
  ],
  'plantas-identificar': [
    ['En la flor antes de que haya fruto', 'Oscuridad', 'Nitrógeno del aire', 'La raíz sin el tallo', 'Por la superficie de las hojas', 'La hoja que sujeta la flor'],
    [['Por el tallo, pero solo hacia la raíz', 'Por fuera del tallo'], ['Germina cuando sale el fruto', 'Germina sin desarrollar raíz'], ['Protegen sus hojas y ayudan a repartirlas', 'Protegen sus semillas y evitan que se repartan'], ['La piel del tallo', 'La raíz del fruto'], ['La luz solo después de fabricar alimento', 'La luz que fabrican las raíces'], ['La maduración del fruto', 'La germinación de las hojas sin raíz']]
  ],
  'plantas-aplicar': [
    ['La altura de la regadera', 'Para que salga toda la tierra', 'Centímetros cúbicos', 'Dos plantas iguales con distinta agua y distinta luz', 'Usar una maceta sin agujeros para guardar el exceso', 'La altura de la maceta'],
    [['El tipo de planta y la cantidad de luz', 'La cantidad de agua y la cantidad de luz'], ['Todavía no: debe cambiar luz y agua cada vez', 'Sí: basta con cambiar dos cosas cada vez'], ['Repite la prueba cambiando el riego', 'Repite la prueba sin sembrar más semillas'], ['Está creciendo en dirección contraria a la luz', 'Está creciendo hacia la sombra'], ['Repetir la prueba cambiando solo el riego', 'Repetir la prueba cambiando la luz y el riego'], ['Al sembrarlas y observar si sale un fruto antes que una raíz', 'Al sembrarlas y comprobar solo si la tierra se seca']]
  ],
  'materiales-identificar': [
    ['Permeable', 'El aluminio', 'Es casi transparente', 'Translúcida', 'Flexible', 'Que tiene poros tapados'],
    [['Plasticidad', 'Rigidez'], ['El metal conduce el frío y bloquea el calor', 'El metal impide el paso del calor'], ['Tres propiedades de tres materiales distintos', 'Dos propiedades del mismo material'], ['Permeabilidad', 'Absorción de agua'], ['Plástica: conserva la forma estirada', 'Rígida: no puede estirarse'], ['Es flexible y se dobla antes del golpe', 'Es resistente a los golpes sin romperse']]
  ],
  'materiales-aplicar': [
    ['Echar distinta cantidad de agua sobre cada una', 'Todos los metales son atraídos por imanes por igual', 'Transmite mejor el calor que el metal', 'Una funda permeable', 'Una goma que no recupera su forma', 'Una translúcida que apenas deja pasar la luz'],
    [['El tamaño del papel y la cantidad de agua al final', 'El tamaño del papel con distinta cantidad inicial de agua'], ['También debe ser translúcida para ver el dibujo con nitidez', 'También debe ser opaca'], ['Cuánta agua quedó y durante cuánto tiempo estuvo guardado el mapa', 'Cuánta agua usó sin medir cuánto duró la prueba'], ['Pone la misma cantidad de agua, pero solo sobre un trozo', 'Pone distinta cantidad de agua en cada uno'], ['Cobre', 'Aluminio'], ['Comprueba cuánta luz pasa sin probar golpes', 'Comprueba si resiste golpes sin medir la luz']]
  ],
  'cuerpo-identificar': [
    ['El pulmón que el sensor ve junto al corazón', 'Un músculo al relajarse', 'Los huesos del antebrazo', 'Los omóplatos', 'Se relaja', 'Un ligamento'],
    [['La articulación produce el movimiento y los músculos solo permiten el giro', 'La articulación permite el movimiento y los músculos se quedan siempre quietos'], ['Los pulmones bombean la sangre y el corazón aporta oxígeno', 'Los pulmones aportan aire al corazón y el corazón lo envía a los músculos'], ['El músculo permite el giro y la articulación hace de motor', 'El músculo solo protege y la articulación lo contrae'], ['La caja torácica', 'La cintura pélvica'], ['Por el centro del hueso que se dobla', 'Por el músculo que los une'], ['Que ambos músculos se contraen siempre a la vez para doblar el codo', 'Que un solo músculo hace todos los movimientos del codo']]
  ],
  'cuerpo-aplicar': [
    ['Medir dos veces solo después del movimiento', 'Otros 20 segundos', 'Más latidos en el mismo tiempo', 'A la altura de la cadera', 'Un hueso tira del músculo sin que este se contraiga', 'Empezar con movimientos a toda velocidad'],
    [['La cantidad de saltos y el pulso final', 'La cantidad de saltos con distinto tiempo de medida'], ['Que el pulso disminuyó', 'Que el pulso se mantuvo igual'], ['Los músculos necesitan menos oxígeno y el corazón bombea más deprisa', 'Los músculos necesitan más oxígeno y el corazón bombea más despacio'], ['Poner una bisagra a mitad del antebrazo', 'Poner una pieza rígida a la altura de la articulación'], ['Las articulaciones de la muñeca sin mover los dedos', 'Las articulaciones del codo al mover los dedos'], ['Un cable que empuja la pieza al acortarse', 'Un cable que se queda suelto cuando la pieza se mueve']]
  ],
  'lectura-identificar': [
    ['Junto a la puerta', 'Encendió el dron', 'Rojo', 'Apagó el visor', 'Verde', 'El reloj'],
    [['Dentro del patio', 'Fuera, en el patio'], ['En la caja azul', 'Fuera de la caja verde'], ['Pepper encendió el motor', 'Pepper apagó las luces'], ['Fuera, donde estaba mojado', 'Dentro solo si se secaba el suelo'], ['Sobre la silla', 'Bajo la mesa'], ['Comprobó las hélices después de encenderlo', 'Encendió el dron antes de comprobar las hélices']]
  ],
  'lectura-aplicar': [
    ['El pequeño', 'De recoger el huerto sin regarlo', 'Del lado de Pepper antes de abrir la puerta', 'De dibujar un mapa sin usarlo', 'Alguien quiere salir', 'Para que la planta reciba menos luz'],
    [['Ir al taller a guardar los cargadores', 'Salir del taller sin recargar'], ['Cómo hizo Shuri el experimento sin medir el agua', 'Cómo hizo Shuri el experimento una sola vez'], ['Tony escribió que volvería después de cenar', 'Tony escribió que ya había cenado'], ['La prueba de los cargadores', 'La elección de la batería que duró menos'], ['Esperar a que cierre', 'Entrar a las nueve porque ya abrió'], ['Pepper dice que ya llegó a tiempo', 'Pepper cree que no importa llegar a tiempo']]
  ],
  'frases-identificar': [
    ['Los mapas', 'pruebas', 'El Vengador', 'Las luces', 'recoge', 'El paquete'],
    [['La luz', 'El casco'], ['está tranquila', 'tranquila'], ['Ellos o ellas', 'Vosotros o vosotras'], ['El robot', 'El robot pequeño gira'], ['está apagada', 'apagada'], ['Nosotros o nosotras', 'Ellos o ellas']]
  ],
  'tildes-identificar': [
    [null, null, null, null, null, null],
    [['Es llana y termina en l', 'Es aguda y termina en n'], ['Es aguda y termina en l', 'Es llana y termina en vocal'], ['Las esdrújulas solo llevan tilde si acaban en vocal', 'Las esdrújulas solo llevan tilde si acaban en n'], ['Es llana y acaba en n', 'Es aguda y acaba en l'], ['Es llana y acaba en l', 'Es aguda y acaba en n'], ['Movil', 'Movíl']]
  ],
  'ortografia-identificar': [
    ['erramienta', 'camvio', 'tamvién', 'V', 'B', 'V'],
    [['embiar', 'enbiar'], ['bínculo', 'vínkulo'], ['comvinar', 'conbinar'], ['Bibrar', 'Vivrar'], ['Almoada', 'Halmoada'], ['Bolver', 'Volber']]
  ],
  'tildes-aplicar': [
    [['robót', 'robottes'], ['cablé', 'cablos'], ['camara', 'cámaros'], ['carton', 'cartonés'],
      ['movil', 'moviles'], ['arbol', 'arboles']],
    [['laser', 'lasér'], ['ascensór', 'ascénsor'], ['rapída', 'rapida'],
      ['pagina', 'pagína'], ['motór', 'mótor'], ['facíl', 'facil']]
  ]
};
export const reviewedDistractors = Object.fromEntries(Object.entries(variants).map(([mode, [advanced, expert]]) => [
  mode, Object.fromEntries([
    ...advancedIds.map((id, index) => [id, [].concat(advanced[index] ?? [])]),
    ...expertIds.map((id, index) => [id, expert[index]])
  ])
]));

export const choicePrompts = {
  'tildes-identificar:18': '¿Cómo se escribe correctamente «movil»?',
  'ortografia-identificar:16': '¿Cómo se escribe el verbo que significa «temblar» y lleva una b y una v?',
  'ortografia-identificar:17': '¿Cómo se escribe el nombre de lo que pones bajo la cabeza al dormir?',
  'ortografia-identificar:18': '¿Cómo se escribe el verbo que significa «regresar» y lleva dos uves?'
};

export const englishDistractors = {
  'listen:stark-12': ['¿Está cerrado el taller?', '¿Está abierto el almacén?'],
  'listen:stark-13': ['No están rotos. Son viejos.', 'Están rotos. Son nuevos.'],
  'listen:stark-16': ['Los guantes son demasiado grandes para Hulk', 'Los guantes son demasiado pequeños para Thor'],
  'listen:stark-17': ['Yo soy el piloto. Rhodey no.', 'Yo no soy el piloto. Tony sí.'],
  'animal-descriptions-escucha:16': ['Son pequeños y amistosos.', 'Son grandes y peligrosos.'],
  'animal-descriptions-escucha:18': ['Dan miedo, pero no hacen ruido.', 'No dan miedo, pero hacen ruido.'],
  'animal-descriptions-escucha:17': ['Es pequeño y silencioso.', 'Es grande, pero es ruidoso.'],
  'animal-descriptions-practica:17': ['It’s small, but it’s quiet.', 'They’re small, but they’re noisy.'],
  'animal-project-escucha:15': ['Dobla la hoja en cuatro partes.', 'Dobla la hoja por una esquina.'],
  'animal-project-escucha:17': ['El robot es pequeño, pero no puede saltar alto.', 'El robot es grande y puede saltar alto.'],
  'animal-review-practica:9': ['Colourful and quiet.', 'Plain and noisy.'],
  'animals-that-help-practica:9': ['Only people get fish.', 'Only the dolphins get fish.'],
  'animals-that-help-practica:18': ['To miss the signal.', 'To send the signal.'],
  'animal-speaking-practica:7': ['We must watch from closer up.', 'We can watch after you touch one.'],
  'animal-speaking-practica:16': ['You have to stay there alone.', 'You can’t stay here with me.'],
  'bedroom-possessions-practica:9': ['These are our cushions.', 'This is my cushion.'],
  'bedroom-possessions-practica:18': ['These are my cushions.', 'This is our cushion.'],
  'bedroom-positions-practica:16': ['Under the big photo.', 'Above the small photo.'],
  'bedroom-positions-practica:17': ['In front of the red sofa.', 'Behind the blue sofa.'],
  'where-we-sleep-escucha:13': ['La hamaca está en el balcón.', 'La hamaca está en el dormitorio.'],
  'where-we-sleep-escucha:16': ['El piso es grande, pero el balcón es pequeño.', 'El piso es pequeño y el balcón también.']
};
