import { StyleSheet } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { design } from 'touchmade/design'
import { MentionInput, MentionText } from 'touchmade/mention-input'

import copy from '@/copy/mention-input.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { giveFace } from '@/docs/example-apps/example-people'

const colleagues = copy.people.map(giveFace)

export function MentionInputExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.looksNote} title={copy.looksTitle}>
        <ExampleCase api={copy.filledApi} name={copy.filledName} span="half">
          <MentionInput
            defaultValue={copy.filled}
            label={copy.fieldLabel}
            onSend={ignoreMessage}
            people={colleagues}
          />
        </ExampleCase>

        <ExampleCase api={copy.sentApi} name={copy.sentName} span="half">
          <Bubble align="end" entrance="none">
            <BubbleContent>
              <MentionText message={copy.filled} style={styles.sentWords} />
            </BubbleContent>
          </Bubble>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.formNote} title={copy.formTitle}>
        <ExampleCase api={copy.formApi} name={copy.formName} span="half">
          <MentionInput
            label={copy.fieldLabel}
            people={colleagues}
            placeholder={copy.placeholder}
            side="bottom"
          />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <MentionInput
            defaultValue={copy.filled}
            disabled
            label={copy.fieldLabel}
            onSend={ignoreMessage}
            people={colleagues}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function ignoreMessage() {}

const styles = StyleSheet.create({
  sentWords: {
    color: design.primaryForeground,
  },
})
