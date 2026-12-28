import copy from '@/copy/inline-cta.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { InlineCtaPage } from '@/pages/inline-cta-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Inline call to action',
    '/components/inline-cta',
    copy.description,
  )
}

export default function InlineCtaRoute() {
  return <InlineCtaPage />
}
