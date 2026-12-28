import { describe, expect, test } from 'vitest'

import {
  drawGlowOutline,
  planGlowStrokes,
  readRoundTime,
} from './glow-border-outline'

describe('the line the light runs on', function describeLine() {
  test('a square box is as long as its four sides', function measuresSides() {
    const outline = drawGlowOutline({
      width: 200,
      height: 100,
      radius: 0,
      inset: 0,
    })

    expect(outline.length).toBe(600)
  })

  test('round corners make the way shorter', function measuresCorners() {
    const outline = drawGlowOutline({
      width: 200,
      height: 100,
      radius: 20,
      inset: 0,
    })

    expect(outline.length).toBeCloseTo(440 + 2 * Math.PI * 20)
  })

  test('a pill never gets corners larger than half its height', function fitsPill() {
    const outline = drawGlowOutline({
      width: 200,
      height: 40,
      radius: 999,
      inset: 0,
    })

    expect(outline.path).toContain('A20 20')
    expect(outline.length).toBeCloseTo(320 + 2 * Math.PI * 20)
  })

  test('the line stays inside the box', function staysInside() {
    const outline = drawGlowOutline({
      width: 200,
      height: 100,
      radius: 10,
      inset: 1,
    })

    expect(outline.path.startsWith('M10 1H190')).toBe(true)
    expect(outline.path).toContain('A9 9')
  })
})

describe('the light', function describeLight() {
  test('every stroke repeats after exactly one round, so there is no seam', function hasNoSeam() {
    for (const { dashes } of planGlowStrokes(600, 14)) {
      const wholeRound = dashes.reduce(function addDash(total, dash) {
        return total + dash
      }, 0)

      expect(wholeRound).toBeCloseTo(600)
    }
  })

  test('it is strongest at the front and thins out behind', function thinsOut() {
    const strokes = planGlowStrokes(600, 14)

    function readStrength(place: number): number {
      let missing = 1

      for (const { dashes, opacity } of strokes) {
        const [, start = 0, long = 0] = dashes

        if (place >= start && place <= start + long) {
          missing *= 1 - opacity
        }
      }

      return 1 - missing
    }

    expect(readStrength(1)).toBeLessThan(0.02)
    expect(readStrength(96)).toBeCloseTo(0.33, 1)
    expect(readStrength(192)).toBeCloseTo(1)
    expect(readStrength(400)).toBe(0)
  })

  test('it never bites its own tail on a tiny box', function leavesAGap() {
    for (const { dashes } of planGlowStrokes(44, 14)) {
      expect(dashes.at(-1)).toBeGreaterThan(0)
    }
  })

  test('a wide card takes longer than a button, at the same speed', function keepsSpeed() {
    expect(readRoundTime(900)).toBe(6000)
    expect(readRoundTime(450)).toBe(3000)
  })

  test('a round is never hasty and never endless', function staysCalm() {
    expect(readRoundTime(80)).toBe(2400)
    expect(readRoundTime(9000)).toBe(7000)
  })
})
