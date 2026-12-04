import { positionsLesson } from './english-positions.js';

const animals = [
  ['animals', 'Animals · vocabulario', 'Shuri abre el centro de rescate y JARVIS comprueba las fichas de los animales.',
    'Aprende scorpion, dolphin, snake, frog, parrot, lizard, butterfly y worm. En el audio británico, escucha la diferencia entre scorpion /ɔː/ y frog /ɒ/.',
    'This is a butterfly.', 'Elige dos animales y di sus nombres en inglés. Después explica a JARVIS cómo los reconoces.',
    ['Reconoce los animales', 'Adivina con pistas', 'Construye el informe'], [
      ['A frog.', 'Una rana.', 'It can jump. It lives near a pond.', 'A frog', 'A worm', 'A dolphin'],
      ['A parrot.', 'Un loro.', 'It has feathers and a curved beak.', 'A parrot', 'A butterfly', 'A lizard'],
      ['A dolphin.', 'Un delfín.', 'It swims and comes up for air.', 'A dolphin', 'A snake', 'A worm'],
      ['A scorpion.', 'Un escorpión.', 'It has claws and a curved tail.', 'A scorpion', 'A butterfly', 'A frog'],
      ['A snake.', 'Una serpiente.', 'It is long and moves without legs.', 'A snake', 'A dolphin', 'A parrot'],
      ['A lizard.', 'Un lagarto.', 'It has scales, four legs and a long tail.', 'A lizard', 'A worm', 'A frog'],
      ['A butterfly.', 'Una mariposa.', 'This insect has big colourful wings.', 'A butterfly', 'A parrot', 'A snake'],
      ['A worm.', 'Un gusano.', 'This little animal has no legs and lives in the soil.', 'A worm', 'A frog', 'A lizard'],
      ['A dog.', 'Un perro.', 'This animal can bark and wear a collar.', 'A dog', 'A dolphin', 'A scorpion']
    ]],
  ['animal-descriptions', 'Describe animales · it’s y they’re', 'Tony revisa lo que muestran las cámaras del centro de rescate.',
    'Para un animal usa it’s o it isn’t. Para varios usa they’re o they aren’t. It’s significa it is y they’re significa they are.',
    'It isn’t noisy.', 'Presenta un animal y luego dos a JARVIS. Usa una frase afirmativa y otra negativa.',
    ['Escucha las descripciones', 'Elige la forma correcta', 'Ordena las frases'], [
      ['It’s small.', 'Es pequeño.', 'One frog. ___ small.', 'It’s', 'They’re', 'They aren’t'],
      ['They’re green.', 'Son verdes.', 'Two lizards. ___ green.', 'They’re', 'It’s', 'It isn’t'],
      ['It isn’t noisy.', 'No es ruidoso.', 'One quiet butterfly. ___ noisy.', 'It isn’t', 'They aren’t', 'It’s'],
      ['They aren’t quiet.', 'No son silenciosos.', 'The parrots are noisy. ___ quiet.', 'They aren’t', 'It isn’t', 'They’re'],
      ['It’s got a long tail.', 'Tiene una cola larga.', 'One lizard with a long tail. ___ a long tail.', 'It’s got', 'They’re', 'It hasn’t got'],
      ['It hasn’t got legs.', 'No tiene patas.', 'One snake. ___ legs.', 'It hasn’t got', 'It’s got', 'They’re'],
      ['They’re colourful and quiet.', 'Son de muchos colores y silenciosas.', 'Two colourful and quiet butterflies. ___', 'They’re colourful and quiet.', 'It’s colourful and quiet.', 'They aren’t colourful or quiet.'],
      ['It isn’t big, but it’s long.', 'No es grande, pero es largo.', 'One small, long worm. ___', 'It isn’t big, but it’s long.', 'They aren’t big, but they’re long.', 'It isn’t big or long.'],
      ['They aren’t big or noisy.', 'No son grandes ni ruidosos.', 'Two small, quiet worms. ___', 'They aren’t big or noisy.', 'It isn’t big or noisy.', 'They’re big and noisy.']
    ]],
  ['animal-rhythm', 'Ritmo y rimas de animales', 'JARVIS organiza un ensayo de ritmo para el equipo de rescate.',
    'Marca el pulso con palmas. Escucha cómo suena la última palabra y describe animales con big, small, long, tall o noisy.',
    'Little frogs can hop.', 'Inventa dos versos del taller. Di el primero sobre un animal y el segundo sobre varios.',
    ['Escucha el ritmo', 'Encuentra la rima', 'Monta los versos'], [
      ['Little frogs can hop.', 'Las ranitas pueden saltar.', 'Which word rhymes with hop?', 'top', 'hat', 'tip'],
      ['The parrots like the light.', 'A los loros les gusta la luz.', 'Which word rhymes with light?', 'night', 'left', 'let'],
      ['The blue dolphin can play.', 'El delfín azul puede jugar.', 'Which word rhymes with play?', 'day', 'bed', 'pond'],
      ['A long snake slides past a tree.', 'Una serpiente larga se desliza junto a un árbol.', 'Which word rhymes with tree?', 'three', 'try', 'true'],
      ['The butterfly flies high.', 'La mariposa vuela alto.', 'Which word rhymes with high?', 'sky', 'see', 'slow'],
      ['The lizard likes the sun.', 'Al lagarto le gusta el sol.', 'Which word rhymes with sun?', 'fun', 'fin', 'fan'],
      ['Small worms hide below.', 'Los gusanos pequeños se esconden abajo.', 'Which word rhymes with below?', 'go', 'glue', 'get'],
      ['Two tall birds rest by a wall.', 'Dos aves altas descansan junto a un muro.', 'Which word rhymes with wall?', 'tall', 'well', 'wheel'],
      ['The noisy parrot sees a cat.', 'El loro ruidoso ve un gato.', 'Which word rhymes with cat?', 'hat', 'hit', 'hot']
    ]],
  ['animals-that-help', 'Cultura · animales que ayudan', 'Pepper escucha un informe de una misión de rescate en Laguna, Brasil.',
    'En Laguna, algunos delfines y pescadores cooperan. En otros lugares, perros guía y abejas ayudan de maneras diferentes. Lee o escucha para encontrar qué hace cada animal.',
    'The dolphins guide the fish towards the shore.', 'Cuenta a Tony dos maneras distintas en que los animales pueden ayudar. Usa can help.',
    ['Escucha el informe', 'Comprende la misión', 'Cuenta qué hacen'], [
      ['In Laguna, some dolphins guide fish towards the shore.', 'En Laguna, algunos delfines guían a los peces hacia la orilla.', 'Where do the dolphins guide the fish?', 'Towards the shore.', 'To a garden.', 'To a mountain.'],
      ['A guide dog can help people find their way.', 'Un perro guía puede ayudar a las personas a orientarse.', 'Which animal can help people find their way?', 'A guide dog.', 'A worm.', 'A butterfly.'],
      ['Bees carry pollen from flower to flower.', 'Las abejas llevan polen de flor en flor.', 'What do the bees carry?', 'Pollen.', 'Nets.', 'Fish.'],
      ['The fishermen watch for a signal from the dolphins.', 'Los pescadores esperan una señal de los delfines.', 'Who sends the signal?', 'The dolphins.', 'The fishermen.', 'The guide dogs.'],
      ['A dolphin dives near the fishermen.', 'Un delfín se sumerge cerca de los pescadores.', 'Does the dolphin stay above the water?', 'No, it doesn’t.', 'Yes, it does.', 'It climbs a tree.'],
      ['The fishermen use nets to catch fish.', 'Los pescadores usan redes para pescar.', 'What do they use to catch fish?', 'Nets.', 'Rugs.', 'Lights.'],
      ['Some fish are easier for the dolphins to catch after the nets go in.', 'A los delfines les resulta más fácil atrapar algunos peces después de echar las redes.', 'Who can also catch fish after the nets go in?', 'The dolphins.', 'The guide dogs.', 'The bees.'],
      ['A guide dog stops at the edge of the road.', 'Un perro guía se para en el borde de la calle.', 'What does the dog do near the road?', 'It stops.', 'It jumps into water.', 'It looks for pollen.'],
      ['People and dolphins both get fish when they work together.', 'Las personas y los delfines consiguen peces cuando colaboran.', 'Who benefits from working together?', 'Both people and dolphins.', 'Only the people.', 'Only the dolphins.']
    ]],
  ['animal-questions', 'Preguntas · is it y are they', 'Shuri sigue pistas de animales por el bosque con ayuda de JARVIS.',
    'Usa Is it…? con un animal y Are they…? con varios. Contesta con Yes, it is, No, it isn’t, Yes, they are o No, they aren’t.',
    'Are they colourful?', 'Haz dos preguntas por radio usando friendly, colourful, scary, slimy o dangerous.',
    ['Identifica la pregunta', 'Responde a Shuri', 'Ordena la pregunta'], [
      ['Is it friendly?', '¿Es amistoso?', 'The dog is friendly. Is it friendly?', 'Yes, it is.', 'No, it isn’t.', 'Yes, they are.'],
      ['Are they colourful?', '¿Son de muchos colores?', 'The butterflies are colourful. Are they colourful?', 'Yes, they are.', 'No, they aren’t.', 'Yes, it is.'],
      ['Is it noisy?', '¿Es ruidoso?', 'This frog is quiet. Is it noisy?', 'No, it isn’t.', 'Yes, it is.', 'No, they aren’t.'],
      ['Are the worms slimy?', '¿Son viscosos los gusanos?', 'These worms feel slimy. Are they slimy?', 'Yes, they are.', 'No, they aren’t.', 'Yes, it is.'],
      ['Is the little lizard big?', '¿Es grande el lagarto pequeño?', 'The lizard is very small. Is it big?', 'No, it isn’t.', 'Yes, it is.', 'No, they aren’t.'],
      ['Are the parrots quiet?', '¿Son silenciosos los loros?', 'These parrots are loud. Are they quiet?', 'No, they aren’t.', 'Yes, they are.', 'No, it isn’t.'],
      ['Is that wild scorpion dangerous?', '¿Es peligroso ese escorpión salvaje?', 'The rescue sign says this scorpion is dangerous. Is it dangerous?', 'Yes, it is.', 'No, it isn’t.', 'Yes, they are.'],
      ['Are the two frogs scary to Tony?', '¿Le dan miedo a Tony las dos ranas?', 'Tony smiles at the frogs and says he isn’t scared. Are they scary to Tony?', 'No, they aren’t.', 'No, it isn’t.', 'Yes, they are.'],
      ['Is the snake colourful or plain?', '¿Es la serpiente de muchos colores o de un solo color?', 'This snake has red, yellow and black bands. Is it colourful or plain?', 'It’s colourful.', 'It’s plain.', 'They’re colourful.']
    ]],
  ['animal-speaking', 'Conversación · are you afraid of…?', 'Pepper pregunta con calma a cada Vengador cómo se siente antes de salir.',
    'Are you afraid of…? significa «¿Te da miedo…?». Responde Yes, I am o No, I’m not. Ser amable ayuda cuando alguien expresa miedo.',
    'Are you afraid of lizards?', 'Interpreta las dos voces. Pregunta por un animal y contesta con tu respuesta real, en voz alta.',
    ['Escucha la pregunta', 'Contesta por radio', 'Ordena el diálogo'], [
      ['Are you afraid of dogs?', '¿Te dan miedo los perros?', 'Shuri says she is afraid of dogs. Answer as Shuri.', 'Yes, I am.', 'No, I’m not.', 'Yes, it is.'],
      ['Are you afraid of frogs?', '¿Te dan miedo las ranas?', 'Peter says he isn’t afraid of frogs. Answer as Peter.', 'No, I’m not.', 'Yes, I am.', 'No, it isn’t.'],
      ['Are you afraid of lizards?', '¿Te dan miedo los lagartos?', 'Tony tells Pepper that lizards scare him. Answer as Tony.', 'Yes, I am.', 'No, I’m not.', 'Yes, they are.'],
      ['Are you afraid of butterflies?', '¿Te dan miedo las mariposas?', 'Pepper feels calm around butterflies. Answer as Pepper.', 'No, I’m not.', 'No, they aren’t.', 'Yes, I am.'],
      ['Are you afraid of big snakes?', '¿Te dan miedo las serpientes grandes?', 'Peter says big snakes scare him. Answer as Peter.', 'Yes, I am.', 'Yes, he is.', 'No, I’m not.'],
      ['Are you afraid of noisy parrots?', '¿Te dan miedo los loros ruidosos?', 'Shuri says she isn’t afraid of noisy parrots. Answer as Shuri.', 'No, I’m not.', 'No, she isn’t.', 'Yes, I am.'],
      ['I’m afraid of scorpions.', 'Me dan miedo los escorpiones.', 'Tony is nervous. What could Pepper say kindly?', 'We can watch from here.', 'You have to go closer.', 'Your fear is silly.'],
      ['I’m not afraid of worms.', 'No me dan miedo los gusanos.', 'Pepper says she isn’t afraid of worms. Which reply matches?', 'No, I’m not.', 'Yes, I am.', 'No, they aren’t.'],
      ['I’m afraid of snakes, but not of frogs.', 'Me dan miedo las serpientes, pero las ranas no.', 'What scares Peter in this message?', 'Snakes.', 'Frogs.', 'Both snakes and frogs.']
    ]],
  ['animal-review', 'Repaso · el archivo de animales', 'JARVIS mezcla imágenes, preguntas y descripciones para la última patrulla.',
    'Comprueba si se habla de uno o de varios. Usa it con uno, they con varios e I al hablar de ti.',
    'They aren’t noisy.', 'Elige dos animales y juega a adivinar con tres pistas en inglés.',
    ['Escucha y repasa', 'Completa el archivo', 'Reconstruye los avisos'], [
      ['It’s a small frog.', 'Es una rana pequeña.', 'What animal is small?', 'A frog.', 'A worm.', 'A parrot.'],
      ['They’re not noisy.', 'No son ruidosos.', 'Two quiet animals. Which message fits?', 'They aren’t noisy.', 'It isn’t noisy.', 'They’re noisy.'],
      ['It’s got a curved tail.', 'Tiene una cola curva.', 'Shuri sees claws and a curved tail. What could it be?', 'A scorpion.', 'A dolphin.', 'A butterfly.'],
      ['Are the butterflies colourful?', '¿Son de muchos colores las mariposas?', 'Both butterflies have many colours. How do you answer?', 'Yes, they are.', 'No, they aren’t.', 'Yes, it is.'],
      ['Is the dolphin small?', '¿Es pequeño el delfín?', 'The dolphin is big. How do you answer?', 'No, it isn’t.', 'Yes, it is.', 'No, they aren’t.'],
      ['The snake hasn’t got legs.', 'La serpiente no tiene patas.', 'One snake with no legs. Which description fits?', 'It hasn’t got legs.', 'It’s got four legs.', 'They haven’t got tails.'],
      ['I’m not afraid of friendly dogs.', 'No me dan miedo los perros amistosos.', 'You like friendly dogs. Are you afraid of them?', 'No, I’m not.', 'No, they aren’t.', 'Yes, I am.'],
      ['Two small worms are under the leaf.', 'Hay dos gusanos pequeños debajo de la hoja.', 'How many worms are there?', 'Two.', 'Three.', 'One.'],
      ['The parrots are colourful, but they aren’t quiet.', 'Los loros son de muchos colores, pero no son silenciosos.', 'Which pair describes these parrots?', 'Colourful and noisy.', 'Plain and quiet.', 'Colourful and quiet.']
    ]],
  ['animal-project', 'Proyecto · diseña un animal robot', 'Tony te invita a crear una mascota para el equipo de rescate.',
    'Pide materiales con What do we need? Usa draw, fold, pass y colour para dar instrucciones. Describe tu creación con It’s got…',
    'It’s got a round head and two wings.', 'Dibuja por turnos cabeza, cuerpo y patas en una hoja doblada. Abre y colorea el dibujo. Presenta el animal con dos frases en inglés.',
    ['Escucha los pasos', 'Prepara el proyecto', 'Presenta tu robot'], [
      ['We need paper and pencils.', 'Necesitamos papel y lápices.', 'What do we need for drawing?', 'Paper and pencils.', 'A net and a fishing boat.', 'A bed and a rug.'],
      ['Draw a round head.', 'Dibuja una cabeza redonda.', 'What shape is the head?', 'Round.', 'Square.', 'Long and thin.'],
      ['Draw two small wings.', 'Dibuja dos alas pequeñas.', 'How many wings do you draw?', 'Two.', 'Four.', 'One.'],
      ['Fold the paper and pass it to Pepper.', 'Dobla el papel y pásaselo a Pepper.', 'Who gets the paper next?', 'Pepper.', 'Peter.', 'Tony.'],
      ['Open the paper and colour the robot.', 'Abre el papel y colorea el robot.', 'What do you do after opening the paper?', 'Colour the robot.', 'Close it again.', 'Draw a bedroom.'],
      ['Give the robot four short legs.', 'Ponle al robot cuatro patas cortas.', 'What kind of legs does it get?', 'Four short legs.', 'Two long legs.', 'Four big wings.'],
      ['It’s got a round head and two wings.', 'Tiene una cabeza redonda y dos alas.', 'What has the robot got?', 'Two wings.', 'Two heads.', 'No wings.'],
      ['It’s friendly, but it isn’t quiet.', 'Es amistoso, pero no es silencioso.', 'Which pair describes the robot?', 'Friendly and noisy.', 'Unfriendly and quiet.', 'Friendly and quiet.'],
      ['Our robot can help Shuri find animals.', 'Nuestro robot puede ayudar a Shuri a encontrar animales.', 'What does the team want the robot to do?', 'Help find animals.', 'Build a bed.', 'Catch fish in a net.']
    ]]
];

