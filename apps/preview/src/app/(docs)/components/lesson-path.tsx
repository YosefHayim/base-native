import copy from '@/copy/lesson-path.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { LessonPathPage } from '@/pages/lesson-path-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Lesson path',
    '/components/lesson-path',
    copy.description,
  )
}

export default function LessonPathRoute() {
  return <LessonPathPage />
}
