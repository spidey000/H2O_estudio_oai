import { ENGLISH_ACTIVITIES, ENGLISH_LESSON, englishItem } from './english.js';
import { EXAM_ACTIVITIES } from './exams.js';
import { UNIT_LESSONS, UNIT_ACTIVITIES } from './english-units.js';
import { extraTopicQuestions } from './topic-questions.js';
import { nounLesson } from './noun-lesson.js';

export const STUDY_DEFAULTS = { count: 3, order: 'random', timer: false, hints: true, explanations: true, difficulty: 'auto', shuffleChoices: true };

const science = [
  ['agua', 'El ciclo del agua', 'Shuri ha montado una estación meteorológica en la torre Stark.',
    ['El agua puede estar en estado sólido (hielo), líquido o gaseoso (vapor). El calor favorece que el agua líquida se evapore. Al enfriarse, el vapor puede condensarse en gotas. Si las gotas crecen, caen como lluvia. Parte del agua vuelve a ríos y mares.',
      'Pon agua fría con hielo en un vaso. Las gotas del exterior vienen del vapor del aire, que se enfría al tocar el vaso. El agua del interior no atraviesa el vidrio.'],
    ['Identifica el cambio', 'Reconoce los estados del agua que detectan los sensores de Shuri.', [
      ['Tony saca hielo de un congelador. ¿En qué estado está?', 'Sólido', 'Líquido', 'Gaseoso', 'El hielo es agua sólida.'],
      ['JARVIS analiza una gota de lluvia. ¿En qué estado está?', 'Líquido', 'Sólido', 'Gaseoso', 'La lluvia está formada por gotas líquidas.'],
      ['¿Qué estado del agua hay en el aire cuando hablamos de vapor?', 'Gaseoso', 'Sólido', 'Líquido', 'El vapor de agua es un gas invisible.'],
      ['El hielo del taller se convierte en agua líquida. ¿Qué cambio es?', 'Fusión', 'Condensación', 'Congelación', 'Al fundirse, el agua pasa de sólido a líquido.'],
      ['Pepper deja agua en el congelador. ¿Qué cambio espera?', 'Congelación', 'Evaporación', 'Fusión', 'Al congelarse, el agua pasa de líquido a sólido.'],
      ['El agua de una bandeja disminuye durante la tarde. ¿Qué cambio explica esto?', 'Evaporación', 'Congelación', 'Condensación', 'Parte del agua líquida ha pasado al aire como vapor.'],
      ['Aparecen gotas por fuera del vaso frío de Shuri. ¿Qué cambio ocurre?', 'Condensación', 'Evaporación', 'Fusión', 'El vapor del aire se enfría y pasa a líquido.'],
      ['Una nube se forma cuando parte del vapor se enfría. ¿Qué produce la condensación?', 'Gotitas líquidas', 'Vapor más caliente', 'Luz solar', 'Al condensarse, el vapor forma gotas diminutas.'],
      ['¿Qué cambio devuelve el agua líquida de una nube a forma de vapor si parte de la nube se calienta?', 'Evaporación', 'Precipitación', 'Congelación', 'El agua líquida puede volver a convertirse en vapor.']
    ]],
    ['Resuelve en la estación', 'Aplica el ciclo del agua a experimentos y observaciones de los Vengadores.', [
      ['¿Dónde se seca antes el paño del robot en un día soleado y sin viento?', 'Al sol', 'A la sombra', 'Dentro del congelador', 'El calor favorece la evaporación.'],
      ['El radar muestra lluvia. ¿Cómo llama JARVIS a esa parte del ciclo?', 'Precipitación', 'Evaporación', 'Congelación', 'La precipitación es el agua que cae de las nubes.'],
      ['Tras la lluvia, ¿adónde puede ir el agua que corre por la calle?', 'A un río', 'A una estrella', 'Al interior del Sol', 'La escorrentía puede alimentar ríos y otros cursos de agua.'],
      ['Pepper ve agua en el espejo frío después de una ducha. ¿De dónde viene?', 'Del vapor del aire', 'Del vidrio', 'De la luz del baño', 'El vapor se condensa sobre el espejo frío.'],
      ['¿Qué necesita una gota del suelo para evaporarse con mayor facilidad?', 'Calor', 'Congelarse primero', 'Quedarse sin aire', 'El calor ayuda a que el agua líquida se evapore.'],
      ['¿Qué orden registra el sensor desde un charco hasta que vuelve a llover?', 'Evaporación, condensación y lluvia', 'Lluvia, congelación y evaporación', 'Condensación, lluvia y evaporación', 'El agua se evapora, forma gotas en las nubes y puede caer como lluvia.'],
      ['¿Qué debe mantener igual Shuri para comparar cuánto tarda en secarse un paño al sol y otro a la sombra?', 'El paño y la cantidad de agua', 'El lugar de cada paño', 'La cantidad de luz en ambos', 'Si cambia solo la exposición al sol, la comparación es más justa.'],
      ['El charco de Tony se secó. ¿Dónde está parte del agua?', 'En el aire como vapor', 'Ha dejado de existir', 'Toda se ha congelado', 'La evaporación mueve el agua al aire.'],
      ['JARVIS quiere mostrar condensación. ¿Qué prueba puede hacer sin calentar nada?', 'Observar un vaso con hielo en una habitación húmeda', 'Mirar un vaso vacío al sol', 'Dejar un cubito en el congelador', 'El aire cercano al vaso frío se enfría y el vapor forma gotas.']
    ]]],
  ['plantas', 'Las plantas y su entorno', 'Pepper y Groot cuidan el huerto de la torre Stark.',
    ['La raíz sujeta la planta y absorbe agua y sales minerales. El tallo la sostiene y transporta sustancias. Las hojas usan la luz, el agua y un gas del aire para fabricar alimento. Muchas plantas con flor producen frutos con semillas.',
      'Dos plantas iguales reciben la misma agua. Una está cerca de una ventana y otra apenas recibe luz. Si comparamos cómo crecen, podemos estudiar el efecto de la luz.'],
    ['Explora el huerto', 'Distingue las partes de una planta y lo que necesita para vivir.', [
      ['¿Qué parte de la lechuga está bajo tierra y absorbe agua?', 'La raíz', 'La flor', 'La hoja', 'La raíz toma agua del suelo.'],
      ['¿Qué parte sostiene las hojas del girasol de Groot?', 'El tallo', 'El fruto', 'La raíz', 'El tallo sostiene las hojas y otras partes.'],
      ['¿Qué parte suele captar más luz en la tomatera de Pepper?', 'Las hojas', 'Las raíces', 'Las semillas enterradas', 'Las hojas captan luz para fabricar alimento.'],
      ['¿En qué parte de un tomate encuentra Pepper las semillas?', 'En el fruto', 'En el tallo', 'En la raíz', 'El tomate es un fruto con semillas.'],
      ['¿Qué necesita una planta para fabricar alimento en sus hojas?', 'Luz', 'Arena seca únicamente', 'Pintura verde', 'La luz aporta la energía que necesita.'],
      ['¿Qué obtiene una planta del aire para fabricar alimento?', 'Dióxido de carbono', 'Arena', 'Sal', 'El dióxido de carbono es un gas del aire.'],
      ['JARVIS sigue el agua que sube desde la raíz hasta las hojas. ¿Por dónde pasa?', 'Por el tallo', 'Solo por los pétalos', 'Por fuera de la planta', 'El tallo transporta agua hacia las hojas.'],
      ['¿Qué hace una semilla cuando le sale primero una raicilla?', 'Germina', 'Se evapora', 'Maduró como fruto', 'Germinar es empezar a desarrollar una planta.'],
      ['¿Por qué muchos frutos ayudan a la planta?', 'Protegen sus semillas y pueden ayudar a repartirlas', 'Sustituyen siempre a las raíces', 'Eliminan la necesidad de luz', 'Las semillas pueden viajar con animales, agua o viento, según la planta.']
    ]],
    ['Experimenta con Groot', 'Elige cuidados y compara resultados en el huerto.', [
      ['La tierra está seca y la planta necesita agua. ¿Qué hace Pepper?', 'Riega la tierra', 'Pinta las hojas', 'Corta todas las raíces', 'La raíz toma agua de la tierra.'],
      ['¿Dónde coloca Groot una planta de huerto que necesita luz?', 'Cerca de una ventana luminosa', 'En un cajón cerrado', 'En una caja sin agujeros', 'Una ventana luminosa deja que la planta reciba luz.'],
      ['¿Qué puede sembrar Pepper para que nazca una judía?', 'Una semilla de judía', 'Un trozo de vidrio', 'Una gota de agua sola', 'Dentro de una semilla puede empezar una nueva planta.'],
      ['Pepper riega y observa dos plantas. ¿Qué puede medir cada semana?', 'Su altura', 'Lo que imaginan', 'El color del robot', 'Medir la altura ayuda a comparar el crecimiento.'],
      ['Una maceta tiene agujeros abajo. ¿Para qué sirven?', 'Para que salga el exceso de agua', 'Para esconder las hojas', 'Para que la luz no entre', 'Los agujeros ayudan a evitar que el suelo quede encharcado.'],
      ['Groot usa una regla para medir brotes. ¿Qué unidad le sirve?', 'Centímetros', 'Litros', 'Minutos', 'Los centímetros sirven para medir longitudes.'],
      ['Groot compara luz y sombra. ¿Qué tiene que mantener igual?', 'El tipo de planta y la cantidad de agua', 'La cantidad de luz', 'La altura final', 'Así puede observar el efecto de la luz.'],
      ['Dos plantas recibieron distinta luz y distinta agua. ¿Puede Pepper saber qué causó la diferencia?', 'Todavía no: debe cambiar una cosa cada vez', 'Sí: siempre es la luz', 'Sí: siempre es el agua', 'Con dos variables distintas, hay más de una explicación.'],
      ['Un grupo de semillas creció más. ¿Qué hace JARVIS para comprobar que el resultado se repite?', 'Repite la prueba con más semillas', 'Borra las medidas', 'Cambia todas las condiciones a la vez', 'Repetir una prueba ayuda a comprobar sus resultados.']
    ]]],
  ['materiales', 'Materiales y sus propiedades', 'Tony y Shuri eligen materiales para una misión de rescate.',
    ['Las propiedades ayudan a elegir un material. Un material transparente deja ver a través de él. Un material impermeable impide que pase el agua. Algunos materiales son flexibles y se doblan, y algunos metales, como el hierro, son atraídos por un imán.',
      'Para proteger un mapa de la lluvia y poder leerlo, Shuri prueba una funda transparente e impermeable. Un papel sin proteger se puede mojar.'],
    ['Detecta propiedades', 'Identifica propiedades con las pruebas del taller.', [
      ['Tony mira por el visor y ve el taller con claridad. ¿Cómo es el visor?', 'Transparente', 'Opaco', 'Absorbente', 'Un material transparente permite ver a través de él.'],
      ['La esponja de Pepper retiene agua. ¿Qué propiedad muestra?', 'Es absorbente', 'Es impermeable', 'Es magnética', 'Un material absorbente recoge líquido.'],
      ['JARVIS dobla una goma sin romperla. ¿Cómo es la goma?', 'Flexible', 'Opaca por definición', 'Rígida', 'Un material flexible puede doblarse.'],
      ['Cuando llueve, una cubierta impide que el agua pase. ¿Cómo es?', 'Impermeable', 'Absorbente', 'Magnética', 'El agua no atraviesa un material impermeable.'],
      ['¿Cuál de estos materiales atrae normalmente un imán del taller?', 'El hierro', 'La madera', 'El vidrio', 'El hierro es atraído por los imanes.'],
      ['Pepper prueba un panel por el que no se ve el otro lado. ¿Qué propiedad observa?', 'Es opaco', 'Es transparente', 'Es elástico', 'Un material opaco no deja ver lo que hay detrás.'],
      ['Una cinta vuelve a su forma tras estirarla un poco. ¿Qué propiedad tiene?', 'Elasticidad', 'Transparencia', 'Absorción', 'Un material elástico recupera su forma tras deformarse.'],
      ['La cuchara de metal se calienta en agua tibia. ¿Qué muestra?', 'El metal conduce el calor', 'El metal se disuelve', 'El metal repele el agua', 'Muchos metales permiten que el calor se transmita con facilidad.'],
      ['La funda puede doblarse, ver a través de ella y frenar la lluvia. ¿Qué describe Shuri?', 'Tres propiedades del mismo material', 'Solo una propiedad', 'Tres estados del agua', 'Un material puede tener varias propiedades a la vez.']
    ]],
    ['Elige para la misión', 'Justifica la elección del material con una prueba.', [
      ['¿Qué usaría Tony para secar una mesa mojada?', 'Una esponja', 'Una placa de vidrio', 'Una bolsa cerrada', 'La esponja absorbe el agua.'],
      ['¿Qué ayuda a Pepper a consultar el mapa sin sacarlo de su funda?', 'Una funda transparente', 'Una caja de madera', 'Una bolsa de papel negro', 'La transparencia deja ver el mapa.'],
      ['¿Qué elegirías para una correa que tenga que doblarse?', 'Una tira flexible de goma', 'Una placa rígida de vidrio', 'Un bloque de piedra', 'La goma flexible puede adaptarse a la forma.'],
      ['¿Qué prueba sirve para comparar dos telas que podrían proteger de la lluvia?', 'Echar la misma cantidad de agua sobre cada una', 'Mirar cuál es más roja', 'Oler las dos telas', 'Las gotas muestran si el agua atraviesa el material.'],
      ['¿Qué descubre Shuri con un imán que atrae hierro pero no aluminio?', 'Algunos metales son atraídos por imanes y otros no', 'Todos los metales son imanes', 'Ningún metal es atraído', 'El resultado depende del metal.'],
      ['¿Por qué Pepper elige madera para el mango de un utensilio caliente?', 'Transmite peor el calor que el metal', 'Es transparente', 'Es un imán', 'Una madera seca suele conducir peor el calor que el metal.'],
      ['Tony compara cuánto absorben dos papeles. ¿Qué mantiene igual?', 'El tamaño del papel y la cantidad inicial de agua', 'El tipo de papel', 'El agua que sobra al final', 'Conviene cambiar solo el tipo de papel.'],
      ['Una funda seca el mapa, pero tapa su dibujo. ¿Qué mejora necesita?', 'También debe ser transparente', 'Tiene que absorber más', 'Tiene que ser magnética', 'La misión exige ver el mapa además de protegerlo del agua.'],
      ['¿Qué dato ayuda a repetir la prueba de impermeabilidad de Shuri?', 'Cuánta agua usó y durante cuánto tiempo', 'La hora a la que llegó Tony', 'El color del laboratorio', 'Anotar cantidades y tiempos hace que otra persona pueda repetir la prueba.']
    ]]],
  ['cuerpo', 'El cuerpo en movimiento', 'Shuri prepara una prueba de movimiento para una nueva armadura de rescate.',
    ['Los huesos sostienen el cuerpo y protegen órganos. Las articulaciones son las uniones que permiten mover muchas partes del esqueleto. Los músculos tiran de los huesos al contraerse. El corazón bombea sangre y los pulmones ayudan a tomar oxígeno del aire.',
      'Dobla el codo despacio. El codo es la articulación y los músculos del brazo tiran de los huesos. El codo permite mover el antebrazo sin doblar el hueso.'],
    ['Identifica el sistema', 'Ayuda a JARVIS a relacionar huesos, músculos y órganos con lo que hacen.', [
      ['¿Qué parte protege el cerebro de Tony dentro de su cabeza?', 'El cráneo', 'El codo', 'La rodilla', 'El cráneo rodea y protege el cerebro.'],
      ['¿Qué parte permite doblar la pierna al caminar?', 'La articulación de la rodilla', 'Un hueso que se dobla', 'El cráneo', 'La rodilla conecta huesos de la pierna y permite moverla.'],
      ['¿Qué órganos usa Pepper para respirar?', 'Los pulmones', 'Los codos', 'Los oídos', 'Los pulmones permiten intercambiar gases con el aire.'],
      ['¿Qué órgano bombea la sangre que mide el sensor?', 'El corazón', 'El estómago', 'El pulmón', 'El corazón impulsa sangre por el cuerpo.'],
      ['¿Qué tira del hueso para levantar el brazo?', 'Un músculo al contraerse', 'El pelo al moverse', 'La piel al enfriarse', 'Al contraerse, el músculo tira del hueso al que está unido.'],
      ['¿Qué huesos ayudan a proteger el corazón y los pulmones?', 'Las costillas', 'Los huesos del pie', 'Los huesos de la mano', 'Las costillas forman una caja alrededor de esos órganos.'],
      ['¿Qué hacen las articulaciones y los músculos cuando Shuri gira el brazo?', 'La articulación permite el movimiento y los músculos lo producen', 'El músculo es el hueso que se dobla', 'La articulación bombea la sangre', 'Las articulaciones unen huesos y permiten que los músculos los muevan.'],
      ['¿Por qué trabajan juntos corazón y pulmones cuando Tony corre?', 'Los pulmones aportan oxígeno a la sangre y el corazón la bombea', 'Los pulmones bombean la sangre y el corazón aspira aire', 'Los dos órganos fabrican huesos', 'La sangre lleva oxígeno a los músculos.'],
      ['El robot se mueve por un motor. ¿Qué comparación es útil con el cuerpo?', 'El músculo produce movimiento y la articulación permite girar', 'El corazón es una bisagra del brazo', 'Un hueso se dobla como un cable', 'Los músculos y las articulaciones cumplen funciones distintas.']
    ]],
    ['Prueba el movimiento', 'Interpreta las observaciones del sensor y elige una prueba segura.', [
      ['Cuando Pepper se agacha, ¿qué articulaciones dobla en las piernas?', 'Las rodillas', 'Los codos', 'Las muñecas', 'Agacharse implica doblar las articulaciones de las piernas.'],
      ['Tony acaba de correr un poco. ¿Cómo suele respirar?', 'Más deprisa que en reposo', 'Siempre igual', 'Deja de respirar', 'Al moverse, el cuerpo suele tomar aire más deprisa.'],
      ['¿Qué cuenta JARVIS para medir el pulso?', 'Latidos', 'Parpadeos', 'Pasos', 'El pulso permite contar latidos del corazón.'],
      ['¿Qué comparación muestra el efecto de moverse sobre el pulso?', 'Medir antes y justo después del movimiento', 'Medir solo después', 'Medir solo la altura', 'Una medida en reposo sirve de comparación.'],
      ['Shuri cuenta latidos durante 30 segundos. ¿Cuánto debe contar la próxima vez para comparar?', 'Otros 30 segundos', '5 segundos', 'Cualquier tiempo', 'Comparar medidas tomadas durante el mismo tiempo es más fácil.'],
      ['El pulso de Pepper baja tras descansar. ¿Qué observó el sensor?', 'Menos latidos en el mismo tiempo', 'Más huesos en el brazo', 'El aire se hizo más frío', 'Un pulso más bajo significa menos latidos por unidad de tiempo.'],
      ['Tony hizo cinco saltos y Shuri veinte. ¿Qué conviene igualar para comparar la misma prueba?', 'La cantidad de saltos y el tiempo de medida', 'El pulso final de cada persona', 'El nombre de cada persona', 'Con la misma actividad y el mismo tiempo de medida se comparan condiciones parecidas.'],
      ['JARVIS registra 36 latidos en 30 segundos y luego 44 en 30 segundos. ¿Qué muestra?', 'Que el pulso aumentó', 'Que el pulso bajó', 'Que ambas medidas son iguales', 'En el mismo intervalo, más latidos indican un pulso más rápido.'],
      ['Pepper necesita explicar una subida de pulso tras moverse. ¿Qué explicación encaja?', 'Los músculos necesitan más oxígeno y el corazón bombea más deprisa', 'Los huesos absorben el aire', 'Las articulaciones se convierten en músculos', 'La sangre transporta oxígeno hacia los músculos activos.']
    ]]]
];

