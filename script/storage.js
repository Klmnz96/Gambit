// Laufende Partie speichern, damit sie nach dem Neuladen weitergeht, dazu Ton an/aus

const savedGameKey = "gambit-game";

/**
 * Spielstand speichern.
 * @param {object} gameState - Spielstand aus getGameState (script.js)
 */
function saveGame(gameState) {
  try {
    localStorage.setItem(savedGameKey, JSON.stringify(gameState));
  } catch {
    // Speichern nicht möglich: die Partie gilt dann nur bis zum Neuladen
  }
}

/**
 * Gespeicherten Spielstand laden.
 * @returns {object|null} Spielstand, null wenn keiner da oder er kaputt ist
 */
function loadGame() {
  try {
    const gameState = JSON.parse(localStorage.getItem(savedGameKey));
    return isValidGame(gameState) ? gameState : null;
  } catch {
    return null;
  }
}

/**
 * Ist der Spielstand brauchbar? Ohne beide Könige würde das Spiel abstürzen.
 * @param {object|null} gameState - geladener Spielstand
 * @returns {boolean} true, wenn man damit weiterspielen kann
 */
function isValidGame(gameState) {
  if (!gameState) return false;
  const { board, currentColor } = gameState;
  const hasAllSquares =
    board.length === 8 && board.every((boardRow) => boardRow.length === 8);
  const hasKings = ["white", "black"].every((color) => findKing(board, color));
  return hasAllSquares && hasKings && currentColor in playerNames;
}

const soundKey = "gambit-sound";

/**
 * Ist der Ton eingeschaltet? Ohne gespeicherten Wert: an.
 * @returns {boolean} true, wenn der Ton an ist
 */
function loadSoundSetting() {
  try {
    return localStorage.getItem(soundKey) !== "off";
  } catch {
    return true;
  }
}

/**
 * Ton-Einstellung speichern.
 * @param {boolean} isOn - Ton an oder aus
 */
function saveSoundSetting(isOn) {
  try {
    localStorage.setItem(soundKey, isOn ? "on" : "off");
  } catch {
    // Speichern nicht möglich: die Einstellung gilt dann nur bis zum Neuladen
  }
}
