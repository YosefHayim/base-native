import { Button } from 'base-native/button'

import en from '@/en.json'

import { createPlayground } from '../playground-section/playground'

export const buttonPlayground = createPlayground({
  control: Button,
  apiRows: en.buttonApi,
  importsByPath: { 'base-native/button': { Button } },
  start: <Button label={en.dialogSave} />,
})
