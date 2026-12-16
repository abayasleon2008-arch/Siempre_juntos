import { EXPERIENCE_CONFIG } from './config.js';
import { createPhotoSequence } from './photos.js';

const $ = (selector) => document.querySelector(selector);

const audio = $('#audio');
const musicPlayButton = $('#musicPlayButton');
const musicPlayIcon = $('#musicPlayIcon');
const startStoryButton = $('#startStoryButton');
const startStoryLabel = $('#startStoryLabel');
const seekBar = $('#seekBar');
const currentTimeLabel = $('#currentTime');
const durationLabel = $('#duration');
const volumeSlider = $('#volumeSlider');
const muteButton = $('#muteButton');
const playbackStatus = $('#playbackStatus');
const soundBars = $('#soundBars');
const sceneStatus = $('#sceneStatus');
const viewer = $('#viewer');
const loading = $('#loading');
const currentLyric = $('#currentLyric');
const previousLyric = $('#previousLyric');
const nextLyric = $('#nextLyric');
const lyricPosition = $('#lyricPosition');
const lyricsStage = $('.lyrics-stage');
const syncEditor = $('#syncEditor');
const syncToggle = $('#toggleSyncEditor');
const lrcEditor = $('#lrcEditor');
const editorStatus = $('#editorStatus');
const toast = $('#toast');
const welcomeGate = $('#welcomeGate');
const finalGate = $('#finalGate');
const welcomeMessage = $('#welcomeMessage');
const finalMessage = $('#finalMessage');
const photoSequence = createPhotoSequence({
  overlay: $('#memoryPhotoOverlay'),
  image: $('#memoryPhotoImage'),
  files: EXPERIENCE_CONFIG.photoFiles,
  visibleSeconds: EXPERIENCE_CONFIG.photoVisibleSeconds,
  startFraction: EXPERIENCE_CONFIG.photoStartFraction,
  endFraction: EXPERIENCE_CONFIG.photoEndFraction
});

const STORAGE_KEY = 'siempre-juntos:lyrics-lrc:v1';
const FALLBACK_LRC = `[00:08.00]Sentado en el banco de aquel viejo bar
[00:13.64]Yo tímidamente te invito a bailar
[00:18.55]Y tú, sonriendo aceptándome
[00:22.72]Bailamos bachata, merengue y boleros
[00:27.26]Hablando bajito, chocando los cuerpos
[00:31.80]Y así cupido flechándome
[00:35.97]Termina la fiesta, cada cual a su casa
[00:41.61]Yo me voy con tu cara pegada en el alma
[00:47.98]Y sin bien conocerte ya te comienzo a extrañar
[00:53.99]Tal parece que yo, me acostumbre a ti en un solo día
[01:01.09]Que te ando extrañando
[01:05.26]Como si hace años que te conocía
[01:10.54]Tal parece que yo
[01:14.71]En un solo baile te entregue mi vida
[01:20.35]Tal parece que el sentimiento venció, las reglas que había
[01:26.72]Venció Las reglas que había
[01:31.26]Y bailamos bachata, merengue, boleros
[01:35.80]Hablando bajito, chocando los cuerpos
[01:40.34]Y así cupido flechándome
[01:44.51]Termina la fiesta, cada cual a su casa
[01:50.15]Yo me voy con tu cara pegada en el alma
[01:56.52]Y sin bien conocerte ya te comienzo a extrañar
[02:02.53]Tal parece que yo, me acostumbre a ti en un solo día
[02:09.64]Que te ando extrañando
[02:13.81]Como si hace años que te conocía
[02:19.08]Tal parece que yo
[02:23.25]En un solo baile te entregue mi vida
[02:28.89]Tal parece que el sentimiento venció las reglas que había
[02:35.26]Tal parece que yo me acostumbre a ti en un solo día
[02:42.37]Que te ando extrañando
[02:46.54]Como si hace años que te conocía
[02:51.82]Tal parece que yo
[02:55.99]En un solo baile te entregue mi vida
[03:01.63]Tal parece que el sentimiento venció las reglas que había
[03:08.00]Venció las reglas que había
`;

let defaultLrc = FALLBACK_LRC;
let activeLrc = FALLBACK_LRC;
let lyricCues = parseLrc(FALLBACK_LRC);
let activeLyricIndex = -2;
let toastTimeout = 0;
let lyricTypingTimer = 0;
let lyricTypingRun = 0;
let audioContext = null;
let analyser = null;
let frequencyData = null;
let mediaSource = null;
let visualFrame = 0;
let smoothedEnergy = 0;
let sceneController = null;
let deferredInstallPrompt = null;
let previousVolume = 0.78;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove('visible'), 3600);
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60);
  const remaining = whole % 60;
  return `${minutes}:${String(remaining).padStart(2, '0')}`;
}