const bedroom = [
  ['bedroom', 'Bedroom · vocabulario', 'JARVIS hace el inventario del dormitorio de invitados de la torre Stark.',
    'Aprende bed, rug, alarm clock, guitar, photos, speaker, cushions y lights. Escucha clock /ɒ/ y photo /əʊ/. Usa Have you got…? para preguntar qué tiene alguien.',
    'Have you got an alarm clock?', 'Pregunta a alguien por dos objetos del dormitorio y responde Yes, I have o No, I haven’t.',
    ['Reconoce el inventario', 'Identifica los objetos', 'Ordena mensajes del dormitorio'], [
      ['A bed.', 'Una cama.', 'Where can you sleep?', 'A bed', 'A speaker', 'A desk'],
      ['A rug.', 'Una alfombra.', 'What can you put on the floor to keep your feet warm?', 'A rug', 'An alarm clock', 'A guitar'],
      ['An alarm clock.', 'Un despertador.', 'What can wake you up at a set time?', 'An alarm clock', 'A guitar', 'A rug'],
      ['A guitar.', 'Una guitarra.', 'Which instrument has strings?', 'A guitar', 'A speaker', 'A cushion'],
      ['Photos.', 'Fotos.', 'What can show pictures of the Avengers?', 'Photos', 'Lights', 'Cushions'],
      ['A speaker.', 'Un altavoz.', 'What can play JARVIS’s music out loud?', 'A speaker', 'A rug', 'A bed'],
      ['Cushions.', 'Cojines.', 'What can make a chair softer?', 'Cushions', 'Photos', 'Lights'],
      ['Lights.', 'Luces.', 'What helps Pepper see when the room is dark?', 'Lights', 'Photos', 'A guitar'],
      ['A desk.', 'Un escritorio.', 'Where can Shuri sit and write a report?', 'A desk', 'A speaker', 'An alarm clock']
    ]],
  ['bedroom-possessions', 'Gramática · this, these, my y our', 'Pepper y Tony etiquetan objetos individuales y compartidos de la torre.',
    'Usa this is para una cosa y these are para varias. My indica que algo es mío. Our indica que es de nuestro grupo.',
    'These are our mission photos.', 'Señala un objeto y di This is my… Después señala dos cosas compartidas y di These are our…',
    ['Escucha a quién pertenece', 'Completa el inventario', 'Ordena las etiquetas'], [
      ['This is my alarm clock.', 'Este es mi despertador.', 'Pepper shows one alarm clock. ___ my alarm clock.', 'This is', 'These are', 'This are'],
      ['These are our mission photos.', 'Estas son nuestras fotos de la misión.', 'The Avengers share two photos. These are ___ mission photos.', 'our', 'my', 'I'],
      ['This is our red rug.', 'Esta es nuestra alfombra roja.', 'The team shares one red rug. ___ our red rug.', 'This is', 'These are', 'They are'],
      ['These are my new cushions.', 'Estos son mis cojines nuevos.', 'The cushions belong only to Shuri. These are ___ new cushions.', 'my', 'our', 'we'],
      ['This isn’t my speaker.', 'Este no es mi altavoz.', 'One speaker belongs to Pepper, not Tony. What does Tony say?', 'This isn’t my speaker.', 'These aren’t my speaker.', 'This is my speaker.'],
      ['These aren’t our lights.', 'Estas no son nuestras luces.', 'The lights belong to another team. What does Shuri say?', 'These aren’t our lights.', 'This isn’t our lights.', 'These are our lights.'],
      ['This is my guitar, but this is our desk.', 'Esta es mi guitarra, pero este es nuestro escritorio.', 'Which object do the Avengers share?', 'The desk.', 'The guitar.', 'Both objects.'],
      ['These are our photos, but this is my clock.', 'Estas son nuestras fotos, pero este es mi reloj.', 'Which object belongs only to the speaker?', 'The clock.', 'The photos.', 'Both objects.'],
      ['This is our speaker and these are my cushions.', 'Este es nuestro altavoz y estos son mis cojines.', 'Choose the part that describes more than one object.', 'These are my cushions.', 'This is our speaker.', 'This is my cushion.']
    ]],
  ['where-we-sleep', 'Cultura · dónde dormimos', 'Tony compara los dormitorios que el equipo ha visitado en distintas misiones.',
    'En algunos hogares de Japón se duerme sobre un futón. Una litera tiene dos camas, una encima de otra. Una hamaca es una tela que se cuelga entre dos puntos.',
    'There’s a balcony in this flat.', 'Elige entre bunk beds, a futon y a hammock. Di cuál te gusta y por qué.',
    ['Escucha el viaje', 'Verdadero o falso', 'Describe los dormitorios'], [
      ['Shuri visits a flat with a balcony in Paris.', 'Shuri visita un piso con balcón en París.', 'True or false? The flat has a balcony.', 'True.', 'False. It has a garden but no balcony.'],
      ['Two guests sleep in bunk beds.', 'Dos invitados duermen en literas.', 'True or false? The guests sleep on futons.', 'False. They sleep in bunk beds.', 'True.'],
      ['A family in Japan sleeps on futons on the floor.', 'Una familia de Japón duerme en futones sobre el suelo.', 'True or false? The futons are on the floor.', 'True.', 'False. The futons are on a table.'],
      ['The red bed is on top of the blue bed.', 'La cama roja está encima de la cama azul.', 'True or false? The blue bed is on top.', 'False. The red bed is on top.', 'True.'],
      ['In the morning, the family puts the futons in a cupboard.', 'Por la mañana, la familia guarda los futones en un armario.', 'True or false? The family puts the futons away in the morning.', 'True.', 'False. The family puts them away at night.'],
      ['Pepper rests in a hammock between two trees.', 'Pepper descansa en una hamaca entre dos árboles.', 'True or false? Pepper rests in a chair.', 'False. She rests in a hammock.', 'True.'],
      ['There are three lights and a colourful chair in the flat.', 'Hay tres luces y una silla colorida en el piso.', 'True or false? There are three lights.', 'True.', 'False. There are five lights.'],
      ['The room has a desk, but it hasn’t got a balcony.', 'La habitación tiene escritorio, pero no balcón.', 'True or false? The room has a balcony.', 'False. It hasn’t got a balcony.', 'True.'],
      ['Tony prefers the quiet room because it has a comfortable bed.', 'Tony prefiere la habitación tranquila porque tiene una cama cómoda.', 'True or false? Tony prefers the room because of the lights.', 'False. He likes the comfortable bed.', 'True.']
    ]],
  ['bedroom-positions', 'Historia · posiciones en el dormitorio', 'Un visitante del espacio aparece en el holograma de JARVIS y deja pistas para localizar sus cosas.',
    'Next to es al lado, in front of es delante, between es entre, behind es detrás y above es por encima. On indica encima de una superficie.',
    'The tablet is behind the cushions.', 'Coloca tres objetos en una habitación imaginaria de la torre. Di dónde está cada uno.',
    ['Escucha las coordenadas', 'Sigue las pistas', 'Ordena el mapa'], [
      ['The guitar is next to the desk.', 'La guitarra está al lado del escritorio.', 'What is next to the desk?', 'The guitar.', 'The rug.', 'The alarm clock.'],
      ['The bed is in front of the window.', 'La cama está delante de la ventana.', 'Where is the bed?', 'In front of the window.', 'Behind the door.', 'Next to the desk.'],
      ['The speaker is between the bed and the desk.', 'El altavoz está entre la cama y el escritorio.', 'What is between the bed and the desk?', 'The speaker.', 'The rug.', 'The guitar.'],
      ['The tablet is behind the cushions.', 'La tableta está detrás de los cojines.', 'Where is the tablet?', 'Behind the cushions.', 'Above the cushions.', 'In front of the cushions.'],
      ['The lights are above the photos.', 'Las luces están por encima de las fotos.', 'What is above the photos?', 'The lights.', 'The bed.', 'The desk.'],
      ['The alarm clock is on the desk.', 'El despertador está sobre el escritorio.', 'Where is the alarm clock?', 'On the desk.', 'Behind the desk.', 'Under the rug.'],
      ['The visitor hides behind the door.', 'El visitante se esconde detrás de la puerta.', 'Who is behind the door?', 'The visitor.', 'Tony.', 'Pepper.'],
      ['The rug is in front of the bed.', 'La alfombra está delante de la cama.', 'Which location matches the rug?', 'In front of the bed.', 'Next to the door.', 'Above the bed.'],
      ['The photos are between the window and the lights.', 'Las fotos están entre la ventana y las luces.', 'What is between the window and the lights?', 'The photos.', 'The cushions.', 'The guitar.']
    ]],
  ['bedroom-questions', 'Gramática · is there, a y an', 'JARVIS verifica qué objetos hay en los dormitorios de la base.',
    'Usa Is there…? para preguntar si hay una cosa. Usa a antes de sonido consonántico y an antes de sonido vocálico, como an alarm clock. Responde Yes, there is o No, there isn’t.',
    'Is there an alarm clock in the room?', 'Pregunta por una lámpara y un despertador de tu habitación. Responde según lo que realmente haya.',
    ['Escucha la inspección', 'Confirma si hay un objeto', 'Ordena las preguntas'], [
      ['Is there a rug in the room?', '¿Hay una alfombra en la habitación?', 'Pepper sees a blue rug. Is there a rug?', 'Yes, there is.', 'No, there isn’t.', 'Yes, it is.'],
      ['Is there an alarm clock in the room?', '¿Hay un despertador en la habitación?', 'The inventory has no alarm clock. Is there an alarm clock?', 'No, there isn’t.', 'Yes, there is.', 'No, it isn’t.'],
      ['Is there a chair next to the desk?', '¿Hay una silla al lado del escritorio?', 'Shuri sees a chair next to the desk. Is there a chair?', 'Yes, there is.', 'Yes, they are.', 'No, there isn’t.'],
      ['Is there an alien behind the door?', '¿Hay un extraterrestre detrás de la puerta?', 'Choose the article. Is there ___ alien?', 'an', 'a', 'many'],
      ['Is there a guitar by the bed?', '¿Hay una guitarra junto a la cama?', 'Choose the article. Is there ___ guitar?', 'a', 'an', 'many'],
      ['Is there a speaker on the desk?', '¿Hay un altavoz sobre el escritorio?', 'The desk is empty. Is there a speaker on the desk?', 'No, there isn’t.', 'Yes, there is.', 'No, they aren’t.'],
      ['Is there a light above the window?', '¿Hay una luz por encima de la ventana?', 'The light is above the window. Which answer is correct?', 'Yes, there is.', 'No, there isn’t.', 'Yes, I am.'],
      ['Is there an orange cushion on the bed?', '¿Hay un cojín naranja sobre la cama?', 'Choose the article. Is there ___ orange cushion?', 'an', 'a', 'many'],
      ['Is there a hammock next to the window?', '¿Hay una hamaca al lado de la ventana?', 'There is a hammock, but it is next to the door. Is it next to the window?', 'No, it isn’t.', 'Yes, it is.', 'No, they aren’t.']
    ]]
];

