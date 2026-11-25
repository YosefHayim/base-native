import { Label } from 'base-native/label'

import copy from '@/copy/label.json'

export function LabelSample() {
  return (
    <Label entrance="none" htmlFor={copy.controlId}>
      {copy.words}
    </Label>
  )
}
