import { PageHeader, type PageHeaderLayout } from 'base-native/page-header'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/page-header.json'

const crumbs = [
  { id: 'home', label: copy.crumbHome },
  { id: 'section', label: copy.crumbSection },
  { id: 'page', label: copy.crumbPage },
]

const studyPicture = {
  fallbackLetters: copy.fallbackLetters,
  imageAddress: copy.imageAddress,
  imageLabel: copy.imageLabel,
}

const headerLayouts: readonly PageHeaderLayout[] = [
  'simple',
  'avatar',
  'banner',
  'bannerAvatar',
  'bannerCentered',
  'bannerAvatarCentered',
]

function showHeaderSample(layout: PageHeaderLayout) {
  return (
    <PageHeader
      key={layout}
      crumbs={crumbs}
      layout={layout}
      picture={studyPicture}
      primaryLabel={copy.primary}
      secondaryLabel={copy.secondary}
      supporting={copy.supporting}
      title={copy.pageTitle}
    />
  )
}

export function PageHeaderPreview() {
  return <View style={looks.stack}>{headerLayouts.map(showHeaderSample)}</View>
}

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    gap: theme.dialogGap,
  },
})
