import {
  SectionHeader,
  type SectionHeaderAction,
} from 'base-native/section-header'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/section-header.json'

interface PreviewSample {
  id: string
  actions: readonly SectionHeaderAction[]
  layout: 'buttons' | 'label'
  requiredMark: string | null
  supporting: string
  title: string
}

const previewSamples: readonly PreviewSample[] = [
  {
    id: 'buttons',
    actions: [
      { id: 'export', label: copy.secondary, variant: 'secondary' },
      { id: 'invite', label: copy.primary, variant: 'primary' },
    ],
    layout: 'buttons',
    requiredMark: null,
    supporting: copy.supporting,
    title: copy.sectionTitle,
  },
  {
    id: 'label',
    actions: [{ id: 'note', label: copy.labelAction, variant: 'primary' }],
    layout: 'label',
    requiredMark: copy.requiredMark,
    supporting: copy.labelDescription,
    title: copy.labelTitle,
  },
]

function showPreviewSample(sample: PreviewSample) {
  return (
    <SectionHeader
      key={sample.id}
      actions={sample.actions}
      layout={sample.layout}
      requiredMark={sample.requiredMark}
      search={null}
      supporting={sample.supporting}
      tabs={null}
      title={sample.title}
    />
  )
}

export function SectionHeaderPreview() {
  return (
    <View style={looks.stack}>{previewSamples.map(showPreviewSample)}</View>
  )
}

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    gap: theme.dialogGap,
  },
})
