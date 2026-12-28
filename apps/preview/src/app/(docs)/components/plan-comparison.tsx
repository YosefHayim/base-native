import copy from '@/copy/plan-comparison.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PlanComparisonPage } from '@/pages/plan-comparison-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Plan comparison',
    '/components/plan-comparison',
    copy.description,
  )
}

export default function PlanComparisonRoute() {
  return <PlanComparisonPage />
}
