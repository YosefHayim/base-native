import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Checkbox } from 'touchmade/checkbox'
import { design } from 'touchmade/design'

import { CrossedOutText } from '../../../../../packages/ui/src/choices/crossed-out-text'

interface TaskProps {
  words: string
  isDoneAtFirst?: boolean
}

function Task({ words, isDoneAtFirst = false }: TaskProps) {
  const [isDone, setIsDone] = useState(isDoneAtFirst)

  return (
    <View style={styles.task}>
      <Checkbox checked={isDone} label={words} onCheckedChange={setIsDone} />
      <CrossedOutText isCrossedOut={isDone}>{words}</CrossedOutText>
    </View>
  )
}

function Tasks() {
  return (
    <View style={styles.tasks}>
      <Task words="Buy bread" />
      <Task isDoneAtFirst words="Water the plants" />
      <Task
        isDoneAtFirst
        words="Call the dentist and move the appointment to a day next week, after the trip, in the afternoon if they have one"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  tasks: {
    gap: design.actionGap,
    padding: 24,
    maxWidth: 320,
  },
  task: {
    flexDirection: 'row',
    gap: design.actionGap,
    alignItems: 'flex-start',
  },
})

const meta = {
  title: 'Checkbox/Ticking',
  component: Tasks,
} satisfies Meta<typeof Tasks>

export default meta

type Story = StoryObj<typeof meta>

// Animations end at once in a test, so only where they end is checked here.
export const PressedBoxGetsItsCheck: Story = {
  async play({ canvas, userEvent }) {
    const [bread, plants] = canvas.getAllByRole('checkbox')

    if (bread == null || plants == null) {
      throw new Error('The two boxes are missing.')
    }

    // A box that opens ticked has its check.
    await expect(plants.querySelector('polyline')).not.toBeNull()

    await userEvent.click(bread)

    await expect(bread).toBeChecked()

    await waitFor(function checkIsFinished() {
      expect(bread.querySelector('polyline')).not.toBeNull()
    })

    await userEvent.click(bread)

    await expect(bread).not.toBeChecked()

    await waitFor(function checkIsGone() {
      expect(bread.querySelector('polyline')).toBeNull()
    })
  },
}
