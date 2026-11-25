import { Spinner, type SpinnerSize } from 'base-native/spinner'
import copy from '@/copy/spinner.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface SpinnerSample {
  name: string
  api: string
  size: SpinnerSize
  label: string | null
}

function showSpinnerSample(sample: SpinnerSample) {
  return (
    <SampleCase
      key={sample.size}
      api={sample.api}
      name={sample.name}
      span="third"
    >
      <Spinner entrance="none" label={sample.label} size={sample.size} />
    </SampleCase>
  )
}

export function SpinnerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {SPINNER_SAMPLES.map(showSpinnerSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const SPINNER_SAMPLES: readonly SpinnerSample[] = [
  {
    name: copy.small,
    api: copy.smallApi,
    size: 'sm',
    label: null,
  },
  {
    name: copy.extraLarge,
    api: copy.extraLargeApi,
    size: 'xl',
    label: null,
  },
  {
    name: copy.withLabel,
    api: copy.labelApi,
    label: copy.loadingLabel,
    size: 'default',
  },
]
