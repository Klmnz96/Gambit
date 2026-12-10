// Tastatur: mit Tab aufs Brett, mit den Pfeiltasten von Feld zu Feld, Enter wählt und zieht

let focusedSquare = { row: 6, column: 4 }; // hier landet Tab, am Anfang auf e2

const arrowSteps = {
  ArrowUp: { rowStep: -1, columnStep: 0 },
  ArrowDown: { rowStep: 1, columnStep: 0 },
  ArrowLeft: { rowStep: 0, columnStep: -1 },
  ArrowRight: { rowStep: 0, columnStep: 1 },
};

/**
 * Nur ein einziges Feld ist mit Tab erreichbar, sonst bräuchte man 64-mal Tab.
 * @param {number} row - Reihe
 * @param {number} column - Spalte
 * @returns {number} 0 = mit Tab erreichbar, -1 = nur mit Pfeiltasten
 */
function getTabIndex(row, column) {
  return isSameSquare(focusedSquare, row, column) ? 0 : -1;
}

/**
 * Feld in Pfeilrichtung. In 3D aus Sicht von Schwarz ist alles gedreht.
 * @param {object} step - { rowStep, columnStep }
 * @returns {object} Nachbarfeld { row, column }
 */
function getNextSquare(step) {
  const isTurned = isView3dActive() && getViewColor() === "black";
  const direction = isTurned ? -1 : 1;
  return {
    row: focusedSquare.row + step.rowStep * direction,
    column: focusedSquare.column + step.columnStep * direction,
  };
}

/**
 * Pfeiltaste gedrückt: Fokus ein Feld weiter, am Rand passiert nichts.
 * @param {KeyboardEvent} event - Tastendruck auf dem Brett
 */
function handleArrowKey(event) {
  const step = arrowSteps[event.key];
  if (!step) return;
  event.preventDefault();
  const { row, column } = getNextSquare(step);
  if (isOnBoard(row, column)) focusSquare(row, column);
}

/**
 * Merken, welches Feld gerade den Fokus hat: Tab kommt später dorthin zurück.
 * @param {FocusEvent} event - Fokus auf einem Feld
 */
function rememberFocus(event) {
  const { row, column } = event.target.dataset;
  const boardElement = document.querySelector("#board");
  boardElement.querySelector('[tabindex="0"]').tabIndex = -1;
  event.target.tabIndex = 0;
  focusedSquare = { row: Number(row), column: Number(column) };
}

/** Tastatur-Bedienung des Bretts einschalten. */
function initKeyboard() {
  const boardElement = document.querySelector("#board");
  boardElement.addEventListener("keydown", handleArrowKey);
  boardElement.addEventListener("focusin", rememberFocus);
}
