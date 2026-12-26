import { Label } from 'base-native/label'
import { Textarea } from 'base-native/textarea'

import copy from '@/copy/label.json'

import { createPlayground } from '../playground-section/playground'

export const labelPlayground = createPlayground({
  control: Label,
  apiRows: copy.api,
  importsByPath: {
    'base-native/label': { Label },
    'base-native/textarea': { Textarea },
  },
  start: (
    <>
      <Label>{copy.playgroundWords}</Label>
      <Textarea placeholder={copy.playgroundPlaceholder} />
    </>
  ),
  kinds: { children: { type: 'words' } },
  leavesOut: ['htmlFor'],
})
