import { Spinner } from 'touchmade/spinner'

import copy from '@/copy/spinner.json'

export function SpinnerCardPicture() {
  return <Spinner entrance="none" label={copy.loadingLabel} />
}