const language = [
  ['ortografia', 'Ortografía · B, V y H', 'Pepper revisa los mensajes que se envían desde la torre Stark.',
    ['En palabras como cambio y también, se escribe m antes de b. Algunas familias conservan la letra de su raíz, como vuelo y volar. La h de hielo y herramienta se escribe aunque sea muda.',
      'JARVIS revisa «El robot camvia la batería». La forma correcta es «El robot cambia la batería» porque usamos m antes de b.'],
    ['Elige la palabra', 'Encuentra la palabra que está bien escrita.', [
      ['Tony necesita una pieza para dar energía al robot.', 'batería', 'vatería', 'hatería', 'Batería se escribe con b inicial.'],
      ['Shuri mira cómo sube el dron en el aire.', 'vuelo', 'buelo', 'hvuelo', 'Vuelo y volar se escriben con v.'],
      ['Pepper saca del congelador agua sólida.', 'hielo', 'ielo', 'vielo', 'La h de hielo es muda y se escribe.'],
      ['JARVIS señala una caja con piezas nuevas.', 'herramienta', 'erramienta', 'verramienta', 'Herramienta se escribe con h inicial.'],
      ['Tony prepara un recambio para el casco.', 'cambio', 'canbio', 'camvio', 'Se escribe m antes de b: cambio.'],
      ['Shuri encontró además un tornillo.', 'también', 'tanbién', 'tamvién', 'También lleva m antes de b.'],
      ['Pepper quiere mandar un informe por radio. ¿Qué verbo usa?', 'enviar', 'embiar', 'enbiar', 'Enviar se escribe con n antes de v.'],
      ['JARVIS guarda un enlace para saltar a otra página.', 'vínculo', 'bínculo', 'hínculo', 'Vínculo empieza por v y lleva tilde en la í.'],
      ['¿Cómo se escribe la acción de juntar dos tecnologías?', 'combinar', 'conbinar', 'comvinar', 'Combinar se escribe con m antes de b.']
    ]],
    ['Revisa el mensaje', 'Corrige una palabra en un informe de los Vengadores.', [
      ['«Shuri quiere ___ el dron».', 'volar', 'bolar', 'holar', 'Volar se escribe con v, como vuelo.'],
      ['«El robot está ___ de la mesa».', 'debajo', 'devajo', 'dehajo', 'Debajo se escribe con b.'],
      ['«Pepper va a ___ la puerta».', 'abrir', 'avrir', 'habrir', 'Abrir se escribe con b y sin h.'],
      ['«Tony ___ la pieza dañada».', 'cambia', 'canbia', 'camvia', 'En cambia va m antes de b.'],
      ['«Shuri ___ el informe por radio».', 'envía', 'embía', 'enbía', 'Envía lleva n antes de v y tilde en la í.'],
      ['«La estación mide la ___ del aire».', 'humedad', 'umedad', 'vumedad', 'Humedad pertenece a la familia de húmedo.'],
      ['«Pepper ___ guardado la batería».', 'ha', 'a', 'va', 'Ha, del verbo haber, acompaña a guardado.'],
      ['«Tony va ___ probar la armadura».', 'a', 'ha', 'ah', 'En va a probar, a es una preposición.'],
      ['«¡___! JARVIS, ya entiendo cómo funciona».', 'Ah', 'Ha', 'A', 'La interjección ah expresa sorpresa o comprensión.']
    ]]],
  ['tildes', 'Acentos y tildes', 'JARVIS ha perdido algunas tildes de su archivo de misiones.',
    ['La sílaba tónica es la que suena más fuerte. Si es la última, la palabra es aguda. Si es la penúltima, es llana. Si es la antepenúltima, es esdrújula. Las agudas llevan tilde si terminan en vocal, n o s. Las llanas llevan tilde si terminan en otras consonantes. Las esdrújulas siempre la llevan.',
      'En robot, la fuerza está en bot y no lleva tilde. En lá-piz, la fuerza está en lá y lleva tilde porque es llana y termina en z.'],
    ['Encuentra la sílaba fuerte', 'Lee las palabras en voz alta y clasifícalas.', [
      ['JARVIS anota «robot». ¿Qué sílaba suena más fuerte?', 'bot', 'ro', 'Las dos igual', 'Robot es aguda: ro-BOT.'],
      ['Shuri escribe «láser». ¿Qué sílaba suena más fuerte?', 'lá', 'ser', 'Las dos igual', 'Láser es llana: LÁ-ser.'],
      ['Tony escribe «música». ¿Qué sílaba suena más fuerte?', 'mú', 'si', 'ca', 'Música es esdrújula: MÚ-si-ca.'],
      ['Pepper dice «motor». ¿Qué tipo de palabra es?', 'Aguda', 'Llana', 'Esdrújula', 'La sílaba fuerte es la última: mo-TOR.'],
      ['JARVIS dice «casco». ¿Qué tipo de palabra es?', 'Llana', 'Aguda', 'Esdrújula', 'La sílaba fuerte es la penúltima: CAS-co.'],
      ['Tony dice «cámara». ¿Qué tipo de palabra es?', 'Esdrújula', 'Aguda', 'Llana', 'La sílaba fuerte es la antepenúltima: CÁ-ma-ra.'],
      ['Pepper lee «panel». ¿Por qué no lleva tilde?', 'Es aguda y termina en l', 'Es llana y termina en l', 'Las agudas siempre llevan tilde', 'Las agudas llevan tilde si acaban en vocal, n o s.'],
      ['Shuri escribe «móvil». ¿Por qué lleva tilde?', 'Es llana y termina en l', 'Es aguda y termina en l', 'Todas las palabras con i llevan tilde', 'Las llanas que terminan en l llevan tilde.'],
      ['JARVIS escribe «brújula». ¿Qué regla explica su tilde?', 'Las esdrújulas siempre llevan tilde', 'Las llanas acabadas en vocal llevan tilde', 'Las palabras con u siempre llevan tilde', 'La fuerza está en BRÚ, la antepenúltima sílaba.']
    ]],
    ['Restaura las tildes', 'Completa el informe con la forma correcta.', [
      ['«Tony pulsa el ___ rojo».', 'botón', 'boton', 'bóton', 'Botón es aguda y termina en n.'],
      ['«Shuri usa un ___».', 'lápiz', 'lapiz', 'lapíz', 'Lápiz es llana y termina en z.'],
      ['«Pepper enciende la ___».', 'música', 'musica', 'musíca', 'Música es esdrújula.'],
      ['«El casco del ___ carga».', 'robot', 'róbot', 'robót', 'Robot es aguda y termina en t.'],
      ['«JARVIS revisa el ___».', 'cable', 'cáble', 'cablé', 'Cable es llana y termina en vocal.'],
      ['«La ___ detecta movimiento».', 'cámara', 'camara', 'camára', 'Cámara es esdrújula.'],
      ['«El ___ de luz está listo».', 'láser', 'laser', 'lasér', 'Láser es llana y termina en r.'],
      ['«Pepper sube en el ___».', 'ascensor', 'ascensór', 'ascénsor', 'Ascensor es aguda y acaba en r.'],
      ['«JARVIS prepara una misión ___».', 'rápida', 'rapida', 'rapída', 'Rápida es esdrújula y siempre se escribe con tilde.']
    ]]],
  ['lectura', 'Lectura y comprensión', 'JARVIS necesita que interpretes mensajes y notas de misión.',
    ['Antes de responder, busca quién actúa, qué hace, dónde y cuándo. Algunas respuestas aparecen en el texto. Otras se pueden deducir si juntas dos pistas. El tema principal resume de qué trata el mensaje.',
      '«Pepper deja el casco en la mesa antes de entrar al ascensor». Si te preguntan dónde está el casco, busca el lugar escrito. Si preguntan si Pepper lo lleva puesto, deduce que no porque lo dejó en la mesa.'],
    ['Localiza la pista', 'Busca información explícita en las notas de los Vengadores.', [
      ['«Tony dejó el casco en la mesa». ¿Dónde está el casco?', 'En la mesa', 'En el ascensor', 'En el suelo', 'La nota dice en la mesa.'],
      ['«Shuri abre el taller a las nueve». ¿Quién lo abre?', 'Shuri', 'Tony', 'Pepper', 'Shuri realiza la acción de abrir.'],
      ['«Pepper llevó dos lentes al taller». ¿Cuántas llevó?', 'Dos', 'Una', 'Tres', 'El número aparece en el mensaje.'],
      ['«El dron de Peter aterrizó junto a la ventana tras la prueba». ¿Dónde aterrizó?', 'Junto a la ventana', 'En el tejado', 'Junto a la puerta', 'El lugar aparece después de aterrizó.'],
      ['«Primero, Shuri revisó la batería. Después encendió el dron». ¿Qué hizo primero?', 'Revisó la batería', 'Encendió el dron', 'Apagó la luz', 'Primero marca la primera acción.'],
      ['«Pepper pidió el botón azul, pero el robot trajo el rojo». ¿Qué color pidió?', 'Azul', 'Rojo', 'Verde', 'El color pedido y el que llegó son distintos.'],
      ['«Si llueve, la prueba será dentro. Si sale el sol, será en el patio». JARVIS anuncia lluvia. ¿Dónde será?', 'Dentro', 'En el patio', 'En el tejado', 'La primera condición se aplica cuando llueve.'],
      ['«Tony no encontró el visor en la caja azul. Shuri lo vio en la verde». ¿En qué caja estaba?', 'En la verde', 'En la azul', 'En ninguna', 'La segunda frase aclara dónde estaba el visor.'],
      ['«Pepper apagó el motor antes de entrar. JARVIS encendió las luces tras su llegada». ¿Qué ocurrió antes de entrar?', 'Pepper apagó el motor', 'JARVIS encendió las luces', 'Pepper abrió el invernadero', 'Antes de entrar indica cuándo se apagó el motor.']
    ]],
    ['Deduce el informe', 'Usa pistas y encuentra la idea principal.', [
      ['«El taller estaba oscuro. Pepper pulsó el interruptor y pudo ver». ¿Qué encendió?', 'La luz', 'La ducha', 'El congelador', 'El cambio de oscuridad a luz indica qué encendió.'],
      ['«Peter entró con el paraguas mojado». ¿Qué tiempo hacía probablemente?', 'Llovía', 'Había niebla seca', 'Hacía mucho sol', 'Un paraguas mojado es una pista de lluvia.'],
      ['«Shuri cerró el grifo y el agua dejó de salir». ¿Por qué dejó de salir?', 'Porque cerró el grifo', 'Porque abrió la ventana', 'Porque guardó el robot', 'La acción de cerrar causó el cambio.'],
      ['«Pepper probó un casco pequeño y otro grande. El del medio fue el único cómodo». ¿Cuál llevará?', 'El mediano', 'El pequeño', 'El grande', 'El tamaño mediano fue el único cómodo.'],
      ['«Tony regó las plantas, quitó hojas secas y midió los brotes». ¿De qué trata la nota?', 'De cuidar el huerto', 'De pintar el taller', 'De pilotar un dron', 'Todas las acciones tienen que ver con las plantas.'],
      ['«La puerta del taller estaba cerrada. Pepper oyó a JARVIS detrás». ¿Dónde estaba la voz?', 'Al otro lado de la puerta', 'Dentro de su zapato', 'En el patio', 'Detrás de la puerta orienta la ubicación de la voz.'],
      ['«JARVIS dice que le falta energía. El taller está abierto y tiene cargadores». ¿Qué plan encaja?', 'Ir al taller a recargar', 'Cerrar el taller y salir', 'Empezar una carrera', 'La falta de energía y los cargadores dan el plan.'],
      ['«Shuri anotó la hora, midió el agua y repitió la prueba tres veces». ¿Qué título resume mejor?', 'Cómo hizo Shuri el experimento', 'El traje de Tony', 'Un paseo de Pepper', 'El texto cuenta pasos de un experimento.'],
      ['«Tony dejó una nota que decía “Vuelvo antes de cenar”. Pepper ve que son las cinco». ¿Qué podemos asegurar?', 'Tony escribió que esperaba volver antes de cenar', 'Tony ya está en casa', 'La cena ya terminó', 'La nota dice su intención, pero todavía no sabemos si ha vuelto.']
    ]]],
  ['frases', 'Construye y analiza frases', 'JARVIS organiza instrucciones para que el equipo de rescate las entienda a la primera.',
    ['Una oración suele tener un verbo que cuenta una acción o estado. Cuando el sujeto está escrito, puedes buscar quién realiza la acción o de quién se habla. Empieza con mayúscula y termina según lo que quieras expresar: punto, interrogación o exclamación.',
      'En «Shuri carga el dron», Shuri es el sujeto y carga es el verbo. «¿Carga Shuri el dron?» pregunta por la misma acción y usa signos al principio y al final.'],
    ['Encuentra el sujeto y el verbo', 'Analiza las frases del informe de los Vengadores.', [
      ['En «Tony arregla el casco», ¿quién arregla el casco?', 'Tony', 'El casco', 'Arregla', 'Tony es el sujeto que hace la acción.'],
      ['En «Pepper abre la puerta», ¿cuál es el verbo?', 'abre', 'Pepper', 'puerta', 'Abre indica la acción.'],
      ['En «JARVIS cuenta los pasos», ¿quién cuenta?', 'JARVIS', 'Los pasos', 'Cuenta', 'JARVIS es quien cuenta los pasos.'],
      ['En «Los robots llevan el mapa», ¿cuál es el sujeto completo?', 'Los robots', 'El mapa', 'Llevan el mapa', 'Los robots son quienes llevan el mapa.'],
      ['En «Shuri y Pepper prueban las luces», ¿cuál es el verbo?', 'prueban', 'Shuri y Pepper', 'luces', 'Prueban cuenta lo que hacen Shuri y Pepper.'],
      ['En «Esta tarde llegarán los Vengadores», ¿quiénes llegarán?', 'Los Vengadores', 'Esta tarde', 'Llegarán', 'El sujeto puede aparecer detrás del verbo.'],
      ['En «La luz del casco parpadea», ¿cuál es el sujeto completo?', 'La luz del casco', 'El casco', 'Parpadea', 'La frase habla de la luz del casco.'],
      ['En «Pepper está tranquila», ¿qué palabra expresa el estado?', 'está', 'Pepper', 'tranquila', 'Está es el verbo y enlaza el sujeto con su estado.'],
      ['En «Hoy probamos el motor», ¿quién realiza la acción aunque no aparezca escrito?', 'Nosotros o nosotras', 'Ellos o ellas', 'Tú', 'La forma probamos nos indica que habla el grupo que incluye a quien lo dice.']
    ]],
    ['Repara la oración', 'Elige una oración clara y bien escrita para el canal de JARVIS.', [
      ['¿Qué frase de Tony empieza con mayúscula y termina con punto?', 'El dron está listo.', 'el dron está listo.', 'El dron está listo', 'Las afirmaciones empiezan con mayúscula y acaban con punto.'],
      ['Pepper quiere preguntar por la batería. ¿Qué mensaje envía?', '¿Está lista la batería?', 'Está lista la batería.', 'Está lista la batería?', 'Una pregunta directa lleva ¿ al principio y ? al final.'],
      ['JARVIS quiere mostrar sorpresa. ¿Qué mensaje usa?', '¡El robot ya funciona!', 'El robot ya funciona?', '¡el robot ya funciona.', 'La exclamación usa ¡ y !.'],
      ['¿Qué verbo encaja en «Los robots ___ los tornillos»?', 'recogen', 'recoge', 'recoges', 'Los robots es plural, por eso va recogen.'],
      ['¿Qué forma encaja en «Shuri ___ el mapa»?', 'dibuja', 'dibujan', 'dibujamos', 'Shuri es ella, así que corresponde dibuja.'],
      ['¿Qué orden forma una frase clara con las palabras «dron / el / vuela»?', 'El dron vuela.', 'Dron el vuela.', 'El vuela dron.', 'El dron es el sujeto y vuela es su acción.'],
      ['¿Qué frase mantiene el sentido de «Pepper y Tony llegan», pero empieza por «Ahora»?', 'Ahora llegan Pepper y Tony.', 'Ahora llega Pepper y Tony.', 'Ahora llegas Pepper y Tony.', 'Aunque el sujeto se coloque al final, el verbo sigue en plural.'],
      ['¿Qué frase separa correctamente el aviso y la pregunta?', 'El taller está abierto. ¿Entramos?', 'El taller está abierto ¿Entramos.', 'El taller está abierto? Entramos.', 'La afirmación termina con punto y la pregunta con sus signos.'],
      ['El robot escribió «Shuri revisan los sensores». ¿Qué cambio necesita?', 'Shuri revisa los sensores.', 'Shuri revisamos los sensores.', 'Shuri revisas los sensores.', 'Revisa concuerda con Shuri, la persona que hace la acción.']
    ]]],
  nounLesson
];

