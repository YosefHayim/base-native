import { Button } from 'touchmade/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from 'touchmade/card'
import { Entrance } from 'touchmade/entrance'

import copy from '@/copy/entrance.json'

import { createPlayground } from '@/docs/playground-section/playground'

const cardWidth = { width: 270, maxWidth: '100%' } as const

export const entrancePlayground = createPlayground({
  control: Entrance,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/card': {
      Card,
      CardContent,
      CardDescription,
      CardHeader,
      CardTitle,
    },
    'touchmade/entrance': { Entrance },
  },
  start: (
    <Entrance preset="slide-start" style={cardWidth}>
      <Card entrance="none">
        <CardHeader>
          <CardTitle>{copy.cardTitle}</CardTitle>
          <CardDescription>{copy.cardLine}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button entrance="none" label={copy.cardConfirm} />
        </CardContent>
      </Card>
    </Entrance>
  ),
  kinds: { preset: { type: 'entrance' } },
})
