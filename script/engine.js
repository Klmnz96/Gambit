// Stockfish: der stärkste Computergegner (Stufe Großmeister)
// Er läuft in einem Web Worker, also neben der Seite her, damit beim Rechnen nichts hängt.
// Geladen wird er erst, wenn er gebraucht wird (knapp 2 MB)

const stockfishPath =
  "./assets/vendor/stockfish/stockfish-19-lite-single.js";
const thinkingTime = 800; // so lange rechnet Stockfish an einem Zug (Millisekunden)
const engineTimeout = 15000; // kommt so lange keine Antwort, übernimmt der eigene Computer

let stockfish = null;
let engineTimer = null; // läuft, solange Stockfish rechnet

// Stockfish beenden, auch mitten im Rechnen. Beim nächsten Zug startet er neu
function stopStockfish() {
  clearTimeout(engineTimer);
  engineTimer = null;
  stockfish?.terminate();
  stockfish = null;
}

// Neue Partie: eine noch laufende Rechnung gehört zur alten Stellung
function cancelStockfish() {
  if (engineTimer !== null) stopStockfish();
}

/**
 * Wartet auf die Antwort von Stockfish ("bestmove e7e5 ...").
 * @param {Function} resolve - bekommt den Zug, z. B. "e7e5"
 * @param {Function} reject - wird bei Fehler oder Zeitüberschreitung aufgerufen
 */
function listenToStockfish(resolve, reject) {
  const fail = () => {
    stopStockfish();
    reject(new Error("Stockfish antwortet nicht"));
  };
  engineTimer = setTimeout(fail, engineTimeout);
  stockfish.onerror = fail;
  stockfish.onmessage = ({ data }) => {
    if (!String(data).startsWith("bestmove")) return;
    clearTimeout(engineTimer);
    engineTimer = null;
    resolve(data.split(" ")[1]);
  };
}

/**
 * Fragt Stockfish nach dem besten Zug.
 * @param {string} fen - Stellung als FEN
 * @returns {Promise<string>} Zug wie "e7e5" oder "e7e8q"
 */
function askStockfish(fen) {
  return new Promise((resolve, reject) => {
    stockfish ??= new Worker(stockfishPath);
    listenToStockfish(resolve, reject);
    stockfish.postMessage(`position fen ${fen}`);
    stockfish.postMessage(`go movetime ${thinkingTime}`);
  });
}

/**
 * "e7e8q" in einen Zug übersetzen.
 * @param {string} text - Start, Ziel und vielleicht die Umwandlungs-Figur
 * @returns {object} { fromRow, fromColumn, toRow, toColumn, promotionType }
 */
function parseEngineMove(text) {
  const [fromFile, fromRank, toFile, toRank, letter] = text;
  return {
    fromRow: 8 - fromRank,
    fromColumn: fileLetters.indexOf(fromFile),
    toRow: 8 - toRank,
    toColumn: fileLetters.indexOf(toFile),
    promotionType: Object.keys(fenLetters).find(
      (type) => fenLetters[type] === letter,
    ),
  };
}

/**
 * Zug von Stockfish. Klappt es nicht, springt der eigene Computer (Könner) ein.
 * @param {Array} board - Brett
 * @param {string} color - Farbe des Computers
 * @param {object|null} previousMove - letzter Zug
 * @param {string} fen - dieselbe Stellung als FEN
 * @returns {Promise<object>} Zug
 */
async function chooseGrandmasterMove(board, color, previousMove, fen) {
  try {
    return parseEngineMove(await askStockfish(fen));
  } catch (error) {
    console.warn("Stockfish nicht verfügbar, der Könner spielt weiter.", error);
    return chooseComputerMove(board, color, previousMove, "expert");
  }
}
