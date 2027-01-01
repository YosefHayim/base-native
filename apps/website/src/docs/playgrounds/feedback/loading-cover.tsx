import { Button } from 'touchmade/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from 'touchmade/card'
import { LoadingCover } from 'touchmade/loading-cover'

import copy from '@/copy/loading-cover.json'

import { createPlayground } from '@/docs/playground-section/playground'

const cardWidth = { width: 280 }

export const loadingCoverPlayground = createPlayground({
  control: LoadingCover,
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
    'touchmade/loading-cover': { LoadingCover },
  },
  start: (
    <LoadingCover busy={true} label={copy.sampleLabel} style={cardWidth}>
      <Card>
        <CardHeader>
          <CardTitle>{copy.sampleTitle}</CardTitle>
          <CardDescription>{copy.sampleLine}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button label={copy.sampleRefresh} variant="outline" />
        </CardContent>
      </Card>
    </LoadingCover>
  ),
  kinds: { delay: { type: 'number', least: 0, most: 2000, step: 100 } },
})
