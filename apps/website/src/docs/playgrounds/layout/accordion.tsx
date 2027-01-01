import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from 'touchmade/accordion'

import copy from '@/copy/accordion.json'

import { createPlayground } from '@/docs/playground-section/playground'

const wideFrame = { width: 320, maxWidth: '100%' } as const

export const accordionPlayground = createPlayground({
  control: Accordion,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/accordion': {
      Accordion,
      AccordionContent,
      AccordionItem,
      AccordionTrigger,
    },
  },
  start: (
    <Accordion type="single" collapsible style={wideFrame}>
      <AccordionItem value="water">
        <AccordionTrigger>{copy.showcaseSections[0]?.title}</AccordionTrigger>
        <AccordionContent>{copy.showcaseSections[0]?.body}</AccordionContent>
      </AccordionItem>
      <AccordionItem value="light">
        <AccordionTrigger>{copy.showcaseSections[1]?.title}</AccordionTrigger>
        <AccordionContent>{copy.showcaseSections[1]?.body}</AccordionContent>
      </AccordionItem>
      <AccordionItem value="repot">
        <AccordionTrigger>{copy.showcaseSections[2]?.title}</AccordionTrigger>
        <AccordionContent>{copy.showcaseSections[2]?.body}</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  leavesOut: ['type'],
})
