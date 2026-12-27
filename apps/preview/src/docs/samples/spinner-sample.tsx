import { Spinner } from 'touchmade/spinner'

import copy from '@/copy/spinner.json'

export function SpinnerSample() {
  return <Spinner entrance="none" label={copy.loadingLabel} />
}
