import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, Text } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from 'touchmade/empty'

import copy from '@/copy/empty.json'
import {
  AvatarGridEmpty,
  AvatarRadiusEmpty,
  AvatarRowEmpty,
  FeaturedIconEmpty,
  FileIconEmpty,
  IllustrationEmpty,
} from '@/examples/feedback/empty-examples'

function EmptyStory() {
  return (
    <Empty style={looks.empty}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Text style={looks.mediaMark}>{copy.mediaMark}</Text>
        </EmptyMedia>
        <EmptyTitle>{copy.emptyTitle}</EmptyTitle>
        <EmptyDescription>{copy.emptyDescription}</EmptyDescription>
      </EmptyHeader>

      <EmptyContent>
        <Button label={copy.emptyAction} variant="outline" />
      </EmptyContent>
    </Empty>
  )
}

const meta = {
  title: 'Empty',
  component: EmptyStory,
} satisfies Meta<typeof EmptyStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressTheFeaturedAction({ canvas, userEvent }: PlayStep) {
  const missingLine = canvas.queryByText(copy.featuredConfirmation)

  await expect(missingLine).toBeNull()

  const addButton = canvas.getByRole('button', {
    name: copy.featuredAction,
  })

  await userEvent.click(addButton)

  async function showTheConfirmation() {
    const confirmationLine = canvas.getByText(copy.featuredConfirmation)

    await expect(confirmationLine).toBeVisible()
  }

  await waitFor(showTheConfirmation)
}

export const Composed: Story = {}

export const FeaturedIcon: Story = {
  render: FeaturedIconEmpty,
  play: pressTheFeaturedAction,
}

export const Illustration: Story = {
  render: IllustrationEmpty,
}

export const FileIcon: Story = {
  render: FileIconEmpty,
}

export const AvatarRadius: Story = {
  render: AvatarRadiusEmpty,
}

export const AvatarRow: Story = {
  render: AvatarRowEmpty,
}

export const AvatarGrid: Story = {
  render: AvatarGridEmpty,
}

const looks = StyleSheet.create({
  empty: {
    maxWidth: design.dialogMaxWidth,
  },
  mediaMark: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '500',
  },
})
