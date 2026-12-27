import { expect, test } from 'vitest'

import {
  createPaper,
  movePaper,
  type Paper,
  readPose,
} from './folded-paper-motion'
import {
  drawPaper,
  FRONT_TONES,
  PAPER_SHEET_SIDE,
  type PaperPicture,
} from './folded-paper-picture'
import type { VoiceOrbState } from './voice-orb-motion'

const states: readonly VoiceOrbState[] = [
  'idle',
  'listening',
  'thinking',
  'speaking',
]

const MOST_LETTERS_ON_A_PHONE = 12_000
const MOST_PATHS_ON_A_PHONE = 20

interface Conversation {
  state: VoiceOrbState
  level: number
  seconds: number
}

function play(paper: Paper, { state, level, seconds }: Conversation) {
  const step = 1 / 60

  for (const frame of Array(Math.round(seconds / step)).keys()) {
    movePaper(paper, { state, level, seconds: frame * step, step })
  }
}

function countLetters(picture: PaperPicture): number {
  return picture.layers.reduce(function addLetters(letters, layer) {
    return letters + layer.outline.length
  }, 0)
}

// The shadow and the light on the table are two more.
function countPaths(picture: PaperPicture): number {
  return picture.layers.length + 2
}

// How much longer or shorter the most stretched crease is, as a share.
function readWorstStretch(paper: Paper): number {
  const stretches = paper.sheet.lengths.map(function measure(crease) {
    const { from, to, length } = crease
    const now = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z)

    return Math.abs(now - length)
  })

  return Math.max(...stretches)
}

function listPaintedPlaces(picture: PaperPicture): number[] {
  const places: number[] = []

  for (const layer of picture.layers) {
    for (const piece of layer.outline.split('M').slice(1)) {
      const [start = '', steps = ''] = piece.replace('z', '').split('l')
      let [x = 0, y = 0] = start.split(' ').map(Number)
      const numbers = steps.trim().split(' ').map(Number)

      places.push(x, y)

      for (const [index, distance] of numbers.entries()) {
        if (index % 2 == 0) {
          x += distance
          places.push(x)
        } else {
          y += distance
          places.push(y)
        }
      }
    }
  }

  return places
}

test('the paper folds without stretching, also while the voice shakes it', function neverStretches() {
  for (const state of states) {
    const paper = createPaper('idle')

    play(paper, { state, level: 0.8, seconds: 3 })

    expect(readWorstStretch(paper)).toBeLessThan(0.12)
  }
})

test('a louder voice opens the sheet wider and leans it closer', function opensToTheVoice() {
  const quietPaper = createPaper('idle')
  const loudPaper = createPaper('idle')

  play(quietPaper, { state: 'listening', level: 0, seconds: 3 })
  play(loudPaper, { state: 'listening', level: 1, seconds: 3 })

  const quietPose = readPose(quietPaper)
  const loudPose = readPose(loudPaper)

  expect(loudPose.cup).toBeLessThan(quietPose.cup)
  expect(loudPose.tilt).toBeGreaterThan(quietPose.tilt)
})

test('the edges fold in before the neck turns up', function foldsInOrder() {
  const paper = createPaper('idle')

  for (const seconds of Array<number>(150).fill(1 / 60)) {
    play(paper, { state: 'speaking', level: 0.5, seconds })

    const pose = readPose(paper)

    if (pose.bird > 0.1) {
      expect(pose.slim).toBeGreaterThan(0.8)
    }
  }

  expect(readPose(paper).bird).toBeGreaterThan(0.9)
})

test('a flat sheet shows no crease, only the corner that is lifted', function hidesUnusedCreases() {
  const paper = createPaper('idle')

  for (const seconds of Array<number>(20).fill(0.2)) {
    play(paper, { state: 'idle', level: 0, seconds })

    const { layers } = drawPaper(paper)
    const outlines = layers.map(function readOutline(layer) {
      return layer.outline
    })
    const pieceCount = outlines.join('').split('M').length - 1

    expect(pieceCount).toBeLessThanOrEqual(3)
  }
})

test('a finished bird shows only the front of the paper', function hidesTheBack() {
  const paper = createPaper('speaking')

  for (const seconds of Array<number>(20).fill(0.1)) {
    play(paper, { state: 'speaking', level: 0.9, seconds })

    const backLayers = drawPaper(paper).layers.filter(function isBack({
      tone,
    }) {
      return tone >= FRONT_TONES
    })

    expect(backLayers).toEqual([])
  }
})

test('after speaking the bird unfolds to a flat sheet again', function unfolds() {
  const paper = createPaper('speaking')

  play(paper, { state: 'idle', level: 0, seconds: 3 })

  const pose = readPose(paper)

  expect(Math.abs(pose.gather)).toBeLessThan(0.02)
  expect(Math.abs(pose.bird)).toBeLessThan(0.02)
})

test('every state and every change stays inside its frame and light enough for a phone', function staysInsideAndLight() {
  for (const before of states) {
    for (const state of states) {
      const paper = createPaper(before)

      for (const seconds of Array<number>(40).fill(0.2)) {
        play(paper, { state, level: 1, seconds })

        const picture = drawPaper(paper)
        const places = listPaintedPlaces(picture)

        expect(Math.min(...places)).toBeGreaterThanOrEqual(0)
        expect(Math.max(...places)).toBeLessThanOrEqual(PAPER_SHEET_SIDE)
        expect(countLetters(picture)).toBeLessThan(MOST_LETTERS_ON_A_PHONE)
        expect(countPaths(picture)).toBeLessThanOrEqual(MOST_PATHS_ON_A_PHONE)
      }
    }
  }
})

test('with less motion every state still shows a picture of its own', function showsFourPictures() {
  const pictures = states.map(function drawStill(state) {
    return drawPaper(createPaper(state)).layers[0]?.outline ?? ''
  })

  expect(new Set(pictures).size).toBe(4)
  expect(pictures).not.toContain('')
})
