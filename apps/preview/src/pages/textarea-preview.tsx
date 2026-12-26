import { Textarea } from 'base-native/textarea'
import { StyleSheet } from 'react-native'
import copy from '@/copy/textarea.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function TextareaPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.messageNote} title={copy.messageTitle}>
        <SampleCase api={copy.defaultApi} name={copy.defaultName} span="half">
          <Textarea
            entrance="none"
            placeholder={copy.placeholder}
            style={looks.field}
          />
        </SampleCase>

        <SampleCase api={copy.invalidApi} name={copy.invalidName} span="half">
          <Textarea
            defaultValue={copy.invalidWords}
            entrance="none"
            invalid
            style={looks.field}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  field: {
    width: '100%',
  },
})
