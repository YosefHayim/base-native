import { StyleSheet } from 'react-native'
import { TaskToHour } from 'touchmade/task-to-hour'

import copy from '@/copy/task-to-hour.json'

export function TaskToHourCardPicture() {
  return (
    <TaskToHour
      defaultTasks={copy.showcaseTasks}
      fromHour={9}
      size="sm"
      style={styles.plan}
      toHour={11}
    />
  )
}

const styles = StyleSheet.create({
  plan: {
    width: 232,
    alignSelf: 'center',
  },
})
