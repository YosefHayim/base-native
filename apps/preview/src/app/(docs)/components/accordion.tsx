import { writeControlMetadata } from '@/docs/page-metadata'
import { AccordionPage } from '@/pages/accordion-page'

export function generateMetadata() {
  return writeControlMetadata('Accordion')
}

export default function AccordionRoute() {
  return <AccordionPage />
}
