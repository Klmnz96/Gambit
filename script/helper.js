// Kleine Hilfsfunktionen ohne Bezug zum DOM
// (z. B. Feldnamen wie "e4" in Reihe/Spalte umrechnen)

const fileLetters = ["a", "b", "c", "d", "e", "f", "g", "h"];

const pieceNames = {
  king: "König",
  queen: "Dame",
  rook: "Turm",
  bishop: "Läufer",
  knight: "Springer",
  pawn: "Bauer",
};

const colorNames = {
  white: "weiß",
  black: "schwarz",
};

// Spielernamen wie auf dem Zifferblatt
const playerNames = {
  white: "Weiß",
  black: "Schwarz",
};

// Für den Satz "... ist jetzt eine Dame." nach der Bauernumwandlung
const promotionNames = {
  queen: "eine Dame",
  rook: "ein Turm",
  bishop: "ein Läufer",
  knight: "ein Springer",
};

// Für den Trainer-Satz "Deine Dame auf d4 konnte vom Läufer geschlagen werden"
const ownPieceNames = {
  queen: "Deine Dame",
  rook: "Dein Turm",
  bishop: "Dein Läufer",
  knight: "Dein Springer",
  pawn: "Dein Bauer",
};

const attackerNames = {
  king: "vom König",
  queen: "von der Dame",
  rook: "vom Turm",
  bishop: "vom Läufer",
  knight: "vom Springer",
  pawn: "vom Bauern",
};

// Für den Zugvorschlag "Damit schlägst du den Turm"
const capturedNames = {
  queen: "die Dame",
  rook: "den Turm",
  bishop: "den Läufer",
  knight: "den Springer",
  pawn: "den Bauern",
};

// Buchstaben fürs Zugprotokoll (deutsche Notation). Der Bauer hat keinen
const pieceLetters = {
  king: "K",
  queen: "D",
  rook: "T",
  bishop: "L",
  knight: "S",
  pawn: "",
};

// Zeichen hinter dem Zug im Protokoll: + Schach, # Schachmatt
const checkSigns = {
  playing: "",
  check: "+",
  checkmate: "#",
  stalemate: "",
  insufficientMaterial: "",
  fiftyMoves: "",
  repetition: "",
};

// Diese Spielstände enden unentschieden (Remis)
const drawStatuses = [
  "stalemate",
  "insufficientMaterial",
  "fiftyMoves",
  "repetition",
];

// So zieht jede Figur: Texte für die Trainer-Zeile
const pieceRules = {
  rook: "Der Turm zieht gerade: waagerecht oder senkrecht, so weit er will, aber nicht über andere Figuren.",
  bishop:
    "Der Läufer zieht schräg, so weit er will. Er bleibt deshalb immer auf Feldern einer Farbe.",
  queen:
    "Die Dame ist die stärkste Figur: Sie zieht wie Turm und Läufer zusammen.",
  knight:
    "Der Springer zieht in L-Form: zwei Felder gerade und eins zur Seite. Als einzige Figur darf er über andere springen.",
  king: "Der König zieht genau ein Feld in jede Richtung. Er ist die wichtigste Figur: Wird er schachmatt gesetzt, ist das Spiel verloren. Einmal pro Partie darf er rochieren: zwei Felder Richtung Turm, und der Turm springt auf die andere Seite neben ihn.",
  pawn: "Der Bauer zieht ein Feld geradeaus, von seiner Startreihe aus auch zwei. Schlagen darf er nur schräg nach vorn. Zurück zieht er nie. Erreicht er die letzte Reihe, darfst du ihn umwandeln: in Dame, Turm, Läufer oder Springer. Sonderregel en passant: Zieht ein gegnerischer Bauer zwei Felder vor und landet direkt neben ihm, darf er ihn im nächsten Zug schräg dahinter schlagen.",
};

// Texte zum Spielstand für die Trainer-Zeile
const statusTexts = {
  check:
    "Schach! Dein König wird angegriffen. Rette ihn: wegziehen, den Angreifer schlagen oder eine Figur dazwischenstellen.",
  checkmate: "Schachmatt! Der König kann nicht mehr gerettet werden.",
  promotion: "Dein Bauer hat die letzte Reihe erreicht und ist jetzt",
  castling:
    "Rochade! König und Turm haben zusammen gezogen, dein König steht jetzt sicherer am Rand.",
  enPassant:
    "En passant! Dein Bauer hat den gegnerischen Bauern im Vorbeigehen geschlagen.",
  stalemate:
    "Patt! Es ist kein Zug mehr möglich, aber der König steht nicht im Schach. Die Partie endet unentschieden, im Schach sagt man Remis.",
  insufficientMaterial:
    "Remis! Es sind zu wenig Figuren übrig: Damit kann niemand mehr schachmatt setzen.",
  fiftyMoves:
    "Remis nach der 50-Züge-Regel: 50 Züge lang hat niemand einen Bauern gezogen oder eine Figur geschlagen.",
  repetition:
    "Remis durch dreifache Wiederholung: Dieselbe Stellung stand jetzt zum dritten Mal auf dem Brett.",
};