export const UNIT_LESSONS = {};
export const UNIT_ACTIVITIES = {};
export const UNIT_AUDIO = [];

const vocabulary = {
  animals: ['This is a frog.', 'This is a parrot.', 'It is a dolphin.', 'This is a scorpion.', 'It is a snake.', 'It is a lizard.', 'It is a butterfly.', 'This is a worm.', 'This is a dog.'],
  bedroom: ['This is my bed.', 'Our rug is blue.', 'This is an alarm clock.', 'Have you got a guitar?', 'These are our photos.', 'My speaker is on.', 'These are my cushions.', 'Our lights are on.', 'Have you got a desk?']
};
const vocabularyIcons = {
  animals: ['🐸','🦜','🐬','🦂','🐍','🦎','🦋','🪱','🐕'],
  bedroom: ['🛏️','🟪','⏰','🎸','🖼️','🔊','🟧','💡','📝']
};

const vocabularyCues = {
  animals: ['Esta es una rana.', 'Este es un loro.', 'Es un delfín.', 'Este es un escorpión.', 'Es una serpiente.', 'Es un lagarto.', 'Es una mariposa.', 'Este es un gusano.', 'Este es un perro.'],
  bedroom: ['Esta es mi cama.', 'Nuestra alfombra es azul.', 'Este es un despertador.', '¿Tienes una guitarra?', 'Estas son nuestras fotos.', 'Mi altavoz está encendido.', 'Estos son mis cojines.', 'Nuestras luces están encendidas.', '¿Tienes un escritorio?']
};

