import { useEffect } from 'react'

import { type SoundTurn, takeTurn } from './one-at-a-time'

const turnsOfFilms = new WeakMap<HTMLMediaElement, SoundTurn>()

function findTurn(film: HTMLMediaElement): SoundTurn {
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
  // The picture of a camera is no film, and has a turn of its own.
  if (target instanceof HTMLMediaElement && target.srcObject == null) {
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
