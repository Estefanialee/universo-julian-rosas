/*
  DOS MUNDOS, UNA VOZ — JULIÁN ROSAS
  Proyecto interactivo de 11 escenas.
  Compatible con p5.js 2.0 + p5.sound 0.4.2.

  ARCHIVOS EN SKETCH FILES:
  early_dreams.png
  me_querias_lejos.png
  come_fly_with_me.mp3
  my_way.mp3
  wave.mp3
  me_and_mrs_jones.mp3
  the_way_you_look_tonight.mp3
  me_querias_lejos.mp3
  bill_evans.png
  john_coltrane.png
  charles_mingus.png
  bill_evans.mp3
  john_coltrane.mp3
  charles_mingus.mp3
  foto_tocando_julian.png
*/

// ==================================================
// 1. VARIABLES Y ARCHIVOS
// ==================================================

const SONG_FILES = [
  "come_fly_with_me.mp3",
  "my_way.mp3",
  "wave.mp3",
  "me_and_mrs_jones.mp3",
  "the_way_you_look_tonight.mp3"
];

const SONG_NAMES = [
  "Come Fly With Me",
  "My Way",
  "Wave",
  "Me and Mrs Jones",
  "The Way You Look Tonight"
];

let songs = [];
let originalSong = null;
let jazzPhotos = [];
let jazzSounds = [];
let scene3Selected = -1;

const JAZZ_ARTISTS = [
  {
    name: "BILL EVANS",
    instrument: "PIANO",
    song: "Waltz for Debby",
    description: "Una interpretación delicada e íntima del piano."
  },
  {
    name: "JOHN COLTRANE",
    instrument: "SAXOFÓN",
    song: "Impressions",
    description: "Un sonido expresivo que explora nuevas posibilidades del jazz."
  },
  {
    name: "CHARLES MINGUS",
    instrument: "CONTRABAJO",
    song: "II B.S.",
    description: "El contrabajo toma protagonismo y construye el carácter de la pieza."
  }
];

let epCover = null;
let singleCover = null;

let scene = 0;
let sceneDone = false;
let scene1Revealed = false;
let sceneStartedAt = 0;
let transitionStarted = 0;

let volumeLevel = 0.65;

let currentTrack = -1;
let activeAudio = null;
let instrumentStopTimer = null;

let scene2Played = [false, false, false, false, false];
let scene3Found = [false, false, false];
let scene4Ideas = [false, false, false];
let scene4Active = -1;

// Estado del personaje y del juego de escaleras (escena 5).
let stairPlayer = {
  x: 0,
  footY: 0,
  vy: 0,
  grounded: false
};

let stairGameWon = false;
let stairTargetX = null;
let scene5Lights = [false, false, false, false];

let scene8Places = [false, false, false];
let scene9Encounters = [false, false, false];
let scene10Lights = [false, false, false, false, false, false];

// MEMORY
const MEMORY_PHOTO_FILES = [
  "foto_julian1.png",
  "foto_julian2.png",
  "foto_julian3.png",
  "foto_julian4.png",
  "foto_julian6.png",
  "foto_julian7.png"
];

let memoryPhotos = [];
let memoryCards = [];

let memoryFirstCard = -1;
let memorySecondCard = -1;

let memoryLocked = false;
let memoryHideAt = 0;

let memoryPairsFound = 0;
let memoryMoves = 0;
let memoryWon = false;

let memoryConfetti = [];

// TRIVIA DEL SAXOFÓN EN LA ESCENA 9.
const SAX_PHOTO_FILE = "foto_tocando_julian.png";

let saxPhoto = null;
let saxQuizAnswered = false;
let saxQuizFeedback = "";
let saxQuizFeedbackUntil = 0;
let saxQuizLastChoice = -1;
let saxQuizFlipStarted = 0;

let spotlightStarted = 0;
let finalShown = false;
let particles = [];

const jazzText = [
  "Todo comienza con una voz, un escenario y una fascinación por la música romántica. Así conocemos el primer universo musical de Julián Rosas.",

  "Cinco canciones, cinco historias y una misma sensibilidad: el amor. A través de estas interpretaciones, Julián construye su primer universo musical.",

  "El jazz le da forma a este primer capítulo. Sus instrumentos, sus ritmos y sus melodías crean una atmósfera íntima y nostálgica.",

  "En este primer momento, su voz es el medio para transmitir historias que ya existen. Cada interpretación es una manera de acercarse a su relación con la música y el amor.",

  "Las canciones terminan, las luces se apagan y algo nuevo comienza. Después de interpretar historias, aparece la posibilidad de contar una propia."
];

// ==================================================
// 2. CARGA DE ARCHIVOS
// ==================================================

async function loadSoundSafe(filename, timeoutMs = 20000) {
  let timer;

  try {
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error("Tiempo agotado al cargar " + filename));
      }, timeoutMs);
    });

    const sound = await Promise.race([
      loadSound(filename),
      timeout
    ]);

    clearTimeout(timer);
    return sound;

  } catch (error) {
    clearTimeout(timer);
    console.error("Error de audio:", filename, error);
    return null;
  }
}

async function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(displayDensity());
  textFont("Georgia");
  imageMode(CENTER);

  console.log("Iniciando Dos mundos, una voz...");

  // Cargar portada del EP.
  try {
    epCover = await loadImage("early_dreams.png");
    console.log("Portada del EP cargada");
  } catch (error) {
    console.error("No se pudo cargar early_dreams.png", error);
  }

  // Cargar portada del sencillo.
  try {
    singleCover = await loadImage("me_querias_lejos.png");
    console.log("Portada del sencillo cargada");
  } catch (error) {
    console.error("No se pudo cargar me_querias_lejos.png", error);
  }

  // Cargar las cinco canciones del EP.
  songs = await Promise.all(
    SONG_FILES.map(async (file, i) => {
      try {
        const sound = await loadSound(file);

        sound.amp(volumeLevel);

        sound.onended(() => {
          if (activeAudio === "ep-" + i && scene === 1) {
            scene2Played[i] = true;
            activeAudio = null;
            currentTrack = -1;

            console.log("Terminó:", SONG_NAMES[i]);

            if (scene2Played.every(Boolean)) {
              sceneDone = true;
            }
          }
        });

        console.log("Canción cargada:", SONG_NAMES[i]);
        return sound;

      } catch (error) {
        console.error("No se pudo cargar " + file, error);
        return null;
      }
    })
  );

  // Cargar el sencillo original.
  console.log("Intentando cargar Me querías lejos...");

  try {
    originalSong = await loadSoundSafe("me_querias_lejos.mp3");

    if (originalSong) {
      originalSong.amp(volumeLevel);

      originalSong.onended(() => {
        if (activeAudio === "single" && scene === 7) {
          activeAudio = null;
          sceneDone = true;
        }
      });

      console.log("Me querías lejos cargada");
    } else {
      console.warn("No se pudo cargar el sencillo.");
    }

  } catch (error) {
    console.error("Error con el sencillo:", error);
    originalSong = null;
  }

  // Cargar fotografías de los tres referentes de jazz.
  const jazzPhotoFiles = [
    "bill_evans.png",
    "john_coltrane.png",
    "charles_mingus.png"
  ];

  jazzPhotos = await Promise.all(
    jazzPhotoFiles.map(async (file) => {
      try {
        return await loadImage(file);
      } catch (error) {
        console.warn("No se pudo cargar la fotografía:", file);
        return null;
      }
    })
  );

  // Cargar los audios individuales de cada referente.
  const jazzAudioFiles = [
    "bill_evans.mp3",
    "john_coltrane.mp3",
    "charles_mingus.mp3"
  ];

  jazzSounds = await Promise.all(
    jazzAudioFiles.map((file) => loadSoundSafe(file))
  );

  jazzSounds.forEach((sound, i) => {
    if (sound) {
      sound.amp(volumeLevel);
      console.log("Audio de referente cargado:", JAZZ_ARTISTS[i].name);
    } else {
      console.warn("No se pudo cargar el audio de:", JAZZ_ARTISTS[i].name);
    }
  });

  // CARGAR FOTOGRAFÍAS DEL MEMORY.
  memoryPhotos = await Promise.all(
    MEMORY_PHOTO_FILES.map(async (file) => {
      try {
        const img = await loadImage(file);
        console.log("Foto del Memory cargada:", file);
        return img;

      } catch (error) {
        console.warn("No se pudo cargar:", file);
        return null;
      }
    })
  );

  // Cargar fotografía vertical de Julián tocando el saxofón.
  try {
    saxPhoto = await loadImage(SAX_PHOTO_FILE);
    console.log("Fotografía del saxofón cargada:", SAX_PHOTO_FILE);
  } catch (error) {
    console.warn("No se pudo cargar la fotografía del saxofón:", error);
    saxPhoto = null;
  }

  // Crear partículas ambientales.
  for (let i = 0; i < 65; i++) {
    particles.push({
      x: random(width),
      y: random(height),
      size: random(1, 3),
      speed: random(0.15, 0.65),
      phase: random(TWO_PI)
    });
  }

  console.log("Carga terminada. Experiencia lista.");

  enterScene(0);
}

// ==================================================
// 3. DIBUJO PRINCIPAL
// ==================================================

