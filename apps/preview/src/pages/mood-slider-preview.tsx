import { MoodSlider } from 'base-native/mood-slider'

import copy from '@/copy/mood-slider.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function MoodSliderPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <MoodSlider />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
