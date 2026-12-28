import { useEffect } from 'react'

import { type PlayingTurn, takeTurn } from './one-at-a-time'

const turnsOfFilms = new WeakMap<HTMLMediaElement, PlayingTurn>()

function findTurn(film: HTMLMediaElement): PlayingTurn {
  const knownTurn = turnsOfFilms.get(film)

  if (knownTurn != null) {
    return knownTurn
  }

  const turn = {
    stop: function pauseFilm() {
      film.pause()
    },
  }

  turnsOfFilms.set(film, turn)

  return turn
}

function takeTurnOfFilm({ target }: Event) {
  if (target instanceof HTMLMediaElement) {
    takeTurn(findTurn(target))
  }
}

// The video player of the kit has its own video element. Every film on the page
// tells the document that it starts, so none has to be told about the others.
export function useFilmsTakeTurns() {
  useEffect(function listenForFilms() {
    document.addEventListener('play', takeTurnOfFilm, { capture: true })

    return function stopListening() {
      document.removeEventListener('play', takeTurnOfFilm, { capture: true })
    }
  }, [])
}
