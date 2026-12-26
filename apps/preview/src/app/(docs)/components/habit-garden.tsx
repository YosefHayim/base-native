import { writeControlMetadata } from '@/docs/page-metadata'
import { HabitGardenPage } from '@/pages/habit-garden-page'

export function generateMetadata() {
  return writeControlMetadata('Habit garden')
}

export default function HabitGardenRoute() {
  return <HabitGardenPage />
}
