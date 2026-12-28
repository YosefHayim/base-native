import { StyleSheet } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { design } from 'touchmade/design'
import { MentionInput, MentionText } from 'touchmade/mention-input'

import copy from '@/copy/mention-input.json'
import { giveFace } from '@/docs/example-people'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const colleagues = copy.people.map(giveFace)

export function MentionInputPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.looksNote} title={copy.looksTitle}>
        <SampleCase api={copy.filledApi} name={copy.filledName} span="half">
          <MentionInput
            defaultValue={copy.filled}
            label={copy.fieldLabel}
            onSend={ignoreMessage}
            people={colleagues}
          />
        </SampleCase>

        <SampleCase api={copy.sentApi} name={copy.sentName} span="half">
          <Bubble align="end" entrance="none">
            <BubbleContent>
              <MentionText message={copy.filled} style={looks.sentWords} />
            </BubbleContent>
          </Bubble>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.formNote} title={copy.formTitle}>
        <SampleCase api={copy.formApi} name={copy.formName} span="half">
          <MentionInput
            label={copy.fieldLabel}
            people={colleagues}
            placeholder={copy.placeholder}
            side="bottom"
          />
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <MentionInput
            defaultValue={copy.filled}
            disabled
            label={copy.fieldLabel}
            onSend={ignoreMessage}
            people={colleagues}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function ignoreMessage() {}

const looks = StyleSheet.create({
  sentWords: {
    color: design.primaryForeground,
  },
})
