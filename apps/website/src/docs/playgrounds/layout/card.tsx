import { Badge } from 'touchmade/badge'
import { Button } from 'touchmade/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from 'touchmade/card'

import copy from '@/copy/card.json'

import { createPlayground } from '@/docs/playground-section/playground'

const cardWidth = { width: 300, maxWidth: '100%' } as const

export const cardPlayground = createPlayground({
  control: Card,
  apiRows: copy.api,
  otherKitParts: [Badge, CardAction],
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/card': {
      Card,
      CardContent,
      CardDescription,
      CardFooter,
      CardHeader,
      CardTitle,
    },
  },
  start: (
    <Card style={cardWidth}>
      <CardHeader>
        <CardTitle>{copy.showcaseTitle}</CardTitle>
        <CardDescription>{copy.showcaseClient}</CardDescription>
      </CardHeader>
      <CardContent>
        <CardTitle>{copy.showcaseTotal}</CardTitle>
        <CardDescription>{copy.showcaseDue}</CardDescription>
      </CardContent>
      <CardFooter>
        <Button label={copy.showcasePay} />
      </CardFooter>
    </Card>
  ),
})
