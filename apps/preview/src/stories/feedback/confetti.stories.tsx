import type { Meta, StoryObj } from '@storybook/react-native'
import { useRef, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect } from 'storybook/test'
import { Button } from 'touchmade/button'
import { Confetti, type ConfettiHandle } from 'touchmade/confetti'

import copy from '@/copy/confetti.json'
import { ConfettiShowcase } from '@/examples/feedback/confetti-showcase'

function FinishedShowers() {
  const confetti = useRef<ConfettiHandle>(null)
  const [finishedCount, setFinishedCount] = useState(0)

  function handlePress() {
    confetti.current?.fire()
  }

  function countFinished() {
    setFinishedCount(function addOne(currentCount) {
      return currentCount + 1
    })
  }

  return (
    <View style={styles.stage}>
      <Text>{`Finished: ${finishedCount}`}</Text>
      <Button entrance="none" label={copy.fire} onPress={handlePress} />
      <Confetti onFinish={countFinished} ref={confetti} />
    </View>
  )
}

const styles = StyleSheet.create({
  stage: {
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

const meta = {
  title: 'Confetti',
  component: ConfettiShowcase,
} satisfies Meta<typeof ConfettiShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function reachGoalTwice({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText(copy.showcaseSave))
  await expect(canvas.getByText(copy.showcaseReached)).toBeVisible()

  await userEvent.click(canvas.getByText(copy.showcaseRestart))
  await expect(canvas.getByText(copy.showcaseGoal)).toBeVisible()

  await userEvent.click(canvas.getByText(copy.showcaseSave))
  await expect(canvas.getByText(copy.showcaseReached)).toBeVisible()
}

async function touchButtonBelow({ canvas }: PlayStep) {
  const button = canvas.getByRole('button')
  const frame = button.getBoundingClientRect()

  const touched = document.elementFromPoint(
    frame.left + frame.width / 2,
    frame.top + frame.height / 2,
  )

  await expect(button.contains(touched)).toBe(true)
}

// Animated jumps to the end inside these tests, so a shower ends at once.
async function finishTwoShowers({
  canvas,
  canvasElement,
  userEvent,
}: PlayStep) {
  const button = canvas.getByRole('button')

  await userEvent.click(button)
  await userEvent.click(button)

  await expect(await canvas.findByText('Finished: 2')).toBeVisible()

  const paperArea = canvasElement.querySelector('[aria-hidden="true"]')

  await expect(paperArea).toBeEmptyDOMElement()
}

export const GoalReachedAgain: Story = {
  play: reachGoalTwice,
}

export const TouchesReachWhatIsBelow: Story = {
  render: FinishedShowers,
  play: touchButtonBelow,
}

export const PiecesLeaveWhenTheShowerEnds: Story = {
  render: FinishedShowers,
  play: finishTwoShowers,
}
