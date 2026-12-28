import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { cutPeople } from 'touchmade/people-cut'
import {
  BROWS,
  CLOTH_COLORS,
  CLOTHES,
  type DrawnPerson,
  EXPRESSIONS,
  EYE_COLORS,
  EYE_SHAPES,
  FACE_SHAPES,
  FACIAL_HAIRS,
  GLASSES,
  HAIR_COLORS,
  HAIRS,
  HEAD_COVERINGS,
  NOSES,
  PERSON_BACKGROUNDS,
  SKINS,
} from 'touchmade/people-description'
import { describePerson } from 'touchmade/people-from-name'
import { inkPeople } from 'touchmade/people-ink'
import type { PeopleLook } from 'touchmade/people-look'
import { softPeople } from 'touchmade/people-soft'
import { describe, expect, test, vi } from 'vitest'

// A new look only has to be added here.
const LOOKS: readonly PeopleLook[] = [softPeople, cutPeople, inkPeople]

// Writes every shape into a page, so a test can read what was drawn.
vi.mock('react-native-svg', function writeShapes() {
  interface ShapeProps {
    children?: ReactNode
  }

  function writeAs(tag: string) {
    return function Shape({ children, ...settings }: ShapeProps) {
      return createElement(tag, settings, children)
    }
  }

  return {
    default: writeAs('svg'),
    Circle: writeAs('circle'),
    ClipPath: writeAs('clipPath'),
    Defs: writeAs('defs'),
    Ellipse: writeAs('ellipse'),
    G: writeAs('g'),
    Line: writeAs('line'),
    LinearGradient: writeAs('linearGradient'),
    Path: writeAs('path'),
    Polygon: writeAs('polygon'),
    RadialGradient: writeAs('radialGradient'),
    Rect: writeAs('rect'),
    Stop: writeAs('stop'),
  }
})

const plainPerson: DrawnPerson = {
  skin: 'fair',
  faceShape: 'oval',
  eyeShape: 'open',
  eyeColor: 'brown',
  brows: 'soft',
  nose: 'straight',
  expression: 'calm',
  hair: 'crop',
  hairColor: 'black',
  facialHair: 'none',
  headCovering: 'none',
  headCoveringColor: 'slate',
  glasses: 'none',
  clothes: 'roundNeck',
  clothesColor: 'ink',
  background: 'stone',
  hasEarrings: false,
  hasFreckles: false,
  hasMakeup: false,
  hasAgeLines: false,
  lean: 0,
}

// Seen on any size, in a list and in a call.
const featuresSeenEverywhere = {
  skin: SKINS,
  faceShape: FACE_SHAPES,
  brows: BROWS,
  nose: NOSES,
  hair: HAIRS,
  hairColor: HAIR_COLORS,
  facialHair: FACIAL_HAIRS,
  headCovering: HEAD_COVERINGS,
  glasses: GLASSES,
  clothes: CLOTHES,
  clothesColor: CLOTH_COLORS,
  hasEarrings: [false, true],
  hasMakeup: [false, true],
}

// On 24 points a look may leave these out.
const smallFeatures = {
  eyeShape: EYE_SHAPES,
  eyeColor: EYE_COLORS,
  hasFreckles: [false, true],
  hasAgeLines: [false, true],
}

// In a call the mouth talks, and the room is the background.
const stillFeatures = {
  expression: EXPRESSIONS,
  background: PERSON_BACKGROUNDS,
}

const everyFeature = {
  ...featuresSeenEverywhere,
  ...smallFeatures,
  ...stillFeatures,
}

type Drawing = (person: DrawnPerson) => ReactNode

// Every choice of a feature must give another picture than the other choices.
function listChoicesDrawnAlike(
  draw: Drawing,
  features: Record<string, readonly unknown[]>,
): string[] {
  const alike: string[] = []

  for (const [feature, choices] of Object.entries(features)) {
    const pictures = choices.map(function drawChoice(choice) {
      return renderToStaticMarkup(draw({ ...plainPerson, [feature]: choice }))
    })

    if (new Set(pictures).size < choices.length) {
      alike.push(feature)
    }
  }

  return alike
}

function readBetween(markup: string, start: string, end: string) {
  const pieces = markup.split(start).slice(1)

  return pieces.map(function readUntilEnd(piece) {
    return piece.split(end)[0]
  })
}

function listPaintIds(markup: string) {
  return readBetween(markup, ' id="', '"').toSorted()
}

function listUsedPaintIds(markup: string) {
  const usedIds = new Set(readBetween(markup, 'url(#', ')'))

  return Array.from(usedIds).toSorted()
}

for (const look of LOOKS) {
  const { SmallAvatar, Avatar, Portrait, OnCall } = look

  function drawSmallAvatar(person: DrawnPerson) {
    return <SmallAvatar blinks={false} person={person} />
  }

  function drawAvatar(person: DrawnPerson) {
    return <Avatar blinks={false} person={person} />
  }

  function drawPortrait(person: DrawnPerson) {
    return <Portrait blinks={false} person={person} />
  }

  function drawOnCall(person: DrawnPerson) {
    return <OnCall frame="screen" isTalking={false} person={person} />
  }

  describe(`people drawn in the look ${look.name}`, function describeLook() {
    test('show every chosen feature in an avatar', function checkAvatar() {
      expect(listChoicesDrawnAlike(drawAvatar, everyFeature)).toEqual([])
    })

    test('show every chosen feature in a portrait', function checkPortrait() {
      expect(listChoicesDrawnAlike(drawPortrait, everyFeature)).toEqual([])
    })

    test('are still known in a small avatar', function checkSmallAvatar() {
      const features = { ...featuresSeenEverywhere, ...stillFeatures }

      expect(listChoicesDrawnAlike(drawSmallAvatar, features)).toEqual([])
    })

    test('are still known in a call', function checkCall() {
      const features = { ...featuresSeenEverywhere, ...smallFeatures }

      expect(listChoicesDrawnAlike(drawOnCall, features)).toEqual([])
    })

    test('are never cut off in the picture of a call', function checkFraming() {
      const call = renderToStaticMarkup(drawOnCall(plainPerson))

      // All of the frame is in, or the frame is cut until it covers.
      expect(call).toContain('xMidYMax meet')
      expect(call).not.toContain('slice')
    })

    test('never lose a color, and carry none they do not use', function checkPaints() {
      for (const [feature, choices] of Object.entries(everyFeature)) {
        for (const choice of choices) {
          const person = { ...plainPerson, [feature]: choice }

          for (const draw of [drawSmallAvatar, drawAvatar, drawPortrait]) {
            const face = renderToStaticMarkup(draw(person))

            expect(listUsedPaintIds(face)).toEqual(listPaintIds(face))
          }

          const call = renderToStaticMarkup(drawOnCall(person))

          expect(listPaintIds(call)).toEqual(
            expect.arrayContaining(listUsedPaintIds(call)),
          )
        }
      }
    })

    test('never share a color with a neighbor in a list', function checkIds() {
      const list = renderToStaticMarkup(
        <>
          {drawAvatar(plainPerson)}
          {drawAvatar(describePerson('Maya Levin'))}
        </>,
      )
      const ids = readBetween(list, ' id="', '"')

      expect(new Set(ids).size).toBe(ids.length)
    })
  })
}
