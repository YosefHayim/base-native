import { EditableText } from 'touchmade/editable-text'

import copy from '@/copy/editable-text.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const SAVING_MILLISECONDS = 2000
const REFUSING_MILLISECONDS = 600

export function EditableTextExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api={copy.slowApi} name={copy.slowName} span="half">
          <EditableText
            defaultValue={copy.clientText}
            entrance="none"
            label={copy.clientLabel}
            onSave={saveSlowly}
          />
        </ExampleCase>

        <ExampleCase api={copy.refusedApi} name={copy.refusedName} span="half">
          <EditableText
            defaultValue={copy.titleText}
            entrance="none"
            label={copy.titleLabel}
            onSave={refuse}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.placeholderApi}
          name={copy.placeholderName}
          span="half"
        >
          <EditableText
            entrance="none"
            label={copy.noteLabel}
            placeholder={copy.placeholder}
          />
        </ExampleCase>

        <ExampleCase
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
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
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
