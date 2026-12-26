import { PermissionPreview } from 'base-native/permission-preview'

import copy from '@/copy/permission-preview.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function PermissionPreviewPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <PermissionPreview />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
