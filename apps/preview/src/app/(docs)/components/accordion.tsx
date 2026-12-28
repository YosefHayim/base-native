import copy from '@/copy/accordion.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { AccordionPage } from '@/pages/accordion-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Accordion',
    '/components/accordion',
    copy.description,
  )
}

export default function AccordionRoute() {
  return <AccordionPage />
}