const readings = {
  'animals-that-help': ['Informe de Laguna', [
    'Pepper is in Laguna, Brazil. She watches some dolphins near the shore.',
    'The dolphins guide fish towards the people. One dolphin dives. The fishermen see the signal and cast their nets.',
    'The fishermen catch fish. The dolphins can catch fish more easily too.'
  ]],
  'where-we-sleep': ['Diario de viaje de Shuri', [
    'In Paris, Shuri visits a flat with a balcony. Two guests sleep in bunk beds.',
    'In Japan, one family sleeps on futons on the floor. In the morning, they put the futons away.',
    'Back at the Stark Tower, Pepper rests in a hammock in the garden.'
  ]],
  'bedroom-positions': ['La búsqueda del transmisor', [
    'A little alien visits the Stark Tower. Its transmitter is missing!',
    'JARVIS checks the speaker next to the window. Shuri looks behind the door.',
    'Pepper lifts the cushions. The transmitter is behind them.',
    'The alien sends a message home. It likes the colourful room.'
  ]],
  'animal-rhythm': ['Rap del centro de rescate', [
    'Little frogs can hop. Tap the desk and stop.',
    'Parrots like the light. Tap again tonight.',
    'Dolphins swim and play. Clap with me today.'
  ]]
};

const practicePassage = (id, index) => ['where-we-sleep', 'animals-that-help', 'bedroom-positions', 'animal-project'].includes(id) ||
  (id === 'bedroom-possessions' && index >= 6) || (id === 'animal-review' && [0, 7, 8].includes(index));

