import { Label } from 'base-native/label'

import copy from '@/copy/label.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function LabelPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.captionNote} title={copy.captionTitle}>
        <SampleCase api={copy.captionApi} name={copy.captionName} span="third">
          <Label entrance="none" htmlFor={copy.controlId}>
            {copy.words}
          </Label>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
