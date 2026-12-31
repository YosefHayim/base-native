export interface FieldBeforeTyping {
  text: string
  // The end of the selected text, when some was selected.
  caret: number
}

// Android in Expo 55 tells what stands in a field now, but not where the caret is.
// What stood behind the caret still stands behind it: "1,2|34" with a new 3 is
// "1,23|34", although the text alone could also mean "1,233|4".
export function findTypedCaret(
  text: string,
  before: FieldBeforeTyping,
): number {
  const textBehindCaret = before.text.slice(before.caret)

  if (text.endsWith(textBehindCaret)) {
    return text.length - textBehindCaret.length
  }

  return findEndOfChange(text, before.text)
}

// A keyboard can also change what is behind the caret: "recei|ve" becomes the
// whole word "receive " with a space. Then the caret stands after the last letter
// that is different.
function findEndOfChange(text: string, previousText: string) {
  let sameAtStart = 0

  while (
    sameAtStart < text.length &&
    text[sameAtStart] == previousText[sameAtStart]
  ) {
    sameAtStart += 1
  }

  // What stayed at the start doesn't count again at the end.
  const rest = text.slice(sameAtStart)
  const previousRest = previousText.slice(sameAtStart)
  let sameAtEnd = 0

  while (
    sameAtEnd < rest.length &&
    rest.at(-1 - sameAtEnd) == previousRest.at(-1 - sameAtEnd)
  ) {
    sameAtEnd += 1
  }

  return text.length - sameAtEnd
}
