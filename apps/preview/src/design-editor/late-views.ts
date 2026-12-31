import { lazy } from 'react'

// Each of these is a whole page of controls with a large script. The page opens
// with the phone, so the script comes when somebody opens the tab.
export const LateSettingsBoard = lazy(async function loadBoard() {
  const { SettingsBoard } = await import('./settings-board')

  return { default: SettingsBoard }
})

export const LateSettingsWall = lazy(async function loadWall() {
  const { SettingsWall } = await import('./settings-wall')

  return { default: SettingsWall }
})

export const LateCodeView = lazy(async function loadCode() {
  const { CodeView } = await import('./code-view')

  return { default: CodeView }
})

// These three show the real components, whose script comes with the phone.
export const LateComponentTray = lazy(async function loadComponents() {
  const { ComponentTray } = await import('@/app-kit/part-tray')

  return { default: ComponentTray }
})

export const LateScreenTray = lazy(async function loadScreens() {
  const { ScreenTray } = await import('@/app-kit/part-tray')

  return { default: ScreenTray }
})

export const LatePickedShelf = lazy(async function loadShelf() {
  const { PickedShelf } = await import('@/app-kit/picked-shelf')

  return { default: PickedShelf }
})
