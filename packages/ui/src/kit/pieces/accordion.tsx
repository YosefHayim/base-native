import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from 'touchmade/accordion'

const questions = [
  { question: 'When do you open?', answer: 'Every day from nine to six.' },
  { question: 'Can I cancel?', answer: 'Yes, until the day before.' },
]

export function AccordionPiece() {
  return (
    <Accordion collapsible defaultValue="When do you open?" type="single">
      {questions.map(function showQuestion({ question, answer }) {
        return (
          <AccordionItem key={question} value={question}>
            <AccordionTrigger>{question}</AccordionTrigger>
            <AccordionContent>{answer}</AccordionContent>
          </AccordionItem>
        )
      })}
    </Accordion>
  )
}
