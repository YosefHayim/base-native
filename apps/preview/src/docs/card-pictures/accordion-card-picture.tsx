import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from 'touchmade/accordion'

import copy from '@/copy/accordion.json'

interface AccordionSectionCopy {
  body: string
  sectionKey: string
  title: string
}

export function AccordionCardPicture() {
  return (
    <Accordion
      collapsible
      defaultValue={copy.firstSectionKey}
      entrance="none"
      type="single"
    >
      {accordionSections.map(showAccordionSection)}
    </Accordion>
  )
}

function showAccordionSection(section: AccordionSectionCopy) {
  return (
    <AccordionItem key={section.sectionKey} value={section.sectionKey}>
      <AccordionTrigger>{section.title}</AccordionTrigger>
      <AccordionContent>{section.body}</AccordionContent>
    </AccordionItem>
  )
}

const accordionSections: readonly AccordionSectionCopy[] = [
  {
    body: copy.firstBody,
    sectionKey: copy.firstSectionKey,
    title: copy.firstTitle,
  },
  {
    body: copy.secondBody,
    sectionKey: copy.secondSectionKey,
    title: copy.secondTitle,
  },
]
