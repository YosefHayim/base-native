import { Button } from 'base-native/button'

import copy from '@/copy/button.json'
import en from '@/en.json'

import { createPlayground } from '../playground-section/playground'

export const buttonPlayground = createPlayground({
  control: Button,
  apiRows: [...en.buttonApi, ...copy.api],
  importsByPath: { 'base-native/button': { Button } },
  start: <Button count={0} label={en.dialogSave} />,
  kinds: { count: { type: 'number', least: 0, most: 120, step: 1 } },
})
