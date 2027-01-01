import { Peek } from 'touchmade/peek'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const largeWords = { fontSize: 38 }

export const peekPlayground = createPlayground({
  control: Peek,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/peek': { Peek },
  },
  start: (
    <Peek
      label={copy.showcaseBalanceLabel}
      open={false}
      textStyle={largeWords}
      onOpenChange={changesSetting('open')}
    >
      {copy.playgroundWords}
    </Peek>
  ),
  kinds: { children: { type: 'words' } },
  leavesOut: ['defaultOpen'],
})
