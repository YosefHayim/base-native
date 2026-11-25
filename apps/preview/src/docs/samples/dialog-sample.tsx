import { Button } from 'base-native/button'

import copy from '@/copy/dialog.json'

export function DialogSample() {
  return <Button entrance="none" label={copy.open} variant="primary" />
}
