import { describe, expect, it } from 'vitest'

import {
  addGoodMoment,
  pickStoreOfPhone,
  type RatingHistory,
  readRatingAnswer,
  rememberAsk,
  rememberStoreVisit,
  startRatingHistory,
  writeAppStoreReviewAddress,
  writeGooglePlayAddress,
} from './rate-app-rules'

const FIRST_DAY = new Date('2027-01-04T09:00:00Z')

function daysLater(days: number) {
  return new Date(FIRST_DAY.getTime() + days * 24 * 60 * 60 * 1000)
}

function finishTasks(history: RatingHistory, count: number) {
  return { ...history, goodMoments: history.goodMoments + count }
}

const newHistory = startRatingHistory(FIRST_DAY)
const readyHistory = finishTasks(newHistory, 4)

describe('a good moment to ask for a rating', function describeMoment() {
  it('leaves somebody new alone, however much they did', function checkNew() {
    const busyHistory = finishTasks(newHistory, 50)

    expect(
      readRatingAnswer({
        history: busyHistory,
        now: daysLater(2),
        appVersion: '1.0.0',
      }),
    ).toBe('new-to-the-app')
  })

  it('waits for four finished tasks', function checkTasks() {
    const now = daysLater(3)
    const threeTasks = finishTasks(newHistory, 3)

    expect(
      readRatingAnswer({ history: threeTasks, now, appVersion: '1.0.0' }),
    ).toBe('few-good-moments')
    expect(
      readRatingAnswer({
        history: addGoodMoment(threeTasks),
        now,
        appVersion: '1.0.0',
      }),
    ).toBe('ask')
  })

  it('asks three times in a year at most', function checkYear() {
    let history = readyHistory
    let askCount = 0

    // A new version and four finished tasks on every single day.
    for (const day of Array.from({ length: 365 }).keys()) {
      const moment = {
        history: finishTasks(history, 4),
        now: daysLater(day),
        appVersion: `1.0.${day}`,
      }

      if (readRatingAnswer(moment) == 'ask') {
        history = rememberAsk(history, moment.now, moment.appVersion)
        askCount += 1
      }
    }

    expect(askCount).toBe(3)
  })

  it('waits 122 days between two asks', function checkGap() {
    const asked = rememberAsk(readyHistory, daysLater(3), '1.0.0')
    const history = finishTasks(asked, 4)
    const appVersion = '2.0.0'

    expect(readRatingAnswer({ history, now: daysLater(124), appVersion })).toBe(
      'asked-lately',
    )
    expect(readRatingAnswer({ history, now: daysLater(125), appVersion })).toBe(
      'ask',
    )
  })

  it('asks once in a version, however old it gets', function checkVersion() {
    const asked = rememberAsk(readyHistory, daysLater(3), '1.0.0')
    const history = finishTasks(asked, 4)
    const now = daysLater(300)

    expect(readRatingAnswer({ history, now, appVersion: '1.0.0' })).toBe(
      'asked-in-this-version',
    )
    expect(readRatingAnswer({ history, now, appVersion: '1.1.0' })).toBe('ask')
  })

  it('starts counting tasks again after asking', function checkCount() {
    const asked = rememberAsk(readyHistory, daysLater(3), '1.0.0')

    expect(
      readRatingAnswer({
        history: asked,
        now: daysLater(200),
        appVersion: '2.0.0',
      }),
    ).toBe('few-good-moments')
  })

  it('never asks again after a visit to the store', function checkVisit() {
    const visited = rememberStoreVisit(readyHistory, daysLater(5))

    expect(
      readRatingAnswer({
        history: finishTasks(visited, 40),
        now: daysLater(900),
        appVersion: '5.0.0',
      }),
    ).toBe('went-to-the-store')
  })

  it('waits when the clock was changed or a date is broken', function checkClock() {
    const appVersion = '1.0.0'
    const fromTheFuture = { ...readyHistory, firstOpenedAt: '2040-01-01' }
    const broken = { ...readyHistory, firstOpenedAt: 'yesterday' }
    const brokenAsk = { ...readyHistory, lastAskedAt: '' }
    const now = daysLater(10)

    expect(readRatingAnswer({ history: fromTheFuture, now, appVersion })).toBe(
      'new-to-the-app',
    )
    expect(readRatingAnswer({ history: broken, now, appVersion })).toBe(
      'new-to-the-app',
    )
    expect(readRatingAnswer({ history: brokenAsk, now, appVersion })).toBe(
      'asked-lately',
    )
  })

  it('follows the rules of the app where it has its own', function checkOwn() {
    const moment = {
      history: finishTasks(newHistory, 1),
      now: daysLater(3),
      appVersion: '1.0.0',
      rules: { goodMomentsBeforeAsk: 1 },
    }

    expect(readRatingAnswer(moment)).toBe('ask')
  })

  it('stays the same after a trip through storage', function checkStorage() {
    const asked = rememberAsk(readyHistory, daysLater(3), '1.0.0')

    expect(JSON.parse(JSON.stringify(asked))).toEqual(asked)
  })
})

describe('the way to the store', function describeStore() {
  it('opens the field for a review on the App Store', function checkApple() {
    expect(writeAppStoreReviewAddress('1234567890')).toBe(
      'https://apps.apple.com/app/id1234567890?action=write-review',
    )
  })

  it('opens the page of the app on Google Play', function checkGoogle() {
    expect(writeGooglePlayAddress('com.example.shop')).toBe(
      'https://play.google.com/store/apps/details?id=com.example.shop',
    )
  })

  it('names the store of the phone', function checkPhone() {
    expect(pickStoreOfPhone('ios')).toBe('apple-app-store')
    expect(pickStoreOfPhone('android')).toBe('google-play')
  })
})