const practiceTips = {
  'animal-descriptions': 'Comprueba si la ficha muestra un animal o varios y si confirma o niega la descripción.',
  'animal-questions': 'Is it se refiere a uno. Are they se refiere a varios. Busca la pista que indica si la respuesta es afirmativa o negativa.',
  'animal-speaking': 'Si contestas por ti o interpretas a otra persona, la respuesta usa I. Puedes hablar con am o I’m not.',
  'bedroom-possessions': 'This señala una cosa y these señala varias. My indica que pertenece a quien habla y our que se comparte con su grupo.',
  'bedroom-questions': 'Si la pregunta empieza con Is there, conserva there en la respuesta. Para elegir a o an, escucha el primer sonido de la palabra siguiente.',
  'bedroom-positions': 'Compara la ubicación con el objeto que sirve de referencia en el mensaje.',
  'animal-rhythm': 'Repite las dos palabras. En una rima coincide el sonido final.'
};

function audioFor(id, text, speaker) {
  UNIT_AUDIO.push({ name: id, text, voice: speaker });
  return id;
}

function orderCard(solution, translation, reply) {
  const punctuation = solution.endsWith('?') ? '?' : '.';
  const tokens = solution.replace(/[.!?]$/, '').split(' ');
  // Chunk longer sentences for the space available on small screens.
  const chunks = tokens.length <= 6 ? tokens : tokens.reduce((groups, word, position) => {
    if (position % 2) groups[groups.length - 1] += ' ' + word;
    else groups.push(word);
    return groups;
  }, []);
  const order = chunks.map((_, index) => (chunks.length + 1 - index) % chunks.length);
  return { clue: translation, tip: 'Compara el orden de tus palabras con el modelo y repite la frase.', words: order.map(i => chunks[i]), correct: chunks.map((_, i) => order.indexOf(i)), solution, reply, punctuation };
}

