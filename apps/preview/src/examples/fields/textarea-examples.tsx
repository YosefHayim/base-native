import { StyleSheet } from 'react-native'
import { Textarea } from 'touchmade/textarea'
import copy from '@/copy/textarea.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function TextareaExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.messageNote} title={copy.messageTitle}>
        <ExampleCase api={copy.defaultApi} name={copy.defaultName} span="half">
          <Textarea
            entrance="none"
            placeholder={copy.placeholder}
            style={looks.field}
          />
        </ExampleCase>

        <ExampleCase api={copy.invalidApi} name={copy.invalidName} span="half">
          <Textarea
            defaultValue={copy.invalidWords}
            entrance="none"
            invalid
            style={looks.field}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  field: {
    width: '100%',
  },
})
