import { Card, CardDescription, CardHeader, CardTitle } from 'touchmade/card'
import { Shredder } from 'touchmade/shredder'

import copy from '@/copy/shredder.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const stageWidth = { width: 300, maxWidth: '100%' } as const

export const shredderPlayground = createPlayground({
  control: Shredder,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/card': { Card, CardDescription, CardHeader, CardTitle },
    'touchmade/shredder': { Shredder },
  },
  start: (
    <Shredder
      label={copy.playLabel}
      shredded={false}
      style={stageWidth}
      onShreddedChange={changesSetting('shredded')}
    >
      <Card>
        <CardHeader>
          <CardTitle>{copy.sample.title}</CardTitle>
          <CardDescription>{copy.sample.text}</CardDescription>
        </CardHeader>
      </Card>
    </Shredder>
  ),
  leavesOut: ['defaultShredded'],
})
