import { StyleSheet } from 'react-native'
import { TaskToHour } from 'touchmade/task-to-hour'

import copy from '@/copy/task-to-hour.json'

export function TaskToHourSample() {
  return (
    <TaskToHour
      defaultTasks={copy.showcaseTasks}
      fromHour={9}
      size="sm"
      style={looks.plan}
      toHour={11}
    />
  )
}

const looks = StyleSheet.create({
  plan: {
    width: 232,
    alignSelf: 'center',
  },
})
