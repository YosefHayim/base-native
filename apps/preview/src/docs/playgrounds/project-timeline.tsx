import { ProjectTimeline } from 'base-native/project-timeline'

import copy from '@/copy/project-timeline.json'
import { shopTasks, shopToday } from '@/pages/project-timeline-tasks'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const timelineSize = { width: '100%' as const }
const shownTasks = shopTasks.filter(function isInTheRooms({ id }) {
  return ['floor', 'paint', 'shelves', 'opening'].includes(id)
})

export const projectTimelinePlayground = createPlayground({
  control: ProjectTimeline,
  apiRows: copy.api,
  importsByPath: {
    'base-native/project-timeline': { ProjectTimeline },
  },
  start: (
    <ProjectTimeline
      defaultTasks={shownTasks}
      now={shopToday}
      onZoomChange={changesSetting('zoom')}
      style={timelineSize}
      zoom="weeks"
    />
  ),
  leavesOut: ['tasks', 'defaultTasks', 'defaultZoom'],
  dataTypes: { defaultTasks: 'TimelineTask[]', zoom: 'TimelineZoom' },
  isWide: true,
})
