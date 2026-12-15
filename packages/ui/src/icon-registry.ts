const ICON_NAMES = [
  'arrow-down',
  'arrow-up',
  'check',
  'chevron-down',
  'chevron-left',
  'chevron-right',
  'chevron-up',
  'close',
  'dot',
  'ellipsis',
  'grip',
  'info',
  'menu',
  'minus',
  'plus',
  'search',
  'warning',
] as const

export type IconName = (typeof ICON_NAMES)[number]

export type IconShape =
  | {
      cx: number
      cy: number
      id: string
      isFilled: boolean
      kind: 'circle'
      r: number
    }
  | {
      d: string
      id: string
      isFilled: boolean
      kind: 'path'
    }

export interface IconDefinition {
  shapes: readonly IconShape[]
  strokeWidth: number
  viewBox: string
}

const ICON_VIEW_BOX = '0 0 24 24'
const ICON_STROKE_WIDTH = 2
const PIP_RADIUS = 1

export function readIconDefinition(name: IconName): IconDefinition {
  const definition = iconDefinitions[name]
  const isMissing = definition == null

  if (isMissing) {
    throw new Error(`icon name is unknown: ${String(name)}`)
  }

  return definition
}

export function listIconNames(): readonly IconName[] {
  return ICON_NAMES
}

function strokePath(d: string): IconShape {
  return { d, id: `path-${d}`, isFilled: false, kind: 'path' }
}

function filledCircle(cx: number, cy: number, r: number): IconShape {
  return {
    cx,
    cy,
    id: `circle-${cx}-${cy}-${r}`,
    isFilled: true,
    kind: 'circle',
    r,
  }
}

function strokeCircle(cx: number, cy: number, r: number): IconShape {
  return {
    cx,
    cy,
    id: `circle-${cx}-${cy}-${r}`,
    isFilled: false,
    kind: 'circle',
    r,
  }
}

const iconDefinitions: Record<IconName, IconDefinition> = {
  'arrow-down': {
    shapes: [strokePath('M12 5v14'), strokePath('m19 12-7 7-7-7')],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  'arrow-up': {
    shapes: [strokePath('M12 19V5'), strokePath('m5 12 7-7 7 7')],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  'chevron-down': {
    shapes: [strokePath('m6 9 6 6 6-6')],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  'chevron-left': {
    shapes: [strokePath('m15 18-6-6 6-6')],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  'chevron-right': {
    shapes: [strokePath('m9 18 6-6-6-6')],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  check: {
    shapes: [strokePath('M20 6 9 17l-5-5')],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  'chevron-up': {
    shapes: [strokePath('m18 15-6-6-6 6')],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  close: {
    shapes: [strokePath('M18 6 6 18'), strokePath('m6 6 12 12')],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  dot: {
    shapes: [filledCircle(12, 12, 4)],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  ellipsis: {
    shapes: [
      filledCircle(5, 12, PIP_RADIUS),
      filledCircle(12, 12, PIP_RADIUS),
      filledCircle(19, 12, PIP_RADIUS),
    ],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  grip: {
    shapes: [
      filledCircle(9, 5, PIP_RADIUS),
      filledCircle(9, 12, PIP_RADIUS),
      filledCircle(9, 19, PIP_RADIUS),
      filledCircle(15, 5, PIP_RADIUS),
      filledCircle(15, 12, PIP_RADIUS),
      filledCircle(15, 19, PIP_RADIUS),
    ],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  info: {
    shapes: [
      strokeCircle(12, 12, 10),
      strokePath('M12 16v-4'),
      strokePath('M12 8h.01'),
    ],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  menu: {
    shapes: [
      strokePath('M4 6h16'),
      strokePath('M4 12h16'),
      strokePath('M4 18h16'),
    ],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  minus: {
    shapes: [strokePath('M5 12h14')],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  plus: {
    shapes: [strokePath('M5 12h14'), strokePath('M12 5v14')],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  search: {
    shapes: [strokeCircle(11, 11, 8), strokePath('m21 21-4.3-4.3')],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
  warning: {
    shapes: [
      strokePath(
        'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3',
      ),
      strokePath('M12 9v4'),
      strokePath('M12 17h.01'),
    ],
    strokeWidth: ICON_STROKE_WIDTH,
    viewBox: ICON_VIEW_BOX,
  },
}
