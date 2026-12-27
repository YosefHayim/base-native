import { CheckEmailScreen } from 'base-native/check-email-screen'
import { PaywallScreen } from 'base-native/paywall-screen'
import { ProblemScreen } from 'base-native/problem-screen'
import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const MORNING = new Date(2026, 11, 27, 9, 14)
const NEXT_EVENING = new Date(2026, 11, 28, 20, 41)
const BACK_AT = new Date(2026, 11, 28, 21, 0)

const mail = { sender: 'Harbor', subject: 'Your link to sign in' }

// The page is built once and visited later. React refuses it when the first
// drawing of the visit has other words.
function expectSameWordsLater(screen: ReactElement) {
  vi.setSystemTime(MORNING)
  const builtPage = renderToStaticMarkup(screen)

  vi.setSystemTime(NEXT_EVENING)
  const visitedPage = renderToStaticMarkup(screen)

  expect(visitedPage).toBe(builtPage)
}

function keepsTheEmailTimeOut() {
  expectSameWordsLater(
    <CheckEmailScreen email="maya@harbor.app" mail={mail} onResend={vi.fn()} />,
  )
}

function keepsTheEndOfTheMaintenanceOut() {
  expectSameWordsLater(<ProblemScreen backAt={BACK_AT} kind="maintenance" />)
}

function keepsThePaymentDaysOut() {
  expectSameWordsLater(
    <PaywallScreen
      benefits={['Every recipe']}
      line="Try it first"
      plans={[
        {
          id: 'year',
          name: 'A year',
          period: 'year',
          price: '€40',
          reminderDaysBefore: 2,
          trialDays: 7,
        },
      ]}
      title="Cook more"
      onPrivacy={vi.fn()}
      onRestore={vi.fn()}
      onSubscribe={vi.fn()}
      onTerms={vi.fn()}
    />,
  )
}

describe('a web page that is built ahead of time', function describePage() {
  beforeEach(function holdTheClock() {
    vi.useFakeTimers()
  })

  afterEach(function letTheClockGo() {
    vi.useRealTimers()
  })

  test('does not name the time of the email', keepsTheEmailTimeOut)
  test(
    'does not name the end of the maintenance',
    keepsTheEndOfTheMaintenanceOut,
  )
  test('does not name the days somebody pays', keepsThePaymentDaysOut)
})
