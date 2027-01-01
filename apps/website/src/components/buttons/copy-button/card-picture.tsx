import { CopyButton } from 'touchmade/copy-button'

import copy from './words.json'

export function CopyButtonCardPicture() {
  return <CopyButton entrance="none" label={copy.offLabel} text={copy.link} />
}
