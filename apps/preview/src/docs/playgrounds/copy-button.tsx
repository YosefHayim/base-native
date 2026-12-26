import { CopyButton } from 'base-native/copy-button'

import copy from '@/copy/copy-button.json'

import { createPlayground } from '../playground-section/playground'

export const copyButtonPlayground = createPlayground({
  control: CopyButton,
  apiRows: copy.api,
  importsByPath: { 'base-native/copy-button': { CopyButton } },
  start: <CopyButton label={copy.offLabel} text={copy.link} />,
})