function parseLrc(contents) {
  const cues = [];
  const lines = String(contents || '').replace(/\r/g, '').split('\n');
  const timePattern = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

  for (const rawLine of lines) {
    const matches = [...rawLine.matchAll(timePattern)];
    if (!matches.length) continue;
    const text = rawLine.replace(timePattern, '').trim();
    if (!text) continue;
    for (const match of matches) {
      const fraction = match[3] ? Number(`0.${match[3]}`) : 0;
      const time = Number(match[1]) * 60 + Number(match[2]) + fraction;
      cues.push({ time, text });
    }
  }

  return cues.sort((a, b) => a.time - b.time);
}

function formatLrc(cues) {
  return cues.map(({ time, text }) => {
    const minutes = Math.floor(time / 60);
    const seconds = (time - minutes * 60).toFixed(2).padStart(5, '0');
    return `[${String(minutes).padStart(2, '0')}:${seconds}]${text}`;
  }).join('\n') + '\n';
}

function getStoredLrc() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.warn('No se pudo leer el almacenamiento local:', error);
    return null;
  }
}

function saveStoredLrc(value) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
    return true;
  } catch (error) {
    console.warn('No se pudo guardar la sincronización:', error);
    return false;
  }
}

function typeCurrentLyric(text) {
  window.clearInterval(lyricTypingTimer);
  const run = ++lyricTypingRun;
  const characters = [...String(text || '')];
  currentLyric.textContent = '';
  if (!characters.length) return;
  let index = 0;
  const writeNext = () => {
    if (run !== lyricTypingRun) {
      window.clearInterval(lyricTypingTimer);
      return;
    }
    currentLyric.textContent = characters.slice(0, index + 1).join('');
    index += 1;
    if (index >= characters.length) window.clearInterval(lyricTypingTimer);
  };
  writeNext();
  lyricTypingTimer = window.setInterval(writeNext, 26);
}

function renderLyricAt(time) {
  let nextIndex = -1;
  let low = 0;
  let high = lyricCues.length - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    if (lyricCues[middle].time <= time) {
      nextIndex = middle;
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }

  if (nextIndex === activeLyricIndex) return;
  activeLyricIndex = nextIndex;
  lyricsStage.classList.add('is-changing');
  window.setTimeout(() => lyricsStage.classList.remove('is-changing'), 170);

  if (nextIndex < 0) {
    previousLyric.textContent = 'La letra aparecerá aquí cuando comience la canción.';
    window.clearInterval(lyricTypingTimer);
    lyricTypingRun += 1;
    currentLyric.textContent = 'Pulsa reproducir\ny deja que hable la música.';
    nextLyric.textContent = lyricCues[0]?.text || 'Cada recuerdo tiene su propia melodía.';
    lyricPosition.textContent = `Letra sincronizada · 0 / ${lyricCues.length}`;
    return;
  }

  previousLyric.textContent = lyricCues[nextIndex - 1]?.text || 'Nuestra historia comienza…';
  typeCurrentLyric(lyricCues[nextIndex].text);
  nextLyric.textContent = lyricCues[nextIndex + 1]?.text || 'Que este recuerdo se quede para siempre.';
  lyricPosition.textContent = `Letra sincronizada · ${nextIndex + 1} / ${lyricCues.length}`;
}

function updatePlayerButtons(isPlaying) {
  musicPlayIcon.textContent = isPlaying ? 'Ⅱ' : '▶';
  musicPlayButton.setAttribute('aria-label', isPlaying ? 'Pausar canción' : 'Reproducir canción');
  startStoryLabel.textContent = isPlaying ? 'Pausar nuestra canción' : 'Escuchar nuestra canción';
  startStoryButton.querySelector('.button-play').textContent = isPlaying ? 'Ⅱ' : '▶';
  soundBars.classList.toggle('is-playing', isPlaying);
  playbackStatus.textContent = isPlaying ? 'Reproduciendo nuestra canción' : (audio.currentTime > 0 ? 'Canción en pausa' : 'Preparada para reproducir');
}

