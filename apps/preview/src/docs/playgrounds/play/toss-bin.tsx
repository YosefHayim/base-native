import { TossBin } from 'touchmade/toss-bin'

import copy from '@/copy/toss-bin.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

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
