import { UtilityButton } from 'base-native/utility-buttons'

import copy from '@/copy/utility-buttons.json'

import { createPlayground } from '../playground-section/playground'

export const utilityButtonsPlayground = createPlayground({
  control: UtilityButton,
  apiRows: copy.api,
  importsByPath: { 'base-native/utility-buttons': { UtilityButton } },
  start: <UtilityButton action="copy" label={copy.copy} />,
})
