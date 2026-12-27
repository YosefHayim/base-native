import { writeControlMetadata } from '@/docs/page-metadata'
import { AccordionPage } from '@/pages/accordion-page'

export function generateMetadata() {
  return writeControlMetadata('Accordion', '/components/accordion')
}

export default function AccordionRoute() {
  return <AccordionPage />
}
