import { fireEvent } from 'storybook/test'

const RESTING_MILLISECONDS = 200

export function waitMilliseconds(milliseconds: number) {
  return new Promise(function waitForTimer(continueStory) {
    setTimeout(continueStory, milliseconds)
  })
}

// The mouse rests before it lets go, so only the distance counts, not the speed.
export async function dragSlowly(plate: HTMLElement, distance: number) {
  const frame = plate.getBoundingClientRect()
  const clientX = frame.left + 4
  const clientY = frame.top + 4
  const halfway = { buttons: 1, clientX: clientX + distance / 2, clientY }
  const end = { buttons: 1, clientX: clientX + distance, clientY }

  fireEvent.mouseDown(plate, { buttons: 1, clientX, clientY })
  fireEvent.mouseMove(plate, halfway)
  fireEvent.mouseMove(plate, end)

  await waitMilliseconds(RESTING_MILLISECONDS)

  fireEvent.mouseUp(plate, end)
}
