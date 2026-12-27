import { EditableText } from 'base-native/editable-text'

import copy from '@/copy/editable-text.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const SAVING_MILLISECONDS = 2000
const REFUSING_MILLISECONDS = 600

export function EditableTextPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <SampleCase api={copy.slowApi} name={copy.slowName} span="half">
          <EditableText
            defaultValue={copy.clientText}
            entrance="none"
            label={copy.clientLabel}
            onSave={saveSlowly}
          />
        </SampleCase>

        <SampleCase api={copy.refusedApi} name={copy.refusedName} span="half">
          <EditableText
            defaultValue={copy.titleText}
            entrance="none"
            label={copy.titleLabel}
            onSave={refuse}
          />
        </SampleCase>

        <SampleCase
          api={copy.placeholderApi}
          name={copy.placeholderName}
          span="half"
        >
          <EditableText
            entrance="none"
            label={copy.noteLabel}
            placeholder={copy.placeholder}
          />
        </SampleCase>

        <SampleCase
          api={copy.multilineApi}
          name={copy.multilineName}
          span="half"
        >
          <EditableText
            defaultValue={copy.noteText}
            entrance="none"
            label={copy.noteLabel}
            multiline={true}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function saveSlowly() {
  return new Promise(function answerLater(resolve) {
    setTimeout(resolve, SAVING_MILLISECONDS)
  })
}

function refuse() {
  return new Promise(function answerLater(_resolve, reject) {
    setTimeout(function sayNo() {
      reject(new Error(copy.refusedReason))
    }, REFUSING_MILLISECONDS)
  })
}
