import { beforeEach, describe, expect, test, vi } from 'vitest'

// A page that is opened again starts a new visit.
async function startVisit() {
  vi.resetModules()

  const { copiedComponents } = await import('./copied-components')

  return copiedComponents
}

describe('the components somebody copied in this visit', () => {
  let copiedComponents: Awaited<ReturnType<typeof startVisit>>

  beforeEach(async () => {
    copiedComponents = await startVisit()
  })

  test('the command and the code of one component count once', () => {
    copiedComponents.note('/components/button')
    copiedComponents.note('/components/button')

    expect(copiedComponents.list()).toEqual(['button'])
  })

  test('three components are three, in the order they were copied', () => {
    copiedComponents.note('/components/button')
    copiedComponents.note('/components/calendar')
    copiedComponents.note('/components/sheet')

    expect(copiedComponents.list()).toEqual(['button', 'calendar', 'sheet'])
  })

  test('a command from a guide or from the front page is no component', () => {
    copiedComponents.note('/')
    copiedComponents.note('/getting-started')
    copiedComponents.note('/guides/your-code')
    copiedComponents.note('/components')
    copiedComponents.note('/components/')

    expect(copiedComponents.list()).toEqual([])
  })
})
