import { UtilityButton } from 'touchmade/utility-buttons'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const utilityButtonsPlayground = createPlayground({
  control: UtilityButton,
  apiRows: copy.api,
  importsByPath: { 'touchmade/utility-buttons': { UtilityButton } },
  start: <UtilityButton action="copy" />,
})
