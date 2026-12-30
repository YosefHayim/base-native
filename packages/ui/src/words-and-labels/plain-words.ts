import { Children, isValidElement, type ReactNode } from 'react'

interface WordsAroundProps {
  children?: ReactNode
}

// `Hello {name}` reaches this as a list of words, and a phone only shows words
// inside a Text.
export function areOnlyWords(children: ReactNode): boolean {
  const pieces = Children.toArray(children)

  if (pieces.length == 0) {
    return false
  }

  return pieces.every(isWordOrNumber)
}

// What somebody reads in the children: `Pack of {size}`, or the words in a Text
// beside an icon. Null when there are no words.
export function readPlainWords(children: ReactNode): string | null {
  const pieces = Children.toArray(children)

  if (areOnlyWords(children)) {
    return pieces.join('')
  }

  let words = ''

  for (const piece of pieces) {
    if (isWordOrNumber(piece)) {
      words += piece
    }

    if (isValidElement<WordsAroundProps>(piece)) {
      const wordsInside = readPlainWords(piece.props.children) ?? ''

      words += ` ${wordsInside} `
    }
  }

  const separateWords = words.split(' ').filter(function hasLetters(word) {
    return word != ''
  })

  if (separateWords.length == 0) {
    return null
  }

  return separateWords.join(' ')
}

function isWordOrNumber(piece: ReactNode): piece is string | number {
  return typeof piece == 'string' || typeof piece == 'number'
}
