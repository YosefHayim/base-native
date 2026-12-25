import { Toggle } from 'base-native/toggle'

import copy from '@/copy/toggle.json'

export function ToggleSample() {
  return (
    <Toggle defaultPressed entrance="none" variant="outline">
      {copy.controlledLabel}
    </Toggle>
  )
}
