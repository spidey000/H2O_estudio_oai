const forms = ['am', 'is', 'are'];

const reports = [
  ['Tony is in the lab.', 'Tony está en el laboratorio', 'Tony está en el jardín', 'Tony está en la nave', '🔧'],
  ['The helmet is not ready.', 'El casco aún no está listo', 'El casco ya está listo', 'El casco está en la nave', '🛠️'],
  ['We are not alone.', 'No estamos solos', 'Estamos solos', 'Estamos cansados', '🤝'],
  ['Peter and Shuri are at the tower.', 'Peter y Shuri están en la torre', 'Peter y Shuri están en el taller', 'Peter está solo en la torre', '🏙️'],
  ['It is not a real spider.', 'La araña no es de verdad', 'La araña es de verdad', 'Hay dos arañas', '🕷️'],
  ['I am in the suit.', 'Estoy dentro de la armadura', 'Estoy al lado de la armadura', 'La armadura está vacía', '🤖'],
  ['The drones are not in the sky.', 'Los drones no están en el cielo', 'Los drones están en el cielo', 'Solo hay un dron en el cielo', '🔩'],
  ['You are not late, Pepper.', 'Pepper ha llegado a tiempo', 'Pepper llega tarde', 'Pepper está cansada', '⏰'],
  ['Shuri is the new engineer.', 'Shuri es la nueva ingeniera', 'Shuri es la nueva piloto', 'Shuri espera a la ingeniera', '⚙️'],
  ['I’m not afraid of the little robot.', 'No me da miedo el robot pequeño', 'Me da miedo el robot pequeño', 'Me da miedo el robot grande', '🤖'],
  ['The lights are blue, but the reactor is red.', 'Luces azules y reactor rojo', 'Luces rojas y reactor azul', 'Luces y reactor azules', '💡'],
  ['Is the workshop open?', '¿Está abierto el taller?', 'Dice que el taller está abierto', 'Pregunta dónde está el taller', '🚪'],
  ['They aren’t broken. They’re new.', 'No están rotos. Son nuevos', 'Son viejos y están rotos', 'Son nuevos y están rotos', '🦾'],
  ['Pepper isn’t here, but her tablet is.', 'Pepper no está, pero su tableta sí', 'Pepper tiene su tableta', 'Están Pepper y su tableta', '📱'],
  ['Are you and Peter ready for the test?', '¿Estáis tú y Peter listos para la prueba?', 'Pregunta si Peter ya pasó la prueba', 'Dice que la prueba está lista', '🧪'],
  ['The gloves are too small for Hulk.', 'Los guantes son demasiado pequeños para Hulk', 'Los guantes son grandes para Hulk', 'Hulk tiene guantes de su talla', '🧤'],
  ['I am not the pilot. Rhodey is.', 'Yo no soy el piloto. Rhodey sí', 'Tony pilota', 'Rhodey y Tony pilotan', '✈️']
];

const messages = [
  ['I ___ in Stark Tower.', 'Tony informa desde la torre Stark.', 'am'],
  ['Pepper ___ not at the lab.', 'JARVIS avisa de que Pepper ha salido.', 'is'],
  ['We ___ not alone in the tower.', 'Tony y Rhodey oyen a otro Vengador.', 'are'],
  ['The helmet ___ not blue.', 'Shuri revisa el casco rojo y dorado.', 'is'],
  ['They ___ not late for the test.', 'Peter y Kamala llegaron a tiempo.', 'are'],
  ['I ___ not the pilot today.', 'Tony pasa el turno a Rhodey.', 'am'],
  ['The repair bots ___ still here.', 'Los robots esperan otra tarea.', 'are'],
  ['It ___ not a real spider.', 'Peter muestra una araña holográfica.', 'is'],
  ['You ___ not alone, Shuri.', 'Pepper habla con Shuri por radio.', 'are'],
  ['___ the arc reactor ready?', 'Pregunta a JARVIS por el reactor.', 'is'],
  ['___ we in the right lab?', 'Tony busca el taller de Shuri.', 'are'],
  ['___ I next, JARVIS?', 'Preguntas si es tu turno.', 'am'],
  ['Tony and Pepper ___ here, but Shuri is not.', 'JARVIS pasa lista en la torre.', 'are'],
  ['The hologram ___ on, but the screens are off.', 'El holograma funciona. Las pantallas están apagadas.', 'is'],
  ['___ Hulk and Thor at the tower?', 'Pregunta si los dos Vengadores han llegado.', 'are'],
  ['I ___ ready, but my boots are not.', 'Tony espera a que se carguen sus botas.', 'am'],
  ['___ this suit for Rhodey?', 'Comprueba para quién es esta armadura.', 'is']
];

const queries = [
  ['Is Pepper here', 'Pregunta a JARVIS si Pepper está aquí.'],
  ['Are the drones ready', 'Averigua si los drones están listos.'],
  ['Is Tony in the lab', 'Pregunta si Tony está en el taller.'],
  ['Are we on the right floor', 'Pregunta si estáis en la planta correcta de la torre.'],
  ['Is Hulk at the tower', 'Pregunta si Hulk está en la torre.'],
  ['Are you cold Shuri', 'Pregunta a Shuri si tiene frío.'],
  ['Is the suit too heavy', 'Averigua si la armadura pesa demasiado.'],
  ['Am I next for the test', 'Pregunta si eres el siguiente en probar la armadura.'],
  ['Is this helmet for Rhodey', 'Pregunta si este casco es para Rhodey.'],
  ['Why is the reactor red', 'Pregunta por qué el reactor es rojo.'],
  ['Where are my spare gloves', 'Pregunta dónde están tus guantes de repuesto.'],
  ['Where is the blue helmet', 'Pregunta dónde está el casco azul.'],
  ['Why are the lights off', 'Pregunta por qué las luces están apagadas.'],
  ['Who is in the repair room', 'Pregunta quién está en la sala de reparaciones.'],
  ['Why am I on the screen', 'Pregunta por qué apareces en la pantalla.'],
  ['What color are the new drones', 'Pregunta de qué color son los drones nuevos.'],
  ['Where are Tony and Pepper', 'Pregunta dónde están Tony y Pepper.']
];

