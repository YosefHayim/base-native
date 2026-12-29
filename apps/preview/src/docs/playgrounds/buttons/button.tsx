import { Button } from 'touchmade/button'

import copy from '@/copy/button.json'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'

export const buttonPlayground = createPlayground({
  control: Button,
  apiRows: copy.api,
  importsByPath: { 'touchmade/button': { Button } },
  start: <Button label={en.dialogSave} />,
  leavesOut: ['movement'],
})
