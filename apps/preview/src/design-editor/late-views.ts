import type { ComponentType } from 'react'

import { createLateParts } from '@/docs/window/late-parts'

// Together these show most components of the kit. The page opens with the phone,
// so their scripts don't hold it up.
export const lateViews = {
  board: createLateView(async function loadBoard() {
    const { SettingsBoard } = await import('./settings-board')

    return SettingsBoard
  }),

  wall: createLateView(async function loadWall() {
    const { SettingsWall } = await import('./settings-wall')

    return SettingsWall
  }),

  code: createLateView(async function loadCode() {
    const { CodeView } = await import('./code-view')

    return CodeView
  }),

  componentTray: createLateView(async function loadComponents() {
    const { ComponentTray } = await import('@/app-kit/part-tray')

    return ComponentTray
  }),

  screenTray: createLateView(async function loadScreens() {
    const { ScreenTray } = await import('@/app-kit/part-tray')

    return ScreenTray
  }),

  pickedShelf: createLateView(async function loadShelf() {
    const { PickedShelf } = await import('@/app-kit/picked-shelf')

    return PickedShelf
  }),

  // Every flag of the world is one large script.
  flag: createLateView(async function loadFlags() {
    const { Flag } = await import('touchmade/flag')

    return Flag
  }),
}

// Most of them stand behind a tab that nobody has opened yet. The page asks for
// them once it rests, so that a tab usually opens at once.
export function loadOtherTabs() {
  for (const lateView of Object.values(lateViews)) {
    lateView.loadAhead('view')
  }
}

function createLateView<Props extends object>(
  loadView: () => Promise<ComponentType<Props>>,
) {
  return createLateParts<'view', Props>(loadView)
}
