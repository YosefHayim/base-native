import { Label } from 'touchmade/label'

import copy from '@/copy/label.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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
