import { CopyButton } from 'base-native/copy-button'

import copy from '@/copy/copy-button.json'

export function CopyButtonSample() {
  return <CopyButton entrance="none" label={copy.offLabel} text={copy.link} />
}