function ensureAudioAnalyser() {
  if (analyser || !window.AudioContext) return;
  try {
    audioContext = new window.AudioContext();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.78;
    frequencyData = new Uint8Array(analyser.frequencyBinCount);
    mediaSource = audioContext.createMediaElementSource(audio);
    mediaSource.connect(analyser);
    analyser.connect(audioContext.destination);
  } catch (error) {
    console.warn('El analizador de audio no está disponible en este navegador:', error);
    analyser = null;
  }
}

async function playMusic() {
  ensureAudioAnalyser();

  // IMPORTANTE: audio.play() se solicita sincrónicamente dentro del clic del usuario.
  // No se debe esperar primero a AudioContext.resume(), porque algunos navegadores
  // (sobre todo móviles) pueden perder la activación del gesto y bloquear play().
  let playbackPromise;
  try {
    playbackPromise = audio.play();
  } catch (error) {
    console.error('El navegador rechazó el inicio del audio:', error);
    playbackStatus.textContent = 'No se pudo iniciar el audio';
    showToast('No se pudo iniciar la canción. Comprueba el navegador y vuelve a pulsar reproducir.');
    return false;
  }

  // Reanudar el analizador en paralelo; un fallo del analizador no debe bloquear
  // la reproducción normal del archivo de audio.
  const contextResumePromise = audioContext?.state === 'suspended'
    ? audioContext.resume().catch((error) => {
        console.warn('El analizador seguirá inactivo; el audio puede reproducirse igualmente:', error);
      })
    : Promise.resolve();

  try {
    await playbackPromise;
    await contextResumePromise;
    updatePlayerButtons(true);
    return true;
  } catch (error) {
    console.error('No se pudo iniciar el audio:', error);
    playbackStatus.textContent = error?.name === 'NotAllowedError'
      ? 'El navegador bloqueó la reproducción. Pulsa reproducir otra vez.'
      : 'No se pudo cargar la canción';
    const message = error?.name === 'NotAllowedError'
      ? 'El navegador bloqueó el audio. Vuelve a pulsar el botón de reproducción.'
      : 'No se pudo reproducir el audio incluido. Comprueba que assets/cancion-original.mp3 esté en su carpeta.';
    showToast(message);
    updatePlayerButtons(false);
    return false;
  }
}

function pauseMusic() {
  audio.pause();
  updatePlayerButtons(false);
  smoothedEnergy = 0;
  sceneController?.setAudioEnergy(0);
}

function toggleMusic() {
  if (audio.paused) playMusic();
  else pauseMusic();
}

function updateProgress() {
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  const current = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
  currentTimeLabel.textContent = formatTime(current);
  durationLabel.textContent = formatTime(duration);
  if (!seekBar.matches(':active') && duration > 0) {
    seekBar.value = String(Math.round((current / duration) * 1000));
  }
  renderLyricAt(current);
  sceneController?.setMusicTime(current);
  photoSequence.update(current, duration, !audio.paused && !audio.ended);
}

musicPlayButton.addEventListener('click', toggleMusic);
startStoryButton.addEventListener('click', toggleMusic);
audio.addEventListener('play', () => updatePlayerButtons(true));
audio.addEventListener('pause', () => updatePlayerButtons(false));
audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('loadedmetadata', updateProgress);
audio.addEventListener('durationchange', updateProgress);
audio.addEventListener('ended', () => {
  updatePlayerButtons(false);
  smoothedEnergy = 0;
  sceneController?.setAudioEnergy(0);
  photoSequence.update(audio.currentTime, audio.duration, false);
  renderLyricAt(audio.duration || 999999);
  playbackStatus.textContent = 'La canción ha terminado';
  finalGate.hidden = false;
  document.body.classList.add('experience-finished');
  finalGate.querySelector('#restartExperienceButton')?.focus({ preventScroll: true });
});
audio.addEventListener('error', () => {
  playbackStatus.textContent = 'No se pudo cargar el audio';
  showToast('No se pudo leer assets/cancion-original.mp3. Revisa que el archivo permanezca en la carpeta assets.');
});

