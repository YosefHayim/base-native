import { writeControlMetadata } from '@/docs/page-metadata'
import { InlineCtaPage } from '@/pages/inline-cta-page'

export function generateMetadata() {
  return writeControlMetadata('Inline call to action', '/components/inline-cta')
}

export default function InlineCtaRoute() {
  return <InlineCtaPage />
}
