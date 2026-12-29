import { CopyButton } from 'touchmade/copy-button'

import copy from '@/copy/copy-button.json'

export function CopyButtonCardPicture() {
  return <CopyButton entrance="none" label={copy.offLabel} text={copy.link} />
}
