import { fileIcons, mediaIcons, peopleIcons } from './icon-drawings-content'
import {
  actionIcons,
  navigationIcons,
  stateIcons,
} from './icon-drawings-interface'
import { moneyIcons, placeIcons, worldIcons } from './icon-drawings-world'
import type { IconShape } from './icon-shapes'

const drawings = {
  ...navigationIcons,
  ...actionIcons,
  ...stateIcons,
  ...peopleIcons,
  ...placeIcons,
  ...moneyIcons,
  ...mediaIcons,
  ...fileIcons,
  ...worldIcons,
}

const drawingGroups = [
  { name: 'navigation', icons: navigationIcons },
  { name: 'actions', icons: actionIcons },
  { name: 'state', icons: stateIcons },
  { name: 'people', icons: peopleIcons },
  { name: 'places', icons: placeIcons },
  { name: 'money', icons: moneyIcons },
  { name: 'media', icons: mediaIcons },
  { name: 'files', icons: fileIcons },
  { name: 'world', icons: worldIcons },
] as const

export type IconName = keyof typeof drawings

export interface IconGroup {
  iconNames: readonly IconName[]
  name: (typeof drawingGroups)[number]['name']
}

export interface IconDefinition {
  shapes: readonly IconShape[]
  strokeWidth: number
  turnsInRightToLeft: boolean
  viewBox: string
}

const ICON_VIEW_BOX = '0 0 24 24'
const ICON_STROKE_WIDTH = 1.5

// These point the way people read. A name with left or right in it stays put,
// because the app already chose that side.
const iconsThatFollowReading: readonly IconName[] = [
  'external-link',
  'list',
  'log-in',
  'log-out',
  'redo',
  'send',
  'undo',
]

export function readIconDefinition(name: IconName): IconDefinition {
  if (isIconName(name) == false) {
    throw new Error(`icon name is unknown: ${String(name)}`)
  }

  return {
    shapes: drawings[name],
    strokeWidth: ICON_STROKE_WIDTH,
    turnsInRightToLeft: iconsThatFollowReading.includes(name),
    viewBox: ICON_VIEW_BOX,
  }
}

export function listIconNames(): readonly IconName[] {
  return Object.keys(drawings).filter(isIconName)
}

export function listIconGroups(): readonly IconGroup[] {
  return drawingGroups.map(function nameTheIcons(group) {
    const iconNames = Object.keys(group.icons).filter(isIconName)

    return { iconNames, name: group.name }
  })
}

function isIconName(name: string): name is IconName {
  return Object.hasOwn(drawings, name)
}
