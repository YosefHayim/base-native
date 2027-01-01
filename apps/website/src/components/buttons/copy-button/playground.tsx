import { CopyButton } from 'touchmade/copy-button'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const copyButtonPlayground = createPlayground({
  control: CopyButton,
  apiRows: copy.api,
  importsByPath: { 'touchmade/copy-button': { CopyButton } },
  start: <CopyButton label={copy.offLabel} text={copy.link} />,
})