function draw() {
  if (scene <= 5) {
    drawJazzWorld();
  } else {
    drawOrangeWorld();
  }

  if (scene === 0) drawScene1();
  if (scene === 1) drawScene2();
  if (scene === 2) drawScene3();
  if (scene === 3) drawScene4();
  if (scene === 4) drawStairsScene();
  if (scene === 5) drawScene5();
  if (scene === 6) drawScene6();
  if (scene === 7) drawScene7();
  if (scene === 8) drawScene8();
  if (scene === 9) drawScene9();
  if (scene === 10) drawScene10();

  drawNavigationArrows();
  drawAudioControls();
  drawProgress();

  // Avance automático después de completar una actividad.
  if (sceneDone && scene < 10 && scene !== 2 && scene !== 3 && scene !== 4) {
    if (millis() - sceneStartedAt > 900) {
      enterScene(scene + 1);
    }
  }
}

// ==================================================
// 4. CAMBIO DE ESCENAS Y AUDIO
// ==================================================

function enterScene(next) {
  stopAllAudio();

  scene = next;

  if (scene !== 2) {
    scene3Selected = -1;
  }

  sceneStartedAt = millis();
  sceneDone = false;
  spotlightStarted = 0;

  if (scene === 4) {
    resetStairPlayer();
  }

  // Reiniciar la trivia al entrar a la escena 9.
  if (scene === 8) {
    saxQuizAnswered = false;
    saxQuizFeedback = "";
    saxQuizFeedbackUntil = 0;
    saxQuizLastChoice = -1;
    saxQuizFlipStarted = 0;
  }

  // Reiniciar y mezclar el Memory al entrar a la escena 10.
  if (scene === 9) {
    resetMemoryGame();
  }

  if (scene === 6) {
    transitionStarted = millis();
  }
}

function stopAllAudio() {
  activeAudio = null;
  currentTrack = -1;

  if (instrumentStopTimer !== null) {
    clearTimeout(instrumentStopTimer);
    instrumentStopTimer = null;
  }

  for (let s of songs) {
    if (s && s.isPlaying()) {
      s.stop();
    }
  }

  for (let sound of jazzSounds) {
    if (sound && sound.isPlaying()) {
      sound.stop();
    }
  }

  if (originalSong && originalSong.isPlaying()) {
    originalSong.stop();
  }
}

function effectiveVolume() {
  return volumeLevel;
}

// Aplicar el nivel de volumen a todos los archivos.
function applyVolume() {
  const v = volumeLevel;

  for (let s of songs) {
    if (s) s.amp(v, 0.05);
  }

  if (originalSong) originalSong.amp(v, 0.05);

  for (let sound of jazzSounds) {
    if (sound) sound.amp(v, 0.05);
  }
}

// ==================================================
// 5. UNIVERSO 1: JAZZ EN BLANCO Y NEGRO
// ==================================================

function drawJazzWorld() {
  background(16, 16, 17);
  noStroke();

  for (let i = 0; i < 9; i++) {
    fill(210, 205, 190, 5);

    ellipse(
      width * (0.1 + i * 0.1),
      height * 0.22,
      180,
      180
    );
  }

  drawParticles(225, 220, 205);

  fill(31, 30, 29);
  rect(0, height * 0.76, width, height * 0.24);

  stroke(255, 22);
  line(0, height * 0.76, width, height * 0.76);
}

// ==================================================
// 6. UNIVERSO 2: NARANJA Y TERRACOTA
// ==================================================

function drawOrangeWorld() {
  background(103, 43, 27);
  noStroke();

  for (let i = 0; i < 9; i++) {
    fill(242, 126, 69, 11);

    ellipse(
      width * (0.08 + i * 0.12),
      height * 0.3,
      260,
      260
    );
  }

  drawParticles(255, 190, 135);

  fill(65, 28, 22, 95);
  rect(0, height * 0.78, width, height * 0.22);
}

// ==================================================
// 7. PARTÍCULAS
// ==================================================

function drawParticles(r, g, b) {
  noStroke();

  for (let p of particles) {
    fill(r, g, b, 95);
    circle(p.x, p.y, p.size);

    p.y -= p.speed;
    p.x += sin(frameCount * 0.008 + p.phase) * 0.12;

    if (p.y < -5) {
      p.y = height + 5;
      p.x = random(width);
    }
  }
}

// ==================================================
// 8. ELEMENTOS VISUALES GENERALES
// ==================================================

function title(main, sub = "") {
  textAlign(CENTER, CENTER);
  fill(250, 245, 232);
  noStroke();

  textSize(constrain(width * 0.034, 23, 39));
  text(main, width / 2, height * 0.105);

  if (sub) {
    fill(224, 210, 190);
    textSize(constrain(width * 0.014, 12, 16));
    text(sub, width / 2, height * 0.16);
  }
}

function explanation(copy, y = 0.87, x = 0.5) {
  textAlign(CENTER, CENTER);
  textSize(constrain(width * 0.0145, 12, 16));
  fill(255, 238);

  text(
    copy,
    width * x,
    height * y,
    width * 0.78,
    height * 0.105
  );
}

function drawCover(img, x, y, w, h, label) {
  if (img && img.width > 0) {
    image(img, x, y, w, h);

  } else {
    noStroke();
    fill(60);
    rectMode(CENTER);
    rect(x, y, w, h, 5);

    fill(245);
    textAlign(CENTER, CENTER);
    textSize(14);
    text(label, x, y, w * 0.85, h * 0.7);

    rectMode(CORNER);
  }
}

function microphone(x, y, s = 1, col = 235) {
  push();
  translate(x, y);
  scale(s);

  stroke(col);
  strokeWeight(5);
  line(0, 18, 0, 83);
  line(-24, 83, 24, 83);
  line(0, 83, 0, 105);

  noStroke();
  fill(col);
  rectMode(CENTER);
  rect(0, -4, 26, 58, 13);

  noFill();
  stroke(col);
  strokeWeight(3);
  arc(0, 0, 56, 75, 0, PI);

  rectMode(CORNER);
  pop();
}

function silhouette(x, y, s = 1, opacity = 255, facing = 1) {
  push();
  translate(x, y);
  scale(s * facing, s);

  noStroke();
  fill(10, 9, 10, opacity);

  ellipse(0, -91, 34, 43);

  beginShape();
  vertex(-16, -69);
  vertex(-29, -8);
  vertex(-40, 53);
  vertex(-18, 58);
  vertex(0, 7);
  vertex(18, 58);
  vertex(40, 53);
  vertex(29, -8);
  vertex(16, -69);
  endShape(CLOSE);

  rect(-24, 48, 18, 77, 7);
  rect(6, 48, 18, 77, 7);

  pop();
}

function drawSpotlight(x, y, r) {
  noStroke();

  fill(255, 247, 215, 18);
  circle(x, y, r * 2.2);

  fill(255, 247, 215, 11);
  circle(x, y, r * 3.2);
}

// ==================================================
// 9. ESCENA 1: ENTRAR EN SU UNIVERSO
// ==================================================

function drawScene1() {
  title("JULIÁN ROSAS", "DOS MUNDOS, UNA VOZ");

  drawCover(
    epCover,
    width * 0.22,
    height * 0.49,
    min(width * 0.24, height * 0.38),
    min(width * 0.24, height * 0.38),
    "EARLY DREAMS OF LOVE"
  );

  // Micrófono desplazado hacia arriba.
  drawSpotlight(width * 0.66, height * 0.35, 115);
  microphone(width * 0.66, height * 0.37, 0.95);

  fill(240, 232, 211);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(14);
  text("EARLY DREAMS OF LOVE", width * 0.66, height * 0.62);

  // Al hacer clic en el micrófono aparece este texto.
  if (scene1Revealed) {
    fill(235, 220, 198);
    textStyle(BOLD);
    textSize(constrain(width * 0.016, 13, 18));

    text(
      "UN PRIMER PROYECTO DE INTERPRETACIÓN",
      width / 2,
      height * 0.80
    );

    textStyle(NORMAL);
    fill(255, 238);
    textSize(constrain(width * 0.013, 11, 15));

    text(
      "Early Dreams of Love presenta a Julián desde la interpretación. En este primer proyecto, toma canciones que ya existían y las lleva a su propia voz. A través de versiones de temas románticos, explora el lenguaje del jazz y muestra cómo puede hacer propias historias escritas por otros.",
      width * 0.20,
      height * 0.82,
      width * 0.75,
      height * 0.12

    );

    textStyle(NORMAL);

  } else {
    explanation(
      "Haz clic en el micrófono para descubrir cómo comienza el universo musical de Julián.",
      0.84,
      0.25
    );
  }
}

// ==================================================
// 10. ESCENA 2: CINCO INTERPRETACIONES
// ==================================================

function drawScene2() {
  title(
    "CINCO FORMAS DE IMAGINAR EL AMOR",
    "EARLY DREAMS OF LOVE · CINCO INTERPRETACIONES"
  );

  let gap = width / 6;

  for (let i = 0; i < 5; i++) {
    let x = gap * (i + 1);
    let y = height * 0.43;

    push();
    translate(x, y);

    if (
      currentTrack === i &&
      songs[i] &&
      songs[i].isPlaying()
    ) {
      rotate(frameCount * 0.018);
    }

    noFill();
    stroke(scene2Played[i] ? 238 : 145);
    strokeWeight(2);

    ellipse(0, 0, 88, 88);
    ellipse(0, 0, 68, 68);
    line(-42, 0, 42, 0);
    line(0, -42, 0, 42);

    fill(210);
    noStroke();
    circle(0, 0, 10);

    pop();

    fill(250);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(constrain(width * 0.012, 10, 14));
    text(SONG_NAMES[i], x, height * 0.54, gap * 0.9, 42);

    if (scene2Played[i]) {
      fill(205, 220, 190);
      textSize(10);
      text("ESCUCHADA", x, height * 0.62);
    }
  }

  drawCover(epCover, width / 2, height * 0.73, 58, 58, "EP");

  explanation(
    jazzText[1] + " Selecciona cada disco y escucha las cinco canciones.",
    0.83,
    0.12
  );
}

