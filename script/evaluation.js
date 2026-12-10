// Stellung bewerten: Was sind die Figuren wert, und stehen sie gut?

// Wert jeder Figur: ein Bauer zählt 100. Der König ist unbezahlbar
const pieceValues = {
  pawn: 100,
  knight: 320,
  bishop: 330,
  rook: 500,
  queen: 900,
  king: 10000,
};

// Wie viel bringt jeder Schritt Richtung Brettmitte? Turm und König haben dort nichts davon
const centreBonus = {
  pawn: 4,
  knight: 6,
  bishop: 4,
  rook: 0,
  queen: 1,
  king: 0,
};

/**
 * Wert der Figur auf einem Feld.
 * @param {object|null} piece - Figur oder leeres Feld
 * @returns {number} Wert der Figur, 0 bei leerem Feld
 */
function getPieceValue(piece) {
  return piece ? pieceValues[piece.type] : 0;
}

/**
 * Kleiner Zuschlag, je näher die Figur an der Brettmitte steht.
 * @param {object} piece - Figur
 * @param {number} row - Reihe 0 bis 7
 * @param {number} column - Spalte 0 bis 7
 * @returns {number} Zuschlag in Punkten
 */
function getCentreBonus(piece, row, column) {
  const distance = Math.abs(row - 3.5) + Math.abs(column - 3.5);
  return (7 - distance) * centreBonus[piece.type];
}

/**
 * Figuren einer Farbe minus Figuren des Gegners, ohne Zuschläge.
 * @param {Array} board - Brett
 * @param {string} color - "white" oder "black"
 * @returns {number} positiv, wenn diese Farbe mehr hat
 */
function getMaterialBalance(board, color) {
  return board.flat().reduce((sum, piece) => {
    const value = getPieceValue(piece);
    return isOwnPiece(piece, color) ? sum + value : sum - value;
  }, 0);
}

/**
 * Wie gut steht diese Farbe? Material plus Zuschlag für die Brettmitte.
 * @param {Array} board - Brett
 * @param {string} color - "white" oder "black"
 * @returns {number} positiv, wenn diese Farbe besser steht
 */
function evaluateBoard(board, color) {
  let score = getMaterialBalance(board, color);
  board.forEach((boardRow, row) => {
    boardRow.forEach((piece, column) => {
      if (!piece) return;
      const bonus = getCentreBonus(piece, row, column);
      score += piece.color === color ? bonus : -bonus;
    });
  });
  return score;
}
