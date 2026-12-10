// Sounds: Zug, Schlagen, Schach und Partie-Ende, dazu der Ton-Schalter

const sounds = {
  move: new Audio("./assets/sounds/move.mp3"),
  capture: new Audio("./assets/sounds/capture.mp3"),
  check: new Audio("./assets/sounds/check.mp3"),
  gameOver: new Audio("./assets/sounds/game-over.mp3"),
};

let isSoundOn = loadSoundSetting();

/**
 * Spielt einen Sound von vorn ab, wenn der Ton an ist.
 * @param {string} name - "move", "capture", "check" oder "gameOver"
 */
function playSound(name) {
  if (!isSoundOn) return;
  sounds[name].currentTime = 0;
  // Vor dem ersten Klick auf der Seite verbietet der Browser Töne: dann bleibt es still
  sounds[name].play().catch(() => {});
}

/**
 * Welcher Sound passt zum gerade gespielten Zug? Das Wichtigste gewinnt.
 * @param {string} status - Spielstand nach dem Zug
 * @param {boolean} isCapture - wurde eine Figur geschlagen?
 * @returns {string} Name des Sounds
 */
function getTurnSound(status, isCapture) {
  if (status === "checkmate" || drawStatuses.includes(status)) return "gameOver";
  if (status === "check") return "check";
  return isCapture ? "capture" : "move";
}

function renderSoundToggle() {
  document
    .querySelector("#sound-toggle")
    .setAttribute("aria-pressed", String(isSoundOn));
}

// Ton umschalten. Beim Einschalten kommt gleich ein Klacken als Bestätigung
function toggleSound() {
  isSoundOn = !isSoundOn;
  saveSoundSetting(isSoundOn);
  renderSoundToggle();
  playSound("move");
}

function initSoundToggle() {
  renderSoundToggle();
  document
    .querySelector("#sound-toggle")
    .addEventListener("click", toggleSound);
}