// Gewählte Ansicht merken. try/catch: im privaten Fenster kann localStorage fehlen
const viewModeKey = "gambit-view";

function loadViewMode() {
  try {
    return localStorage.getItem(viewModeKey) === "2d" ? "2d" : "3d";
  } catch {
    return "3d";
  }
}

function saveViewMode(mode) {
  try {
    localStorage.setItem(viewModeKey, mode);
  } catch {
    // Speichern nicht möglich: die Ansicht gilt dann nur bis zum Neuladen
  }
}

// Tipps pro Spieler merken (an und aus). Ohne gespeicherten Wert: für beide an
const trainerKey = "gambit-trainer";

function loadTrainerSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(trainerKey));
    return { white: saved?.white !== false, black: saved?.black !== false };
  } catch {
    return { white: true, black: true };
  }
}

function saveTrainerSettings(settings) {
  try {
    localStorage.setItem(trainerKey, JSON.stringify(settings));
  } catch {
    // Speichern nicht möglich: die Einstellung gilt dann nur bis zum Neuladen
  }
}

// Spielmodus merken: "twoPlayers" (zu zweit) oder "computer". Ohne gespeicherten Wert: zu zweit
const gameModeKey = "gambit-mode";

function loadGameMode() {
  try {
    return localStorage.getItem(gameModeKey) === "computer"
      ? "computer"
      : "twoPlayers";
  } catch {
    return "twoPlayers";
  }
}

function saveGameMode(mode) {
  try {
    localStorage.setItem(gameModeKey, mode);
  } catch {
    // Speichern nicht möglich: der Modus gilt dann nur bis zum Neuladen
  }
}

// Stufe des Computers merken. Ohne (gültigen) gespeicherten Wert: Anfänger
const computerLevelKey = "gambit-level";

/**
 * Gespeicherte Stufe des Computers laden.
 * @returns {string} "beginner", "advanced", "expert" oder "grandmaster"
 */
function loadComputerLevel() {
  try {
    const saved = localStorage.getItem(computerLevelKey);
    return ["advanced", "expert", "grandmaster"].includes(saved) ? saved : "beginner";
  } catch {
    return "beginner";
  }
}

/**
 * Stufe des Computers speichern.
 * @param {string} level - "beginner", "advanced", "expert" oder "grandmaster"
 */
function saveComputerLevel(level) {
  try {
    localStorage.setItem(computerLevelKey, level);
  } catch {
    // Speichern nicht möglich: die Stufe gilt dann nur bis zum Neuladen
  }
}

//Reihe 0 / Spalte 4 -> "e8"
function getSquareName(row, column) {
  return `${fileLetters[column]}${8 - row}`;
}

function getSquareColorClass(row, column) {
  return (row + column) % 2 === 0 ? "square-light" : "square-dark";
}

// Figur als SVG aus der Sammlung assets/pieces/pieces.svg (#king, #queen, ...)
function getPieceHtml(piece) {
  if (!piece) return "";
  return `<svg class="piece piece-${piece.color}" aria-hidden="true"><use href="assets/pieces/pieces.svg#${piece.type}"></use></svg>`;
}

/**
 * Figur mit Farbe in richtiger Grammatik: "weißer Bauer", aber "weiße Dame".
 * @param {object} piece - Figur
 * @returns {string} Farbe und Name
 */
function getColoredPieceName(piece) {
  const ending = piece.type === "queen" ? "e" : "er";
  return `${colorNames[piece.color]}${ending} ${pieceNames[piece.type]}`;
}

// Für Screenreader: "e2, weißer Bauer" bzw. "e4, leer"
function getSquareLabel(row, column, piece) {
  const squareName = getSquareName(row, column);
  if (!piece) return `${squareName}, leer`;
  return `${squareName}, ${getColoredPieceName(piece)}`;
}

// Buchstaben a-h in der untersten Reihe, Zahlen 1-8 in der linken Spalte
function getCoordinatesHtml(row, column) {
  let coordinatesHtml = "";
  if (column === 0) {
    coordinatesHtml += `<span class="coordinate coordinate-rank" aria-hidden="true">${8 - row}</span>`;
  }
  if (row === 7) {
    coordinatesHtml += `<span class="coordinate coordinate-file" aria-hidden="true">${fileLetters[column]}</span>`;
  }
  return coordinatesHtml;
}