// ==================================================
// 11. ESCENA 3: EL LENGUAJE DEL JAZZ
// ==================================================

function drawScene3() {
  title(
    "EL LENGUAJE DEL JAZZ",
    "LOS SONIDOS QUE CONSTRUYEN ESTE UNIVERSO"
  );

  let xs = [
    width * 0.25,
    width * 0.5,
    width * 0.75
  ];

  // Piano.
  push();
  translate(xs[0], height * 0.46);

  fill(scene3Found[0] ? 235 : 165);
  noStroke();
  rectMode(CENTER);
  rect(0, 0, 125, 66, 5);

  stroke(35);
  strokeWeight(2);

  for (let i = -5; i <= 5; i++) {
    line(i * 10, -30, i * 10, 30);
  }

  rectMode(CORNER);
  pop();

  // Saxofón.
  push();
  translate(xs[1], height * 0.46);

  noFill();
  stroke(scene3Found[1] ? 255 : 185);
  strokeWeight(10);

  beginShape();
  splineVertex(-10, -65);
  splineVertex(-10, -65);
  splineVertex(20, -25);
  splineVertex(-12, 15);
  splineVertex(15, 58);
  splineVertex(15, 58);
  endShape();

  strokeWeight(3);

  for (let i = 0; i < 4; i++) {
    circle(0, -30 + i * 19, 9);
  }

  pop();

  // Contrabajo.
  push();
  translate(xs[2], height * 0.46);

  stroke(scene3Found[2] ? 255 : 185);
  strokeWeight(4);
  line(0, -72, 0, 58);

  noFill();
  ellipse(0, -25, 54, 75);
  ellipse(0, 32, 78, 54);
  line(-5, -72, 5, -72);

  pop();

  let labels = ["PIANO", "SAXOFÓN", "CONTRABAJO"];

  for (let i = 0; i < 3; i++) {
    noStroke();
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(14);
    text(labels[i], xs[i], height * 0.61);

    if (scene3Found[i]) {
      fill(200, 225, 190);
      textSize(10);
      text("DESCUBIERTO", xs[i], height * 0.66);
    }
  }

  if (scene3Selected !== -1) {
    drawArtistInfo(scene3Selected);
  }

  drawJazzReferencesText();
}

// Información del artista, ubicada debajo del instrumento seleccionado.
function drawArtistInfo(i) {
  const artist = JAZZ_ARTISTS[i];
  const x = width * [0.25, 0.5, 0.75][i];
  const y = height * 0.785;
  const cardW = min(215, max(130, width * 0.23));
  const cardH = min(165, max(130, height * 0.215));
  const photoSize = min(88, cardW * 0.46, cardH * 0.55);

  push();
  rectMode(CENTER);
  noStroke();

  fill(38, 31, 27, 245);
  rect(x, y, cardW, cardH, 10);

  // Fotografía.
  if (jazzPhotos[i]) {
    imageMode(CENTER);
    image(jazzPhotos[i], x, y - cardH * 0.25, photoSize, photoSize);
  } else {
    fill(105, 92, 80);
    rect(x, y - cardH * 0.25, photoSize, photoSize, 5);

    fill(255, 230);
    textAlign(CENTER, CENTER);
    textSize(8);
    text(
      "FOTO NO\nDISPONIBLE",
      x,
      y - cardH * 0.25,
      photoSize,
      photoSize
    );
  }

  textAlign(CENTER, CENTER);
  fill(255, 225, 190);
  textStyle(BOLD);
  textSize(constrain(width * 0.0105, 9, 12));
  text(artist.name, x, y + cardH * 0.12, cardW * 0.92, 20);

  fill(255);
  textStyle(NORMAL);
  textSize(constrain(width * 0.0095, 8, 11));
  text(
    artist.instrument + " · " + artist.song,
    x,
    y + cardH * 0.27,
    cardW * 0.92,
    20
  );

  fill(225);
  textSize(constrain(width * 0.0085, 8, 10));
  text(
    artist.description,
    x,
    y + cardH * 0.39,
    cardW * 0.86,
    30
  );

  pop();
}

// Texto fijo e independiente de las tarjetas de cada artista.
function drawJazzReferencesText() {
  push();
  textAlign(CENTER, CENTER);
  noStroke();

  fill(235, 220, 198);
  textStyle(BOLD);
  textSize(constrain(width * 0.011, 10, 13));

  text(
    "REFERENTES E INSPIRACIONES DEL JAZZ",
    width / 2,
    height * 0.95
  );

  fill(205, 195, 180);
  textStyle(NORMAL);
  textSize(constrain(width * 0.0095, 9, 11));

  text(
    "Estos son algunos referentes del jazz que inspiran este universo musical y su atmósfera sonora.",
    width * 0.20,
    height * 0.955,
    width * 0.76,
    24
  );

  pop();
}

// ==================================================
// 12. ESCENA 4: EL ROMANCE COMO PRIMER LENGUAJE
// ==================================================

function drawScene4() {
  title(
    "EL ROMANCE COMO PRIMER LENGUAJE",
    "EARLY DREAMS OF LOVE · INTERPRETAR PARA CONTAR"
  );

  const xs = [width * 0.22, width * 0.5, width * 0.78];
  const y = height * 0.40;

  // Cada elemento representa una dimensión del universo romántico
  // que Julián explora al interpretar canciones escritas por otros.
  const labels = [
    "LA CARTA",
    "EL ENCUENTRO",
    "EL RECUERDO"
  ];

  const descriptions = [
    "Las canciones contienen palabras y sentimientos escritos por otros. Al interpretarlos, Julián les da una nueva voz y una manera propia de transmitirlos.",
    "El romance se construye a través de encuentros, relaciones y momentos compartidos. Las canciones permiten recorrer estas historias desde distintas emociones.",
    "El amor también está atravesado por la distancia, los recuerdos y la melancolía. Al interpretar estas canciones, Julián explora los distintos matices de estas emociones."
  ];

  const found = scene4Ideas.filter(Boolean).length;

  fill(220, 205, 185);
  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(NORMAL);
  textSize(11);
  text(
    "EXPLORA LOS ELEMENTOS  ·  " + found + " / 3",
    width / 2,
    height * 0.22
  );

  // Tres objetos interactivos: carta, pareja y ventana lluviosa.
  drawLoveLetter(xs[0], y, scene4Ideas[0]);
  drawDancingCouple(xs[1], y, scene4Ideas[1]);
  drawRainWindow(xs[2], y, scene4Ideas[2]);

  for (let i = 0; i < 3; i++) {
    fill(scene4Ideas[i] ? color(255, 208, 160) : color(235));
    textStyle(BOLD);
    textSize(constrain(width * 0.012, 11, 14));
    text(labels[i], xs[i], height * 0.59);

    if (scene4Ideas[i]) {
      fill(220, 220, 195);
      textStyle(NORMAL);
      textSize(10);
      text("DESCUBIERTO", xs[i], height * 0.635);
    } else {
      fill(175);
      textStyle(NORMAL);
      textSize(10);
      text("HAZ CLIC PARA EXPLORAR", xs[i], height * 0.635);
    }
  }

  // La explicación de cada objeto aparece al seleccionarlo.
  if (scene4Active !== -1) {
    push();
    rectMode(CENTER);
    noStroke();
    fill(38, 31, 27, 225);
    rect(width / 2, height * 0.755, width * 0.66, 88, 12);

    fill(255, 225, 190);
    textStyle(BOLD);
    textAlign(CENTER, CENTER);
    textSize(constrain(width * 0.013, 12, 15));
    text(labels[scene4Active], width / 2, height * 0.72);

    fill(245, 238, 225);
    textStyle(NORMAL);
    textSize(constrain(width * 0.011, 10, 13));
    text(
      descriptions[scene4Active],
      width / 2,
      height * 0.775,
      width * 0.59,
      48
    );
    pop();

  } else {
    fill(225, 215, 200);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);
    textSize(12);
    text(
      "Selecciona la carta, el encuentro y la ventana para explorar tres formas de acercarse al amor.",
      width * 0.25,
      height * 0.85,
      width * 0.68,
      42
    );
  }

  // Cuando se descubren los tres elementos aparece la idea que los conecta.
  if (found === 3) {
    fill(255, 218, 180);
    textStyle(BOLD);
    textAlign(CENTER, CENTER);
    textSize(constrain(width * 0.012, 11, 14));
    text("DEL ROMANCE A UNA VOZ PROPIA", width / 2, height * 0.855);

    fill(255, 240, 220);
    textStyle(NORMAL);
    textSize(constrain(width * 0.011, 10, 13));
    text(
      "Antes de contar sus propias historias, Julián encuentra en las canciones de otros una manera de acercarse al amor. A través de sus interpretaciones explora emociones, recuerdos y experiencias que transforma en parte de su propio universo musical.",
      width * 0.20,
      height * 0.86,
      width * 0.78,
      height * 0.105
    );
  }

  textStyle(NORMAL);
}

