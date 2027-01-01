import { Spinner } from 'touchmade/spinner'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const spinnerPlayground = createPlayground({
  control: Spinner,
  apiRows: copy.api,
  importsByPath: { 'touchmade/spinner': { Spinner } },
  start: <Spinner label={copy.loadingLabel} />,
  kinds: { label: { type: 'words' } },
})
