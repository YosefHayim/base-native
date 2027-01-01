import type { Meta, StoryObj } from '@storybook/react-native'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import {
  DevelopingPhoto,
  type DevelopingPhotoState,
} from 'touchmade/developing-photo'

import copy from '@/copy/developing-photo.json'
import { DevelopingPhotoExamples } from '@/examples/play/developing-photo-examples'
import { LighthousePicture } from '@/examples/play/developing-photo-lighthouse'
import { DevelopingPhotoShowcase } from '@/examples/play/developing-photo-showcase'

const meta = {
  title: 'Developing photo',
  component: DevelopingPhotoShowcase,
} satisfies Meta<typeof DevelopingPhotoShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const tellDeveloped = fn()
const tellRetry = fn()

const BROKEN_PICTURE = { uri: 'data:image/png;base64,bm90IGEgcGljdHVyZQ==' }
const TINY_PICTURE = {
  uri: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 4' width='4' height='4'><path fill='teal' d='M0 0h4v4H0z'/></svg>",
}

function forgetCalls() {
  tellDeveloped.mockClear()
  tellRetry.mockClear()
}

async function waitUntilMade({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: copy.showcase.again }),
  ).toBeDisabled()

  await waitFor(
    async function seeFinishedPicture() {
      await expect(canvas.getByText(copy.showcase.ready)).toBeVisible()
    },
    { timeout: 8000 },
  )

  await expect(
    canvas.getByRole('img', { name: copy.pictureLabel }),
  ).toBeVisible()
}

async function hearHowFar({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('img', {
      name: `${copy.pictureLabel}. Still developing, 40 percent`,
    }),
  ).toBeVisible()

  await expect(tellDeveloped).not.toHaveBeenCalled()
}

async function shakeByKeyboard({ canvas, userEvent }: PlayStep) {
  await userEvent.tab()
  await expect(
    canvas.getByRole('button', { name: 'Shake the print' }),
  ).toHaveFocus()

  await userEvent.keyboard('{Enter}')
  await expect(
    canvas.getByRole('img', {
      name: `${copy.pictureLabel}. Still developing, 40 percent`,
    }),
  ).toBeVisible()
}

async function finishOnce({ canvas }: PlayStep) {
  await waitFor(async function seePicture() {
    await expect(
      canvas.getByRole('img', { name: copy.pictureLabel }),
    ).toBeVisible()
  })

  await expect(tellDeveloped).toHaveBeenCalledTimes(1)
  await expect(canvas.queryByRole('button')).toBeNull()
}

async function finishUnderTheKeyboard({ canvas, userEvent }: PlayStep) {
  await userEvent.tab()

  await waitFor(
    async function seePicture() {
      await expect(
        canvas.getByRole('img', { name: copy.pictureLabel }),
      ).toBeVisible()
    },
    { timeout: 4000 },
  )

  await expect(
    canvas.getByRole('button', { name: 'Shake the print' }),
  ).toHaveFocus()

  await userEvent.tab()
  await waitFor(async function seeNoButton() {
    await expect(canvas.queryByRole('button')).toBeNull()
  })
}

async function failUnderTheKeyboard({ canvas, userEvent }: PlayStep) {
  await userEvent.tab()
  await canvas.findByRole('button', { name: 'Try again' })

  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: 'Try again' })).toHaveFocus()

  await userEvent.keyboard('{Enter}')
  await expect(
    canvas.getByRole('button', { name: 'Shake the print' }),
  ).toHaveFocus()
}

// The app has the whole picture while somebody stands on the print.
function PrintThatIsMadeSoon() {
  const [progress, setProgress] = useState(0.4)

  useEffect(function finishSoon() {
    const finishing = setTimeout(function finishNow() {
      setProgress(1)
    }, 900)

    return function stopFinishing() {
      clearTimeout(finishing)
    }
  }, [])

  return (
    <View style={styles.place}>
      <DevelopingPhoto label={copy.pictureLabel} progress={progress}>
        <LighthousePicture />
      </DevelopingPhoto>
    </View>
  )
}

// The app hears of the failure while somebody stands on the print.
function PrintThatFailsSoon() {
  const [state, setState] = useState<DevelopingPhotoState>('loading')

  useEffect(function failSoon() {
    const failing = setTimeout(function failNow() {
      setState('failed')
    }, 900)

    return function stopFailing() {
      clearTimeout(failing)
    }
  }, [])

  function tryAgain() {
    setState('loading')
  }

  return (
    <View style={styles.place}>
      <DevelopingPhoto
        label={copy.pictureLabel}
        onRetry={tryAgain}
        state={state}
      />
    </View>
  )
}

async function tryBrokenPictureAgain({ canvas, userEvent }: PlayStep) {
  const retry = await canvas.findByRole('button', { name: 'Try again' })

  await expect(canvas.queryByRole('img')).toBeNull()

  await userEvent.click(retry)
  await expect(tellRetry).toHaveBeenCalledTimes(1)
  await expect(tellDeveloped).not.toHaveBeenCalled()

  await expect(
    await canvas.findByRole('button', { name: 'Try again' }),
  ).toBeVisible()
}

async function bringBackFailedPicture({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))

  await expect(canvas.queryByRole('button', { name: 'Try again' })).toBeNull()
}

export const MadeFromWords: Story = {
  play: waitUntilMade,
}

export const NeverFurtherThanTheApp: Story = {
  beforeEach: forgetCalls,
  render: function renderFortyPercent() {
    return (
      <View style={styles.place}>
        <DevelopingPhoto
          label={copy.pictureLabel}
          onDeveloped={tellDeveloped}
          progress={0.4}
        >
          <LighthousePicture />
        </DevelopingPhoto>
      </View>
    )
  },
  play: hearHowFar,
}

export const ShakingCannotOutrunTheApp: Story = {
  render: function renderWaitingPrint() {
    return (
      <View style={styles.place}>
        <DevelopingPhoto label={copy.pictureLabel} progress={0.4}>
          <LighthousePicture />
        </DevelopingPhoto>
      </View>
    )
  },
  play: shakeByKeyboard,
}

export const LoadedPhotoDevelopsOnce: Story = {
  beforeEach: forgetCalls,
  render: function renderPhoto() {
    return (
      <View style={styles.place}>
        <DevelopingPhoto
          label={copy.pictureLabel}
          onDeveloped={tellDeveloped}
          source={TINY_PICTURE}
        />
      </View>
    )
  },
  play: finishOnce,
}

export const KeyboardStaysAtTheFinishedPrint: Story = {
  render: function renderSlowPrint() {
    return <PrintThatIsMadeSoon />
  },
  play: finishUnderTheKeyboard,
}

export const KeyboardFindsTheNextTry: Story = {
  render: function renderFailingPrint() {
    return <PrintThatFailsSoon />
  },
  play: failUnderTheKeyboard,
}

export const BrokenPhotoOffersAnotherTry: Story = {
  beforeEach: forgetCalls,
  render: function renderBrokenPhoto() {
    return (
      <View style={styles.place}>
        <DevelopingPhoto
          label={copy.pictureLabel}
          onDeveloped={tellDeveloped}
          onRetry={tellRetry}
          source={BROKEN_PICTURE}
        />
      </View>
    )
  },
  play: tryBrokenPictureAgain,
}

export const FailedPictureComesBack: Story = {
  render: function renderPreview() {
    return <DevelopingPhotoExamples />
  },
  play: bringBackFailedPicture,
}

const styles = StyleSheet.create({
  place: {
    width: 320,
    padding: 32,
  },
})
