import { Alert, AlertDescription, AlertTitle } from 'base-native/alert'

import copy from '@/copy/alert.json'

import { createPlayground } from '../playground-section/playground'

export const alertPlayground = createPlayground({
  control: Alert,
  apiRows: copy.api,
  importsByPath: {
    'base-native/alert': { Alert, AlertDescription, AlertTitle },
  },
  start: (
    <Alert
      confirmLabel={copy.confirm}
      closeLabel={copy.dismiss}
      layout="floating"
    >
      <AlertTitle>{copy.bannerTitle}</AlertTitle>
      <AlertDescription>{copy.bannerMessage}</AlertDescription>
    </Alert>
  ),
})
