import { Kbd, KbdGroup } from 'base-native/kbd'

import copy from '@/copy/kbd.json'

export function KbdPreview() {
  return (
    <KbdGroup>
      <Kbd>{copy.modifier}</Kbd>
      <Kbd>{copy.letter}</Kbd>
    </KbdGroup>
  )
}
