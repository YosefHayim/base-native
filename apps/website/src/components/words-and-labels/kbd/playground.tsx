import { Kbd, KbdGroup } from 'touchmade/kbd'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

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
