import { expect, test, vi } from 'vitest'

import { giveUpTurn, silenceSounds, takeTurn } from './one-at-a-time'

function createTurn() {
  return { stop: vi.fn() }
}

test('starting a sound stops the one that played before', function stopsOther() {
  const song = createTurn()
  const film = createTurn()

  takeTurn(song)
  takeTurn(film)

  expect(song.stop).toHaveBeenCalledTimes(1)
  expect(film.stop).not.toHaveBeenCalled()
})

test('a sound that plays on is not stopped by its own start', function plays() {
  const song = createTurn()

  takeTurn(song)
  takeTurn(song)

  expect(song.stop).not.toHaveBeenCalled()
})

test('a sound that was paused is left alone by the next one', function rests() {
  const song = createTurn()
  const film = createTurn()

  takeTurn(song)
  giveUpTurn(song)
  takeTurn(film)

  expect(song.stop).not.toHaveBeenCalled()
})

test('a recording or a call silences what plays, once', function silences() {
  const song = createTurn()

  takeTurn(song)
  silenceSounds()
  silenceSounds()

  expect(song.stop).toHaveBeenCalledTimes(1)
})

test('an old sound that ends does not take the turn of the new', function ends() {
  const song = createTurn()
  const film = createTurn()
  const note = createTurn()

  takeTurn(song)
  takeTurn(film)
  giveUpTurn(song)
  takeTurn(note)

  expect(film.stop).toHaveBeenCalledTimes(1)
})
