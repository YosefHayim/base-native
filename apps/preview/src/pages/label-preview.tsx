import { Label } from 'base-native/label'

import copy from '@/copy/label.json'

export function LabelPreview() {
  return <Label htmlFor={copy.controlId}>{copy.words}</Label>
}
