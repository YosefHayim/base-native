import { Bubble, BubbleContent } from 'base-native/bubble'
import { ReactionPicker } from 'base-native/reaction-picker'

import copy from '@/copy/reaction-picker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ReactionPickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sidesNote} title={copy.sidesTitle}>
        <SampleCase api={copy.startApi} name={copy.startName} span="half">
          <ReactionPicker
            defaultValue={copy.startCounts}
            label={copy.startText}
          >
            <Bubble entrance="none" variant="muted">
              <BubbleContent>{copy.startText}</BubbleContent>
            </Bubble>
          </ReactionPicker>
        </SampleCase>

        <SampleCase api={copy.endApi} name={copy.endName} span="half">
          <ReactionPicker
            align="end"
            defaultValue={copy.endCounts}
            label={copy.endText}
          >
            <Bubble align="end" entrance="none">
              <BubbleContent>{copy.endText}</BubbleContent>
            </Bubble>
          </ReactionPicker>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.ownNote} title={copy.ownTitle}>
        <SampleCase api={copy.ownApi} name={copy.ownName} span="full">
          <ReactionPicker
            defaultValue={copy.ownCounts}
            label={copy.ownText}
            reactions={copy.ownReactions}
          >
            <Bubble entrance="none" variant="outline">
              <BubbleContent>{copy.ownText}</BubbleContent>
            </Bubble>
          </ReactionPicker>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
