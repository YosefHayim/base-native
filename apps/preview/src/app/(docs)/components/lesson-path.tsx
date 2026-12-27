import { writeControlMetadata } from '@/docs/page-metadata'
import { LessonPathPage } from '@/pages/lesson-path-page'

export function generateMetadata() {
  return writeControlMetadata('Lesson path')
}

export default function LessonPathRoute() {
  return <LessonPathPage />
}
