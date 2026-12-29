import { expect, waitFor } from 'storybook/test'

export const DRAWN_STORY = 'drawn-story'
export const MEASURED_STORY = 'measured-story'

export function wait(milliseconds: number) {
  return new Promise<void>(function finishAfterTheTime(finish) {
    setTimeout(finish, milliseconds)
  })
}

export function waitForFrame() {
  return new Promise<number>(function finishOnTheFrame(finish) {
    requestAnimationFrame(finish)
  })
}

export async function waitForTwoFrames() {
  await waitForFrame()
  await waitForFrame()
}

// The browser tells a control its size some time after it is drawn, and a slow
// computer takes longer. A test is faster than any hand, so it waits for that
// before it touches the control.
export async function waitForFirstLayout() {
  await waitFor(function everyControlKnowsItsSize() {
    expect(document.getElementById(MEASURED_STORY)).not.toBeNull()
  })
  await waitForTwoFrames()
}

export function waitForever() {
  return new Promise<never>(function neverFinish() {})
}
