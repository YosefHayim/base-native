import { keepBetween } from '../../device/keep-between'
import {
  type GrowingPose,
  mix,
  readFade,
  readGrowingFrame,
  type ShapeFrame,
} from '../../motion/growing-shape'
import {
  type MarkerStrength,
  moveSpring,
} from '../../motion/moving-marker-shape'
import type { PanelAlign, PanelSize } from '../../overlays/floating-panel/rules'
import { WINDOW_MARGIN } from '../../overlays/floating-panel/rules'

interface MorphPlace {
  button: ShapeFrame
  panel: PanelSize
  // On a phone the part of the window that the keyboard leaves free.
  window: PanelSize
  align: PanelAlign
  isRightToLeft: boolean
}

interface MorphMove {
  pose: GrowingPose
  goal: number
  strength: MarkerStrength
  seconds: number
}

interface MorphChange {
  from: ShapeFrame
  to: ShapeFrame
  pose: GrowingPose
  radiusFrom: number
  radiusTo: number
}

interface TitleChange {
  label: ShapeFrame
  title: ShapeFrame
  pose: GrowingPose
}

// It lies over the button and hangs down from its upper edge. Where the window
// ends below, it stands on the button's lower edge and grows up instead.
export function placeMorph({
  button,
  panel,
  window,
  align,
  isRightToLeft,
}: MorphPlace): ShapeFrame {
  const fitsBelow = button.top + panel.height <= window.height - WINDOW_MARGIN
  const topFromBelow = button.top + button.height - panel.height
  let top = button.top

  if (fitsBelow == false) {
    top = topFromBelow
  }

  return {
    left: keepInside(
      alignAcross({ button, panel, window, align, isRightToLeft }),
      panel.width,
      window.width,
    ),
    top: keepInside(top, panel.height, window.height),
    width: panel.width,
    height: panel.height,
  }
}

function alignAcross({
  button,
  panel,
  align,
  isRightToLeft,
}: MorphPlace): number {
  if (align == 'center') {
    return button.left + (button.width - panel.width) / 2
  }

  const isAtRightEdge = (align == 'end') != isRightToLeft

  if (isAtRightEdge) {
    return button.left + button.width - panel.width
  }

  return button.left
}

function keepInside(start: number, size: number, room: number): number {
  // A panel too large for the window keeps its start in sight.
  const last = Math.max(room - WINDOW_MARGIN - size, WINDOW_MARGIN)

  return keepBetween(start, WINDOW_MARGIN, last)
}

export function moveMorph({
  pose,
  goal,
  strength,
  seconds,
}: MorphMove): GrowingPose {
  const { across, down } = pickMorphPull(goal, strength)

  return {
    across: moveSpring({ spring: pose.across, goal, ...across, seconds }),
    down: moveSpring({ spring: pose.down, goal, ...down, seconds }),
  }
}

// Open, it swings a little past its size. On the way back it must not, or the
// button would cut into its own words.
function pickMorphPull(goal: number, strength: MarkerStrength) {
  if (goal == 0) {
    return {
      across: { stiffness: 420, damping: 1 },
      down: { stiffness: 640, damping: 1 },
    }
  }

  if (strength == 'classic') {
    return {
      across: { stiffness: 420, damping: 1 },
      down: { stiffness: 420, damping: 1 },
    }
  }

  return {
    across: { stiffness: 460, damping: 0.72 },
    down: { stiffness: 260, damping: 0.8 },
  }
}

export function readMorphPicture({
  from,
  to,
  pose,
  radiusFrom,
  radiusTo,
}: MorphChange) {
  const plate = readGrowingFrame({ from, to, pose })
  const opened = Math.min(Math.max(pose.across.at, 0), 1)
  const radius = mix(radiusFrom, radiusTo, opened)

  return {
    plate,
    radius: Math.min(radius, plate.height / 2, plate.width / 2),
    // The color of the button gives way to the color of the panel.
    buttonShare: 1 - readFade({ share: opened, startsAt: 0.05, endsAt: 0.6 }),
    faceShare: 1 - readFade({ share: opened, startsAt: 0, endsAt: 0.3 }),
    contentShare: readFade({
      share: pose.down.at,
      startsAt: 0.3,
      endsAt: 0.9,
    }),
    openShare: opened,
  }
}

// The words of the button walk to the place of the title and grow on the way.
export function readTitlePicture({ label, title, pose }: TitleChange) {
  const across = Math.min(Math.max(pose.across.at, 0), 1)
  const down = Math.min(Math.max(pose.down.at, 0), 1)
  const smallScale = label.height / Math.max(title.height, 1)

  return {
    left: mix(label.left, title.left, across),
    top: mix(label.top, title.top, down),
    scale: mix(smallScale, 1, across),
  }
}

// Only the same words in one line can walk. Others would jump on the way.
export function canTitleTravel(label: ShapeFrame, title: ShapeFrame): boolean {
  if (label.height == 0 || title.height == 0 || label.width == 0) {
    return false
  }

  const labelShape = label.width / label.height
  const titleShape = title.width / title.height

  return Math.abs(titleShape / labelShape - 1) < 0.12
}