function drawLoveLetter(x, y, active) {
  const floatY = sin(frameCount * 0.035) * 5;

  push();
  translate(x, y + floatY);
  rotate(sin(frameCount * 0.018) * 0.025);

  noStroke();
  fill(255, 225, 185, active ? 28 : 12);
  ellipse(0, 0, 178, 150);

  rectMode(CENTER);
  fill(93, 55, 43);
  rect(0, 8, 132, 84, 7);

  fill(239, 220, 184);
  rect(0, -4, 112, active ? 88 : 68, 4);

  stroke(177, 133, 100);
  strokeWeight(1.4);
  line(-35, -20, 35, -20);
  line(-35, -9, 28, -9);
  line(-35, 2, 15, 2);

  noStroke();
  fill(160, 73, 62);
  beginShape();
  vertex(-66, -30);
  vertex(0, 22);
  vertex(66, -30);
  vertex(66, 50);
  vertex(-66, 50);
  endShape(CLOSE);

  fill(204, 139, 112);
  triangle(-66, -30, 0, 22, 0, -30);
  triangle(66, -30, 0, 22, 0, -30);

  fill(255, 218, 175);
  circle(0, 15, active ? 24 : 19);
  fill(148, 65, 60);
  textAlign(CENTER, CENTER);
  textSize(13);
  text("♥", 0, 14);

  pop();
}

function drawDancingCouple(x, y, active) {
  const sway = sin(frameCount * 0.045) * (active ? 13 : 7);
  const glow = active ? 175 : 90;

  push();
  translate(x, y);

  noStroke();
  fill(255, 214, 175, 18);
  ellipse(0, 0, 185, 155);

  // Figura izquierda.
  push();
  translate(-25, sway * 0.18);
  fill(13, 12, 13, 240);
  ellipse(-3, -48, 28, 32);
  beginShape();
  vertex(-16, -30);
  vertex(12, -30);
  vertex(28, 45);
  vertex(-29, 45);
  endShape(CLOSE);
  stroke(13, 12, 13, 245);
  strokeWeight(7);
  line(5, -19, 31, 5);
  line(-8, 42, -20, 78);
  line(9, 42, 22, 78);
  pop();

  // Figura derecha.
  push();
  translate(26, -sway * 0.18);
  fill(210, 174, 143, glow);
  noStroke();
  ellipse(4, -48, 28, 32);
  beginShape();
  vertex(-10, -30);
  vertex(18, -30);
  vertex(35, 45);
  vertex(-25, 45);
  endShape(CLOSE);
  stroke(210, 174, 143, glow);
  strokeWeight(7);
  line(-4, -19, -28, 5);
  line(-7, 42, -21, 78);
  line(12, 42, 25, 78);
  pop();

  stroke(255, 220, 185, 220);
  strokeWeight(3);
  line(-1, -sway * 0.05, 4, sway * 0.05);
  pop();
}

function drawRainWindow(x, y, active) {
  push();
  translate(x, y);

  noStroke();
  fill(180, 205, 220, active ? 35 : 18);
  ellipse(0, 0, 180, 155);

  rectMode(CENTER);
  fill(70, 53, 49);
  rect(0, 0, 126, 116, 5);

  fill(active ? color(225, 163, 111) : color(95, 106, 116));
  rect(0, 0, 108, 98, 2);

  fill(48, 57, 68, 150);
  rect(0, 0, 108, 98, 2);

  stroke(220, 205, 185, 190);
  strokeWeight(5);
  line(0, -48, 0, 48);
  line(-53, 0, 53, 0);

  // Gotas animadas.
  stroke(190, 213, 226, active ? 225 : 160);
  strokeWeight(2);
  for (let i = 0; i < 9; i++) {
    let dx = -42 + (i % 3) * 42;
    let dy = ((frameCount * (1.2 + (i % 3) * 0.35) + i * 23) % 92) - 46;
    line(dx, dy, dx - 4, dy + 9);
  }

  noStroke();
  fill(255, 174, 106, active ? 150 : 60);
  ellipse(28, 27, 18, 18);
  pop();
}

// ==================================================
// 13. ESCENA 5: EL CAMINO HACIA UNA VOZ PROPIA
// ==================================================

function getStairPlatforms() {
  const count = 8;
  const margin = width * 0.075;
  const stepW = (width - margin * 2) / count;
  const floorY = height * 0.85;
  const firstTop = height * 0.75;
  const rise = height * 0.038;
  const platforms = [];

  for (let i = 0; i < count; i++) {
    platforms.push({
      x: margin + i * stepW,
      w: stepW + 1,
      topY: firstTop - i * rise,
      bottomY: floorY
    });
  }

  return platforms;
}

function resetStairPlayer() {
  const platforms = getStairPlatforms();

  stairPlayer.x = platforms[0].x + platforms[0].w * 0.2;
  stairPlayer.footY = platforms[0].topY;
  stairPlayer.vy = 0;
  stairPlayer.grounded = true;
  stairPlayer.facing = 1;
  stairPlayer.moving = false;

  stairTargetX = null;
  stairGameWon = false;
}

function drawStairControl(x, y, symbol, caption) {
  push();

  rectMode(CENTER);
  noStroke();

  fill(245, 242, 232, 24);
  circle(x, y, 48);

  noFill();
  stroke(235, 231, 220, 170);
  strokeWeight(1.2);
  circle(x, y, 48);

  noStroke();
  fill(245, 243, 235);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(23);
  text(symbol, x, y - 1);

  textStyle(NORMAL);
  fill(195, 192, 183);
  textSize(9);
  text(caption, x, y + 34);

  pop();
}

function drawStairsScene() {
  const platforms = getStairPlatforms();

  // Escenario teatral en blanco y negro.
  background(12, 12, 14);

  noStroke();
  fill(238, 235, 222, 9);
  ellipse(width * 0.5, height * 0.43, width * 0.88, height * 0.92);

  fill(238, 235, 222, 5);
  ellipse(width * 0.5, height * 0.43, width * 0.62, height * 0.75);

  // Telón.
  stroke(255, 17);
  strokeWeight(1);

  for (let x = 20; x < width; x += 52) {
    line(x, 0, x, height * 0.86);
  }

  // Títulos.
  noStroke();
  fill(190, 188, 181);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(constrain(width * 0.014, 11, 16));

  text(
    "EL CAMBIO DE ETAPA",
    width / 2,
    height * 0.052
  );

  fill(246, 243, 234);
  textSize(constrain(width * 0.034, 23, 42));

  text(
    "EL CAMINO HACIA UNA VOZ PROPIA",
    width / 2,
    height * 0.12
  );

  fill(215, 212, 202);
  textAlign(CENTER, CENTER);
  textStyle(NORMAL);
  textSize(constrain(width * 0.013, 11, 15));

  text(
    "MUEVE EL PERSONAJE HACIENDO CLIC SOBRE LOS ESCALONES",
    width / 2,
    height * 0.285
  );

  // Luz en el punto de llegada.
  const last = platforms[platforms.length - 1];

  drawSpotlight(
    last.x + last.w * 0.55,
    last.topY - 15,
    45
  );

  // Escalones.
  for (let i = 0; i < platforms.length; i++) {
    const p = platforms[i];
    const shade = 29 + i * 3;

    noStroke();
    fill(shade, shade, shade + 3);

    rect(
      p.x,
      p.topY,
      p.w,
      p.bottomY - p.topY
    );

    fill(
      185 + i * 5,
      184 + i * 5,
      176 + i * 5
    );

    rect(p.x, p.topY, p.w, 6);

    stroke(245, 242, 231, 100);
    strokeWeight(1);
    line(p.x, p.topY, p.x + p.w, p.topY);

    stroke(255, 255, 245, 25);
    line(p.x, p.topY + 7, p.x, p.bottomY);
  }

  updateStairPlayer(platforms);
  drawStairPlayer();

  noStroke();
  fill(215, 212, 202);
  textAlign(CENTER, CENTER);
  textStyle(NORMAL);
  textSize(constrain(width * 0.013, 10, 15));

  text(
    "DEL ESCENARIO AL MUNDO DE LA COMPOSICIÓN",
    width / 2,
    height * 0.925
  );

  if (stairGameWon) {
    fill(248, 245, 235);
    textStyle(BOLD);
    textSize(constrain(width * 0.014, 11, 16));

    text(
      "EL SIGUIENTE CAPÍTULO COMIENZA AQUÍ",
      width / 2,
      height * 0.235
    );
  }

  textStyle(NORMAL);
}

function updateStairPlayer(platforms) {
  const first = platforms[0];
  const last = platforms[platforms.length - 1];

  const stepW = platforms[1].x - platforms[0].x;
  const halfPlayer = constrain(width * 0.009, 9, 13);

  const minX = first.x + halfPlayer;
  const maxX = last.x + last.w - halfPlayer;

  const speed = constrain(width * 0.005, 3.5, 7);
  const gravity = 0.72;

  // Movimiento con teclado.
  let direction = 0;

  if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) {
    direction -= 1;
  }

  if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) {
    direction += 1;
  }

  if (!stairGameWon && direction !== 0) {
    stairTargetX = null;

    stairPlayer.x += direction * speed;
    stairPlayer.facing = direction;

  } else if (!stairGameWon && stairTargetX !== null) {

    // Movimiento animado con los botones de pantalla.
    const difference = stairTargetX - stairPlayer.x;

    if (abs(difference) <= speed) {
      stairPlayer.x = stairTargetX;
      stairTargetX = null;

    } else {
      stairPlayer.x += Math.sign(difference) * speed;
    }

    stairPlayer.facing = difference < 0 ? -1 : 1;
  }

  stairPlayer.x = constrain(
    stairPlayer.x,
    minX,
    maxX
  );

  stairPlayer.moving =
    direction !== 0 || stairTargetX !== null;

  // Identificar el escalón debajo del personaje.
  const index = constrain(
    floor((stairPlayer.x - first.x) / stepW),
    0,
    platforms.length - 1
  );

  const groundY = platforms[index].topY;

  if (stairPlayer.grounded) {
    stairPlayer.footY = lerp(
      stairPlayer.footY,
      groundY,
      0.32
    );

    if (abs(stairPlayer.footY - groundY) < 0.7) {
      stairPlayer.footY = groundY;
    }

  } else {
    // Gravedad del salto.
    stairPlayer.vy += gravity;
    stairPlayer.footY += stairPlayer.vy;

    // Aterrizaje.
    if (
      stairPlayer.vy >= 0 &&
      stairPlayer.footY >= groundY
    ) {
      stairPlayer.footY = groundY;
      stairPlayer.vy = 0;
      stairPlayer.grounded = true;
    }
  }

  // Llegada al último escalón.
  if (
    stairPlayer.x >= maxX - 1 &&
    stairPlayer.grounded
  ) {
    stairPlayer.x = maxX;
    stairGameWon = true;
    stairPlayer.moving = false;
    stairTargetX = null;
  }
}

