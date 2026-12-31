export interface PhotoGridPhoto {
  id: string
  // What a screen reader says, such as Boats at noon.
  label: string
  // The words of the header above it. Photos that follow each other with the
  // same words stand under one header.
  day?: string
  address?: string
}

export interface PlacedPhoto<Photo extends PhotoGridPhoto> {
  photo: Photo
  index: number
  left: number
  top: number
}

export interface PlacedDay {
  id: string
  words: string
  top: number
  photoIds: string[]
}

export interface GridLayout<Photo extends PhotoGridPhoto> {
  columns: number
  side: number
  photos: PlacedPhoto<Photo>[]
  days: PlacedDay[]
  height: number
}

interface GridQuestion<Photo extends PhotoGridPhoto> {
  photos: readonly Photo[]
  columns: number
  width: number
}

interface ScrollWindow {
  top: number
  bottom: number
}

export const PHOTO_GAP = 2
export const DAY_HEIGHT = 44

export function placePhotos<Photo extends PhotoGridPhoto>({
  photos,
  columns,
  width,
}: GridQuestion<Photo>): GridLayout<Photo> {
  const wholeSide = (width - PHOTO_GAP * (columns - 1)) / columns
  // Half pixels are sharp on every phone, thirds blur the edges.
  const side = Math.floor(wholeSide * 2) / 2
  const step = side + PHOTO_GAP
  const placedPhotos: PlacedPhoto<Photo>[] = []
  const days: PlacedDay[] = []
  let column = 0
  let top = 0
  let day: PlacedDay | undefined

  for (const [index, photo] of photos.entries()) {
    const startsDay = photo.day != null && photo.day != day?.words

    if (column == columns || (startsDay && column > 0)) {
      column = 0
      top += step
    }

    if (startsDay) {
      day = { id: photo.id, words: photo.day ?? '', top, photoIds: [] }
      days.push(day)
      top += DAY_HEIGHT
    }

    day?.photoIds.push(photo.id)
    placedPhotos.push({ photo, index, left: column * step, top })
    column += 1
  }

  let height = 0

  if (placedPhotos.length > 0) {
    height = top + side
  }

  return { columns, side, photos: placedPhotos, days, height }
}

// Of thousands of photos only these are drawn.
export function listPhotosInWindow<Photo extends PhotoGridPhoto>(
  layout: GridLayout<Photo>,
  window: ScrollWindow,
) {
  return layout.photos.filter(function isInWindow({ top }) {
    return top + layout.side >= window.top && top <= window.bottom
  })
}

export function listDaysInWindow(
  days: readonly PlacedDay[],
  window: ScrollWindow,
) {
  return days.filter(function isInWindow({ top }) {
    return top + DAY_HEIGHT >= window.top && top <= window.bottom
  })
}

// The day at the top of the window, once its own header has scrolled away.
export function findDayAt(days: readonly PlacedDay[], scrolledBy: number) {
  return days.findLast(function hasLeftItsHeader({ top }) {
    return top + DAY_HEIGHT / 2 < scrolledBy
  })
}

export function findNearestPhoto<Photo extends PhotoGridPhoto>(
  layout: GridLayout<Photo>,
  place: { x: number; y: number },
) {
  let nearest: PlacedPhoto<Photo> | undefined
  let shortestDistance = Number.POSITIVE_INFINITY

  for (const placed of layout.photos) {
    const across = placed.left + layout.side / 2 - place.x
    const down = placed.top + layout.side / 2 - place.y
    const distance = Math.hypot(across, down)

    if (distance < shortestDistance) {
      shortestDistance = distance
      nearest = placed
    }
  }

  return nearest
}

// Up and down keep the column where they can, also into another day.
export function walkPhotos<Photo extends PhotoGridPhoto>(
  layout: GridLayout<Photo>,
  fromIndex: number,
  key: string,
): number {
  const lastIndex = layout.photos.length - 1
  const from = layout.photos[fromIndex]

  if (from == null) {
    return 0
  }

  switch (key) {
    case 'ArrowLeft':
      return Math.max(fromIndex - 1, 0)

    case 'ArrowRight':
      return Math.min(fromIndex + 1, lastIndex)

    case 'ArrowUp': {
      const above = layout.photos.findLast(function isAbove(placed) {
        return placed.top < from.top && placed.left <= from.left + 1
      })

      return above?.index ?? fromIndex
    }

    case 'ArrowDown':
      return findIndexBelow(layout, from)

    default:
      return fromIndex
  }
}

function findIndexBelow<Photo extends PhotoGridPhoto>(
  layout: GridLayout<Photo>,
  from: PlacedPhoto<Photo>,
) {
  const nextRowStart = layout.photos.find(function isBelow(placed) {
    return placed.top > from.top
  })

  if (nextRowStart == null) {
    return from.index
  }

  const below = layout.photos.findLast(function isInNextRow(placed) {
    return placed.top == nextRowStart.top && placed.left <= from.left + 1
  })

  return below?.index ?? from.index
}
