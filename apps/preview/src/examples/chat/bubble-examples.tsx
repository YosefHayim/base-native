import { Bubble, BubbleContent, BubbleReactions } from 'touchmade/bubble'
import copy from '@/copy/bubble.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

type BubbleKind = 'start' | 'end'

interface BubbleCase {
  api: string
  id: string
  kind: BubbleKind
  name: string
}

const BUBBLE_CASES: readonly BubbleCase[] = [
  {
    api: copy.startApi,
    id: 'start',
    kind: 'start',
    name: copy.startName,
  },
  {
    api: copy.endApi,
    id: 'end',
    kind: 'end',
    name: copy.endName,
  },
]

interface BubbleExampleProps {
  kind: BubbleKind
}

function BubbleExample({ kind }: BubbleExampleProps) {
  const isEnd = kind == 'end'

  if (isEnd) {
    return (
      <Bubble align="end" entrance="none" variant="secondary">
        <BubbleContent>{copy.endMessage}</BubbleContent>
        <BubbleReactions>{copy.reaction}</BubbleReactions>
      </Bubble>
    )
  }

  return (
    <Bubble align="start" entrance="none">
      <BubbleContent>{copy.startMessage}</BubbleContent>
    </Bubble>
  )
}

function showBubbleCase(bubbleCase: BubbleCase) {
  return (
    <ExampleCase
      key={bubbleCase.id}
      api={bubbleCase.api}
      name={bubbleCase.name}
      span="half"
    >
      <BubbleExample kind={bubbleCase.kind} />
    </ExampleCase>
  )
}

export function BubbleExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.messagesNote} title={copy.messagesTitle}>
        {BUBBLE_CASES.map(showBubbleCase)}
      </ExampleGroup>
    </ExampleBoard>
  )
}
