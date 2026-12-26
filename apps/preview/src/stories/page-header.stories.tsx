import type { Meta, StoryObj } from '@storybook/react-native'
import { PageHeader, type PageHeaderLayout } from 'base-native/page-header'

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

interface PageHeaderStoryProps {
  layout: PageHeaderLayout
}

function PageHeaderStory({ layout }: PageHeaderStoryProps) {
  return (
    <PageHeader
      crumbs={crumbs}
      layout={layout}
      picture={studyPicture}
      primaryLabel={copy.primary}
      secondaryLabel={copy.secondary}
      description={copy.supporting}
      title={copy.pageTitle}
    />
  )
}

const meta = {
  title: 'Page header',
  component: PageHeaderStory,
} satisfies Meta<typeof PageHeaderStory>

export default meta

type Story = StoryObj<typeof meta>

export const Simple: Story = {
  args: {
    layout: 'simple',
  },
}

export const Avatar: Story = {
  args: {
    layout: 'avatar',
  },
}

export const Banner: Story = {
  args: {
    layout: 'banner',
  },
}

export const BannerAvatar: Story = {
  args: {
    layout: 'bannerAvatar',
  },
}

export const BannerCentered: Story = {
  args: {
    layout: 'bannerCentered',
  },
}

export const BannerAvatarCentered: Story = {
  args: {
    layout: 'bannerAvatarCentered',
  },
}
