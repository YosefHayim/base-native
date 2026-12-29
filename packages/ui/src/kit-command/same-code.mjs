const QUOTES = ["'", '"']
const FORMATTING = [' ', '\n', '\r', '\t', ';', ',']

// Whether two files only differ in what a formatter changes.
export function isSameCode(firstContent, secondContent) {
  return dropFormatting(firstContent) == dropFormatting(secondContent)
}

// What stands between quotes stays as it is, because a person wrote it so.
function dropFormatting(content) {
  let openQuote = null
  let meaning = ''

  for (const letter of content) {
    const isEdgeOfText =
      letter == openQuote || (openQuote == null && QUOTES.includes(letter))

    if (isEdgeOfText && openQuote == null) {
      openQuote = letter
      meaning += "'"
    } else if (isEdgeOfText) {
      openQuote = null
      meaning += "'"
    } else if (openQuote != null || FORMATTING.includes(letter) == false) {
      meaning += letter
    }
  }

  return meaning
}
