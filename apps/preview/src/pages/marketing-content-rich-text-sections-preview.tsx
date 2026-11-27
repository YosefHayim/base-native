import {
  MarketingContentSection,
  type MarketingContentVariant,
} from 'base-native/marketing-content-rich-text-sections'
import copy from '@/copy/marketing-content-rich-text-sections.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface PreviewGroup {
  id: keyof typeof copy.groups
  variants: readonly MarketingContentVariant[]
}

const PREVIEW_GROUPS: readonly PreviewGroup[] = [
  {
    id: 'largeImage',
    variants: ['largeImage01', 'largeImage02', 'largeImage03', 'largeImage04'],
  },
  {
    id: 'splitImage',
    variants: ['splitImage01', 'splitImage02', 'splitImage03', 'splitImage04'],
  },
  {
    id: 'alternative',
    variants: ['alternative01', 'alternative02', 'alternative03'],
  },
  {
    id: 'simple',
    variants: [
      'simple',
      'simple01',
      'simple02',
      'simple03',
      'simple04',
      'simple05',
    ],
  },
  {
    id: 'additionalSplitImage',
    variants: [
      'additionalSplitImage01',
      'additionalSplitImage02',
      'additionalSplitImage03',
    ],
  },
  {
    id: 'richText',
    variants: ['richText01', 'richText02'],
  },
]

function showSample(variant: MarketingContentVariant) {
  const sample = copy.samples[variant]

  return (
    <SampleCase key={variant} api={sample.api} name={sample.name} span="full">
      <MarketingContentSection
        content={sample.content}
        entrance="none"
        variant={variant}
      />
    </SampleCase>
  )
}

function showGroup(group: PreviewGroup) {
  const groupCopy = copy.groups[group.id]

  return (
    <SampleGroup key={group.id} note={groupCopy.note} title={groupCopy.title}>
      {group.variants.map(showSample)}
    </SampleGroup>
  )
}

export function MarketingContentRichTextSectionsPreview() {
  return <SampleBoard>{PREVIEW_GROUPS.map(showGroup)}</SampleBoard>
}
