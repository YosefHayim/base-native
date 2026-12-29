import type { ViewInstance } from 'react-native'
import type { MeasuredPlaces, PicturePlace } from './flying-picture-way'

interface PictureViews {
  picture: ViewInstance
  screen: ViewInstance
  room: ViewInstance
}

interface PageElement {
  offsetLeft: number
  offsetTop: number
  offsetWidth: number
  offsetHeight: number
  offsetParent: unknown
  getBoundingClientRect: () => PicturePlace
}

function isPageElement(view: unknown): view is PageElement {
  return typeof view == 'object' && view != null && 'offsetParent' in view
}

function readSeen(element: PageElement): PicturePlace {
  const { left, top, width, height } = element.getBoundingClientRect()

  return { left, top, width, height }
}

// The offsets of a browser leave out how far a screen has moved so far.
function readAtRest(
  screen: PageElement,
  room: PageElement,
): PicturePlace | null {
  let left = 0
  let top = 0
  let element: unknown = screen

  while (element != room) {
    if (isPageElement(element) == false) {
      return null
    }

    left += element.offsetLeft
    top += element.offsetTop
    element = element.offsetParent
  }

  return { left, top, width: screen.offsetWidth, height: screen.offsetHeight }
}

// A browser answers at once, so nobody sees the picture twice.
export function measurePlaces(
  { picture, screen, room }: PictureViews,
  onMeasured: (places: MeasuredPlaces | null) => void,
) {
  if (
    isPageElement(picture) == false ||
    isPageElement(screen) == false ||
    isPageElement(room) == false
  ) {
    onMeasured(null)
    return
  }

  const screenAtRest = readAtRest(screen, room)

  if (screenAtRest == null) {
    onMeasured(null)
    return
  }

  onMeasured({
    picture: readSeen(picture),
    screen: readSeen(screen),
    room: readSeen(room),
    screenAtRest,
    roomSize: { width: room.offsetWidth, height: room.offsetHeight },
  })
}
