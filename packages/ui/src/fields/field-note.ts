// React Native can't tie words to a field from outside. There the error is an
// alert, which a screen reader reads by itself.
export function tieNoteToField(_holder: unknown, _noteId: string): () => void {
  return untieNothing
}

function untieNothing() {
  return
}
