import { Button } from 'base-native/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from 'base-native/card'

import copy from '@/copy/card.json'

import { createPlayground } from '../playground-section/playground'

const cardWidth = { width: 300, maxWidth: '100%' } as const

export const cardPlayground = createPlayground({
  control: Card,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/card': {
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
