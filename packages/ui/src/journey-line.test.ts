import { describe, expect, test } from 'vitest'

import {
  formatClockTime,
  type JourneyStop,
  readRoute,
} from './journey-line-route'
import { englishJourneyLineWords } from './journey-line-words'

const porto = { id: 'porto', title: 'Porto', planned: 860 }
const aveiro = { id: 'aveiro', title: 'Aveiro', planned: 900 }
const pombal = { id: 'pombal', title: 'Pombal', planned: 920, skipped: true }
const lisboa = { id: 'lisboa', title: 'Lisboa', planned: 1020 }

function readHeights(stops: JourneyStop[]) {
  return readRoute(stops, 860).rows.map(function readHeight(row) {
    return row.height
  })
}

describe('a journey', function describeJourney() {
  test('a live guess with seconds is told in whole minutes', function roundsMinutes() {
    const lateAveiro = { ...aveiro, expected: 912.4 }
    const route = readRoute([porto, lateAveiro], 880)

    expect(route.delayMinutes).toBe(12)
    expect(route.rows[0]?.leg.addedMinutes).toBe(12)
    expect(formatClockTime(912.4)).toBe('15:12')
    expect(formatClockTime(899.7)).toBe('15:00')
    expect(formatClockTime(1439.7)).toBe('00:00')
  })

  test('the longer leg is drawn longer', function lengthsFollowTime() {
    const [first, second] = readHeights([porto, aveiro, lisboa])

    expect(second).toBeGreaterThan(Number(first))
  })

  test('a delay stretches only its own leg', function stretchesLateLeg() {
    const lateAveiro = { ...aveiro, expected: 912 }
    const lateLisboa = { ...lisboa, expected: 1032 }
    const onTime = readHeights([porto, aveiro, lisboa])
    const late = readHeights([porto, lateAveiro, lateLisboa])

    expect(late[0]).toBe(Number(onTime[0]) + 24)
    expect(late[1]).toBe(onTime[1])
  })

  test('a skipped stop is not counted', function ignoresSkipped() {
    const route = readRoute([porto, aveiro, pombal, lisboa], 930)

    expect(route.passedCount).toBe(2)
    expect(route.servedCount).toBe(3)
    expect(route.upcoming?.title).toBe('Lisboa')
  })

  test('the traveller is as far along as the time', function movesWithTime() {
    const route = readRoute([porto, aveiro, lisboa], 880)

    expect(route.travelled).toBe(Number(route.rows[1]?.top) / 2)
  })

  test('before leaving it waits at the start', function waitsAtStart() {
    const route = readRoute([porto, aveiro], 800)

    expect(route.travelled).toBe(0)
    expect(route.passedCount).toBe(0)
  })

  test('after the last stop it has arrived', function arrives() {
    const route = readRoute([porto, aveiro], 2000)

    expect(route.hasArrived).toBe(true)
    expect(route.travelled).toBe(route.length)
  })

  test('next is the first stop along the way not yet reached', function inOrder() {
    const lateAveiro = { ...aveiro, expected: 950 }
    const coimbra = { id: 'coimbra', title: 'Coimbra', planned: 918 }
    const route = readRoute([porto, lateAveiro, coimbra, lisboa], 920)

    expect(route.upcoming?.id).toBe('aveiro')
    expect(route.passedCount).toBe(1)
  })

  test('removing the next stop moves on to the one after', function removes() {
    const route = readRoute([porto, lisboa], 880)

    expect(route.upcoming?.id).toBe('lisboa')
    expect(route.passedCount).toBe(1)
  })

  test('a whole line of five stops stays card sized', function staysCalm() {
    const stops = [0, 2, 3, 90, 200].map(function toStop(minute) {
      return { id: `${minute}`, title: 'Stop', planned: minute }
    })
    const heights = readHeights(stops)

    expect(readRoute(stops, 0).length).toBeLessThanOrEqual(300)
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44)
  })

  test('words for times and delays', function writesWords() {
    expect(formatClockTime(1445)).toBe('00:05')
    expect(englishJourneyLineWords.delay(0)).toBe('on time')
    expect(englishJourneyLineWords.delay(1)).toBe('1 minute late')
    expect(englishJourneyLineWords.delay(-4)).toBe('4 minutes early')
  })
})