const miniMissions = {
  agua: 'Dibuja para JARVIS un charco, una nube y lluvia. Une los dibujos con flechas y escribe evaporación, condensación y precipitación.',
  plantas: 'Dibuja una planta para el cuaderno de Pepper. Señala raíz, tallo y hojas, y escribe qué hace cada parte.',
  materiales: 'Para la siguiente misión, clasifica tres objetos que tengas cerca. ¿Cuál deja pasar la luz? ¿Cuál se dobla? ¿Cuál absorbe una gota de agua?',
  cuerpo: 'Mueve despacio una muñeca o un codo. Señala la articulación y explica a Shuri por qué el hueso no necesita doblarse.',
  ortografia: 'Escribe para Pepper un aviso de dos frases que incluya batería, vuelo y hielo. Relee el aviso y rodea la b, la v y la h.',
  tildes: 'Lee en voz alta láser, robot y cámara. Escribe las tres palabras y subraya la sílaba que suena más fuerte.',
  lectura: 'Lee esta nota: «Pepper recogió los guantes justo antes de salir al patio. La mesa se quedó vacía». Escribe qué recogió y explica por qué la mesa quedó vacía.',
  frases: 'Escribe una instrucción que Tony podría mandar por radio. Rodea el verbo y convierte la instrucción en una pregunta.',
  sustantivos: 'Prepara fichas para JARVIS con mochila, Clara, tenis, estación y Portugal. Di qué nombra cada palabra. Analiza el género y el número de los nombres comunes y añade «los guantes» y «las llaves» para practicar el plural.'
};