for (const [unit, definitions] of [['Animals', animals], ['Bedroom', bedroom], ['Preposiciones', [positionsLesson]]]) {
  for (const [id, label, scene, rule, example, mission, labels, rows, { itemsPerLevel = 3, practiceNotes, ...learning } = {}] of definitions) {
    const modes = ['escucha', 'practica', 'ordena'].map(type => id + '-' + type);
    UNIT_LESSONS[id] = { id, label, scene, guide: [rule, example], mission, subject: 'ingles', unit, modes, ...learning };
    if (readings[id]) {
      const [title, text] = readings[id];
      UNIT_LESSONS[id].reading = { title, text, audio: audioFor(`unit-${id}-reading`, text.join(' '), 'JARVIS') };
    }
    const types = ['listen', 'practice', 'order'];
    const exerciseDescriptions = [
      'Escucha el mensaje original y reconoce su significado. Puedes consultar la transcripción.',
      id === 'where-we-sleep' ? 'Lee los mensajes del viaje y corrige las afirmaciones falsas.' : 'Resuelve la misión con las pistas, el vocabulario o la gramática.',
      'Reconstruye el mensaje. Si hace falta, escucha el modelo y después repite la frase en voz alta.'
    ];
    const banks = [[], [], []];
    for (const [index, [line, meaning, question, answer, ...wrong]] of rows.entries()) {
      const key = String(index + 1);
      const level = Math.floor(index / itemsPerLevel) + 1;
      const speaker = id !== 'animals' && id !== 'bedroom' && index % 4 === 3 ? 'Tony Stark' : 'JARVIS';
      const stem = `unit-${id}-${key}`;
      const audio = audioFor(`${stem}-line`, line, speaker);
      const choices = [index, (index + 1) % rows.length, (index + 3) % rows.length].map(position => ({
        label: rows[position][1], lang: 'es', ...(vocabularyIcons[id] ? { symbol: vocabularyIcons[id][position] } : {})
      }));
      const common = { id: key, level, speaker, scene };
      banks[0].push({ ...common, prompt: line, solution: line, translation: meaning, audio, reply: audio, choices, correct: 0 });
      const notes = practiceNotes?.[index];
      const solution = notes ? line : answer;
      const practiceReply = notes ? audio : audioFor(`${stem}-answer`, solution, speaker);
      banks[1].push({ ...common, prompt: question, solution, reply: practiceReply, correct: 0,
        choices: [answer, ...wrong].map(label => ({ label })),
        tip: practiceTips[id] ?? (practicePassage(id, index) ? 'Busca la palabra o el detalle que confirma esta respuesta en el mensaje.' : 'Vuelve a leer la pista y relaciona el significado con la respuesta.'),
        ...(notes ? { ...notes, translation: meaning } : {}),
        ...(practicePassage(id, index) ? { passage: line } : {}),
        ...(id === 'animal-speaking' ? { say: true } : {}) });
      const model = vocabulary[id]?.[index] ?? line;
      const cue = vocabularyCues[id]?.[index] ?? meaning;
      const orderedReply = model === line ? audio : audioFor(`${stem}-model`, model, speaker);
      banks[2].push({ ...common, ...orderCard(model, cue, orderedReply), say: true });
    }
    for (const [index, mode] of modes.entries()) UNIT_ACTIVITIES[mode] = {
      label: labels[index], description: exerciseDescriptions[index], icon: ['headphones', 'target', 'list'][index],
      lesson: id, subject: 'ingles', kind: types[index], bank: banks[index]
    };
  }
}

