// Kleine Animations-Verwaltung: jede Animation bekommt einen Fortschritt t von 0 bis 1.
// Bei "Bewegung reduzieren" im System springt alles sofort ans Ziel.

const runningAnimations = [];
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

// Schnell los, weich ankommen
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Startet eine Animation.
 * @param {number} duration - Dauer in Millisekunden
 * @param {Function} onUpdate - bekommt in jedem Bild den Fortschritt (0 bis 1)
 * @param {Function} [onDone] - läuft einmal am Ende
 * @returns {object|null} die Animation (für stopAnimation), null wenn sie sofort fertig war
 */
export function animate(duration, onUpdate, onDone = () => {}) {
  if (reducedMotionQuery.matches || duration <= 0) {
    onUpdate(1);
    onDone();
    return null;
  }
  const animation = { start: performance.now(), duration, onUpdate, onDone };
  runningAnimations.push(animation);
  return animation;
}

/**
 * Bricht eine laufende Animation ab. Ist sie schon fertig, passiert nichts.
 * @param {object|null} animation - Rückgabe von animate
 */
export function stopAnimation(animation) {
  const index = runningAnimations.indexOf(animation);
  if (index !== -1) runningAnimations.splice(index, 1);
}

// Wird einmal pro Bild aufgerufen; fertige Animationen fliegen aus der Liste
export function stepAnimations(now) {
  for (let index = runningAnimations.length - 1; index >= 0; index--) {
    const animation = runningAnimations[index];
    const progress = Math.min((now - animation.start) / animation.duration, 1);
    animation.onUpdate(easeOutCubic(progress));
    if (progress === 1) {
      runningAnimations.splice(index, 1);
      animation.onDone();
    }
  }
}

export function hasRunningAnimations() {
  return runningAnimations.length > 0;
}