function drawStairPlayer() {
  const walking =
    stairPlayer.moving && stairPlayer.grounded;

  const swing = walking
    ? sin(frameCount * 0.32) * 9
    : 0;

  const bob = walking
    ? abs(sin(frameCount * 0.32)) * 2
    : 0;

  const jumping = !stairPlayer.grounded;

  push();

  translate(
    stairPlayer.x,
    stairPlayer.footY - bob
  );

  scale(stairPlayer.facing || 1, 1);

  // Halo.
  noStroke();
  fill(245, 242, 230, 18);
  ellipse(0, -43, 68, 105);

  // Cabeza.
  fill(235, 233, 224);
  stroke(15, 15, 17);
  strokeWeight(2);

  ellipse(0, -68, 22, 25);

  // Cuerpo.
  fill(235, 233, 224);

  beginShape();
  vertex(-10, -55);
  vertex(10, -55);
  vertex(14, -27);
  vertex(9, -20);
  vertex(-9, -20);
  vertex(-14, -27);
  endShape(CLOSE);

  // Brazos.
  stroke(15, 15, 17);
  strokeWeight(9);
  strokeCap(ROUND);

  line(
    -8, -49,
    -18,
    jumping ? -68 : -34 - swing * 0.45
  );

  line(
    8, -49,
    18,
    jumping ? -68 : -34 + swing * 0.45
  );

  stroke(235, 233, 224);
  strokeWeight(5);

  line(
    -8, -49,
    -18,
    jumping ? -68 : -34 - swing * 0.45
  );

  line(
    8, -49,
    18,
    jumping ? -68 : -34 + swing * 0.45
  );

  // Piernas.
  stroke(15, 15, 17);
  strokeWeight(10);

  line(-5, -22, -8 - swing, -2);
  line(5, -22, 8 + swing, -2);

  stroke(235, 233, 224);
  strokeWeight(6);

  line(-5, -22, -8 - swing, -2);
  line(5, -22, 8 + swing, -2);

  pop();
}

// ==================================================
// 14. ESCENA 6: EL FINAL DE UN CAPÍTULO
// ==================================================

function drawScene5() {
  title(
    "EL FINAL DE UN CAPÍTULO",
    "UNA ETAPA LLEGA A SU CIERRE"
  );

  microphone(width / 2, height * 0.49, 0.95);

  let positions = [
    [0.2, 0.31],
    [0.4, 0.25],
    [0.6, 0.25],
    [0.8, 0.31]
  ];

  for (let i = 0; i < 4; i++) {
    let x = width * positions[i][0];
    let y = height * positions[i][1];

    noStroke();

    fill(
      scene5Lights[i]
        ? 35
        : color(255, 242, 208, 230)
    );

    circle(x, y, 29);

    if (!scene5Lights[i]) {
      fill(255, 220, 155, 25);
      circle(x, y, 75);
    }
  }

  fill(240);
  textAlign(CENTER, CENTER);
  textSize(12);

  text(
    "LUZ APAGADA: " +
    scene5Lights.filter(Boolean).length +
    " / 4",
    width / 2,
    height * 0.72
  );

  explanation(
    jazzText[4] + " Haz clic en las cuatro luces para cerrar el escenario.",
    0.83,
    0.15
  );
}

// ==================================================
// 14. ESCENA 6: TRANSFORMACIÓN MUSICAL
// ==================================================

function drawScene6() {
  let p = constrain(
    (millis() - transitionStarted) / 8500,
    0,
    1
  );

  background(
    lerpColor(
      color(16, 16, 17),
      color(139, 57, 30),
      p
    )
  );

  noFill();

  for (let i = 0; i < 12; i++) {
    stroke(255, 170, 105, 25 + p * 70);
    strokeWeight(1 + p * 1.8);

    let r = 28 + i * 22 + sin(frameCount * 0.025 + i) * 10;

    ellipse(
      width / 2,
      height * 0.46,
      r * 2,
      r * 1.35
    );
  }

  microphone(width / 2, height * 0.48, 1.0, 245);

  const lines = [
    "La música también evoluciona.",
    "El sonido comienza a transformarse.",
    "De interpretar canciones...",
    "...a construir una voz propia."
  ];

  let idx = min(3, floor(p * 4));

  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(constrain(width * 0.027, 18, 29));
  text(lines[idx], width / 2, height * 0.17);

  textSize(14);
  fill(255, 225);

  text(
    "Los arreglos clásicos dan paso a una nueva propuesta musical.",
    width / 2,
    height * 0.77
  );

  if (p >= 1) {
    sceneDone = true;
  }
}

// ==================================================
// 15. ESCENA 7: UNA VOZ PROPIA
// ==================================================

function drawScene7() {
  title(
    "UNA VOZ PROPIA",
    "ME QUERÍAS LEJOS · UNA CANCIÓN ORIGINAL"
  );

  drawCover(
    singleCover,
    width / 2,
    height * 0.43,
    min(height * 0.39, 300),
    min(height * 0.39, 300),
    "ME QUERÍAS LEJOS"
  );

  // Visualizador animado mientras suena la canción.
  // Es una animación visual, no un análisis FFT del audio.
  noStroke();

  let playing = originalSong && originalSong.isPlaying();

  for (let i = 0; i < 54; i++) {
    let h = playing
      ? 12 + abs(sin(frameCount * 0.085 + i * 0.42)) * 72
      : 5 + abs(sin(frameCount * 0.025 + i * 0.42)) * 9;

    fill(255, 176, 119, playing ? 205 : 100);

    rect(
      width * 0.13 + i * (width * 0.74 / 54),
      height * 0.69 - h / 2,
      4,
      h
    );
  }

  fill(255);
  textAlign(CENTER, CENTER);
  textSize(12);

  let status = playing
    ? "REPRODUCIENDO · ESCUCHA LA CANCIÓN COMPLETA"
    : "HAZ CLIC EN LA PORTADA PARA ESCUCHAR";

  text(status, width / 2, height * 0.80);

  explanation(
    "Julián deja de interpretar una historia ajena y comienza a construir una propia. Con esta canción aparece una nueva etapa, tanto en su sonido como en su manera de expresarse.",
    0.83,
    0.22
  );
}

// ==================================================
// 16. ESCENA 8: LOS LUGARES QUE PERMANECEN
// ==================================================

// ==================================================
// 16. ESCENA 9: TRIVIA DEL INSTRUMENTO
// ==================================================

function getSaxQuizLayout() {
  const optionW = min(width * 0.37, 390);
  const optionH = constrain(height * 0.075, 45, 60);
  const photoH = min(height * 0.53, 440);

  const photoRatio = saxPhoto && saxPhoto.height > 0
    ? saxPhoto.width / saxPhoto.height
    : 704 / 1280;

  const photoW = photoH * photoRatio;

  return {
    optionW,
    optionH,
    optionX: width * 0.30,
    optionYs: [
      height * 0.385,
      height * 0.49,
      height * 0.595,
      height * 0.70
    ],
    photoX: width * 0.76,
    photoY: height * 0.515,
    photoW,
    photoH
  };
}