function pronunciation(id, pairs) {
  const mode = id + '-pronunciacion';
  UNIT_LESSONS[id].modes.push(mode);
  UNIT_ACTIVITIES[mode] = {
    label: 'Distingue los sonidos', description: 'Escucha una palabra, identifica su vocal y repítela en voz alta.',
    icon: 'headphones', lesson: id, subject: 'ingles', kind: 'listen',
    instructions: 'Escucha la vocal. ¿A cuál de los dos grupos de sonido pertenece?',
    bank: pairs.map(([word, vowel], index) => {
      const idKey = String(index + 1);
      const [first, second] = id === 'animals' ? ['Como frog /ɒ/', 'Como scorpion /ɔː/'] : ['Como clock /ɒ/', 'Como photo /əʊ/'];
      const audio = audioFor(`unit-${id}-sound-${idKey}`, word, 'JARVIS');
      return { id: idKey, level: Math.floor(index / 3) + 1, prompt: word, solution: word, audio, reply: audio, say: true,
        speaker: 'JARVIS', choices: [first, second].map(label => ({ label, lang: 'es' })), correct: vowel,
        tip: `Compara la vocal con la del modelo. ${[first, second][vowel]}.` };
    })
  };
}

pronunciation('animals', [['frog', 0], ['scorpion', 1], ['dog', 0], ['short', 1], ['pond', 0], ['storm', 1], ['spot', 0], ['door', 1], ['long', 0]]);
pronunciation('bedroom', [['clock', 0], ['photo', 1], ['box', 0], ['home', 1], ['sock', 0], ['phone', 1], ['rock', 0], ['no', 1], ['robot', 1]]);
UNIT_ACTIVITIES['bedroom-pronunciacion'].instructions += ' En robot, fíjate en la primera vocal.';

