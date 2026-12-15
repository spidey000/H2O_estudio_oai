// Alternate models and prompts for Expert cards whose original wording relied on choices.
export const WRITTEN_ALTERNATIVES = {
  'sustantivos-identificar': {
    13: { answers: ['Persona, propio', 'Nombre propio de persona', 'Sustantivo propio de persona'] },
    14: { answers: ['País, propio', 'Nombre propio de un país', 'Nombre propio de país'] },
    15: { answers: ['Lugar, común', 'Sustantivo común que nombra un lugar', 'Nombre común de lugar'] },
    16: { answers: ['Deporte, común', 'Sustantivo común que nombra un deporte', 'Nombre común de un deporte'] },
    17: { answers: ['Objeto, común', 'Sustantivo común que nombra un objeto', 'Nombre común de un objeto'] },
    18: { answers: ['Animal, propio', 'Nombre propio de un animal', 'Nombre propio de animal'] }
  },
  'sustantivos-aplicar': {
    13: { answers: ['Singular femenino', 'Femenino y singular', 'Género femenino y número singular'] },
    14: { answers: ['Singular masculino', 'Masculino y singular', 'Género masculino y número singular'] },
    15: { answers: ['Plural femenino', 'Femenino y plural', 'Género femenino y número plural'] },
    16: { answers: ['Plural masculino', 'Masculino y plural', 'Género masculino y número plural'] },
    17: { answers: ['Plural femenino', 'Femenino y plural', 'Género femenino y número plural'] },
    18: { answers: ['Plural masculino', 'Masculino y plural', 'Género masculino y número plural'] }
  },
  'agua-identificar': {
    7: { answers: ['Se condensa el vapor', 'El vapor se condensa'] },
    8: { answers: ['Gotas de agua', 'Gotas líquidas', 'Gotitas de agua líquida', 'Gotas de agua líquida'] },
    9: { answers: ['El agua se evapora'] },
    16: { answers: ['Se evapora', 'El agua se evapora'] },
    17: { answers: ['Lluvia', 'La lluvia'] },
    18: { answers: ['Se derrite el hielo', 'El hielo se derrite', 'El hielo se funde', 'Derretimiento'] }
  },
  'agua-aplicar': {
    7: { answers: ['Dos paños iguales con la misma cantidad de agua', 'El tipo de paño y la cantidad de agua', 'El tamaño del paño y la cantidad de agua'] },
    8: { answers: ['En forma de vapor en el aire', 'En el aire en forma de vapor', 'Como vapor en el aire', 'En el aire'] },
    9: { answers: ['Poner hielo en un vaso y observar las gotas por fuera', 'Dejar un vaso con hielo en una habitación húmeda', 'Mirar las gotas que se forman en un vaso con hielo'] },
    16: { answers: ['El agua se evapora y el vapor se condensa', 'Primero evaporación y luego condensación', 'Condensación y evaporación'] },
    17: { answers: ['Al mar', 'Al océano', 'Hacia el océano'] },
    18: { answers: ['Dos paños iguales e igual de mojados', 'Dos paños del mismo tamaño con la misma cantidad de agua', 'Dos paños iguales con igual cantidad de agua'] }
  },
  'plantas-identificar': {
    7: { answers: ['El tallo', 'A través del tallo'] },
    8: { answers: ['Empieza a germinar', 'Empieza la germinación'] },
    9: { answers: ['Protegen y dispersan las semillas', 'Protegen las semillas y ayudan a dispersarlas', 'Protegen las semillas'] },
    16: { answers: ['La fruta', 'El fruto de la planta'] },
    17: { answers: ['Luz solar', 'La luz del sol', 'Luz agua y dióxido de carbono'] },
    18: { answers: ['Germinación', 'Empezó a germinar'] }
  },
  'plantas-aplicar': {
    7: { answers: ['La planta y el riego', 'La misma especie de planta y la misma cantidad de agua', 'El tipo de planta y el riego'] },
    8: { answers: ['No porque cambió dos cosas a la vez', 'No porque cambiaron la luz y el agua', 'No, todavía debe cambiar una sola cosa'] },
    9: { answers: ['Repetir el experimento con más semillas', 'Repetir la prueba con más semillas', 'Repite el experimento con más semillas'] },
    16: { answers: ['Busca la luz', 'Crece hacia la luz', 'La planta crece hacia la luz'] },
    17: { answers: ['Cambiar solo la luz y mantener el riego', 'Mantener el riego y cambiar la luz', 'Regar igual y cambiar solo la luz'] },
    18: { answers: ['Cuando las siembre y les salga una raíz', 'Al plantarlas y ver si les sale una raíz', 'Al sembrarlas y ver si brotan'] }
  },
  'materiales-identificar': {
    7: { answers: ['Es elástica', 'Material elástico'] },
    8: { answers: ['El metal transmite el calor', 'El metal es conductor del calor', 'El metal es un conductor térmico'] },
    9: { answers: ['Flexibilidad transparencia e impermeabilidad', 'Es flexible transparente e impermeable', 'Las propiedades del material'] },
    16: { answers: ['Es impermeable', 'No deja pasar el agua'] },
    17: { answers: ['Es elástica', 'Tiene elasticidad'] },
    18: { answers: ['Frágil', 'Fragilidad', 'Tiene fragilidad'] }
  },
  'materiales-aplicar': {
    7: { answers: ['El tamaño del papel y la cantidad de agua', 'Dos papeles del mismo tamaño y la misma cantidad de agua'] },
    8: { answers: ['Que sea transparente', 'Debe ser transparente', 'Transparencia', 'Que se pueda ver a través de ella'] },
    9: { answers: ['La cantidad de agua y el tiempo', 'Cuánta agua y cuánto tiempo', 'La cantidad de agua y cuánto tiempo la usó'] },
    16: { answers: ['Echa la misma cantidad de agua a los dos trozos', 'Usa la misma cantidad de agua', 'Pon la misma cantidad de agua en cada trozo'] },
    17: { answers: ['La madera', 'Un mango de madera'] },
    18: { answers: ['Pruebas de transparencia y resistencia a los golpes', 'Comprueba que sea transparente y resistente a golpes'] }
  },
  'cuerpo-identificar': {
    7: { answers: ['Los músculos mueven el brazo y las articulaciones permiten que gire', 'Las articulaciones permiten el movimiento y los músculos lo producen'] },
    8: { answers: ['Los pulmones oxigenan la sangre y el corazón la bombea', 'Los pulmones dan oxígeno y el corazón bombea la sangre'] },
    9: { answers: ['Los músculos hacen de motor y la articulación permite el giro', 'El músculo actúa como motor y la articulación permite girar'] },
    16: { answers: ['Columna vertebral', 'La espina dorsal'] },
    17: { answers: ['Por la articulación', 'En la articulación', 'En la unión de los huesos'] },
    18: { answers: ['Los músculos trabajan juntos', 'Los músculos trabajan en parejas', 'Los músculos trabajan en pares'] }
  },
  'cuerpo-aplicar': {
    7: { answers: ['El número de saltos y el tiempo de medida', 'Los mismos saltos y el mismo tiempo', 'La cantidad de saltos y el tiempo'] },
    8: { answers: ['El pulso aumentó', 'El pulso subió', 'El corazón latía más rápido'] },
    9: { answers: ['Los músculos necesitan más oxígeno y el corazón late más rápido', 'El corazón bombea más rápido para llevar oxígeno a los músculos'] },
    16: { answers: ['Poner una bisagra en el codo', 'Una bisagra en la articulación', 'Añadir una bisagra en el codo'] },
    17: { answers: ['Las articulaciones', 'Las articulaciones de sus dedos'] },
    18: { answers: ['Un cable', 'El cable que tira de la pieza', 'El cable que tira del brazo'] }
  },
  'ortografia-identificar': {
    7: { prompt: 'Completa con el verbo en infinitivo: «Pepper quiere ___ el informe por radio para que llegue a JARVIS». Usa una palabra con v.' },
    8: { prompt: '¿Qué palabra de siete letras, con v y tilde, significa «enlace» entre dos páginas?' },
    9: { prompt: 'Completa con el verbo en infinitivo: «Tony quiere ___ dos tecnologías en un solo traje». Usa una palabra que empieza por com-.' },
    16: { prompt: 'Escribe el verbo que significa «temblar» y contiene una b y una v.' },
    17: { prompt: 'Escribe el nombre de lo que pones bajo la cabeza para dormir. Tiene una h que no suena.' },
    18: { prompt: 'Escribe el verbo que significa «regresar» y se escribe con dos uves.' }
  },
  'tildes-identificar': {
    7: { answers: ['Es aguda y acaba en l', 'Porque es aguda y termina en l'] },
    8: { answers: ['Es llana y acaba en l', 'Porque es llana y termina en l', 'Es grave y termina en l'] },
    9: { answers: ['Es esdrújula', 'Porque es esdrújula', 'Las esdrújulas llevan tilde'] },
    16: { answers: ['Es aguda y termina en n', 'Porque es aguda y termina en n'] },
    17: { answers: ['Es aguda y termina en l', 'Porque es aguda y termina en l'] },
    18: { prompt: 'Escribe «movil» con la tilde en el lugar correcto.' }
  },
  'lectura-identificar': {
    7: { answers: ['Adentro', 'La prueba será dentro'] },
    8: { answers: ['En la caja verde', 'La caja verde'] },
    9: { answers: ['Apagó el motor', 'Pepper apagó el motor antes de entrar'] },
    16: { answers: ['Adentro', 'La práctica se hace dentro'] },
    17: { answers: ['Debajo de la silla', 'Estaba debajo de la silla'] },
    18: { answers: ['Revisó las hélices', 'Shuri comprobó las hélices', 'Comprobó sus hélices'] }
  },
  'lectura-aplicar': {
    7: { answers: ['Ir al taller a cargar', 'Recargar en el taller', 'Ir al taller para recargar'] },
    8: { answers: ['El experimento de Shuri', 'La prueba de Shuri', 'Los pasos del experimento de Shuri'] },
    9: { answers: ['Que Tony escribió que volvería antes de cenar', 'Dijo que volvería antes de cenar'] },
    16: { answers: ['La comparación de las baterías', 'Comparar dos baterías', 'Qué batería dura más'] },
    17: { answers: ['Esperar hasta las diez', 'Esperar a que abran la biblioteca', 'Esperar una hora'] },
    18: { answers: ['Quiere llegar a tiempo', 'Pepper espera llegar a tiempo', 'Pepper desea llegar a tiempo'] }
  },
  'frases-identificar': {
    9: { answers: ['Nosotros', 'Nosotras'] },
    18: { answers: ['Vosotros', 'Vosotras'] }
  },
  'frases-aplicar': {
    8: { prompt: 'Escribe el aviso y la pregunta con los signos correctos: «El taller está abierto / Entramos».' },
    17: { prompt: 'Escribe el aviso y la pregunta con los signos correctos: «El visor funciona / Lo usamos».' }
  },
  'bedroom-possessions-practica': {
    9: { prompt: 'Escribe la parte del mensaje que habla de varios objetos.' }
  }
};
