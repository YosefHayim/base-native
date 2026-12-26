import {
  SectionHeader,
  type SectionHeaderAction,
} from 'base-native/section-header'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/section-header.json'

import { FittedSample } from './sample-frame'

export function SectionHeaderSample() {
  return (
    <FittedSample
      sampleHeight={headerSampleHeight}
      sampleWidth={headerSampleWidth}
    >
      <View style={looks.page}>
        <SectionHeader
          actions={headerActions}
          entrance="none"
          layout="buttons"
          requiredMark={null}
          search={null}
          description="Who can edit the menu."
          tabs={null}
          title={copy.sectionTitle}
        />
      </View>
    </FittedSample>
  )
}

const headerSampleWidth = 320
const headerSampleHeight = 168

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})

const headerActions = [
  { id: 'export', label: copy.secondary, variant: 'secondary' },
  { id: 'invite', label: copy.primary, variant: 'primary' },
] satisfies readonly SectionHeaderAction[]
