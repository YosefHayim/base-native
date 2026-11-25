import { CardHeader } from 'base-native/card-header'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/card-header.json'

interface HeaderMenuAction {
  id: string
  label: string
}

export function CardHeaderSample() {
  return (
    <View style={looks.plate}>
      <CardHeader
        badgeLabel={copy.badge}
        entrance="none"
        menuActions={menuActions}
        overflowLabel={copy.overflow}
        picture={null}
        primaryLabel={copy.primary}
        secondaryLabel={copy.secondary}
        supporting={copy.supporting}
        title={copy.cardTitle}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})

const menuActions: readonly HeaderMenuAction[] = [
  { id: 'share', label: copy.share },
  { id: 'duplicate', label: copy.duplicate },
  { id: 'archive', label: copy.archive },
]
