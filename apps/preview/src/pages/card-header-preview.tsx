import { CardHeader } from 'base-native/card-header'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/card-header.json'

const menuActions = [
  { id: 'share', label: copy.share },
  { id: 'duplicate', label: copy.duplicate },
  { id: 'archive', label: copy.archive },
]

const studyPicture = {
  fallbackLetters: copy.fallbackLetters,
  imageAddress: copy.imageAddress,
  imageLabel: copy.imageLabel,
}

interface HeaderSample {
  id: string
  picture: typeof studyPicture | null
}

const headerSamples: readonly HeaderSample[] = [
  { id: 'badge', picture: null },
  { id: 'avatar', picture: studyPicture },
]

function showHeaderSample(sample: HeaderSample) {
  return (
    <CardHeader
      key={sample.id}
      badgeLabel={copy.badge}
      menuActions={menuActions}
      overflowLabel={copy.overflow}
      picture={sample.picture}
      primaryLabel={copy.primary}
      secondaryLabel={copy.secondary}
      supporting={copy.supporting}
      title={copy.cardTitle}
    />
  )
}

export function CardHeaderPreview() {
  return <View style={looks.stack}>{headerSamples.map(showHeaderSample)}</View>
}

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    gap: theme.dialogGap,
  },
})
