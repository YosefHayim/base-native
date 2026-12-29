import type { ReactNode } from 'react'

import type { Playground } from '@/docs/playground-section/playground'
import type { StageState } from './stage-state'

export interface DeviceWindowProps {
  title: string
  showcase: ReactNode
  playground: Playground | null
  stageState: StageState
}

export type DevicePieceProps = Pick<
  DeviceWindowProps,
  'showcase' | 'playground'
>

// The app on a phone is a device already, so its stage draws no other one.
export function DeviceWindow(_props: DeviceWindowProps) {
  return null
}

export function DevicePiece(_props: DevicePieceProps) {
  return null
}
