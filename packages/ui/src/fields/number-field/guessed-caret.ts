// Android in Expo 55 tells what stands in a field now, but not where the caret is.
// "1,234" that became "1,2934" got a 9 there, so the caret stands behind the 9.
export function guessCaret(previousText: string, text: string): number {
  let sameAtStart = 0

  while (
    sameAtStart < text.length &&
    text[sameAtStart] == previousText[sameAtStart]
  ) {
    sameAtStart += 1
  }

  // Nothing counts twice: "1" that became "11" kept its first digit, so the
  // second one is new.
  const previousRest = previousText.slice(sameAtStart)
  const rest = text.slice(sameAtStart)
  let sameAtEnd = 0

  while (
    sameAtEnd < rest.length &&
    rest.at(-1 - sameAtEnd) == previousRest.at(-1 - sameAtEnd)
  ) {
    sameAtEnd += 1
  }

  return text.length - sameAtEnd
}