function drawScene8() {
  title(
    "¿QUÉ INSTRUMENTO TOCA JULIÁN?",
    "UNA PISTA SOBRE SU UNIVERSO MUSICAL"
  );

  const layout = getSaxQuizLayout();
  const options = ["PIANO", "SAXOFÓN", "CONTRABAJO", "GUITARRA"];

  // Pregunta y opciones a la izquierda.
  fill(245, 226, 205);
  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(constrain(width * 0.015, 13, 18));

  text(
    "ELIGE LA RESPUESTA CORRECTA",
    layout.optionX,
    height * 0.285
  );

  if (
    saxQuizFeedback &&
    !saxQuizAnswered &&
    millis() > saxQuizFeedbackUntil
  ) {
    saxQuizFeedback = "";
    saxQuizLastChoice = -1;
  }

  for (let i = 0; i < options.length; i++) {
    drawSaxQuizOption(
      options[i],
      layout.optionX,
      layout.optionYs[i],
      layout.optionW,
      layout.optionH,
      saxQuizLastChoice === i && !saxQuizAnswered
    );
  }

  // Retroalimentación debajo de las opciones.
  if (saxQuizFeedback) {
    fill(
      saxQuizAnswered
        ? color(255, 225, 175)
        : color(255, 198, 174)
    );

    noStroke();
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(constrain(width * 0.012, 11, 15));

    text(
      saxQuizFeedback,
      layout.optionX,
      height * 0.80,
      layout.optionW + 40,
      44
    );
  }

  // Fotografía vertical a la derecha. La tarjeta se voltea al responder bien.
  const flipProgress = saxQuizAnswered
    ? constrain((millis() - saxQuizFlipStarted) / 850, 0, 1)
    : 0;

  const flipScale = saxQuizAnswered
    ? max(0.025, abs(cos(flipProgress * PI)))
    : 1;

  push();

  translate(layout.photoX, layout.photoY);
  scale(flipScale, 1);
  rectMode(CENTER);

  noStroke();
  fill(35, 13, 12, 120);
  rect(4, 5, layout.photoW + 18, layout.photoH + 18, 12);

  if (!saxQuizAnswered || flipProgress < 0.5) {

    // Reverso antes de acertar.
    fill(65, 27, 23);
    rect(0, 0, layout.photoW + 12, layout.photoH + 12, 10);

    noFill();
    stroke(231, 174, 132, 220);
    strokeWeight(2);
    rect(0, 0, layout.photoW, layout.photoH, 7);

    noStroke();
    fill(245, 220, 195);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(constrain(layout.photoW * 0.36, 48, 78));
    text("?", 0, -12);

    textStyle(NORMAL);
    fill(220, 185, 157);
    textSize(constrain(layout.photoW * 0.075, 10, 14));
    text("DESCUBRE LA FOTO", 0, layout.photoH * 0.30);

  } else if (saxPhoto && saxPhoto.width > 0) {

    // Fotografía sin deformar y conservando su formato vertical.
    imageMode(CENTER);
    image(
      saxPhoto,
      0,
      0,
      layout.photoW,
      layout.photoH
    );

    noFill();
    stroke(245, 222, 195);
    strokeWeight(3);
    rect(0, 0, layout.photoW, layout.photoH, 7);

  } else {

    fill(70, 30, 25);
    rect(0, 0, layout.photoW, layout.photoH, 8);

    fill(255);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(14);
    text("NO SE CARGÓ LA FOTO", 0, 0);
  }

  pop();

  if (saxQuizAnswered && flipProgress >= 0.5) {
    fill(255, 226, 198);
    noStroke();
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(constrain(width * 0.011, 10, 13));

    text(
      "JULIÁN TOCANDO EL SAXOFÓN",
      layout.photoX,
      layout.photoY + layout.photoH / 2 + 20
    );
  }

  // Texto inferior: lectura amorosa de la canción.
  fill(255, 235, 216);
  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(NORMAL);
  textSize(constrain(width * 0.012, 10, 14));

  text(
    "En un sentido amoroso, la canción evoca el regreso a lugares que alguna vez compartimos con alguien. Espacios cotidianos que se llenan de recuerdos y donde una presencia inesperada puede hacer revivir emociones que parecían olvidadas.",
    width * 0.15,
    height * 0.85,
    width * 0.84,
    height * 0.105
  );

  textStyle(NORMAL);
}

function drawSaxQuizOption(label, x, y, w, h, selectedWrong) {
  push();
  rectMode(CENTER);

  noStroke();
  fill(
    selectedWrong
      ? color(112, 48, 38)
      : color(72, 31, 26)
  );

  rect(x, y, w, h, 12);

  noFill();
  stroke(
    selectedWrong
      ? color(235, 145, 120)
      : color(221, 166, 126, 210)
  );

  strokeWeight(1.5);
  rect(x, y, w, h, 12);

  noStroke();
  fill(255, 237, 218);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(constrain(width * 0.014, 12, 16));
  text(label, x, y);

  pop();
}

function handleSaxQuizClick(mx, my) {
  if (saxQuizAnswered) return;

  const layout = getSaxQuizLayout();
  const options = ["PIANO", "SAXOFÓN", "CONTRABAJO", "GUITARRA"];

  for (let i = 0; i < options.length; i++) {
    const x = layout.optionX;
    const y = layout.optionYs[i];

    const inside =
      mx >= x - layout.optionW / 2 &&
      mx <= x + layout.optionW / 2 &&
      my >= y - layout.optionH / 2 &&
      my <= y + layout.optionH / 2;

    if (!inside) continue;

    saxQuizLastChoice = i;

    if (options[i] === "SAXOFÓN") {
      saxQuizAnswered = true;
      saxQuizFeedback = "¡CORRECTO! JULIÁN TAMBIÉN TOCA EL SAXOFÓN.";
      saxQuizFlipStarted = millis();

    } else {
      saxQuizFeedback = "¡CASI! ESA NO ES. INTÉNTALO OTRA VEZ.";
      saxQuizFeedbackUntil = millis() + 1100;
    }

    return;
  }
}

// ==================================================
// ESCENA 10: MEMORY DE JULIÁN ROSAS
// ==================================================

function drawScene9() {

  // Ocultar las tarjetas que no coinciden después de un segundo.
  if (memoryLocked && millis() >= memoryHideAt) {

    memoryCards[memoryFirstCard].revealed = false;
    memoryCards[memorySecondCard].revealed = false;

    memoryFirstCard = -1;
    memorySecondCard = -1;

    memoryLocked = false;
  }

  // Encabezado.
  if (memoryWon) {
    title(
      "¡LO LOGRASTE!",
      "ENCONTRASTE TODOS LOS MOMENTOS DE JULIÁN"
    );

  } else {
    title(
      "MEMORY: JULIÁN ROSAS",
      "ENCUENTRA LAS SEIS PAREJAS"
    );
  }

  const layout = getMemoryLayout();

  // Dibujar las doce tarjetas.
  for (let i = 0; i < memoryCards.length; i++) {

    const col = i % layout.cols;
    const row = floor(i / layout.cols);

    const x = layout.startX +
      col * (layout.cardW + layout.gap);

    const y = layout.startY +
      row * (layout.cardH + layout.gap);

    drawMemoryCard(
      memoryCards[i],
      x,
      y,
      layout.cardW,
      layout.cardH
    );
  }

  // Contadores.
  const scoreY = layout.boardBottom + 23;

  fill(255, 230, 205);
  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(constrain(width * 0.013, 11, 15));

  text(
    "PAREJAS " + memoryPairsFound + " / 6",
    width * 0.39,
    scoreY
  );

  text(
    "INTENTOS " + memoryMoves,
    width * 0.61,
    scoreY
  );

  textStyle(NORMAL);

  if (memoryWon) {

    fill(255, 237, 213);
    textStyle(BOLD);
    textSize(constrain(width * 0.019, 15, 22));

    text(
      "¡MEMORY COMPLETADO!",
      width / 2,
      layout.boardBottom + 55
    );

    fill(255, 225, 195);
    textStyle(NORMAL);
    textSize(constrain(width * 0.011, 10, 14));

    text(
      "Has descubierto todos los momentos de Julián. ¡BRAVO!",
      width / 2,
      layout.boardBottom + 82
    );

    // Botón para jugar de nuevo.
    const buttonY = layout.boardBottom + 112;

    rectMode(CENTER);
    noStroke();
    fill(245, 215, 185, 35);
    rect(width / 2, buttonY, 230, 34, 18);

    noFill();
    stroke(255, 220, 185, 180);
    strokeWeight(1);
    rect(width / 2, buttonY, 230, 34, 18);

    noStroke();
    fill(255, 239, 220);
    textSize(11);
    text(
      "JUGAR OTRA VEZ",
      width / 2,
      buttonY
    );

    // Celebración con confeti.
    drawMemoryCelebration();

  } else {

    fill(255, 230, 205);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(constrain(width * 0.011, 10, 13));

    text(
      "Haz clic en dos tarjetas para descubrir las fotografías.",
      width / 2,
      layout.boardBottom + 59
    );
  }

  textStyle(NORMAL);
}

// ==================================================
// DISTRIBUCIÓN DEL TABLERO
// ==================================================

function getMemoryLayout() {

  const cols = 4;
  const rows = 3;
  const gap = 12;

  // Tamaño adaptable a la pantalla.
  const availableW = width * 0.78;
  const availableH = height * 0.57;

  const maxW = (availableW - gap * 3) / cols;
  const maxH = (availableH - gap * 2) / rows;

  const cardW = min(
    155,
    maxW,
    maxH / 0.78
  );

  const cardH = cardW * 0.78;

  const boardW =
    cols * cardW + (cols - 1) * gap;

  const boardH =
    rows * cardH + (rows - 1) * gap;

  const startX =
    (width - boardW) / 2 + cardW / 2;

  const boardTop = height * 0.245;
  const startY = boardTop + cardH / 2;

  const boardBottom = boardTop + boardH;

  return {
    cols,
    rows,
    gap,
    cardW,
    cardH,
    startX,
    startY,
    boardBottom
  };
}

// ==================================================
// CREAR Y MEZCLAR LAS TARJETAS
// ==================================================

