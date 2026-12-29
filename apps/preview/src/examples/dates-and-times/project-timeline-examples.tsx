import { ProjectTimeline } from 'touchmade/project-timeline'

import copy from '@/copy/project-timeline.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import {
  earlyTasks,
  shopTasks,
  shopToday,
} from '@/examples/dates-and-times/project-timeline-tasks'

export function ProjectTimelineExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.earlyNote} title={copy.earlyTitle}>
        <ExampleCase api={copy.earlyApi} name={copy.earlyName} span="full">
          <ProjectTimeline
            defaultTasks={earlyTasks}
            entrance="none"
            now={shopToday}
            weekStartsOn="monday"
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.monthsNote} title={copy.monthsTitle}>
        <ExampleCase api={copy.monthsApi} name={copy.monthsName} span="half">
          <ProjectTimeline
            defaultTasks={shopTasks}
            defaultZoom="months"
            entrance="none"
            now={shopToday}
            weekStartsOn="monday"
          />
        </ExampleCase>

        <ExampleCase api={copy.daysApi} name={copy.daysName} span="half">
          <ProjectTimeline
            defaultTasks={shopTasks}
            defaultZoom="days"
            entrance="none"
            now={shopToday}
            weekStartsOn="monday"
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
