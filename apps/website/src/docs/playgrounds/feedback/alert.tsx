import { Alert, AlertDescription, AlertTitle } from 'touchmade/alert'

import copy from '@/copy/alert.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const alertPlayground = createPlayground({
  control: Alert,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/alert': { Alert, AlertDescription, AlertTitle },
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
