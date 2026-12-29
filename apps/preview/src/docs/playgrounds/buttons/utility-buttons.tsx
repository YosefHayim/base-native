import { UtilityButton } from 'touchmade/utility-buttons'

import copy from '@/copy/utility-buttons.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const utilityButtonsPlayground = createPlayground({
  control: UtilityButton,
  apiRows: copy.api,
  importsByPath: { 'touchmade/utility-buttons': { UtilityButton } },
  start: <UtilityButton action="copy" label={copy.copy} />,
})
