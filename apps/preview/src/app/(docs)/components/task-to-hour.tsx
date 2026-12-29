import copy from '@/copy/task-to-hour.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TaskToHourPage } from '@/pages/task-to-hour-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Task to hour',
    '/components/task-to-hour',
    copy.description,
  )
}

export default function TaskToHourRoute() {
  return <TaskToHourPage />
}
