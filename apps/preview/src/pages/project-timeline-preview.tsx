import { ProjectTimeline } from 'base-native/project-timeline'

import copy from '@/copy/project-timeline.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import {
  earlyTasks,
  shopTasks,
  shopToday,
} from '@/pages/project-timeline-tasks'

export function ProjectTimelinePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.earlyNote} title={copy.earlyTitle}>
        <SampleCase api={copy.earlyApi} name={copy.earlyName} span="full">
          <ProjectTimeline
            defaultTasks={earlyTasks}
            entrance="none"
            now={shopToday}
            weekStartsOn="monday"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.monthsNote} title={copy.monthsTitle}>
        <SampleCase api={copy.monthsApi} name={copy.monthsName} span="half">
          <ProjectTimeline
            defaultTasks={shopTasks}
            defaultZoom="months"
            entrance="none"
            now={shopToday}
            weekStartsOn="monday"
          />
        </SampleCase>

        <SampleCase api={copy.daysApi} name={copy.daysName} span="half">
          <ProjectTimeline
            defaultTasks={shopTasks}
            defaultZoom="days"
            entrance="none"
            now={shopToday}
            weekStartsOn="monday"
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
