interface LeftText {
  typedText: string
  savedText: string
  multiline: boolean
  required: boolean
}

// What to save when somebody leaves the text, or null when nothing changed.
// A text that must not be empty gets its old words back.
export function readTextToSave({
  typedText,
  savedText,
  multiline,
  required,
}: LeftText): string | null {
  let textToSave = typedText.trim()

  if (multiline == false) {
    textToSave = joinLines(textToSave)
  }

  if (textToSave == savedText || (required && textToSave == '')) {
    return null
  }

  return textToSave
}

// Text that was copied from a page often brings line breaks along.
export function joinLines(text: string): string {
  return text
    .split('\n')
    .map(function trimLine(line) {
      return line.trim()
    })
    .filter(function hasWords(line) {
      return line != ''
    })
    .join(' ')
}
