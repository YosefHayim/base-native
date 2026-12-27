// The scenes take turns, so the section stays calm. A scene is known by its
// place in the section.
export interface FactLine {
  waiting: readonly number[]
  playing: readonly number[]
  played: readonly number[]
}

export interface FactEvent {
  what: 'comes-into-view' | 'leaves-view' | 'is-touched' | 'ends'
  scene: number
}

export const MOST_PLAYING_SCENES = 2

export const emptyLine: FactLine = { waiting: [], playing: [], played: [] }

export function moveLine(line: FactLine, { what, scene }: FactEvent): FactLine {
  switch (what) {
    case 'comes-into-view':
      return startNextScenes(waitForTurn(line, scene))

    case 'leaves-view':
      return startNextScenes(takeOut(line, scene))

    case 'is-touched':
      return playNow(line, scene)

    case 'ends': {
      const restingLine = takeOut(line, scene)
      const played = [...line.played, scene]

      return startNextScenes({ ...restingLine, played })
    }
  }
}

// A scene starts by itself only once. After that it waits for a touch.
function waitForTurn(line: FactLine, scene: number): FactLine {
  const isKnown =
    line.waiting.includes(scene) ||
    line.playing.includes(scene) ||
    line.played.includes(scene)

  if (isKnown) {
    return line
  }

  const waiting = [...line.waiting, scene].sort(function compare(one, other) {
    return one - other
  })

  return { ...line, waiting }
}

function takeOut(line: FactLine, scene: number): FactLine {
  function isAnother(other: number) {
    return other != scene
  }

  return {
    ...line,
    waiting: line.waiting.filter(isAnother),
    playing: line.playing.filter(isAnother),
  }
}

// A touched scene answers at once. The one that plays longest makes room.
function playNow(line: FactLine, scene: number): FactLine {
  if (line.playing.includes(scene)) {
    return line
  }

  const otherScenes = takeOut(line, scene)
  const playing = [...otherScenes.playing, scene].slice(-MOST_PLAYING_SCENES)

  return { ...otherScenes, playing }
}

function startNextScenes(line: FactLine): FactLine {
  const freePlaces = MOST_PLAYING_SCENES - line.playing.length
  const nextScenes = line.waiting.slice(0, freePlaces)

  return {
    ...line,
    waiting: line.waiting.slice(freePlaces),
    playing: [...line.playing, ...nextScenes],
  }
}
