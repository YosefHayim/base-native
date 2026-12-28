import copy from '@/copy/habit-garden.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { HabitGardenPage } from '@/pages/habit-garden-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Habit garden',
    '/components/habit-garden',
    copy.description,
  )
}

export default function HabitGardenRoute() {
  return <HabitGardenPage />
}