const conversations = [
  ['Is Tony in the lab?', 'Lo ves junto al reactor.', 'Yes, he is.', 'No, he isn’t.', 'Yes, she is.'],
  ['Are the drones outside?', 'Los drones siguen en sus cajas.', 'No, they aren’t.', 'Yes, they are.', 'No, it isn’t.'],
  ['Is the helmet ready?', 'La luz del casco aún está apagada.', 'No, it isn’t.', 'Yes, it is.', 'No, he isn’t.'],
  ['Are you with Shuri?', 'Shuri está a tu lado.', 'Yes, I am.', 'No, I’m not.', 'Yes, she is.'],
  ['Is Pepper the pilot?', 'Rhodey está a los mandos.', 'No, she isn’t.', 'Yes, she is.', 'No, they aren’t.'],
  ['Are we in Stark Tower?', 'Estáis en la torre Stark.', 'Yes, we are.', 'No, we aren’t.', 'Yes, I am.'],
  ['Are Peter and Kamala safe?', 'Están a salvo en el taller.', 'Yes, they are.', 'No, they aren’t.', 'Yes, he is.'],
  ['Is it a real spider?', 'Es el holograma de Peter.', 'No, it isn’t.', 'Yes, it is.', 'No, I’m not.'],
  ['Am I on the big screen?', 'JARVIS aparece en la pantalla grande.', 'Yes, you are.', 'Yes, I am.', 'No, you aren’t.'],
  ['Where is the spare helmet?', 'El casco de repuesto está al lado de la puerta.', 'It’s next to the door.', 'They’re next to the door.', 'It’s in the suit.'],
  ['Why are the boots off?', 'Las botas de Tony se están cargando.', 'They’re charging.', 'It’s charging.', 'They’re ready.'],
  ['Who is in the workshop?', 'Pepper está sola en el taller.', 'Pepper is in the workshop.', 'Pepper and Tony are in the workshop.', 'Tony is in the workshop.'],
  ['What color is Rhodey’s suit?', 'Ves una armadura gris.', 'It’s gray.', 'They’re gray.', 'It’s red.'],
  ['Why is Hulk quiet?', 'Hulk se ha dormido.', 'He’s asleep.', 'They’re asleep.', 'He’s hungry.'],
  ['Where are the new robots?', 'Los robots nuevos están bajo la mesa.', 'They’re under the table.', 'It’s under the table.', 'They’re on the roof.'],
  ['Is Shuri at the tower or in Wakanda?', 'El mapa sitúa a Shuri en Wakanda.', 'She’s in Wakanda.', 'She’s at the tower.', 'They’re in Wakanda.'],
  ['Who are the two engineers?', 'Son Tony y Shuri.', 'They’re Tony and Shuri.', 'He’s Tony.', 'They’re Pepper and Rhodey.']
];

function mission(index, speaker) {
  return { id: `stark-${index + 1}`, level: index === 0 ? 1 : index < 9 ? 2 : 3, speaker: index % 3 === 1 ? 'Tony Stark' : speaker };
}

function choicesFor(index, labels, symbol) {
  const shuffled = labels.map((_, offset) => (index + offset) % labels.length);
  return { choices: shuffled.map(position => ({ label: labels[position], ...(symbol ? { symbol: symbol } : {}) })), correct: shuffled.indexOf(0) };
}

export const MISSIONS = {
  listen: reports.map(([prompt, answer, ...alternatives], index) => {
    const symbol = alternatives.pop();
    const card = mission(index, 'JARVIS');
    return { ...card, prompt, ...choicesFor(index, [answer, ...alternatives], symbol), solution: prompt, translation: /[.?!]$/.test(answer) ? answer : answer + '.', audio: `listen-${card.id}` };
  }),
  complete: messages.map(([prompt, clue, answer], index) => ({
    ...mission(index, 'JARVIS'), prompt, clue, choices: forms.map(label => ({ label })), correct: forms.indexOf(answer),
    solution: prompt.replace('___', prompt.startsWith('___') ? answer[0].toUpperCase() + answer.slice(1) : answer),
    tip: prompt.startsWith('___') ? 'Para preguntar, pon el verbo antes del sujeto.' : 'Con I usa am. Con he, she o it, is. Con you, we o they, are.'
  })),
  order: queries.map(([text, clue], index) => {
    const tokens = text.replace('cold Shuri', 'cold, Shuri').split(' ');
    const order = tokens.map((_, position) => (tokens.length + 1 - position) % tokens.length);
    return { ...mission(index, 'JARVIS'), clue, words: order.map(position => tokens[position]), correct: tokens.map((_, position) => order.indexOf(position)),
      solution: text.replace('cold Shuri', 'cold, Shuri') + '?',
      tip: index < 9 ? 'Pon am, is o are delante del sujeto.' : 'Empieza con la palabra interrogativa, luego el verbo y después el sujeto.' };
  }),
  dialogue: conversations.map(([prompt, clue, answer, ...alternatives], index) => {
    const card = mission(index, 'JARVIS');
    return { ...card, prompt, clue, ...choicesFor(index, [answer, ...alternatives]), solution: answer, tip: 'Usa la pista del taller para elegir. Después di la respuesta en voz alta.', audio: `dialogue-${card.id}` };
  })
};
