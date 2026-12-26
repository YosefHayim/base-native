import type { Meta, StoryObj } from '@storybook/react-native'
import {
  type ProgressStep,
  ProgressSteps,
  type ProgressStepsLayout,
} from 'base-native/progress-steps'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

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
    <View style={looks.row} testID="row">
      <ProgressSteps
        currentLead={copy.currentLead}
        entrance="none"
        layout="vertical"
        defaultValue={copy.startingId}
        steps={sampleSteps}
        style={looks.sharing}
      />
      <View style={looks.neighbour} />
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

const looks = StyleSheet.create({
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
