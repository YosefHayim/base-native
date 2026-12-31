import type { CSSProperties } from 'react'
import { useWindowDimensions } from 'react-native'

import type { BenchBoxProps } from './bench-box'

// React Native styles have no sticky position and no height of the window, so
// the web versions are plain divs.

// The stage and the choices side by side, both whole in the window.
export function WideBench({ children }: BenchBoxProps) {
  return <div style={wideBench}>{children}</div>
}

// On a phone the stage stays at the top while the choices move below it.
export function StickyStage({ children }: BenchBoxProps) {
  const { height } = useWindowDimensions()

  if (height < LOWEST_WINDOW_FOR_BOTH) {
    return <div style={rollingStage}>{children}</div>
  }

  return <div style={stickyStage}>{children}</div>
}

// Right under the stage, so another part of the choices is always one press away.
export function StickyTabs({ children }: BenchBoxProps) {
  const { height } = useWindowDimensions()

  if (height < LOWEST_WINDOW_FOR_BOTH) {
    return <div style={tabsAtTop}>{children}</div>
  }

  return <div style={stickyTabs}>{children}</div>
}

// A phone on its side. A stage that stays would leave no room for the choices.
const LOWEST_WINDOW_FOR_BOTH = 520

const STAGE_HEIGHT_ON_PHONE = 'clamp(300px, 47vh, 480px)'

const stickyTabs: CSSProperties = {
  position: 'sticky',
  top: STAGE_HEIGHT_ON_PHONE,
  zIndex: 1,
}

const tabsAtTop: CSSProperties = {
  ...stickyTabs,
  top: 0,
}

const wideBench: CSSProperties = {
  display: 'flex',
  gap: 16,
  width: '100%',
  height: 'clamp(600px, 100vh - 196px, 940px)',
}

const stickyStage: CSSProperties = {
  position: 'sticky',
  top: 0,
  zIndex: 2,
  height: STAGE_HEIGHT_ON_PHONE,
}

const rollingStage: CSSProperties = {
  height: STAGE_HEIGHT_ON_PHONE,
}
