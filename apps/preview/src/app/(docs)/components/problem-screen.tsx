import copy from '@/copy/problem-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ProblemScreenPage } from '@/pages/problem-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Problem screen',
    '/components/problem-screen',
    copy.description,
  )
}

export default function ProblemScreenRoute() {
  return <ProblemScreenPage />
}
