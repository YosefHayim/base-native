import { Button } from 'base-native/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from 'base-native/card'
import { Entrance } from 'base-native/entrance'

import copy from '@/copy/entrance.json'

import { createPlayground } from '../playground-section/playground'

const cardWidth = { width: 270, maxWidth: '100%' } as const

export const entrancePlayground = createPlayground({
  control: Entrance,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/card': {
      Card,
      CardContent,
      CardDescription,
      CardHeader,
      CardTitle,
    },
    'base-native/entrance': { Entrance },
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
