import { Button } from 'touchmade/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from 'touchmade/empty'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/empty.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const emptyPlayground = createPlayground({
  control: Empty,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/empty': {
      Empty,
      EmptyContent,
      EmptyDescription,
      EmptyHeader,
      EmptyMedia,
      EmptyTitle,
    },
    'touchmade/icon': { Icon },
  },
  start: (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="plus" />
        </EmptyMedia>
        <EmptyTitle>{copy.emptyTitle}</EmptyTitle>
        <EmptyDescription>{copy.emptyDescription}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button label={copy.emptyAction} />
      </EmptyContent>
    </Empty>
  ),
  alsoTries: ['EmptyMedia variant'],
})