const topics = [['ciencias', 'Ciencias', 'target', science], ['lengua', 'Lengua', 'book', language]];
function topicCards(rows, baseSize, start = 0) {
  const questionsPerLevel = baseSize / 3;
  return rows.map(([prompt, solution, wrongA, wrongB, tip, writtenAnswers], index) => {
    const labels = [solution, wrongA, wrongB];
    const positions = [0, 1, 2].map(offset => (index + start + offset) % 3);
    return {
      id: String(start + index + 1), level: Math.floor((index % baseSize) / questionsPerLevel) + 1,
      prompt, solution, tip, choices: positions.map(position => ({ label: labels[position] })),
      correct: positions.indexOf(0), ...(writtenAnswers ? { writtenAnswers } : {})
    };
  });
}

export const LESSONS = { ...UNIT_LESSONS };
export const STUDY_ACTIVITIES = { ...UNIT_ACTIVITIES, ...EXAM_ACTIVITIES };
for (const [subject, , , lessons] of topics) for (const [id, label, scene, guide, first, second] of lessons) {
  const modes = [`${id}-identificar`, `${id}-aplicar`];
  LESSONS[id] = { id, label, scene, guide, mission: miniMissions[id], subject, modes };
  for (const [index, [name, description, questions, previous = []]] of [first, second].entries()) {
    const mode = modes[index];
    STUDY_ACTIVITIES[mode] = {
      label: name, description, icon: index ? 'edit' : 'target', lesson: id, subject,
      bank: topicCards([...questions, ...(extraTopicQuestions[id]?.[index] ?? [])], questions.length, previous.length),
      ...(previous.length ? { previousBank: topicCards(previous, previous.length) } : {})
    };
  }
}

export const SUBJECTS = [
  ...topics.map(([id, label, icon]) => ({ id, label, icon, lessons: Object.values(LESSONS).filter(lesson => lesson.subject === id) })),
  { id: 'ingles', label: 'Inglés', icon: 'language', lessons: [{ ...ENGLISH_LESSON, subject: 'ingles', modes: Object.keys(ENGLISH_ACTIVITIES) }, ...Object.values(UNIT_LESSONS)] }
];

export const studyActivity = mode => Object.hasOwn(STUDY_ACTIVITIES, mode) ? STUDY_ACTIVITIES[mode] : null;
export function textItem(mode, id) {
  const activity = studyActivity(mode);
  return activity?.bank.find(item => item.id === id) ??
    activity?.previousBank?.find(item => item.id === id) ?? englishItem(mode, id);
}