seekBar.addEventListener('input', () => {
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  if (!duration) return;
  const previewTime = (Number(seekBar.value) / 1000) * duration;
  currentTimeLabel.textContent = formatTime(previewTime);
});
seekBar.addEventListener('change', () => {
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  if (duration) {
    audio.currentTime = (Number(seekBar.value) / 1000) * duration;
    updateProgress();
  }
});
volumeSlider.addEventListener('input', () => {
  const value = Math.max(0, Math.min(1, Number(volumeSlider.value)));
  audio.volume = value;
  audio.muted = value === 0;
  if (value > 0) previousVolume = value;
  muteButton.textContent = value === 0 ? '×' : '♫';
  muteButton.setAttribute('aria-label', value === 0 ? 'Activar sonido' : 'Silenciar');
});
muteButton.addEventListener('click', () => {
  if (audio.muted || audio.volume === 0) {
    audio.muted = false;
    audio.volume = previousVolume || 0.78;
    volumeSlider.value = String(audio.volume);
  } else {
    previousVolume = audio.volume;
    audio.muted = true;
    volumeSlider.value = '0';
  }
  muteButton.textContent = audio.muted ? '×' : '♫';
  muteButton.setAttribute('aria-label', audio.muted ? 'Activar sonido' : 'Silenciar');
});
audio.volume = Number(volumeSlider.value);

function updateAudioVisualization() {
  visualFrame = window.requestAnimationFrame(updateAudioVisualization);
  let targetEnergy = 0;

  if (analyser && !audio.paused && !audio.muted) {
    analyser.getByteFrequencyData(frequencyData);
    const lowEnd = Math.min(9, frequencyData.length);
    let weighted = 0;
    let totalWeight = 0;
    for (let index = 1; index < lowEnd; index += 1) {
      const weight = 1 / (1 + index * 0.18);
      weighted += frequencyData[index] * weight;
      totalWeight += weight;
    }
    const average = totalWeight ? weighted / totalWeight : 0;
    targetEnergy = Math.max(0, Math.min(1, average / 175));
  }

  smoothedEnergy += (targetEnergy - smoothedEnergy) * (targetEnergy > smoothedEnergy ? 0.22 : 0.09);
  sceneController?.setAudioEnergy(smoothedEnergy);
}

async function startExperience({ reset = true } = {}) {
  if (reset) {
    audio.pause();
    try { audio.currentTime = 0; } catch { /* Los metadatos pueden no estar listos todavía. */ }
    activeLyricIndex = -2;
    sceneController?.resetExperience?.();
    photoSequence.reset(Number.isFinite(audio.duration) ? audio.duration : 202.19);
    renderLyricAt(0);
    updateProgress();
  }

  // La página debe abrirse aunque el dispositivo tenga el sonido silenciado,
  // el archivo esté temporalmente inaccesible o el navegador rechace el audio.
  // De esta forma no queda una pantalla de bienvenida bloqueando todo el sitio.
  welcomeGate.hidden = true;
  finalGate.hidden = true;
  document.body.classList.remove('experience-finished');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  const started = await playMusic();
  if (!started) {
    showToast('La página ya está abierta. Puedes volver a intentar la canción desde el reproductor.');
  }
}

$('#enterExperienceButton').addEventListener('click', () => startExperience({ reset: true }));
$('#restartExperienceButton').addEventListener('click', () => startExperience({ reset: true }));

function openSyncEditor() {
  const isOpen = !syncEditor.hidden;
  syncEditor.hidden = isOpen;
  syncToggle.setAttribute('aria-expanded', String(!isOpen));
  syncToggle.innerHTML = isOpen ? 'Ajustar sincronización <span aria-hidden="true">⌄</span>' : 'Ocultar editor <span aria-hidden="true">⌃</span>';
  if (!isOpen) {
    lrcEditor.value = formatLrc(lyricCues);
    lrcEditor.focus({ preventScroll: true });
  }
}

function applyLrc() {
  const parsed = parseLrc(lrcEditor.value);
  if (!parsed.length) {
    editorStatus.textContent = 'No se encontraron marcas válidas. Usa el formato [mm:ss.xx]Texto.';
    editorStatus.style.color = '#b35d70';
    return;
  }
  if (parsed.length !== lyricCues.length) {
    const confirmed = window.confirm(`El archivo contiene ${parsed.length} frases y la versión actual contiene ${lyricCues.length}. ¿Deseas aplicar esta nueva letra y sincronización?`);
    if (!confirmed) return;
  }
  lyricCues = parsed;
  activeLrc = formatLrc(parsed);
  const stored = saveStoredLrc(activeLrc);
  activeLyricIndex = -2;
  renderLyricAt(audio.currentTime || 0);
  editorStatus.textContent = stored ? `${parsed.length} marcas aplicadas y guardadas en este navegador.` : `${parsed.length} marcas aplicadas; el navegador no permitió guardarlas.`;
  editorStatus.style.color = '#71896f';
  showToast('La sincronización de la letra se ha actualizado.');
}

function downloadText(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1600);
}

