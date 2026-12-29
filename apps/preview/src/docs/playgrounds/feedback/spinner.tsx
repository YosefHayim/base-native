import { Spinner } from 'touchmade/spinner'

import copy from '@/copy/spinner.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const spinnerPlayground = createPlayground({
  control: Spinner,
  apiRows: copy.api,
  importsByPath: { 'touchmade/spinner': { Spinner } },
  start: <Spinner label={copy.loadingLabel} />,
  kinds: { label: { type: 'words' } },
})
