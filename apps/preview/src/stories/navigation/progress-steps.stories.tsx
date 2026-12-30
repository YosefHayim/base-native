import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import {
  type ProgressStep,
  ProgressSteps,
  type ProgressStepsLayout,
} from 'touchmade/progress-steps'

import copy from '@/copy/progress-steps.json'

const sampleSteps: readonly ProgressStep[] = copy.steps

interface ProgressStepsStoryProps {
  layout: ProgressStepsLayout
}

function ProgressStepsStory({ layout }: ProgressStepsStoryProps) {
  return (
    <ProgressSteps
      currentLead={copy.currentLead}
      layout={layout}
      defaultValue={copy.startingId}
      steps={sampleSteps}
    />
  )
}

function StepsOfAnApp() {
  const [heardStep, setHeardStep] = useState('nothing yet')

  return (
    <View>
      <ProgressSteps
        currentLead={copy.currentLead}
        defaultValue={copy.startingId}
        layout="vertical"
        onValueChange={setHeardStep}
        steps={sampleSteps}
      />
      <Text>The app heard {heardStep}</Text>
    </View>
  )
}

function StepTheAppDecides() {
  return (
    <ProgressSteps
      currentLead={copy.currentLead}
      layout="vertical"
      steps={sampleSteps}
      value={copy.startingId}
    />
  )
}

const meta = {
  title: 'Progress steps',
  component: ProgressStepsStory,
  args: {
    layout: 'horizontal',
  },
} satisfies Meta<typeof ProgressStepsStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pickTheThirdStep({ canvas, userEvent }: PlayStep) {
  const thirdIndex = 2
  const thirdStep = copy.steps[thirdIndex]

  const isThirdMissing = thirdStep == null

  if (isThirdMissing) {
    throw new Error('The third step is missing')
  }

  const thirdName = thirdStep.name
  const thirdButton = canvas.getByRole('button', { name: thirdName })
  const currentReadout = `${copy.currentLead} ${thirdName}`

  await userEvent.click(thirdButton)

  await waitFor(async function showTheCurrentStep() {
    await expect(canvas.getByText(currentReadout)).toBeVisible()
  })
}

async function hearThePressedStep({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Draft' }))
  await expect(canvas.getByText('The app heard draft')).toBeVisible()
}

async function keepTheStepOfTheApp({ canvas, userEvent }: PlayStep) {
  const firstButton = canvas.getByRole('button', { name: 'Draft' })

  await userEvent.click(firstButton)
  await expect(firstButton).toHaveAttribute('aria-selected', 'false')
}

export const TheAppHearsEveryStep: Story = {
  render: StepsOfAnApp,
  play: hearThePressedStep,
}

export const TheAppDecidesTheStep: Story = {
  render: StepTheAppDecides,
  play: keepTheStepOfTheApp,
}

export const Horizontal: Story = {
  args: {
    layout: 'horizontal',
  },
  play: pickTheThirdStep,
}

export const HorizontalIcons: Story = {
  args: {
    layout: 'horizontalIcons',
  },
}

export const Vertical: Story = {
  args: {
    layout: 'vertical',
  },
}

export const VerticalMinimal: Story = {
  args: {
    layout: 'verticalMinimal',
  },
}

function ProgressStepsInARow() {
  return (
    <View style={styles.row} testID="row">
      <ProgressSteps
        currentLead={copy.currentLead}
        entrance="none"
        layout="vertical"
        defaultValue={copy.startingId}
        steps={sampleSteps}
        style={styles.sharing}
      />
      <View style={styles.neighbour} />
    </View>
  )
}

async function takeTheRoomTheStyleAsksFor({ canvas }: PlayStep) {
  const row = canvas.getByTestId('row')
  const root = row.firstElementChild

  if (root == null) {
    throw new Error('The progress steps were not drawn')
  }

  const rootTop = root.getBoundingClientRect().top
  const firstWords = canvas.getByText(`${copy.currentLead}`, { exact: false })
  const wordsTop = firstWords.getBoundingClientRect().top

  await expect(root.getBoundingClientRect().width).toBe(500)
  await expect(rootTop - row.getBoundingClientRect().top).toBe(10)
  await expect(wordsTop).toBe(rootTop)
}

export const StyleShapesTheRoot: Story = {
  render: ProgressStepsInARow,
  play: takeTheRoomTheStyleAsksFor,
}

const styles = StyleSheet.create({
  row: {
    width: 600,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  sharing: {
    flex: 1,
    marginTop: 10,
  },
  neighbour: {
    width: 100,
  },
})
