// Zugvorschläge: Der Trainer schlägt auf Knopfdruck einen Zug vor und sagt, warum

let hint = null; // { squares, text } oder null, gilt bis zum nächsten Zug

/**
 * Gründe, die alles andere schlagen: Matt, Rettung aus dem Schach, Umwandlung.
 * @param {Array} board - Brett vor dem Zug
 * @param {object} move - vorgeschlagener Zug
 * @param {string} status - Spielstand nach dem Zug
 * @returns {string|null} Begründung
 */
function getUrgentReason(board, move, status) {
  const piece = board[move.fromRow][move.fromColumn];
  if (status === "checkmate") return "Das ist Schachmatt!";
  if (isInCheck(board, piece.color)) {
    return "Damit steht dein König nicht mehr im Schach.";
  }
  if (isPromotionSquare(piece, move.toRow)) {
    return "Dein Bauer erreicht die letzte Reihe und darf sich verwandeln.";
  }
  return null;
}

/**
 * Was wird bei diesem Zug geschlagen?
 * @param {Array} board - Brett vor dem Zug
 * @param {object} move - Zug
 * @returns {string|null} Satz oder null, wenn nichts geschlagen wird
 */
function getCaptureReason(board, move) {
  const { fromRow, fromColumn, toRow, toColumn } = move;
  const piece = board[fromRow][fromColumn];
  const target = board[toRow][toColumn];
  if (isEnPassantCapture(board, piece, fromColumn, toRow, toColumn)) {
    return "Damit schlägst du den Bauern en passant.";
  }
  return target ? `Damit schlägst du ${capturedNames[target.type]}.` : null;
}

/**
 * Bringt der Zug eine bedrohte Figur in Sicherheit?
 * @param {Array} board - Brett vor dem Zug
 * @param {object} move - Zug
 * @param {string} color - Farbe am Zug
 * @returns {string|null} Satz oder null
 */
function getRescueReason(board, move, color) {
  const threat = findWorstThreat(board, color);
  if (!threat || threat.loss < pieceValues.pawn) return null;
  const threatAfter = findWorstThreat(tryMove(board, move), color);
  if (threatAfter && threatAfter.loss >= threat.loss) return null;
  const squareName = getSquareName(threat.row, threat.column);
  return `${ownPieceNames[threat.piece.type]} auf ${squareName} ist in Gefahr, so wendest du sie ab.`;
}

/**
 * Ruhige Gründe: Rochade, Schach, bessere Stellung zur Brettmitte.
 * @param {Array} board - Brett vor dem Zug
 * @param {object} move - Zug
 * @param {string} status - Spielstand nach dem Zug
 * @returns {string} Begründung
 */
function getPositionReason(board, move, status) {
  const { fromRow, fromColumn, toRow, toColumn } = move;
  const piece = board[fromRow][fromColumn];
  if (isCastlingMove(piece, fromColumn, toColumn)) {
    return "Die Rochade bringt deinen König in Sicherheit.";
  }
  if (status === "check") return "Damit gibst du Schach.";
  const bonusBefore = getCentreBonus(piece, fromRow, fromColumn);
  const isNearer = getCentreBonus(piece, toRow, toColumn) > bonusBefore;
  return isNearer
    ? "Näher an der Brettmitte wirkt die Figur auf mehr Felder."
    : "Das ist gerade der beste Zug, den ich finde.";
}

/**
 * Warum ist der Zug gut? Der wichtigste Grund gewinnt.
 * @param {Array} board - Brett vor dem Zug
 * @param {object} move - Zug
 * @param {string} color - Farbe am Zug
 * @returns {string} Begründung
 */
function getHintReason(board, move, color) {
  const nextBoard = tryMove(board, move);
  const status = getGameStatus(nextBoard, getOpponentColor(color), move);
  return (
    getUrgentReason(board, move, status) ??
    getCaptureReason(board, move) ??
    getRescueReason(board, move, color) ??
    getPositionReason(board, move, status)
  );
}

/**
 * Sucht einen guten Zug und erklärt ihn.
 * @param {Array} board - Brett
 * @param {string} color - Farbe am Zug
 * @param {object|null} previousMove - letzter Zug
 * @returns {object} { squares: Start- und Zielfeld, text: Erklärung }
 */
function createHint(board, color, previousMove) {
  const move = chooseComputerMove(board, color, previousMove, "expert");
  const from = { row: move.fromRow, column: move.fromColumn };
  const to = { row: move.toRow, column: move.toColumn };
  const pieceName = pieceNames[board[from.row][from.column].type];
  const fromName = getSquareName(from.row, from.column);
  const toName = getSquareName(to.row, to.column);
  const reason = getHintReason(board, move, color);
  const text = `Vorschlag: ${pieceName} von ${fromName} nach ${toName}. ${reason}`;
  return { squares: [from, to], text: text };
}

function getHintSquares() {
  return hint ? hint.squares : [];
}

function isHintSquare(row, column) {
  return getHintSquares().some((square) => isSameSquare(square, row, column));
}

// Knopf gedrückt: Vorschlag suchen, eine gewählte Figur wird abgewählt
function showHint() {
  selectedSquare = null;
  legalSquares = [];
  hint = createHint(board, currentColor, lastMove);
  render();
}

// Nur der Spieler am Zug kann drücken. Ohne Tipps und beim Computer gibt es keinen Knopf
function renderHintButtons() {
  document.querySelectorAll(".hint-button").forEach((button) => {
    const { color } = button.dataset;
    button.hidden = isComputerColor(color) || !trainerSettings[color];
    button.disabled = color !== currentColor || isGameOver();
  });
}

function initHintButtons() {
  document.querySelectorAll(".hint-button").forEach((button) => {
    button.addEventListener("click", showHint);
  });
}
