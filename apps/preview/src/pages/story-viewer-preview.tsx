import { StoryViewer } from 'base-native/story-viewer'

import copy from '@/copy/story-viewer.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function StoryViewerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <StoryViewer />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