function resetMemoryGame() {

  const deck = [];

  // Cada fotografía aparece dos veces.
  for (let i = 0; i < MEMORY_PHOTO_FILES.length; i++) {

    deck.push({
      photoIndex: i,
      revealed: false,
      matched: false
    });

    deck.push({
      photoIndex: i,
      revealed: false,
      matched: false
    });
  }

  // Mezclar aleatoriamente.
  for (let i = deck.length - 1; i > 0; i--) {

    const j = floor(random(i + 1));

    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  memoryCards = deck;

  memoryFirstCard = -1;
  memorySecondCard = -1;

  memoryLocked = false;
  memoryHideAt = 0;

  memoryPairsFound = 0;
  memoryMoves = 0;

  memoryWon = false;
  memoryConfetti = [];
}

// ==================================================
// MOSTRAR FOTOGRAFÍAS SIN DISTORSIONARLAS
// ==================================================

function drawMemoryPhoto(img, x, y, w, h) {

  imageMode(CENTER);

  const targetRatio = w / h;
  const sourceRatio = img.width / img.height;

  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  // Recortar proporcionalmente desde el centro.
  if (sourceRatio > targetRatio) {

    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;

  } else {

    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }

  image(
    img,
    x,
    y,
    w,
    h,
    sx,
    sy,
    sw,
    sh
  );
}

// ==================================================
// DIBUJAR CADA TARJETA
// ==================================================

function drawMemoryCard(card, x, y, w, h) {

  push();

  rectMode(CENTER);

  // Sombra.
  noStroke();
  fill(30, 10, 10, 115);
  rect(x + 3, y + 4, w, h, 9);

  if (card.revealed || card.matched) {

    // Frente con fotografía.
    fill(239, 218, 190);
    rect(x, y, w, h, 9);

    const img = memoryPhotos[card.photoIndex];

    if (img && img.width > 0) {

      drawMemoryPhoto(
        img,
        x,
        y,
        w - 8,
        h - 8
      );

    } else {

      fill(75, 34, 27);
      rect(x, y, w - 8, h - 8, 6);

      fill(255);
      textAlign(CENTER, CENTER);
      textSize(12);
      text("FOTO " + (card.photoIndex + 1), x, y);
    }

    // Bordes de las parejas.
    noFill();

    stroke(
      card.matched
        ? color(255, 220, 145)
        : color(255, 239, 215)
    );

    strokeWeight(card.matched ? 4 : 2);
    rect(x, y, w, h, 9);

  } else {

    // Reverso de las tarjetas.
    fill(69, 30, 25);
    rect(x, y, w, h, 9);

    noFill();
    stroke(225, 161, 115, 210);
    strokeWeight(1.5);
    rect(x, y, w - 9, h - 9, 6);

    // Monograma.
    noStroke();
    fill(245, 218, 190);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(constrain(w * 0.23, 23, 34));
    text("JR", x, y - 5);

    fill(206, 166, 137);
    textStyle(NORMAL);
    textSize(constrain(w * 0.08, 9, 12));
    text("MEMORY", x, y + h * 0.29);
  }

  pop();
}

// ==================================================
// INTERACCIÓN DEL MEMORY
// ==================================================

function handleMemoryClick(mx, my) {

  // Cuando gana, puede volver a jugar.
  if (memoryWon) {

    const layout = getMemoryLayout();
    const buttonY = layout.boardBottom + 112;

    if (
      abs(mx - width / 2) < 115 &&
      abs(my - buttonY) < 20
    ) {
      resetMemoryGame();
    }

    return;
  }

  if (memoryLocked || memoryCards.length === 0) {
    return;
  }

  const layout = getMemoryLayout();

  for (let i = 0; i < memoryCards.length; i++) {

    const col = i % layout.cols;
    const row = floor(i / layout.cols);

    const x = layout.startX +
      col * (layout.cardW + layout.gap);

    const y = layout.startY +
      row * (layout.cardH + layout.gap);

    const insideCard =
      mx >= x - layout.cardW / 2 &&
      mx <= x + layout.cardW / 2 &&
      my >= y - layout.cardH / 2 &&
      my <= y + layout.cardH / 2;

    if (!insideCard) continue;

    const card = memoryCards[i];

    // Ignorar tarjetas descubiertas o parejas ya encontradas.
    if (card.revealed || card.matched) {
      return;
    }

    card.revealed = true;

    // Primera tarjeta.
    if (memoryFirstCard === -1) {
      memoryFirstCard = i;
      return;
    }

    // Segunda tarjeta.
    memorySecondCard = i;
    memoryMoves++;

    const firstCard = memoryCards[memoryFirstCard];

    // Si coinciden.
    if (firstCard.photoIndex === card.photoIndex) {

      firstCard.matched = true;
      card.matched = true;

      memoryPairsFound++;

      memoryFirstCard = -1;
      memorySecondCard = -1;

      // Victoria.
      if (memoryPairsFound === 6) {
        memoryWon = true;
        createMemoryCelebration();
      }

    } else {

      // Si no coinciden, bloquear temporalmente.
      memoryLocked = true;
      memoryHideAt = millis() + 1000;
    }

    return;
  }
}

// ==================================================
// CELEBRACIÓN AL COMPLETAR EL MEMORY
// ==================================================

function createMemoryCelebration() {

  memoryConfetti = [];

  const colors = [
    color(255, 216, 155),
    color(255, 241, 220),
    color(208, 112, 72),
    color(246, 174, 125),
    color(255, 195, 104)
  ];

  for (let i = 0; i < 130; i++) {

    memoryConfetti.push({
      x: random(width),
      y: random(-height, 0),
      vx: random(-1.8, 1.8),
      vy: random(1.2, 3.8),
      size: random(4, 9),
      angle: random(TWO_PI),
      spin: random(-0.08, 0.08),
      col: random(colors)
    });
  }
}

function drawMemoryCelebration() {

  push();
  rectMode(CENTER);

  for (let c of memoryConfetti) {

    c.x += c.vx;
    c.y += c.vy;
    c.angle += c.spin;

    // El confeti vuelve a caer desde arriba.
    if (c.y > height + 10) {
      c.y = random(-80, -10);
      c.x = random(width);
    }

    push();

    translate(c.x, c.y);
    rotate(c.angle);

    noStroke();
    fill(c.col);
    rect(0, 0, c.size, c.size * 0.65, 1);

    pop();
  }

  pop();
}

// ==================================================
// 18. ESCENA 10: UNA IDENTIDAD EN CONSTRUCCIÓN
// ==================================================

function drawScene10() {
  title(
    "UNA IDENTIDAD EN CONSTRUCCIÓN",
    "DOS MUNDOS, UNA MISMA VOZ"
  );

  let count = scene10Lights.filter(Boolean).length;

  noStroke();

  fill(255, 145, 78, 18 + count * 5);

  circle(
    width / 2,
    height * 0.47,
    170 + count * 55
  );

  fill(255, 185, 120, 15 + count * 3);

  circle(
    width / 2,
    height * 0.47,
    110 + count * 35
  );

  silhouette(width / 2, height * 0.68, 0.9, 255);

  let pts = [
    [0.2, 0.27],
    [0.35, 0.38],
    [0.5, 0.23],
    [0.65, 0.38],
    [0.8, 0.27],
    [0.5, 0.57]
  ];

  for (let i = 0; i < pts.length; i++) {
    let x = width * pts[i][0];
    let y = height * pts[i][1];

    fill(
      scene10Lights[i]
        ? color(255, 226, 166)
        : color(157, 86, 55)
    );

    circle(x, y, scene10Lights[i] ? 22 : 13);

    if (scene10Lights[i]) {
      fill(255, 166, 95, 35);
      circle(x, y, 66);
    }
  }

  // Al encender las seis luces aparece el texto de cierre.
  // Ya no se repite el título grande.
  if (count === 6) {
    finalShown = true;
  }

  explanation(
    finalShown
      ? "De las canciones que interpretaba a las historias que ahora escribe. Su música cambia, sus experiencias lo transforman y su identidad artística continúa construyéndose."
      : "La historia no termina en la ausencia. Julián continúa su camino y transforma sus experiencias en una nueva forma de expresión. Enciende los seis puntos de luz.",
    0.85,
    0.15
  );

}

// ==================================================
// 19. DIBUJAR LUGARES
// ==================================================

function drawPlace(x, y, label) {
  push();

  rectMode(CENTER);
  noStroke();

  fill(74, 35, 28, 220);
  rect(x, y, 178, 145, 5);

  fill(232, 139, 82, 48);
  rect(x - 47, y - 25, 42, 49);
  rect(x + 47, y - 25, 42, 49);

  stroke(255, 130);
  noFill();
  rect(x, y, 178, 145, 5);

  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(13);
  text(label, x, y + 100);

  rectMode(CORNER);
  pop();
}

// ==================================================
// 20. CONTROLES DE AUDIO PERMANENTES
// ==================================================

function drawAudioControls() {
  // Solo controles de volumen en la esquina superior derecha.
  const panelX = width - 162;
  const panelY = 16;
  const panelW = 148;
  const panelH = 44;

  noStroke();
  fill(0, 155);
  rect(panelX, panelY, panelW, panelH, 12);

  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(18);
  fill(255);
  text("−", panelX + 22, panelY + 22);
  text("+", panelX + 57, panelY + 22);

  fill(105);
  rect(panelX + 82, panelY + 20, 52, 4, 2);

  fill(255, 173, 110);
  rect(panelX + 82, panelY + 20, 52 * volumeLevel, 4, 2);

  textStyle(NORMAL);
}

// ==================================================
// 21. BARRA DE PROGRESO
// ==================================================

function drawProgress() {
  let x = 22;
  let y = height - 25;
  let w = min(width * 0.27, 260);

  noStroke();
  fill(255, 65);
  rect(x, y, w, 3, 3);

  fill(255, 174, 111);

  rect(
    x,
    y,
    w * ((scene + 1) / 11),
    3,
    3
  );

  fill(255, 185);
  textAlign(LEFT, CENTER);
  textSize(10);
  text("ESCENA " + (scene + 1) + " / 11", x, height - 42);
}

// ==================================================
// 22. FLECHAS DE NAVEGACIÓN
// ==================================================

function drawNavigationArrows() {
  // En la escena 2 se ubican abajo para no tapar los títulos.
  const y = scene === 1 ? height * 0.73 : height * 0.52;

  const leftX = 46;
  const rightX = width - 86;

  // Flecha para retroceder.
  if (scene > 0) {
    push();

    noStroke();
    fill(255, 190, 145, 230);
    circle(leftX, y, 55);

    fill(65, 30, 22);
    textAlign(CENTER, CENTER);
    textSize(32);
    text("←", leftX, y - 2);

    fill(255);
    textSize(10);
    text("ATRÁS", leftX, y + 42);

    pop();
  }

  // Flecha para continuar.
  if (scene < 10) {
    push();

    noStroke();
    fill(255, 190, 145, 230);
    circle(rightX, y, 55);

    fill(65, 30, 22);
    textAlign(CENTER, CENTER);
    textSize(32);
    text("→", rightX, y - 2);

    fill(255);
    textSize(10);
    text("CONTINUAR", rightX, y + 42);

    pop();
  }
}

// ==================================================
// 23. INTERACCIONES DEL MOUSE
// ==================================================

function mousePressed() {
  // Activar el audio del navegador con la interacción.
  userStartAudio();

  // CONTROLES DE VOLUMEN: esquina superior derecha.
  const panelX = width - 162;
  const panelY = 16;
  const panelW = 148;
  const panelH = 44;

  if (
    mouseX >= panelX &&
    mouseX <= panelX + panelW &&
    mouseY >= panelY &&
    mouseY <= panelY + panelH
  ) {
    const localX = mouseX - panelX;

    if (localX < 42) {
      volumeLevel = max(0, volumeLevel - 0.1);
    } else if (localX < 77) {
      volumeLevel = min(1, volumeLevel + 0.1);
    } else if (localX >= 80 && localX <= 136) {
      volumeLevel = constrain((localX - 82) / 52, 0, 1);
    }

    applyVolume();
    return false;
  }

  // FLECHAS DE NAVEGACIÓN.
  const navigationY = scene === 1
    ? height * 0.73
    : height * 0.52;

  if (
    scene > 0 &&
    dist(mouseX, mouseY, 46, navigationY) < 32
  ) {
    enterScene(scene - 1);
    return false;
  }

  if (
    scene < 10 &&
    dist(mouseX, mouseY, width - 86, navigationY) < 32
  ) {
    enterScene(scene + 1);
    return false;
  }

  // ESCENA 5: controles del personaje.
  if (scene === 4) {
    const controlsY = height * 0.285;
    const platforms = getStairPlatforms();
    const stepW = platforms[1].x - platforms[0].x;

    const minX = platforms[0].x + 12;

    const maxX =
      platforms[platforms.length - 1].x +
      platforms[platforms.length - 1].w - 12;

    // Botón para retroceder.
    if (
      dist(
        mouseX,
        mouseY,
        width * 0.36,
        controlsY
      ) < 30
    ) {
      stairTargetX = constrain(
        stairPlayer.x - stepW * 0.9,
        minX,
        maxX
      );

      return false;
    }

    // Botón para saltar.
    if (
      dist(
        mouseX,
        mouseY,
        width * 0.50,
        controlsY
      ) < 30
    ) {
      if (stairPlayer.grounded && !stairGameWon) {
        stairPlayer.vy = -constrain(
          height * 0.019,
          11,
          16
        );

        stairPlayer.grounded = false;
      }

      return false;
    }

    // Botón para avanzar.
    if (
      dist(
        mouseX,
        mouseY,
        width * 0.64,
        controlsY
      ) < 30
    ) {
      stairTargetX = constrain(
        stairPlayer.x + stepW * 0.9,
        minX,
        maxX
      );

      return false;
    }

    // También puedes tocar directamente un punto de la escalera.
    if (
      mouseY > height * 0.40 &&
      mouseY < height * 0.86 &&
      mouseX >= minX &&
      mouseX <= maxX
    ) {
      stairTargetX = constrain(
        mouseX,
        minX,
        maxX
      );

      return false;
    }

    return false;
  }

  // ESCENA 1: micrófono. Al pulsarlo, revela el texto.
  if (scene === 0) {
    if (
      dist(
        mouseX,
        mouseY,
        width * 0.66,
        height * 0.37
      ) < 105
    ) {
      scene1Revealed = true;
    }
  }

  // ESCENA 2: discos musicales.
  else if (scene === 1) {
    let gap = width / 6;

    for (let i = 0; i < 5; i++) {
      let x = gap * (i + 1);

      if (
        dist(mouseX, mouseY, x, height * 0.43) < 60
      ) {
        playAlbumTrack(i);
      }
    }
  }

  // ESCENA 3: instrumentos.
  else if (scene === 2) {
    let xs = [
      width * 0.25,
      width * 0.5,
      width * 0.75
    ];

    for (let i = 0; i < 3; i++) {
      if (
        dist(mouseX, mouseY, xs[i], height * 0.46) < 85
      ) {
        scene3Selected = i;
        scene3Found[i] = true;

        playInstrumentTone(i);
        break;
      }
    }
  }

  // ESCENA 4: explorar las tres dimensiones del romance.
  else if (scene === 3) {
    let xs = [width * 0.22, width * 0.5, width * 0.78];

    for (let i = 0; i < 3; i++) {
      if (dist(mouseX, mouseY, xs[i], height * 0.40) < 105) {
        scene4Ideas[i] = true;
        scene4Active = i;
        break;
      }
    }
  }

  // ESCENA 6: apagar cuatro luces.
  else if (scene === 5) {
    let pts = [
      [0.2, 0.31],
      [0.4, 0.25],
      [0.6, 0.25],
      [0.8, 0.31]
    ];

    for (let i = 0; i < 4; i++) {
      if (
        !scene5Lights[i] &&
        dist(
          mouseX,
          mouseY,
          width * pts[i][0],
          height * pts[i][1]
        ) < 48
      ) {
        scene5Lights[i] = true;
      }
    }

    if (scene5Lights.every(Boolean)) {
      sceneDone = true;
    }
  }

  // ESCENA 8: reproducir sencillo.
  else if (scene === 7) {
    if (
      dist(
        mouseX,
        mouseY,
        width / 2,
        height * 0.43
      ) < 190
    ) {
      playOriginalSong();
    }
  }

  // ESCENA 9: trivia sobre el instrumento que toca Julián.
  else if (scene === 8) {
    handleSaxQuizClick(mouseX, mouseY);
  }

  // ESCENA 10: MEMORY DE JULIÁN.
  else if (scene === 9) {
    handleMemoryClick(mouseX, mouseY);
  }

  // ESCENA 11: encender seis puntos.
  else if (scene === 10) {
    let pts = [
      [0.2, 0.27],
      [0.35, 0.38],
      [0.5, 0.23],
      [0.65, 0.38],
      [0.8, 0.27],
      [0.5, 0.57]
    ];

    for (let i = 0; i < pts.length; i++) {
      if (
        dist(
          mouseX,
          mouseY,
          width * pts[i][0],
          height * pts[i][1]
        ) < 38
      ) {
        scene10Lights[i] = true;
      }
    }
  }

  return false;
}

// ==================================================
// 24. REPRODUCCIÓN DE LAS CANCIONES DEL EP
// ==================================================

function playAlbumTrack(i) {
  if (!songs[i]) {
    console.warn(
      "No se ha cargado " +
      SONG_FILES[i] +
      ". Revisa el archivo MP3."
    );

    return;
  }

  // Detener cualquier sonido anterior.
  stopAllAudio();

  currentTrack = i;
  activeAudio = "ep-" + i;

  songs[i].amp(effectiveVolume());
  songs[i].play();

  console.log("Reproduciendo:", SONG_NAMES[i]);
}

// ==================================================
// 25. REPRODUCCIÓN DEL SENCILLO
// ==================================================

function playOriginalSong() {
  if (!originalSong) {
    console.warn("No se ha cargado me_querias_lejos.mp3.");
    return;
  }

  // Evitar iniciar varias reproducciones simultáneas.
  if (originalSong.isPlaying()) {
    return;
  }

  stopAllAudio();

  activeAudio = "single";

  originalSong.amp(effectiveVolume());
  originalSong.play();

  console.log("Reproduciendo Me querías lejos");
}

// ==================================================
// 26. SONIDOS DE LOS INSTRUMENTOS
// ==================================================

function playInstrumentTone(i) {
  if (!jazzSounds[i]) {
    console.warn(
      "No se pudo cargar el audio de " + JAZZ_ARTISTS[i].name +
      ". Revisa el archivo " +
      ["bill_evans.mp3", "john_coltrane.mp3", "charles_mingus.mp3"][i]
    );
    return;
  }

  // Detener el sonido anterior antes de reproducir otro referente.
  stopAllAudio();

  const sound = jazzSounds[i];
  const audioId = "jazz-" + i;

  activeAudio = audioId;

  sound.amp(effectiveVolume());
  sound.play();

  console.log(
    "Reproduciendo:",
    JAZZ_ARTISTS[i].name,
    JAZZ_ARTISTS[i].song
  );

  // Cada selección reproduce un fragmento de 10 segundos.
  instrumentStopTimer = setTimeout(() => {
    if (activeAudio === audioId) {
      if (sound.isPlaying()) {
        sound.stop();
      }

      activeAudio = null;
      scene3Selected = -1;
    }

    instrumentStopTimer = null;
  }, 10000);
}

// ==================================================
// 27. REINICIAR EXPERIENCIA
// ==================================================

function keyPressed() {
  if (scene === 4) {

    // Saltar con ESPACIO.
    if (
      (key === " " || keyCode === 32) &&
      stairPlayer.grounded &&
      !stairGameWon
    ) {
      stairTargetX = null;

      stairPlayer.vy = -constrain(
        height * 0.019,
        11,
        16
      );

      stairPlayer.grounded = false;

      return false;
    }

    // Evitar el desplazamiento de la página.
    if (
      keyCode === LEFT_ARROW ||
      keyCode === RIGHT_ARROW ||
      keyCode === 32 ||
      keyCode === 65 ||
      keyCode === 68
    ) {
      return false;
    }
  }

  if (
    (key === "r" || key === "R") &&
    scene === 10 &&
    scene10Lights.every(Boolean)
  ) {
    resetExperience();
  }
}

// ==================================================
// 28. AJUSTE DE PANTALLA
// ==================================================

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}