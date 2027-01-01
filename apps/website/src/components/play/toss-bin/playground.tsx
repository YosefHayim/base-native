import { TossBin } from 'touchmade/toss-bin'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const binWidth = { width: 300, maxWidth: '100%' } as const

export const tossBinPlayground = createPlayground({
  control: TossBin,
  apiRows: copy.api,
  importsByPath: { 'touchmade/toss-bin': { TossBin } },
  start: (
    <TossBin
      onTossedIdsChange={changesSetting('tossedIds')}
      style={binWidth}
      things={copy.showcase.things}
      tossedIds={['gym']}
    />
  ),
  leavesOut: ['defaultTossedIds', 'renderThing', 'words'],
})
