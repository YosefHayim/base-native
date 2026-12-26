import { CardHeader } from 'base-native/card-header'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/card-header.json'

import { FittedSample } from './sample-frame'

interface HeaderMenuAction {
  id: string
  label: string
}

export function CardHeaderSample() {
  return (
    <FittedSample
      sampleHeight={headerSampleHeight}
      sampleWidth={headerSampleWidth}
    >
      <View style={looks.page}>
        <CardHeader
          badgeLabel={copy.badge}
          entrance="none"
          menuActions={menuActions}
          overflowLabel={copy.overflow}
          picture={null}
          primaryLabel={copy.primary}
          secondaryLabel={copy.secondary}
          description="Ready to publish."
          title={copy.cardTitle}
        />
      </View>
    </FittedSample>
  )
}

const headerSampleWidth = 400
const headerSampleHeight = 168

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})

const menuActions: readonly HeaderMenuAction[] = [
  { id: 'share', label: copy.share },
  { id: 'duplicate', label: copy.duplicate },
  { id: 'archive', label: copy.archive },
]
