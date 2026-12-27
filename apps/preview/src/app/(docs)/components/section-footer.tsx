import { writeControlMetadata } from '@/docs/page-metadata'
import { SectionFooterPage } from '@/pages/section-footer-page'

export function generateMetadata() {
  return writeControlMetadata('Section footer', '/components/section-footer')
}

export default function SectionFooterRoute() {
  return <SectionFooterPage />
}
