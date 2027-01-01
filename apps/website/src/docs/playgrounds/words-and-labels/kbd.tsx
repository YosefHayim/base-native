import { Kbd, KbdGroup } from 'touchmade/kbd'

import copy from '@/copy/kbd.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const kbdPlayground = createPlayground({
  control: Kbd,
  apiRows: copy.api,
  importsByPath: { 'touchmade/kbd': { Kbd, KbdGroup } },
  start: (
    <KbdGroup>
      <Kbd>{copy.modifier}</Kbd>
      <Kbd>{copy.letter}</Kbd>
    </KbdGroup>
  ),
})
