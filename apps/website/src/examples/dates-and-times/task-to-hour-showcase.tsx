import { StyleSheet } from 'react-native'
import { design } from 'touchmade/design'
import { TaskToHour } from 'touchmade/task-to-hour'
import { Text } from 'touchmade/text'

import copy from '@/copy/task-to-hour.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function TaskToHourShowcase() {
  return (
    <ShowcaseSheet>
      <Text style={styles.title}>{copy.showcaseTitle}</Text>

      <TaskToHour
        defaultTasks={copy.showcaseTasks}
        fromHour={9}
        now={552}
        toHour={14}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
})
