import copy from '@/copy/goal-bar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { GoalBarPage } from '@/pages/goal-bar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Goal bar',
    '/components/goal-bar',
    copy.description,
  )
}

export default function GoalBarRoute() {
  return <GoalBarPage />
}
