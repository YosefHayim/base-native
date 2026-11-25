import { Bubble, BubbleContent, BubbleReactions } from 'base-native/bubble'
import copy from '@/copy/bubble.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

interface BubbleSampleProps {
  kind: BubbleKind
}

function BubbleSample({ kind }: BubbleSampleProps) {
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
    <SampleCase
      key={bubbleCase.id}
      api={bubbleCase.api}
      name={bubbleCase.name}
      span="half"
    >
      <BubbleSample kind={bubbleCase.kind} />
    </SampleCase>
  )
}

export function BubblePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.messagesNote} title={copy.messagesTitle}>
        {BUBBLE_CASES.map(showBubbleCase)}
      </SampleGroup>
    </SampleBoard>
  )
}
