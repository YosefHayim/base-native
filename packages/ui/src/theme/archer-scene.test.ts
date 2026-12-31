import { expect, test } from 'vitest'

import { findBow, poseArcher } from './archer-figure'
import { archerScene } from './archer-scene'
import {
  type ArcherStory,
  findFlight,
  findStand,
  pickArcherStory,
  placeArcher,
  placeArrowOnBow,
  placeFlyingArrow,
} from './archer-story'
import { readTrack } from './scene-motion'
import { findStickJoints } from './stick-figure'
import {
  drawScene,
  RESTING_PROMISE,
  type SceneMoment,
  type SceneScreen,
} from './theme-scene/theme-scene'

const SCREENS: SceneScreen[] = [
  { width: 320, height: 240, button: { x: 286, y: 34 } },
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 390, height: 844, button: { x: 354, y: 36 } },
  { width: 390, height: 844, button: { x: 354, y: 808 } },
  { width: 390, height: 844, button: { x: 195, y: 422 } },
  { width: 844, height: 390, button: { x: 808, y: 36 } },
  { width: 1440, height: 900, button: { x: 1404, y: 36 } },
  { width: 1440, height: 900, button: { x: 760, y: 500 } },
]
const PICTURES_PER_SECOND = 120

const SHOTS = SCREENS.flatMap(function shootBothWays(screen) {
  return [
    { screen, isGettingDark: true, story: pickArcherStory(true) },
    { screen, isGettingDark: false, story: pickArcherStory(false) },
  ]
})

function listMoments({ end }: ArcherStory): number[] {
  return [...Array(Math.floor(end * PICTURES_PER_SECOND)).keys()].map(
    function toSeconds(picture) {
      return picture / PICTURES_PER_SECOND
    },
  )
}

test('the arrow ends exactly in the button, wherever the button is', function hitsTarget() {
  for (const { screen, story } of SHOTS) {
    const curve = findFlight(story, screen)
    const arrow = placeFlyingArrow(story.hitsAt, story, { screen, curve })

    expect(arrow?.tip.x).toBeCloseTo(screen.button.x)
    expect(arrow?.tip.y).toBeCloseTo(screen.button.y)
  }
})

test('the arrow flies off from where it lay on the string', function leavesBow() {
  for (const { screen, story } of SHOTS) {
    const { letsGoAt } = story
    const archer = placeArcher(letsGoAt, story, screen)
    const curve = findFlight(story, screen)
    const arrow = placeFlyingArrow(letsGoAt + 0.00001, story, { screen, curve })

    if (archer == null || arrow == null) {
      throw new Error('He is not there when he shoots')
    }

    const onBow = placeArrowOnBow(letsGoAt, story, archer)

    expect(arrow.tip.x).toBeCloseTo(onBow?.tip.x ?? 0, 0)
    expect(arrow.tip.y).toBeCloseTo(onBow?.tip.y ?? 0, 0)
    expect(arrow.direction).toBeCloseTo(onBow?.direction ?? 0, 2)
  }
})

test('the arrow turns with its way and never jumps', function fliesInArc() {
  for (const { screen, story } of SHOTS) {
    const curve = findFlight(story, screen)
    const arrows = listMoments(story)
      .filter(function isInTheAir(seconds) {
        return seconds > story.letsGoAt && seconds < story.hitsAt
      })
      .map(function place(seconds) {
        return placeFlyingArrow(seconds, story, { screen, curve })
      })

    for (const [order, arrow] of arrows.entries()) {
      const before = arrows[order - 1]

      if (before != null && arrow != null) {
        const flown = Math.atan2(
          arrow.tip.y - before.tip.y,
          arrow.tip.x - before.tip.x,
        )

        expect(Math.abs(flown - arrow.direction)).toBeLessThan(0.08)
        expect(arrow.scale).toBeLessThanOrEqual(before.scale)
      }
    }
  }
})

test('his hands hold the bow and the string while he draws it', function holdsBow() {
  for (const { screen, story } of SHOTS) {
    for (const seconds of listMoments(story)) {
      const archer = placeArcher(seconds, story, screen)
      const isDrawing = archer?.aiming == 1 && archer.pulling == 1

      if (archer != null && isDrawing) {
        const pose = poseArcher(archer)
        const { grip, nock } = findBow(pose, archer)
        const { leftArm, rightArm } = findStickJoints(pose)
        const bowGap = Math.hypot(
          rightArm.end.x - grip.x,
          rightArm.end.y - grip.y,
        )
        const stringGap = Math.hypot(
          leftArm.end.x - nock.x,
          leftArm.end.y - nock.y,
        )

        expect(bowGap / archer.scale, `${seconds}`).toBeLessThan(1)
        expect(stringGap / archer.scale, `${seconds}`).toBeLessThan(1)
      }
    }
  }
})

