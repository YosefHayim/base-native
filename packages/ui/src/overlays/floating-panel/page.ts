import type { PanelKeys, SidewaysStep } from '../panel-keys'

export interface WindowPoint {
  left: number
  top: number
}

interface PressedPlace {
  pageX: number
  pageY: number
}

export interface KeyboardPanel {
  panel: unknown
  // Gets the focus back when the panel closes.
  opener: unknown
  // Keeps the focus while the person types. The panel then only marks a row.
  field: unknown
  keys: PanelKeys | undefined
  isRightToLeft: boolean
  onClose: () => void
  onMark: (rowId: string | null) => void
  // In a menubar the keys sideways open the next menu.
  hasNeighbours: boolean
  onSideways: (step: SidewaysStep) => void
}

export interface MenuButton {
  button: unknown
  // False around a child that does something of its own on Enter.
  opensByEnter: boolean
  onOpen: (point: WindowPoint) => void
}

export interface TriggerBar {
  bar: unknown
  // One Tab reaches a whole menubar. Plain buttons are each reached by Tab.
  triggerRole: 'menuitem' | 'button'
  isRightToLeft: boolean
}

// A phone has no keyboard to follow. Its screen reader moves on its own.
export function followPanelKeys(_panel: KeyboardPanel): () => void {
  return stopNothing
}

export function followTriggerKeys(_triggerBar: TriggerBar): () => void {
  return stopNothing
}

// On a phone only a keyboard or a screen reader moves the focus to a view.
export function isFocusFromTab(): boolean {
  return true
}

// A long press opens the menu there.
export function followContextMenu(_menuButton: MenuButton): () => void {
  return stopNothing
}

export function followPressOutside(
  _panelAndButton: readonly [panel: unknown, button: unknown],
  _onPressOutside: () => void,
): () => void {
  return stopNothing
}

export function silenceWindow(_layer: unknown) {
  return
}

// A phone draws the layer where it stands, above what comes before it.
export function raiseLayer(_layer: unknown) {
  return
}

export function nameRole(_element: unknown, _role: string) {
  return
}

export function describeButton(_button: unknown, _hint: unknown) {
  return
}

export function readWindowPoint({ pageX, pageY }: PressedPlace): WindowPoint {
  return { left: pageX, top: pageY }
}

function stopNothing() {
  return
}