syncToggle.addEventListener('click', openSyncEditor);
$('#applyLrcButton').addEventListener('click', applyLrc);
$('#downloadLrcButton').addEventListener('click', () => downloadText('letra-sincronizada.lrc', formatLrc(lyricCues), 'text/plain;charset=utf-8'));
$('#resetLrcButton').addEventListener('click', () => {
  lyricCues = parseLrc(defaultLrc);
  activeLrc = formatLrc(lyricCues);
  lrcEditor.value = activeLrc;
  try { window.localStorage.removeItem(STORAGE_KEY); } catch (error) { console.warn(error); }
  activeLyricIndex = -2;
  renderLyricAt(audio.currentTime || 0);
  editorStatus.textContent = 'Se restauraron las marcas iniciales del proyecto.';
  editorStatus.style.color = '#71896f';
});

const photoDialog = $('#photoDialog');
function showPhoto() {
  if (typeof photoDialog.showModal === 'function') photoDialog.showModal();
  else photoDialog.setAttribute('open', '');
}
function closePhoto() {
  if (typeof photoDialog.close === 'function') photoDialog.close();
  else photoDialog.removeAttribute('open');
}
$('#openPhotoButton').addEventListener('click', showPhoto);
$('#openPhotoTextButton').addEventListener('click', showPhoto);
$('#closePhotoButton').addEventListener('click', closePhoto);
photoDialog.addEventListener('click', (event) => {
  if (event.target === photoDialog) closePhoto();
});

async function loadScene() {
  try {
    const module = await import('./scene.js');
    sceneController = module.initScene(viewer);
    if (!sceneController) throw new Error('La escena 3D no devolvió un controlador.');
    sceneStatus.textContent = 'Modelos originales conservados · Movimiento reactivo a la música';
  } catch (error) {
    console.error('La escena 3D no pudo inicializarse:', error);
    loading.classList.add('error');
    loading.classList.remove('hidden');
    loading.textContent = 'La escena 3D necesita conexión para cargar Three.js. La música, la letra y el resto de la página siguen disponibles.';
    sceneStatus.textContent = 'No se pudo cargar Three.js. Comprueba la conexión a Internet y actualiza la página.';

    // Evita botones 3D aparentemente muertos cuando el CDN no está disponible.
    for (const id of ['playButton', 'waveButton', 'resetViewButton', 'exportButton']) {
      const control = document.getElementById(id);
      if (!control) continue;
      control.disabled = true;
      control.title = 'Control no disponible: no se pudo cargar la escena 3D.';
      control.setAttribute('aria-disabled', 'true');
    }
    showToast('La música y las letras funcionan. Para activar las figuras 3D, comprueba tu conexión a Internet.');
  }
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  const installButton = $('#installButton');
  installButton.hidden = false;
  installButton.style.display = 'grid';
});
$('#installButton').addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  $('#installButton').hidden = true;
});

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch((error) => console.warn('No se pudo registrar el modo instalable:', error));
  });
}

async function loadLyrics() {
  try {
    const response = await fetch('./assets/letra-estimada.lrc', { cache: 'no-store' });
    if (response.ok) defaultLrc = await response.text();
  } catch (error) {
    console.warn('Se utilizará la letra LRC integrada como respaldo:', error);
  }
  const stored = getStoredLrc();
  activeLrc = stored || defaultLrc;
  const parsed = parseLrc(activeLrc);
  lyricCues = parsed.length ? parsed : parseLrc(defaultLrc);
  lrcEditor.value = formatLrc(lyricCues);
  renderLyricAt(audio.currentTime || 0);
}

async function initialize() {
  updatePlayerButtons(false);
  welcomeMessage.textContent = EXPERIENCE_CONFIG.welcomeMessage;
  finalMessage.textContent = EXPERIENCE_CONFIG.finalMessage;
  await loadLyrics();
  const photoCount = await photoSequence.initialize();
  if (photoCount > 0) sceneStatus.textContent = `Modelos originales · ${photoCount} fotografía(s) opcional(es) detectada(s)`;
  updateProgress();
  visualFrame = window.requestAnimationFrame(updateAudioVisualization);
  loadScene();
}

window.addEventListener('pagehide', () => {
  window.cancelAnimationFrame(visualFrame);
  window.clearInterval(lyricTypingTimer);
  sceneController?.dispose();
  photoSequence.destroy();
  if (audioContext && audioContext.state !== 'closed') audioContext.close().catch(() => {});
});

initialize();
