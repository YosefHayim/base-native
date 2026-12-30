import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { KanbanBoard } from 'touchmade/kanban-board'

import copy from '@/copy/kanban-board.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.quiet}>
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
    <View style={styles.task}>
      <Text style={styles.name}>{task.label}</Text>
      <View style={styles.facts}>
        <Avatar entrance="none" name={task.owner} size="sm" />
        <Text style={styles.quiet}>{task.due}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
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
