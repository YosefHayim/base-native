import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { type HourTask, TaskToHour } from 'touchmade/task-to-hour'

import copy from '@/copy/task-to-hour.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function TaskToHourExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.placeNote} title={copy.placeTitle}>
        <ExampleCase api={copy.wideApi} name={copy.wideName} span="full">
          <TaskToHour
            defaultTasks={copy.showcaseTasks}
            fromHour={9}
            now={552}
            style={styles.wide}
            toHour={15}
          />
        </ExampleCase>

        <ExampleCase api={copy.phoneApi} name={copy.phoneName} span="half">
          <TaskToHour
            dayHeight={300}
            defaultTasks={copy.showcaseTasks}
            style={styles.phone}
          />
        </ExampleCase>

        <ExampleCase api={copy.fullApi} name={copy.fullName} span="half">
          <FullDay />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={styles.phone}>
            <DirectionProvider direction="rtl" entrance="none">
              <TaskToHour
                defaultTasks={copy.hebrewTasks}
                fromHour={9}
                words={hebrewWords}
                toHour={13}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <TaskToHour
            defaultTasks={copy.longTasks}
            disabled
            fromHour={9}
            style={styles.phone}
            toHour={13}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function FullDay() {
  const [tasks, setTasks] = useState<HourTask[]>(copy.fullTasks)

  function saveTask(changedTask: HourTask) {
    const nextTasks = tasks.map(function pickTask(task) {
      if (task.id == changedTask.id) {
        return changedTask
      }

      return task
    })

    setTasks(nextTasks)
  }

  return (
    <TaskToHour
      fromHour={9}
      onTaskChange={saveTask}
      style={styles.phone}
      tasks={tasks}
      toHour={13}
    />
  )
}

const hebrewWords = {
  openTasks: 'משימות פתוחות',
  howToPlace: 'גוררים משימה ליום, או לוחצים ובוחרים שעה',
  chooseHour(title: string) {
    return `באיזו שעה ${title}`
  },
  noOpenTasks: 'לכל משימה יש שעה',
  backToList: 'חזרה לרשימה',
  writeLength(minutes: number) {
    return `${minutes} דק׳`
  },
  backInList(title: string) {
    return `${title} חזרה לרשימה`
  },
}

const styles = StyleSheet.create({
  wide: {
    width: '100%',
    maxWidth: 640,
  },
  phone: {
    width: '100%',
    maxWidth: 380,
  },
})
