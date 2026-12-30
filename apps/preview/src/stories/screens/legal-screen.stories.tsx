import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { LegalScreen } from 'touchmade/legal-screen'

import copy from '@/copy/legal-screen.json'
import { waitForever } from '@/stories/steps/wait'

const meta = {
  title: 'Legal screen',
  component: LegalScreen,
  args: {
    ...copy.terms,
    onAccept: fn(),
    onAsk: fn(),
    onSectionChange: fn(),
  },
  decorators: [
    function PhoneHigh(Story) {
      return (
        <View style={styles.phone}>
          <Story />
        </View>
      )
    },
  ],
} satisfies Meta<typeof LegalScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const RENEWAL =
  'Your membership renews every month until you stop it, and stopping takes two taps.'

async function agreeWithoutScrolling({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'I agree' }))
  await expect(args.onAccept).toHaveBeenCalledTimes(1)
}

async function jumpToAPart({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Contents' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Paying, Changed' }))
  await waitFor(function payingIsCurrent() {
    expect(args.onSectionChange).toHaveBeenLastCalledWith('payment')
  })
  await expect(canvas.getByText(RENEWAL)).toBeVisible()
}

async function readToTheEnd({ canvas, args }: PlayStep) {
  canvas.getByRole('button', { name: 'Ask us about this' }).scrollIntoView()

  await waitFor(function lastPartIsCurrent() {
    expect(args.onSectionChange).toHaveBeenLastCalledWith('changes')
  })
}

async function openAPartFromTheShortVersion({ canvas, userEvent }: PlayStep) {
  const fullSentence = copy.terms.sections[3]?.paragraphs[1] ?? ''

  await expect(canvas.queryByText(fullSentence)).toBeNull()
  await userEvent.click(canvas.getByText(RENEWAL))
  await expect(canvas.getByText(fullSentence)).toBeVisible()
  await waitFor(function partIsAtTheTop() {
    const contents = canvas.getByRole('button', { name: 'Contents' })

    expect(contents).toHaveTextContent('Paying')
  })
}

async function loseTheConnection({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'I agree' }))
  await expect(
    await canvas.findByText(
      "We couldn't save that. Check your connection and try again.",
    ),
  ).toBeVisible()
}

async function pressTwiceWhileWaiting({ canvas, userEvent, args }: PlayStep) {
  const agree = canvas.getByRole('button', { name: 'I agree' })

  await userEvent.click(agree)
  await expect(agree).toBeDisabled()
  await expect(args.onAccept).toHaveBeenCalledTimes(1)
}

export const Terms: Story = {
  play: agreeWithoutScrolling,
}

export const Contents: Story = {
  play: jumpToAPart,
}

export const ShortLastPart: Story = {
  play: readToTheEnd,
}

export const InShort: Story = {
  args: { defaultVersion: 'short' },
  play: openAPartFromTheShortVersion,
}

export const NoConnection: Story = {
  args: {
    onAccept: fn(async function loseConnection() {
      throw new Error('Network request failed')
    }),
  },
  play: loseTheConnection,
}

export const Waiting: Story = {
  args: {
    onAccept: fn(async function neverAnswer() {
      await waitForever()
    }),
  },
  play: pressTwiceWhileWaiting,
}

export const PrivacyPolicy: Story = {
  render: function showPrivacyPolicy() {
    return <LegalScreen {...copy.privacy} />
  },
}

const styles = StyleSheet.create({
  phone: {
    width: 390,
    height: 740,
  },
})