test('he stands in the lower corner that is farther from the button', function standsFarAway() {
  for (const { screen, story } of SHOTS) {
    const { letsGoAt } = story
    const archer = placeArcher(letsGoAt, story, screen)

    if (archer == null) {
      throw new Error('He is not there when he shoots')
    }

    const { hips, head, leftArm } = findStickJoints(poseArcher(archer))

    expect(hips.x).toBeLessThan(screen.width / 2)
    expect(hips.y).toBeGreaterThan(screen.height / 2)
    expect(leftArm.joint.x).toBeGreaterThan(0)
    expect(head.y).toBeGreaterThan(0)
  }
})

test('he keeps the ground under his feet, except when he jumps', function standsOnGround() {
  for (const { screen, story } of SHOTS) {
    const { ground, scale } = findStand(screen)

    for (const seconds of listMoments(story)) {
      const archer = placeArcher(seconds, story, screen)
      const isOnGround = readTrack(story.jump, seconds) == 0

      if (archer != null && isOnGround) {
        const { leftLeg, rightLeg } = findStickJoints(poseArcher(archer))
        const lowestFoot = Math.max(leftLeg.end.y, rightLeg.end.y)
        const gap = Math.abs(lowestFoot - ground) / scale

        expect(gap, `${seconds}`).toBeLessThan(1.5)
      }
    }
  }
})

test('he is drawn alike on both pages, each time in the ink of that page', function changesColor() {
  for (const { screen, story, isGettingDark } of SHOTS) {
    const moment: SceneMoment = {
      ...screen,
      isGettingDark,
      promise: RESTING_PROMISE,
      action: { kind: 'pressed', time: 1.6 / story.end },
    }
    const { art } = drawScene(archerScene, moment)
    const onNewPage = art.find(function isNew({ place }) {
      return place == 'on-new-page'
    })
    const sameOnOldPage = art.find(function isAlike({ place, shapes }) {
      return place == 'on-old-page' && shapes == onNewPage?.shapes
    })

    expect(onNewPage?.shapes[0]?.stroke).toBe('ink')
    expect(sameOnOldPage).toBeDefined()
    expect(sameOnOldPage?.theme).not.toBe(onNewPage?.theme)
  }
})

test('the new theme grows at once when the arrow hits', function growsAtOnce() {
  for (const { screen, story, isGettingDark } of SHOTS) {
    function readShownRadius(seconds: number) {
      const { pieces } = drawScene(archerScene, {
        ...screen,
        isGettingDark,
        promise: RESTING_PROMISE,
        action: { kind: 'pressed', time: seconds / story.end },
      })
      const phoneCut = pieces.at(-1)?.cut?.phoneCut

      if (phoneCut?.kind != 'oval') {
        return 0
      }

      return phoneCut.radiusAlong
    }

    const radiusAtHit = readShownRadius(story.hitsAt)
    const radiusSoonAfter = readShownRadius(story.hitsAt + 0.15)

    expect(radiusAtHit).toBeGreaterThan(0)
    expect(radiusSoonAfter).toBeGreaterThan(radiusAtHit * 1.2)
  }
})

test('the new theme spreads from the button when the arrow hits it', function spreadsFromTarget() {
  for (const { screen, story, isGettingDark } of SHOTS) {
    for (const seconds of listMoments(story)) {
      const moment: SceneMoment = {
        ...screen,
        isGettingDark,
        promise: RESTING_PROMISE,
        action: { kind: 'pressed', time: seconds / story.end },
      }
      const cut = drawScene(archerScene, moment).pieces.at(-1)?.cut
      const isInTarget = seconds >= story.hitsAt

      if (cut?.phoneCut.kind == 'oval' && isInTarget) {
        expect(cut.phoneCut.middle).toEqual(screen.button)
      }

      // Until then only the glow of the arrow shows it.
      if (cut?.phoneCut.kind == 'oval' && isInTarget == false) {
        const { radiusAlong } = cut.phoneCut

        expect(radiusAlong).toBeLessThan(
          Math.min(screen.width, screen.height) * 0.2,
        )
      }
    }
  }
})
