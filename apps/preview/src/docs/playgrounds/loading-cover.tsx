import { Button } from 'base-native/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from 'base-native/card'
import { LoadingCover } from 'base-native/loading-cover'

import copy from '@/copy/loading-cover.json'

import { createPlayground } from '../playground-section/playground'

const cardWidth = { width: 280 }

export const loadingCoverPlayground = createPlayground({
  control: LoadingCover,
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
    'base-native/loading-cover': { LoadingCover },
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
