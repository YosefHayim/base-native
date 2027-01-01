import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import { Text } from 'touchmade/text'

import { GlidingList } from '../../../../../packages/ui/src/motion/gliding-list/gliding-list'

interface TaskListProps {
  wraps?: boolean
}

const FIRST_TASKS = ['Milk', 'Eggs', 'Rye bread', 'Coffee beans']

function TaskList({ wraps = false }: TaskListProps) {
  const [tasks, setTasks] = useState<readonly string[]>(FIRST_TASKS)

  function addTask() {
    setTasks(['Apples', ...tasks])
  }

  function reverseTasks() {
    setTasks(tasks.toReversed())
  }

  function showTask(task: string) {
    function removeTask() {
      setTasks(
        tasks.filter(function isOtherTask(other) {
          return other != task
        }),
      )
    }

    return (
      <Pressable
        accessibilityRole="button"
        key={task}
        onPress={removeTask}
        style={styles.task}
      >
        <Text style={styles.words}>{task}</Text>
      </Pressable>
    )
  }

  let listStyle = styles.column

  if (wraps) {
    listStyle = styles.wrapping
  }

  return (
    <View style={styles.page}>
      <Pressable accessibilityRole="button" onPress={addTask}>
        <Text style={styles.words}>Add</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={reverseTasks}>
        <Text style={styles.words}>Reverse</Text>
      </Pressable>
      <GlidingList style={listStyle}>{tasks.map(showTask)}</GlidingList>
    </View>
  )
}

const meta = {
  title: 'Gliding list',
  component: TaskList,
} satisfies Meta<typeof TaskList>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function removesAndAddsRows({ canvas, userEvent }: PlayStep) {
  const bread = canvas.getByRole('button', { name: 'Rye bread' })
  const oldTop = bread.getBoundingClientRect().top

  await userEvent.click(canvas.getByRole('button', { name: 'Eggs' }))

  // It is out of the screen reader's way at once, and then gone.
  await expect(canvas.queryByRole('button', { name: 'Eggs' })).toBeNull()
  await waitFor(function isGone() {
    expect(canvas.queryByText('Eggs')).toBeNull()
  })
  await waitFor(function breadMovedUp() {
    expect(bread.getBoundingClientRect().top).toBeLessThan(oldTop)
  })

  await userEvent.click(canvas.getByRole('button', { name: 'Add' }))
  await expect(canvas.getByRole('button', { name: 'Apples' })).toBeVisible()
}

export const RightToLeft: Story = {
  render: function showRightToLeft() {
    return (
      <DirectionProvider direction="rtl" entrance="none">
        <View dir="rtl">
          <TaskList wraps />
        </View>
      </DirectionProvider>
    )
  },
}

export const Default: Story = { play: removesAndAddsRows }

export const Tags: Story = { args: { wraps: true } }

const styles = StyleSheet.create({
  page: { width: 288, maxWidth: '100%', gap: 12 },
  words: { color: design.foreground },
  column: { gap: 8 },
  wrapping: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  task: {
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
})
