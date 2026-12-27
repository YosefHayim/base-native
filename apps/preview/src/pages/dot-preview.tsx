import { Dot, type DotSize, type Presence } from 'base-native/dot'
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

interface PresenceSample {
  api: string
  name: string
  presence: Presence
}

const PRESENCE_SAMPLES: readonly PresenceSample[] = [
  { api: copy.onlineApi, name: copy.online, presence: 'online' },
  { api: copy.busyApi, name: copy.busy, presence: 'busy' },
  { api: copy.awayApi, name: copy.away, presence: 'away' },
  { api: copy.offlineApi, name: copy.offline, presence: 'offline' },
]

function showPresenceSample(sample: PresenceSample) {
  return (
    <SampleCase
      key={sample.presence}
      api={sample.api}
      name={sample.name}
      span="quarter"
    >
      <Dot entrance="none" presence={sample.presence} size="xl" />
    </SampleCase>
  )
}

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

      <SampleGroup note={copy.presenceNote} title={copy.presenceTitle}>
        {PRESENCE_SAMPLES.map(showPresenceSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
