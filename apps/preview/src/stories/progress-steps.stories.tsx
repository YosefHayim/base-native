import type { Meta, StoryObj } from '@storybook/react-native'
import {
  ProgressSteps,
  type ProgressStep,
  type ProgressStepsLayout,
} from 'base-native/progress-steps'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/progress-steps.json'

const sampleSteps: readonly ProgressStep[] = copy.steps

interface ProgressStepsStoryProps {
  layout: ProgressStepsLayout
}

function ProgressStepsStory({ layout }: ProgressStepsStoryProps) {
  return (
    <ProgressSteps
      completeMark={copy.completeMark}
      currentLead={copy.currentLead}
      layout={layout}
      startingId={copy.startingId}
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
