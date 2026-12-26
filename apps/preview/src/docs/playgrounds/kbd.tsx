import { Kbd, KbdGroup } from 'base-native/kbd'

import copy from '@/copy/kbd.json'

import { createPlayground } from '../playground-section/playground'

export const kbdPlayground = createPlayground({
  control: Kbd,
  apiRows: copy.api,
  importsByPath: { 'base-native/kbd': { Kbd, KbdGroup } },
  start: (
    <KbdGroup>
      <Kbd>{copy.modifier}</Kbd>
      <Kbd>{copy.letter}</Kbd>
    </KbdGroup>
  ),
})
