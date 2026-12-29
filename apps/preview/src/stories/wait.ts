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

// The browser tells a control its size one frame after it is drawn. A test is
// faster than any hand, so it waits for that before it touches the control.
export async function waitForFirstLayout() {
  await waitForTwoFrames()
}

export function waitForever() {
  return new Promise<never>(function neverFinish() {})
}
