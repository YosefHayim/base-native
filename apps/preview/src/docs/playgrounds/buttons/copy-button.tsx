import { CopyButton } from 'touchmade/copy-button'

import copy from '@/copy/copy-button.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const copyButtonPlayground = createPlayground({
  control: CopyButton,
  apiRows: copy.api,
  importsByPath: { 'touchmade/copy-button': { CopyButton } },
  start: <CopyButton label={copy.offLabel} text={copy.link} />,
})
