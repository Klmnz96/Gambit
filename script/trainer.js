// Der Trainer: erklärt nach einem Zug, warum er schwach war

/**
 * Was kostet es, wenn der Gegner diese Figur schlägt?
 * Ungeschützt: ihr ganzer Wert. Geschützt: nur der Unterschied, weil man zurückschlagen kann.
 * @param {Array} board - Brett vor dem Schlagen
 * @param {object} capture - Schlagzug des Gegners
 * @returns {object} { piece, attacker, row, column, isProtected, loss }
 */
function getThreat(board, capture) {
  const { toRow: row, toColumn: column } = capture;
  const piece = board[row][column];
  const attacker = board[capture.fromRow][capture.fromColumn];
  const isProtected = canRecapture(tryMove(board, capture), piece.color, capture);
  const recaptured = isProtected ? getPieceValue(attacker) : 0;
  const loss = getPieceValue(piece) - recaptured;
  return { piece, attacker, row, column, isProtected, loss };
}

// Darf diese Farbe auf dem Feld zurückschlagen?
function canRecapture(board, color, capture) {
  return getAllLegalMoves(board, color, null).some(
    (move) =>
      move.toRow === capture.toRow && move.toColumn === capture.toColumn,
  );
}

/**
 * Die größte Gefahr für diese Farbe, wenn der Gegner jetzt am Zug ist.
 * @param {Array} board - Brett
 * @param {string} color - Farbe, die gerade gezogen hat
 * @returns {object|undefined} schlimmste Drohung, undefined wenn nichts geschlagen werden kann
 */
function findWorstThreat(board, color) {
  return getAllLegalMoves(board, getOpponentColor(color), null)
    .filter((move) => getCaptureValue(board, move) > 0)
    .map((move) => getThreat(board, move))
    .toSorted((a, b) => b.loss - a.loss)[0];
}

/**
 * Satz für die Trainer-Zeile. In der Vergangenheit, weil er auch noch dasteht,
 * wenn der Gegner schon geantwortet hat.
 * @param {object} threat - Drohung aus getThreat
 * @returns {string} Erklärung
 */
function getThreatText(threat) {
  const squareName = getSquareName(threat.row, threat.column);
  const target = `${ownPieceNames[threat.piece.type]} auf ${squareName}`;
  const attacker = attackerNames[threat.attacker.type];
  const reason = threat.isProtected
    ? `konnte ${attacker} geschlagen werden, und der ist weniger wert`
    : `war ungeschützt und konnte ${attacker} geschlagen werden`;
  return `Dein letzter Zug war riskant: ${target} ${reason}. `;
}

/**
 * Tipp zum gerade gespielten Zug. Was der Zug selbst gewonnen hat, wird abgezogen:
 * Dame gegen Dame tauschen ist kein Fehler.
 * @param {Array} boardBefore - Brett vor dem Zug
 * @param {Array} boardAfter - Brett nach dem Zug
 * @param {string} color - wer gezogen hat
 * @returns {string} Tipp oder leerer Text, wenn der Zug in Ordnung war
 */
function getMoveTip(boardBefore, boardAfter, color) {
  const threat = findWorstThreat(boardAfter, color);
  if (!threat) return "";
  const gain =
    getMaterialBalance(boardAfter, color) -
    getMaterialBalance(boardBefore, color);
  return threat.loss - gain >= pieceValues.pawn ? getThreatText(threat) : "";
}
