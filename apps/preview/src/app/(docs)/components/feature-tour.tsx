import copy from '@/copy/feature-tour.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FeatureTourPage } from '@/pages/feature-tour-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Feature tour',
    '/components/feature-tour',
    copy.description,
  )
}

export default function FeatureTourRoute() {
  return <FeatureTourPage />
}
