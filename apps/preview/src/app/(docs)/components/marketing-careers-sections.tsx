import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingCareersSectionsPage } from '@/pages/marketing-careers-sections-page'

export function generateMetadata() {
  return writeControlMetadata('Careers sections')
}

export default function MarketingCareersSectionsRoute() {
  return <MarketingCareersSectionsPage />
}
