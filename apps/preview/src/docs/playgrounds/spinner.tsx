import { Spinner } from 'base-native/spinner'

import copy from '@/copy/spinner.json'

import { createPlayground } from '../playground-section/playground'

export const spinnerPlayground = createPlayground({
  control: Spinner,
  apiRows: copy.api,
  importsByPath: { 'base-native/spinner': { Spinner } },
  start: <Spinner label={copy.loadingLabel} />,
  kinds: { label: { type: 'words' } },
})
