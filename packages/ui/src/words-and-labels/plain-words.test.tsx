import { createElement } from 'react'
import { describe, expect, test } from 'vitest'

import { areOnlyWords, readPlainWords } from './plain-words'
import { Text } from './text/text'

const picture = createElement('picture')

describe('the words of a label', function describeWords() {
  test('writes words and numbers as one text', function writeAsText() {
    expect(areOnlyWords('Hello')).toBe(true)
    expect(areOnlyWords(['Hello ', 'Ada', ', you are number ', 3])).toBe(true)
    expect(areOnlyWords(['Hello ', null, false])).toBe(true)
  })

  test('leaves other content as it is', function leaveOthers() {
    expect(areOnlyWords(picture)).toBe(false)
    expect(areOnlyWords(['Hello ', picture])).toBe(false)
    expect(areOnlyWords(null)).toBe(false)
  })

  test('reads a label with a number in it', function readNumber() {
    expect(readPlainWords('Apple')).toBe('Apple')
    expect(readPlainWords(['Pack of ', 6])).toBe('Pack of 6')
    expect(readPlainWords(12)).toBe('12')
  })

  test('reads the words beside a picture', function readBesidePicture() {
    const label = (
      <>
        {picture}
        <Text>Pack of {6}</Text>
        <Text>4 euros</Text>
      </>
    )

    expect(readPlainWords(label)).toBe('Pack of 6 4 euros')
    expect(readPlainWords([picture, ' Gift box'])).toBe('Gift box')
  })

  test('has no words for a picture alone', function readPicture() {
    expect(readPlainWords(picture)).toBeNull()
    expect(readPlainWords(null)).toBeNull()
  })
})
