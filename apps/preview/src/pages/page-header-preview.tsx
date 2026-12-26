import { PageHeader, type PageHeaderLayout } from 'base-native/page-header'
import copy from '@/copy/page-header.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

interface HeaderSample {
  api: string
  layout: PageHeaderLayout
  name: string
}

const HEADER_SAMPLES: readonly HeaderSample[] = [
  { api: copy.simpleApi, layout: 'simple', name: copy.simpleName },
  { api: copy.avatarApi, layout: 'avatar', name: copy.avatarName },
  { api: copy.bannerApi, layout: 'banner', name: copy.bannerName },
  {
    api: copy.bannerAvatarApi,
    layout: 'bannerAvatar',
    name: copy.bannerAvatarName,
  },
  {
    api: copy.bannerCenteredApi,
    layout: 'bannerCentered',
    name: copy.bannerCenteredName,
  },
  {
    api: copy.bannerAvatarCenteredApi,
    layout: 'bannerAvatarCentered',
    name: copy.bannerAvatarCenteredName,
  },
]

function showHeaderSample(sample: HeaderSample) {
  return (
    <SampleCase
      key={sample.layout}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <PageHeader
        crumbs={crumbs}
        entrance="none"
        layout={sample.layout}
        picture={studyPicture}
        primaryLabel={copy.primary}
        secondaryLabel={copy.secondary}
        description={copy.supporting}
        title={copy.pageTitle}
      />
    </SampleCase>
  )
}

export function PageHeaderPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {HEADER_SAMPLES.map(showHeaderSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
