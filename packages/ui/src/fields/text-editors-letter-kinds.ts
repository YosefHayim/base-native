const PUNCTUATION = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~'

export function isSpace(letter: string): boolean {
  return letter.trim() == ''
}

export function isPunctuation(letter: string): boolean {
  return PUNCTUATION.includes(letter)
}

export function isWordLetter(letter: string): boolean {
  return isSpace(letter) == false && isPunctuation(letter) == false
}
