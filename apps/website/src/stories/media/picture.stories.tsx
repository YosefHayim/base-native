import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect } from 'storybook/test'
import { Picture, type PictureImage } from 'touchmade/picture'

import copy from '@/copy/picture.json'
import { DrawnPhoto, WALK_PHOTO } from '@/examples/media/picture-photos'
import { PictureShowcase } from '@/examples/media/picture-showcase'

const meta = {
  title: 'Image',
  component: PictureShowcase,
} satisfies Meta<typeof PictureShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// The first try fails, the second one works.
function PhotoOfWalk() {
  const [failedTries, setFailedTries] = useState(0)
  const [isLoaded, setIsLoaded] = useState(false)

  function countFailure() {
    setFailedTries(failedTries + 1)
  }

  function rememberLoaded() {
    setIsLoaded(true)
  }

  function drawPhoto(image: PictureImage) {
    return (
      <DrawnPhoto
        image={image}
        isMissing={failedTries == 0}
        milliseconds={60}
      />
    )
  }

  return (
    <View style={styles.column}>
      <Picture
        label={copy.walkLabel}
        onError={countFailure}
        onLoad={rememberLoaded}
        renderImage={drawPhoto}
        source={WALK_PHOTO}
      />
      <Text testID="photo">{`failed ${failedTries}, loaded ${isLoaded}`}</Text>
    </View>
  )
}

function showPhoto() {
  return <PhotoOfWalk />
}

async function loadItAgain({ canvas, userEvent }: PlayStep) {
  const tryAgain = await canvas.findByRole('button', { name: 'Try again' })

  await expect(canvas.getByText(copy.walkLabel)).toBeVisible()
  await expect(canvas.getByText("This image didn't load")).toBeVisible()
  await expect(canvas.getByTestId('photo')).toHaveTextContent(
    'failed 1, loaded false',
  )

  await userEvent.click(tryAgain)

  await expect(await canvas.findByText('failed 1, loaded true')).toBeVisible()
  await expect(canvas.getByRole('img', { name: copy.walkLabel })).toBeVisible()
  await expect(canvas.queryByText("This image didn't load")).toBeNull()
}

export const Showcase: Story = {}

export const LoadsAgain: Story = { render: showPhoto, play: loadItAgain }

const styles = StyleSheet.create({
  column: {
    width: 300,
    gap: 12,
  },
})
