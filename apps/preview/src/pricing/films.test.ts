import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import words from '../copy/pricing.json'
import filmNames from './film-names.json'

const FILM_FOLDER = new URL('../../public/media/pricing/', import.meta.url)
const contentNames: Record<string, string> = filmNames

const screenParts = [
  ...words.shelf.groups.flatMap(function listParts(group) {
    return group.parts
  }),
  ...words.pieces.list,
  words.pieces.freePiece,
]

// A wide part has a second, smaller film for a phone.
const screenFiles = screenParts.flatMap(function listFiles({ slug }) {
  return [
    `${slug}.mp4`,
    `${slug}.webp`,
    `${slug}-phone.mp4`,
    `${slug}-phone.webp`,
  ]
})

const appFiles = words.booking.films.flatMap(function listFiles({ slug }) {
  return [`${slug}.mp4`, `${slug}.webp`]
})

describe('the films on the pricing page', function describeFilms() {
  it('has a film and a still picture for everything that it names', function checkFiles() {
    const missingFiles = [...screenFiles, ...appFiles].filter(
      function isMissing(file) {
        const contentName = contentNames[file]

        return (
          contentName == null ||
          existsSync(new URL(contentName, FILM_FOLDER)) == false
        )
      },
    )

    expect(missingFiles).toEqual([])
  })

  it('names every file by its content', function checkNames() {
    const wronglyNamed = Object.values(filmNames).filter(
      function hasOtherContent(contentName) {
        const content = readFileSync(new URL(contentName, FILM_FOLDER))
        const hash = createHash('sha256').update(content).digest('hex')

        return contentName.includes(`.${hash.slice(0, 8)}.`) == false
      },
    )

    expect(wronglyNamed).toEqual([])
  })
})
