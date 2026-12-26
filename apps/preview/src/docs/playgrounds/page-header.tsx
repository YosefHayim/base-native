import { PageHeader } from 'base-native/page-header'

import copy from '@/copy/page-header.json'

import { createPlayground } from '../playground-section/playground'

const crumbs = [
  { id: 'home', label: copy.crumbHome },
  { id: 'section', label: copy.crumbSection },
  { id: 'page', label: copy.crumbPage },
]

const picture = {
  fallbackLetters: copy.fallbackLetters,
  imageAddress: copy.imageAddress,
  imageLabel: copy.imageLabel,
}

export const pageHeaderPlayground = createPlayground({
  control: PageHeader,
  apiRows: copy.api,
  importsByPath: { 'base-native/page-header': { PageHeader } },
  start: (
    <PageHeader
      crumbs={crumbs}
      layout="avatar"
      picture={picture}
      primaryLabel={copy.primary}
      secondaryLabel={copy.secondary}
      description={copy.supporting}
      title={copy.pageTitle}
    />
  ),
  kinds: {
    layout: {
      type: 'choice',
      choices: [
        'simple',
        'avatar',
        'banner',
        'bannerAvatar',
        'bannerCentered',
        'bannerAvatarCentered',
      ],
    },
  },
  isWide: true,
})
