import { Bubble, BubbleContent } from 'touchmade/bubble'
import { ReactionPicker } from 'touchmade/reaction-picker'

import copy from '@/copy/reaction-picker.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function ReactionPickerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sidesNote} title={copy.sidesTitle}>
        <ExampleCase api={copy.startApi} name={copy.startName} span="half">
          <ReactionPicker
            defaultValue={copy.startCounts}
            label={copy.startText}
          >
            <Bubble entrance="none" variant="muted">
              <BubbleContent>{copy.startText}</BubbleContent>
            </Bubble>
          </ReactionPicker>
        </ExampleCase>

        <ExampleCase api={copy.endApi} name={copy.endName} span="half">
          <ReactionPicker
            align="end"
            defaultValue={copy.endCounts}
            label={copy.endText}
          >
            <Bubble align="end" entrance="none">
              <BubbleContent>{copy.endText}</BubbleContent>
            </Bubble>
          </ReactionPicker>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.ownNote} title={copy.ownTitle}>
        <ExampleCase api={copy.ownApi} name={copy.ownName} span="full">
          <ReactionPicker
            defaultValue={copy.ownCounts}
            label={copy.ownText}
            reactions={copy.ownReactions}
          >
            <Bubble entrance="none" variant="outline">
              <BubbleContent>{copy.ownText}</BubbleContent>
            </Bubble>
          </ReactionPicker>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
