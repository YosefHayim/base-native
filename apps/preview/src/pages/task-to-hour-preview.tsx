import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { type HourTask, TaskToHour } from 'touchmade/task-to-hour'

import copy from '@/copy/task-to-hour.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function TaskToHourPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.placeNote} title={copy.placeTitle}>
        <SampleCase api={copy.wideApi} name={copy.wideName} span="full">
          <TaskToHour
            defaultTasks={copy.showcaseTasks}
            fromHour={9}
            now={552}
            style={looks.wide}
            toHour={15}
          />
        </SampleCase>

        <SampleCase api={copy.phoneApi} name={copy.phoneName} span="half">
          <TaskToHour
            dayHeight={300}
            defaultTasks={copy.showcaseTasks}
            style={looks.phone}
          />
        </SampleCase>

        <SampleCase api={copy.fullApi} name={copy.fullName} span="half">
          <FullDay />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <SampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={looks.phone}>
            <DirectionProvider direction="rtl" entrance="none">
              <TaskToHour
                defaultTasks={copy.hebrewTasks}
                fromHour={9}
                labels={hebrewWords}
                toHour={13}
              />
            </DirectionProvider>
          </View>
        </SampleCase>

        <SampleCase api={copy.longApi} name={copy.longName} span="half">
          <TaskToHour
            defaultTasks={copy.longTasks}
            disabled
            fromHour={9}
            style={looks.phone}
            toHour={13}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
      style={looks.phone}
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

const looks = StyleSheet.create({
  wide: {
    width: '100%',
    maxWidth: 640,
  },
  phone: {
    width: '100%',
    maxWidth: 380,
  },
})
