/**
 * Carga hasta cinco fotografías opcionales y las programa en puntos
 * aleatorios repartidos entre el 15 % y el 85 % de la canción.
 * Si no existe ninguna imagen válida, el módulo permanece inactivo.
 */
export function createPhotoSequence({ overlay, image, files, visibleSeconds = 7, startFraction = 0.15, endFraction = 0.85 }) {
  let loadedPhotos = [];
  let schedule = [];
  let activeIndex = -1;
  let lastTime = 0;

  function hide() {
    if (!overlay) return;
    overlay.classList.remove('is-visible');
    overlay.hidden = true;
    activeIndex = -1;
  }

  async function initialize() {
    if (!overlay || !image || !Array.isArray(files) || files.length === 0) return 0;
    const results = await Promise.all(files.map(async (url) => {
      try {
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) return null;
        const blob = await response.blob();
        if (!blob.type.startsWith('image/')) return null;
        return { url, objectUrl: URL.createObjectURL(blob) };
      } catch {
        // La ausencia de una foto es normal: no debe interrumpir la experiencia.
        return null;
      }
    }));
    loadedPhotos = results.filter(Boolean);
    return loadedPhotos.length;
  }

  function reset(duration = 0) {
    hide();
    schedule = [];
    lastTime = 0;
    if (!loadedPhotos.length || !Number.isFinite(duration) || duration <= 0) return;

    const photos = [...loadedPhotos];
    for (let i = photos.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [photos[i], photos[j]] = [photos[j], photos[i]];
    }

    const from = Math.max(0, Math.min(0.8, startFraction)) * duration;
    const to = Math.max(from, Math.min(0.95, endFraction) * duration);
    const span = Math.max(0, to - from);
    const slot = span / photos.length;
    schedule = photos.map((photo, index) => {
      const center = from + slot * (index + 0.5);
      const jitter = slot * (Math.random() - 0.5) * 0.55;
      return { ...photo, at: Math.max(from, Math.min(to, center + jitter)) };
    }).sort((a, b) => a.at - b.at);
  }

  function update(time, duration, isPlaying) {
    if (!loadedPhotos.length || !schedule.length || !isPlaying || !Number.isFinite(time)) {
      hide();
      lastTime = Number.isFinite(time) ? time : lastTime;
      return;
    }
    // No mostrar una foto al saltar hacia delante si ya pasó toda su ventana.
    const itemIndex = schedule.findIndex((item) => time >= item.at && time < item.at + visibleSeconds);
    if (itemIndex < 0) {
      hide();
    } else if (itemIndex !== activeIndex) {
      const item = schedule[itemIndex];
      image.src = item.objectUrl;
      overlay.hidden = false;
      requestAnimationFrame(() => overlay.classList.add('is-visible'));
      activeIndex = itemIndex;
    }
    lastTime = time;
  }

  function destroy() {
    hide();
    for (const item of loadedPhotos) URL.revokeObjectURL(item.objectUrl);
    loadedPhotos = [];
    schedule = [];
  }

  return { initialize, reset, update, destroy, get count() { return loadedPhotos.length; } };
}
