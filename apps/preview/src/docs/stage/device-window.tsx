import type { ReactNode } from 'react'

import type { Playground } from '../playground-section/playground'
import type { StageState } from './stage-state'

export interface DeviceWindowProps {
  title: string
  playground: Playground | null
  stageState: StageState
}

export interface DevicePieceProps {
  showcase: ReactNode
  playground: Playground | null
}

// The app on a phone is a device already, so its stage draws no other one.
export function DeviceWindow(_props: DeviceWindowProps) {
  return null
}

export function DevicePiece(_props: DevicePieceProps) {
  return null
}
