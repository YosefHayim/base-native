import { afterEach, expect, test, vi } from 'vitest'

afterEach(vi.restoreAllMocks)

// A browser refuses a style that only a phone knows, and an app in development
// then shows a red label on every page that loads the chart.
async function loadsWithoutAnError() {
  const report = vi
    .spyOn(console, 'error')
    .mockImplementation(function hide() {})

  await import('touchmade/live-chart')

  expect(report).not.toHaveBeenCalled()
}

test('a live chart loads in a browser without an error', loadsWithoutAnError)