const checks = [
  ['a rug', 'Pepper has a red rug.', true], ['a bed', 'The room is empty.', false], ['an alarm clock', 'Shuri uses her alarm clock.', true],
  ['a guitar', 'Tony has a speaker but no guitar.', false], ['any photos', 'Pepper keeps three photos on her desk.', true],
  ['a speaker', 'Shuri listens with headphones. She hasn’t got a speaker.', false], ['any cushions', 'The room has two cushions on a chair.', true],
  ['any lights', 'The little tent has no lights.', false], ['a desk', 'Tony uses his desk to write notes.', true]
];
const inventoryMode = 'bedroom-have-got';
UNIT_LESSONS.bedroom.modes.push(inventoryMode);
UNIT_ACTIVITIES[inventoryMode] = {
  label: 'Pregunta qué tienen', description: 'Escucha la pregunta de JARVIS y responde como el personaje de la ficha.',
  icon: 'messages', lesson: 'bedroom', subject: 'ingles', kind: 'dialogue',
  bank: checks.map(([object, passage, hasIt], index) => {
    const id = String(index + 1);
    const prompt = `Have you got ${object}?`;
    const solution = hasIt ? 'Yes, I have.' : 'No, I haven’t.';
    const audio = audioFor(`unit-bedroom-have-${id}-line`, prompt, 'JARVIS');
    const reply = audioFor(`unit-bedroom-have-${id}-answer`, solution, 'Tony Stark');
    return { id, level: Math.floor(index / 3) + 1, prompt, passage, solution, audio, reply, speaker: 'JARVIS', say: true,
      choices: ['Yes, I have.', 'No, I haven’t.', 'Yes, it is.'].map(label => ({ label })),
      correct: hasIt ? 0 : 1, tip: 'Responde con I have o I haven’t. Busca en la ficha si el personaje tiene el objeto.' };
  })
};
