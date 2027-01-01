import { Label } from 'touchmade/label'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import copy from './words.json'

export function LabelExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.captionNote} title={copy.captionTitle}>
        <ExampleCase api={copy.captionApi} name={copy.captionName} span="third">
          <Label entrance="none" htmlFor={copy.controlId}>
            {copy.words}
          </Label>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
