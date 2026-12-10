// Stellung als FEN-Text: So versteht Stockfish unser Brett
// Beispiel Startstellung: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"

// Englische Buchstaben. Weiß wird großgeschrieben, Schwarz klein
const fenLetters = {
  king: "k",
  queen: "q",
  rook: "r",
  bishop: "b",
  knight: "n",
  pawn: "p",
};

/**
 * Ein Feld als Zeichen: Buchstabe der Figur oder "1" für ein leeres Feld.
 * @param {object|null} piece - Figur oder leeres Feld
 * @returns {string} ein Zeichen
 */
function getFenLetter(piece) {
  if (!piece) return "1";
  const letter = fenLetters[piece.type];
  return piece.color === "white" ? letter.toUpperCase() : letter;
}

/**
 * Eine Brettreihe als Text. Leere Felder werden zusammengezählt ("11111111" wird "8").
 * @param {Array} boardRow - Reihe des Bretts
 * @returns {string} Reihe in FEN
 */
function getFenRow(boardRow) {
  return boardRow
    .map(getFenLetter)
    .join("")
    .replace(/1+/g, (emptySquares) => emptySquares.length);
}

// Steht diese Figur noch unbewegt auf ihrem Startfeld?
function isUnmoved(piece, type, color) {
  return isOwnPiece(piece, color) && piece.type === type && !piece.hasMoved;
}

/**
 * Rochade-Rechte einer Farbe.
 * @param {Array} board - Brett
 * @param {string} color - "white" oder "black"
 * @returns {string} "KQ", "K", "Q" oder leer (Schwarz kleingeschrieben)
 */
function getFenCastling(board, color) {
  const homeRow = board[color === "white" ? 7 : 0];
  if (!isUnmoved(homeRow[4], "king", color)) return "";
  const kingSide = isUnmoved(homeRow[7], "rook", color) ? "k" : "";
  const queenSide = isUnmoved(homeRow[0], "rook", color) ? "q" : "";
  const rights = `${kingSide}${queenSide}`;
  return color === "white" ? rights.toUpperCase() : rights;
}

/**
 * Feld, auf dem en passant geschlagen werden kann.
 * @param {Array} board - Brett
 * @param {object|null} previousMove - letzter Zug
 * @returns {string} Feldname wie "e3" oder "-"
 */
function getFenEnPassant(board, previousMove) {
  if (!previousMove || !isPawnDoubleStep(board, previousMove)) return "-";
  const middleRow = (previousMove.fromRow + previousMove.toRow) / 2;
  return getSquareName(middleRow, previousMove.toColumn);
}

/**
 * Die ganze Stellung als FEN.
 * @param {Array} board - Brett
 * @param {string} color - Farbe am Zug
 * @param {object|null} previousMove - letzter Zug
 * @param {number} halfMoves - Halbzüge für die 50-Züge-Regel
 * @param {number} moveNumber - Nummer des Zugs, ab 1
 * @returns {string} FEN
 */
function getFen(board, color, previousMove, halfMoves, moveNumber) {
  const rows = board.map(getFenRow).join("/");
  const castling =
    getFenCastling(board, "white") + getFenCastling(board, "black") || "-";
  const enPassant = getFenEnPassant(board, previousMove);
  return `${rows} ${color[0]} ${castling} ${enPassant} ${halfMoves} ${moveNumber}`;
}
