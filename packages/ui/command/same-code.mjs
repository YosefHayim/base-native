const QUOTES = ["'", '"', '`']
const SPACES = [' ', '\n', '\r', '\t']

// Beside these a formatter adds and removes spaces and new lines. An empty text
// is the start or the end of the file.
const SIGNS_BEFORE_ANY_SPACE = ['(', '[', '{', '<', '\n', '']
const SIGNS_AFTER_ANY_SPACE = [')', ']', '}', '>', '']

// Whether two files only differ in what a formatter changes. When in doubt they
// are different, because a person could lose a change that nobody shows them.
/**
 * @param {string} firstContent
 * @param {string} secondContent
 */
export function isSameCode(firstContent, secondContent) {
  return writeOneWay(firstContent) == writeOneWay(secondContent)
}

/** @param {string} content */
function writeOneWay(content) {
  let written = ''
  let position = 0

  while (position < content.length) {
    const sign = content.charAt(position)
    const endOfText = findEndOfText(content, position)

    if (endOfText != null) {
      const text = content.slice(position + 1, endOfText)

      written += `${writeQuote(sign)}${text}${writeQuote(sign)}`
      position = endOfText + 1
    } else if (content.startsWith('//', position)) {
      const endOfLine = findEndOfLine(content, position)
      const comment = content.slice(position, endOfLine)

      written += `${comment.trimEnd()}\n`
      position = endOfLine
    } else if (SPACES.includes(sign)) {
      const endOfSpace = findEndOfSpace(content, position)

      written += writeSpace({
        signBefore: written.at(-1) ?? '',
        space: content.slice(position, endOfSpace),
        signAfter: content[endOfSpace] ?? '',
      })
      position = endOfSpace
    } else if (isLeftOutByFormatters(content, position)) {
      position += 1
    } else {
      written += sign
      position += 1
    }
  }

  return written
}

/** @param {string} quote */
function writeQuote(quote) {
  if (quote == '"') {
    return "'"
  }

  return quote
}

// Null when no text starts here. The apostrophe of "don't" has no second one in
// its line, and only a text between backticks can have several lines.
/**
 * @param {string} content
 * @param {number} start
 */
function findEndOfText(content, start) {
  const quote = content.charAt(start)

  if (QUOTES.includes(quote) == false) {
    return null
  }

  let position = start + 1

  while (position < content.length) {
    if (content[position] == quote) {
      return position
    }

    if (content[position] == '\n' && quote != '`') {
      return null
    }

    // The sign after a backslash belongs to the text, also when it is a quote.
    if (content[position] == '\\') {
      position += 1
    }

    position += 1
  }

  return null
}

/**
 * @param {string} content
 * @param {number} start
 */
function findEndOfLine(content, start) {
  const endOfLine = content.indexOf('\n', start)

  if (endOfLine == -1) {
    return content.length
  }

  return endOfLine
}

/**
 * @param {string} content
 * @param {number} start
 */
function findEndOfSpace(content, start) {
  let position = start

  while (SPACES.includes(content.charAt(position))) {
    position += 1
  }

  return position
}

/**
 * @param {object} gap
 * @param {string} gap.signBefore
 * @param {string} gap.space
 * @param {string} gap.signAfter
 */
function writeSpace({ signBefore, space, signAfter }) {
  if (
    SIGNS_BEFORE_ANY_SPACE.includes(signBefore) ||
    SIGNS_AFTER_ANY_SPACE.includes(signAfter)
  ) {
    return ''
  }

  // Between two tags, and before ".then", a new line means nothing. A space does.
  // After a comma, the dot is the first one of "...others".
  const isBeforeCall = signAfter == '.' && signBefore != ','
  const isAtTagOrCall = signBefore == '>' || signAfter == '<' || isBeforeCall

  if (isAtTagOrCall && space.includes('\n')) {
    return ''
  }

  return ' '
}

// A comma before a closing bracket, and a semicolon at the end of a line.
/**
 * @param {string} content
 * @param {number} position
 */
function isLeftOutByFormatters(content, position) {
  const endOfSpace = findEndOfSpace(content, position + 1)
  const signAfter = content[endOfSpace] ?? ''

  if (content[position] == ',') {
    return SIGNS_AFTER_ANY_SPACE.includes(signAfter)
  }

  if (content[position] == ';') {
    const space = content.slice(position + 1, endOfSpace)

    return space.includes('\n') || SIGNS_AFTER_ANY_SPACE.includes(signAfter)
  }

  return false
}
