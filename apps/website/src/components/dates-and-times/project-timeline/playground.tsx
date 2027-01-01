import { ProjectTimeline } from 'touchmade/project-timeline'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import { shopTasks, shopToday } from './tasks'
import copy from './words.json'

const timelineSize = { width: '100%' as const }
const shownTasks = shopTasks.filter(function isInTheRooms({ id }) {
  return ['floor', 'paint', 'shelves', 'opening'].includes(id)
})

export const projectTimelinePlayground = createPlayground({
  control: ProjectTimeline,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/project-timeline': { ProjectTimeline },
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
