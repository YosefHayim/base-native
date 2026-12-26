import { writeControlMetadata } from '@/docs/page-metadata'
import { InlineCtaPage } from '@/pages/inline-cta-page'

export function generateMetadata() {
  return writeControlMetadata('Inline call to action')
}

export default function InlineCtaRoute() {
  return <InlineCtaPage />
}
