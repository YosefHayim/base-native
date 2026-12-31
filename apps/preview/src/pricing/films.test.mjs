import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import words from '../copy/pricing.json'

const FILM_FOLDER = new URL('../../public/media/pricing/', import.meta.url)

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
        return existsSync(new URL(file, FILM_FOLDER)) == false
      },
    )

    expect(missingFiles).toEqual([])
  })
})
