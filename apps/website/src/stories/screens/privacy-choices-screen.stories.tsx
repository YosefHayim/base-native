import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { PrivacyChoicesScreen } from 'touchmade/privacy-choices-screen'

import copy from '@/copy/privacy-choices-screen.json'
import { examplePurposes } from '@/docs/example-apps/privacy-choices-example'

const { visits, ads, orders } = copy.purposes

async function saveChoice() {}

async function loseConnection() {
  throw new Error('No connection')
}

const meta: Meta<typeof PrivacyChoicesScreen> = {
  title: 'Privacy choices screen',
  component: PrivacyChoicesScreen,
  args: {
    purposes: examplePurposes,
    onDone: fn(),
    onSave: fn(saveChoice),
  },
  decorators: [
    function standOnAPhone(Story) {
      return (
        <View style={styles.phone}>
          <Story />
        </View>
      )
    },
  ],
}

const styles = StyleSheet.create({
  phone: {
    width: 360,
    height: 720,
  },
})

export default meta

type Story = StoryObj<typeof PrivacyChoicesScreen>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function press({ canvas, userEvent }: PlayStep, name: string) {
  const button = await canvas.findByRole('button', { name })

  await userEvent.click(button)
}

async function switchAds({ canvas, userEvent }: PlayStep) {
  const adsSwitch = await canvas.findByRole('switch', {
    name: `${ads.title}, ${ads.line}`,
  })

  await userEvent.click(adsSwitch)

  return adsSwitch
}

async function sayNoInOnePress(step: PlayStep) {
  const switches = await step.canvas.findAllByRole('switch')

  // Nothing is on before a yes, and the necessary ones have no switch.
  await expect(switches).toHaveLength(3)

  for (const purposeSwitch of switches) {
    await expect(purposeSwitch).not.toBeChecked()
  }

  await press(step, 'Only necessary')
  await step.canvas.findByText('Your choice is saved')
  await expect(step.args.onSave).toHaveBeenCalledWith([])

  await press(step, 'Done')
  await expect(step.args.onDone).toHaveBeenCalledTimes(1)
}

async function sayYesInOnePress(step: PlayStep) {
  await press(step, 'Accept all')
  await step.canvas.findByText('Your choice is saved')
  await expect(step.args.onSave).toHaveBeenCalledWith([
    'visits',
    'ideas',
    'ads',
  ])
}

async function seeWhoGetsIt(step: PlayStep) {
  const { args, canvas } = step

  await canvas.findByText('Also goes to Parcelry')
  await switchAds(step)
  await canvas.findByText('Also goes to Adlane, Tallywell, Parcelry')

  await press(step, 'Save my choice')
  await canvas.findByText('Your choice is saved')
  await expect(args.onSave).toHaveBeenCalledWith(['ads'])
}

async function keepSwitchesAfterAFailure(step: PlayStep) {
  const adsSwitch = await switchAds(step)

  await press(step, 'Save my choice')
  await step.canvas.findByText(
    "That didn't save. Check your connection and try again.",
  )
  await expect(adsSwitch).toBeChecked()
}

async function readWhatExactly(step: PlayStep) {
  await press(step, `What exactly: ${visits.title}`)
  await expect(await step.canvas.findByText(visits.keptFor)).toBeVisible()
  await expect(step.canvas.getByText(orders.title)).toBeVisible()
}

async function claimNothingOffline(step: PlayStep) {
  await switchAds(step)
  await press(step, 'Save my choice')

  await expect(step.args.onSave).not.toHaveBeenCalled()
  await expect(step.canvas.queryByText('Your choice is saved')).toBeNull()
}

async function giveNoConsentUnsaved(step: PlayStep) {
  await press(step, 'Accept all')
  await step.canvas.findAllByText(noConsentReason)

  for (const purposeSwitch of step.canvas.getAllByRole('switch')) {
    await expect(purposeSwitch).not.toBeChecked()
  }
}

function noConsentReason(words: string) {
  return words.startsWith("That didn't save") || words.startsWith("You're off")
}

export const AcceptAllDoesNotSave: Story = {
  args: { onSave: fn(loseConnection) },
  play: giveNoConsentUnsaved,
}

export const AcceptAllOffline: Story = {
  args: { status: 'offline' },
  play: giveNoConsentUnsaved,
}

export const OnlyNecessary: Story = { play: sayNoInOnePress }

export const AcceptAll: Story = { play: sayYesInOnePress }

export const OwnChoice: Story = { play: seeWhoGetsIt }

export const DoesNotSave: Story = {
  args: { onSave: fn(loseConnection) },
  play: keepSwitchesAfterAFailure,
}

export const Offline: Story = {
  args: { status: 'offline' },
  play: claimNothingOffline,
}

export const WhatExactly: Story = { play: readWhatExactly }
