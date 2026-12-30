import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { ProjectTimeline } from 'touchmade/project-timeline'
import { Text } from 'touchmade/text'

import copy from '@/copy/project-timeline.json'
import { docsColors } from '@/docs/theme/docs-colors'
import {
  shopTasks,
  shopToday,
} from '@/examples/dates-and-times/project-timeline-tasks'

export function ProjectTimelineShowcase() {
  return (
    <View style={styles.sheet}>
      <View style={styles.head}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.note}>{copy.showcaseNote}</Text>
      </View>

      <ProjectTimeline
        defaultTasks={shopTasks}
        entrance="none"
        now={shopToday}
        weekStartsOn="monday"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  sheet: {
    width: '100%',
    gap: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  head: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 26,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
