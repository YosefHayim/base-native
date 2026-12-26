import { Button } from 'base-native/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from 'base-native/empty'
import { Icon } from 'base-native/icon'

import copy from '@/copy/empty.json'

import { createPlayground } from '../playground-section/playground'

export const emptyPlayground = createPlayground({
  control: Empty,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/empty': {
      Empty,
      EmptyContent,
      EmptyDescription,
      EmptyHeader,
      EmptyMedia,
      EmptyTitle,
    },
    'base-native/icon': { Icon },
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
