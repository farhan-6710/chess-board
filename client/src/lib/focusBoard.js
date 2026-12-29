// For onCloseAutoFocus of the dialogs over a game: gives the keyboard back to the board.
// These dialogs have no trigger button, so without this the focus would be lost
export function focusBoard(event) {
  event.preventDefault();
  document.querySelector('[role="grid"] [tabindex="0"]')?.focus({ preventScroll: true });
}
