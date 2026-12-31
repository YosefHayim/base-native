// A browser always says where the caret is, so nothing has to be worked out, and a
// website doesn't load the code for it.
export function findTypedCaret(text: string): number {
  return text.length
}
