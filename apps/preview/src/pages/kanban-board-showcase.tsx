import { Avatar } from 'base-native/avatar'
import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { KanbanBoard } from 'base-native/kanban-board'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/kanban-board.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

type Task = (typeof copy.showcaseCards)[number]

export function KanbanBoardShowcase() {
  const [tasks, setTasks] = useState(copy.showcaseCards)

  const doneTasks = tasks.filter(function isDone(task) {
    return task.columnId == 'done'
  })

  function startAgain() {
    setTasks(copy.showcaseCards)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.quiet}>
          {`${doneTasks.length} ${copy.showcaseOf} ${tasks.length} ${copy.showcaseDone}`}
        </Text>
      </View>

      <KanbanBoard
        cards={tasks}
        columns={copy.showcaseColumns}
        label={copy.showcaseBoard}
        onCardsChange={setTasks}
        renderCard={drawTask}
      />

      <Button
        disabled={tasks == copy.showcaseCards}
        entrance="none"
        label={copy.showcaseAgain}
        onPress={startAgain}
        size="sm"
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

function drawTask(task: Task) {
  return (
    <View style={looks.task}>
      <Text style={looks.name}>{task.label}</Text>
      <View style={looks.facts}>
        <Avatar entrance="none" name={task.owner} size="sm" />
        <Text style={looks.quiet}>{task.due}</Text>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  task: {
    gap: 10,
  },
  name: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: -0.1,
    lineHeight: 19,
  },
  facts: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
})
