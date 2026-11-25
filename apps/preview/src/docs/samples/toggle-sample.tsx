import { Toggle } from 'base-native/toggle'

import copy from '@/copy/toggle.json'

export function ToggleSample() {
  return <Toggle entrance="none">{copy.controlledLabel}</Toggle>
}
