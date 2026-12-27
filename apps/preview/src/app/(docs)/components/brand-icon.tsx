import { writeControlMetadata } from '@/docs/page-metadata'
import { BrandIconPage } from '@/pages/brand-icon-page'

export function generateMetadata() {
  return writeControlMetadata('Brand icon', '/components/brand-icon')
}

export default function BrandIconRoute() {
  return <BrandIconPage />
}
