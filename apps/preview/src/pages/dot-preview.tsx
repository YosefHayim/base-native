import { Dot, type DotSize } from 'base-native/dot'
import copy from '@/copy/dot.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface DotSample {
  api: string
  name: string
  size: DotSize
}

const DOT_SAMPLES: readonly DotSample[] = [
  { api: copy.smallApi, name: copy.small, size: 'sm' },
  { api: copy.mediumApi, name: copy.medium, size: 'md' },
  { api: copy.largeApi, name: copy.large, size: 'lg' },
  { api: copy.extraLargeApi, name: copy.extraLarge, size: 'xl' },
]

function showDotSample(sample: DotSample) {
  return (
    <SampleCase
      key={sample.size}
      api={sample.api}
      name={sample.name}
      span="quarter"
    >
      <Dot entrance="none" size={sample.size} />
    </SampleCase>
  )
}

export function DotPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {DOT_SAMPLES.map(showDotSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
