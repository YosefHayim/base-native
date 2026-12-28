// Where a component can really be seen. The frames that hold it in the middle
// are often much wider, and have no color of their own.
export function measureDrawnOutline(object: Element): DOMRect {
  const room = object.getBoundingClientRect()
  const seenParts = [...object.querySelectorAll('*')].filter(isSeen)

  let left = room.right
  let top = room.bottom
  let right = room.left
  let bottom = room.top

  for (const part of seenParts) {
    const place = part.getBoundingClientRect()

    left = Math.min(left, place.left)
    top = Math.min(top, place.top)
    right = Math.max(right, place.right)
    bottom = Math.max(bottom, place.bottom)
  }

  if (left >= right || top >= bottom) {
    return room
  }

  // What is scrolled out of sight doesn't count.
  const seenLeft = Math.max(left, room.left)
  const seenRight = Math.min(right, room.right)

  return new DOMRect(seenLeft, top, seenRight - seenLeft, bottom - top)
}

const DRAWN_TAGS = ['svg', 'img', 'canvas', 'video', 'input', 'textarea']
const NO_COLOR = 'rgba(0, 0, 0, 0)'

function isSeen(part: Element) {
  const place = part.getBoundingClientRect()

  if (place.width == 0 || place.height == 0) {
    return false
  }

  const isPartOfDrawing = part.parentElement?.closest('svg') != null

  if (isPartOfDrawing) {
    return false
  }

  if (DRAWN_TAGS.includes(part.tagName.toLowerCase())) {
    return true
  }

  const look = getComputedStyle(part)

  return (
    look.backgroundColor != NO_COLOR ||
    look.backgroundImage != 'none' ||
    Number.parseFloat(look.borderTopWidth) > 0 ||
    hasOwnWords(part)
  )
}

function hasOwnWords(part: Element) {
  return [...part.childNodes].some(function isWords(child) {
    return child.nodeType == Node.TEXT_NODE && child.textContent != ''
  })
}
