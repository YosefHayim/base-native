import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from 'base-native/accordion'

import copy from '@/copy/accordion.json'

interface AccordionSectionCopy {
  body: string
  sectionKey: string
  title: string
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

function showAccordionSection(section: AccordionSectionCopy) {
  return (
    <AccordionItem key={section.sectionKey} value={section.sectionKey}>
      <AccordionTrigger>{section.title}</AccordionTrigger>
      <AccordionContent>{section.body}</AccordionContent>
    </AccordionItem>
  )
}

export function AccordionSample() {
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
