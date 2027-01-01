import { Spinner } from 'touchmade/spinner'

import copy from './words.json'

export function SpinnerCardPicture() {
  return <Spinner entrance="none" label={copy.loadingLabel} />
}
