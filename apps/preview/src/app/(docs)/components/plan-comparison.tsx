import { writeControlMetadata } from '@/docs/page-metadata'
import { PlanComparisonPage } from '@/pages/plan-comparison-page'

export function generateMetadata() {
  return writeControlMetadata('Plan comparison')
}

export default function PlanComparisonRoute() {
  return <PlanComparisonPage />
}
