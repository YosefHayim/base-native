import type { CSSProperties } from 'react'

import type { BenchBoxProps } from './bench-box'

// React Native styles have no sticky position and no height of the window, so
// the web versions are plain divs.

// The stage and the choices side by side, both whole in the window.
export function WideBench({ children }: BenchBoxProps) {
  return <div style={wideBench}>{children}</div>
}

// On a phone the stage stays at the top while the choices move below it.
export function StickyStage({ children }: BenchBoxProps) {
  return <div style={stickyStage}>{children}</div>
}

// Right under the stage, so another part of the choices is always one press away.
export function StickyTabs({ children }: BenchBoxProps) {
  return <div style={stickyTabs}>{children}</div>
}

const STAGE_HEIGHT_ON_PHONE = 'clamp(300px, 47vh, 480px)'

const stickyTabs: CSSProperties = {
  position: 'sticky',
  top: STAGE_HEIGHT_ON_PHONE,
  zIndex: 1,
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
