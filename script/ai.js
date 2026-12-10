// Der Computergegner
// Anfänger: zufälliger Zug. Fortgeschritten und Könner rechnen: Sie probieren ihre Züge
// auf einer Kopie des Bretts aus und nehmen den, nach dem sie am besten stehen

// Wie viele Züge rechnet die Stufe nach dem eigenen Zug noch weiter?
// null = gar nicht (Zufall). Schlagabtausche werden immer bis zum Ende gerechnet
const computerLevels = {
  beginner: null,
  advanced: 0,
  expert: 2,
  grandmaster: 2, // spielt eigentlich Stockfish (engine.js)
};

const checkmateScore = 100000;

/**
 * Sammelt die Züge aller Figuren einer Farbe.
 * @param {Array} board - Brett
 * @param {string} color - "white" oder "black"
 * @param {Function} getTargets - liefert zu einem Feld die Zielfelder
 * @returns {Array} [{ fromRow, fromColumn, toRow, toColumn }, ...]
 */
function collectMoves(board, color, getTargets) {
  return getSquaresOfColor(board, color).flatMap((square) =>
    getTargets(square).map((target) => ({
      fromRow: square.row,
      fromColumn: square.column,
      toRow: target.row,
      toColumn: target.column,
    })),
  );
}

/**
 * Alle erlaubten Züge einer Farbe.
 * @param {Array} board - Brett
 * @param {string} color - Farbe am Zug
 * @param {object|null} previousMove - letzter Zug (für en passant)
 * @returns {Array} Liste der Züge
 */
function getAllLegalMoves(board, color, previousMove) {
  return collectMoves(board, color, (square) =>
    getLegalMoves(board, square.row, square.column, previousMove),
  );
}

/**
 * Zug auf einer Kopie ausführen, das echte Brett bleibt unverändert.
 * @param {Array} board - Brett
 * @param {object} move - Zug
 * @returns {Array} neues Brett
 */
function tryMove(board, move) {
  const testBoard = copyBoard(board);
  const { fromRow, fromColumn, toRow, toColumn } = move;
  movePiece(testBoard, fromRow, fromColumn, toRow, toColumn);
  return testBoard;
}

/**
 * Wert der Figur, die dieser Zug schlägt.
 * @param {Array} board - Brett vor dem Zug
 * @param {object} move - Zug
 * @returns {number} 0, wenn nichts geschlagen wird
 */
function getCaptureValue(board, move) {
  return getPieceValue(board[move.toRow][move.toColumn]);
}

/**
 * Schlagzüge nach vorn, die wertvollste Beute zuerst. So findet die Suche schneller gute Züge.
 * @param {Array} board - Brett
 * @param {Array} moves - Züge
 * @returns {Array} sortierte Züge
 */
function sortCapturesFirst(board, moves) {
  return moves.toSorted(
    (a, b) => getCaptureValue(board, b) - getCaptureValue(board, a),
  );
}

/**
 * Züge für die Suche, ohne die langsame Schachprüfung. Das geht, weil ein König,
 * der im Schach stehen bleibt, im nächsten Zug geschlagen wird und das 10000 Punkte kostet.
 * @param {Array} board - Brett
 * @param {string} color - Farbe am Zug
 * @param {boolean} onlyCaptures - nur Schlagzüge?
 * @returns {Array} sortierte Züge
 */
function getSearchMoves(board, color, onlyCaptures) {
  const moves = collectMoves(board, color, (square) =>
    getPieceMoves(board, square.row, square.column),
  ).filter((move) => !onlyCaptures || getCaptureValue(board, move) > 0);
  return sortCapturesFirst(board, moves);
}

/**
 * Probiert alle Züge durch und gibt die beste erreichbare Bewertung zurück.
 * Ist beta erreicht, würde der Gegner diese Stellung nie zulassen: Suche abbrechen (Alpha-Beta).
 * @param {Array} board - Brett
 * @param {Array} moves - Züge der Farbe am Zug
 * @param {object} search - { color, depth, alpha, beta, best }
 * @returns {number} beste Bewertung aus Sicht der Farbe am Zug
 */
