import { SectionList } from 'touchmade/section-list'

import copy from '@/copy/section-list.json'

import {
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

const stageSize = { width: 300, height: 280 }

export const sectionListPlayground = createPlayground({
  control: SectionList,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/section-list': { SectionList },
  },
  start: (
    <SectionList
      indexLetters={['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']}
      refreshing={false}
      rowHeight={56}
      sections={[
        {
          id: 'a',
          title: 'A',
          rows: [
            { id: 'amara', title: 'Amara Okafor', description: 'Alto' },
            { id: 'anton', title: 'Anton Weiss', description: 'Bass' },
            { id: 'aron', title: 'Aron Feld', description: 'Tenor' },
          ],
        },
        {
          id: 'c',
          title: 'C',
          rows: [
            { id: 'carla', title: 'Carla Neri', description: 'Alto' },
            { id: 'cem', title: 'Cem Aydin', description: 'Tenor' },
            { id: 'clara', title: 'Clara Voss', description: 'Soprano' },
          ],
        },
        {
          id: 'h',
          title: 'H',
          rows: [
            { id: 'hana', title: 'Hana Sato', description: 'Soprano' },
            { id: 'henrik', title: 'Henrik Dahl', description: 'Tenor' },
          ],
        },
      ]}
      style={stageSize}
      onRefresh={changesSettingTo('refreshing', true, 'handleRefresh')}
    />
  ),
  leavesOut: [
    'header',
    'footer',
    'empty',
    'ref',
    'onLayout',
    'onContentSizeChange',
  ],
  kinds: {
    rowHeight: { type: 'number', least: 40, most: 88, step: 4 },
  },
})
