import { beforeEach, describe, expect, test, vi } from 'vitest'

// A page that is opened again starts a new visit.
async function startVisit() {
  vi.resetModules()

  return await import('./visit-invitation')
}

describe('one invitation in one visit', () => {
  let visit: Awaited<ReturnType<typeof startVisit>>

  beforeEach(async () => {
    visit = await startVisit()
  })

  test('nobody is asked for support in a visit that had the ticket', () => {
    expect(visit.takeInvitation('ticket')).toBe(true)
    expect(visit.takeInvitation('support')).toBe(false)
  })

  test('nobody gets the ticket in a visit that was asked for support', () => {
    expect(visit.takeInvitation('support')).toBe(true)
    expect(visit.takeInvitation('ticket')).toBe(false)
  })

  test('the ticket that came first can come back in the same visit', () => {
    visit.takeInvitation('ticket')

    expect(visit.takeInvitation('ticket')).toBe(true)
  })
})
