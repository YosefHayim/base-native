import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from 'base-native/accordion'
import { Card, CardTitle } from 'base-native/card'

import copy from '@/copy/pottery-studio.json'

export function FirstVisit() {
  return (
    <Card entrance="none">
      <CardTitle>{copy.visitTitle}</CardTitle>

      <Accordion collapsible entrance="none" type="single">
        {copy.visitQuestions.map(function showQuestion({ question, answer }) {
          return (
            <AccordionItem key={question} value={question}>
              <AccordionTrigger>{question}</AccordionTrigger>
              <AccordionContent>{answer}</AccordionContent>
            </AccordionItem>
          )
        })}
      </Accordion>
    </Card>
  )
}
