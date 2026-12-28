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

// What a friend is known by, on any size.
const strikingFeatures = {
  skin: SKINS,
  hair: HAIRS,
  hairColor: HAIR_COLORS,
  facialHair: FACIAL_HAIRS,
  headCovering: HEAD_COVERINGS,
  glasses: GLASSES,
  clothesColor: CLOTH_COLORS,
}

const everyFeature = {
  ...strikingFeatures,
  faceShape: FACE_SHAPES,
  eyeShape: EYE_SHAPES,
  eyeColor: EYE_COLORS,
  brows: BROWS,
  nose: NOSES,
  expression: EXPRESSIONS,
  clothes: CLOTHES,
  background: PERSON_BACKGROUNDS,
  hasEarrings: [false, true],
  hasFreckles: [false, true],
  hasMakeup: [false, true],
  hasAgeLines: [false, true],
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
      expect(listChoicesDrawnAlike(drawSmallAvatar, strikingFeatures)).toEqual(
        [],
      )
    })

    test('are still known in a call', function checkCall() {
      expect(listChoicesDrawnAlike(drawOnCall, strikingFeatures)).toEqual([])
    })

    test('are never cut off in the picture of a call', function checkFraming() {
      const call = renderToStaticMarkup(drawOnCall(plainPerson))

      // All of the frame is in, or the frame is cut until it covers.
      expect(call).toContain('xMidYMax meet')
      expect(call).not.toContain('slice')
    })

    test('never share a color with a neighbor in a list', function checkIds() {
      const list = renderToStaticMarkup(
        <>
          {drawAvatar(plainPerson)}
          {drawAvatar(describePerson('Maya Levin'))}
        </>,
      )
      const ids = list
        .split(' id="')
        .slice(1)
        .map(function readId(rest) {
          return rest.split('"')[0]
        })

      expect(new Set(ids).size).toBe(ids.length)
    })
  })
}