function findBestScore(board, moves, search) {
  const { color, depth, alpha, beta } = search;
  let best = search.best;
  for (const move of moves) {
    if (best >= beta) break;
    const lowerLimit = Math.max(alpha, best);
    const nextBoard = tryMove(board, move);
    const enemy = getOpponentColor(color);
    const score = -searchScore(nextBoard, enemy, depth - 1, -beta, -lowerLimit);
    best = Math.max(best, score);
  }
  return best;
}

/**
 * Wie gut steht die Farbe am Zug, wenn beide Seiten ab hier gut spielen?
 * Bei depth 0 zählen nur noch Schlagzüge, damit kein Abtausch halb gerechnet wird.
 * @param {Array} board - Brett
 * @param {string} color - Farbe am Zug
 * @param {number} depth - wie viele Züge noch gerechnet werden
 * @param {number} alpha - so viel ist der Farbe am Zug schon sicher
 * @param {number} beta - mehr lässt der Gegner nicht zu
 * @returns {number} Bewertung aus Sicht der Farbe am Zug
 */
function searchScore(board, color, depth, alpha, beta) {
  const onlyCaptures = depth <= 0;
  const moves = getSearchMoves(board, color, onlyCaptures);
  const isKingLost = moves.length > 0 && isKingCapture(board, moves[0]);
  if (isKingLost) return pieceValues.king + depth;
  const standsStill = onlyCaptures || moves.length === 0;
  const best = standsStill ? evaluateBoard(board, color) : -Infinity;
  return findBestScore(board, moves, { color, depth, alpha, beta, best });
}

function isKingCapture(board, move) {
  return getCaptureValue(board, move) === pieceValues.king;
}

/**
 * Bewertet einen Zug des Computers. Matt ist das Beste, Patt ist unentschieden (0).
 * @param {Array} board - Brett vor dem Zug
 * @param {string} color - Farbe des Computers
 * @param {object} move - Zug
 * @param {object} limits - { depth, best }: Suchtiefe und beste Bewertung bisher
 * @returns {number} Bewertung aus Sicht des Computers
 */
function scoreMove(board, color, move, limits) {
  const nextBoard = tryMove(board, move);
  const enemy = getOpponentColor(color);
  const status = getGameStatus(nextBoard, enemy, move);
  if (status === "checkmate") return checkmateScore;
  if (status === "stalemate") return 0;
  return -searchScore(nextBoard, enemy, limits.depth, -Infinity, -limits.best);
}

/**
 * Nimmt den Zug mit der höchsten Bewertung. Bei Gleichstand gewinnt der erste.
 * @param {Array} board - Brett
 * @param {string} color - Farbe des Computers
 * @param {Array} moves - erlaubte Züge
 * @param {number} depth - Suchtiefe
 * @returns {object} bester Zug
 */
function findBestMove(board, color, moves, depth) {
  let bestMove = moves[0];
  let best = -Infinity;
  sortCapturesFirst(board, moves).forEach((move) => {
    const score = scoreMove(board, color, move, { depth, best });
    if (score > best) {
      best = score;
      bestMove = move;
    }
  });
  return bestMove;
}

/**
 * Züge mischen, damit der Computer nicht jede Partie gleich spielt.
 * @param {Array} moves - Züge
 * @returns {Array} gemischte Kopie
 */
function shuffleMoves(moves) {
  const shuffled = [...moves];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

/**
 * Welchen Zug macht der Computer?
 * @param {Array} board - Brett
 * @param {string} color - Farbe des Computers
 * @param {object|null} previousMove - letzter Zug (für en passant)
 * @param {string} level - "beginner", "advanced" oder "expert"
 * @returns {object} gewählter Zug
 */
function chooseComputerMove(board, color, previousMove, level) {
  const legalMoves = getAllLegalMoves(board, color, previousMove);
  const moves = shuffleMoves(legalMoves);
  const depth = computerLevels[level];
  if (depth === null) return moves[0];
  return findBestMove(board, color, moves, depth);
}
