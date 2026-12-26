import {
  SectionHeader,
  type SectionHeaderAction,
  type SectionHeaderLayout,
} from 'base-native/section-header'
import copy from '@/copy/section-header.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const PRIMARY_VARIANT = 'primary' as const

interface SectionHeaderSample {
  actions: readonly SectionHeaderAction[]
  api: string
  layout: SectionHeaderLayout
  name: string
  requiredMark: string | null
  supporting: string
  title: string
}

const SECTION_HEADER_SAMPLES: readonly SectionHeaderSample[] = [
  {
    actions: [
      { id: 'export', label: copy.secondary, variant: 'secondary' },
      { id: 'invite', label: copy.primary, variant: PRIMARY_VARIANT },
    ],
    api: copy.buttonsApi,
    layout: 'buttons',
    name: copy.buttonsName,
    requiredMark: null,
    supporting: copy.supporting,
    title: copy.sectionTitle,
  },
  {
    actions: [
      { id: 'note', label: copy.labelAction, variant: PRIMARY_VARIANT },
    ],
    api: copy.labelApi,
    layout: 'label',
    name: copy.labelName,
    requiredMark: copy.requiredMark,
    supporting: copy.labelDescription,
    title: copy.labelTitle,
  },
]

function showSectionHeaderSample(sample: SectionHeaderSample) {
  return (
    <SampleCase
      key={sample.layout}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <SectionHeader
        actions={sample.actions}
        entrance="none"
        layout={sample.layout}
        requiredMark={sample.requiredMark}
        search={null}
        description={sample.supporting}
        tabs={null}
        title={sample.title}
      />
    </SampleCase>
  )
}

export function SectionHeaderPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {SECTION_HEADER_SAMPLES.map(showSectionHeaderSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
