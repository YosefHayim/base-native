import { listShownDevices } from './page-picture'

const MOVE_TIME = 360
const MOVE = 'cubic-bezier(0.22,0.8,0.24,1)'

// Up to this difference two devices are the same one in another size.
const SAME_SHAPE = 0.03

// Longer words above them make the phones of the next page a little smaller.
// The old and the new phones go there together, so somebody sees only one.
export function glideDevices(picture: HTMLElement, livePage: HTMLElement) {
  const oldDevices = listShownDevices(picture)
  const newDevices = listShownDevices(livePage)

  if (oldDevices.length != newDevices.length) {
    return
  }

  for (const [order, newDevice] of newDevices.entries()) {
    const oldDevice = oldDevices[order]

    if (oldDevice != null) {
      glideTogether(oldDevice, newDevice)
    }
  }
}

function glideTogether(oldDevice: HTMLElement, newDevice: HTMLElement) {
  const oldPlace = oldDevice.getBoundingClientRect()
  const newPlace = newDevice.getBoundingClientRect()
  const oldShape = oldPlace.width / oldPlace.height
  const newShape = newPlace.width / newPlace.height

  if (Math.abs(oldShape - newShape) > SAME_SHAPE) {
    return
  }

  const timing = { duration: MOVE_TIME, easing: MOVE }

  oldDevice.animate(
    { transform: ['none', writeMove(oldDevice, oldPlace, newPlace)] },
    { ...timing, fill: 'forwards' },
  )
  newDevice.animate(
    { transform: [writeMove(newDevice, newPlace, oldPlace), 'none'] },
    timing,
  )
}

// What brings a device from its own place to another one. It may stand in a
// part of the page that is drawn smaller.
function writeMove(device: HTMLElement, ownPlace: DOMRect, target: DOMRect) {
  const pageScale = ownPlace.width / Math.max(1, device.offsetWidth)
  const moveX = target.x + target.width / 2 - ownPlace.x - ownPlace.width / 2
  const moveY = target.y + target.height / 2 - ownPlace.y - ownPlace.height / 2
  const times = target.width / ownPlace.width

  return `translate(${moveX / pageScale}px,${moveY / pageScale}px) scale(${times})`
}
