import { StyleSheet, Text } from 'react-native'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from 'touchmade/accordion'
import { design } from 'touchmade/design'

import { writeFacts } from '@/legal/facts'
import { isOnSale } from '@/sale/checkout-link'
import { readFrontQuestions } from '@/sale/words'

import words from './words.json'

const { questions } = words
const shownQuestions = readFrontQuestions(isOnSale)

// Answered by the kit's own accordion.
export function Questions() {
  return (
    <section className="front-section" id="front-questions">
      <h2>{questions.title}</h2>

      <Accordion
        collapsible
        defaultValue={shownQuestions[0]?.question ?? ''}
        entrance="none"
        type="single"
      >
        {shownQuestions.map(function showQuestion({ question, answer }) {
          return (
            <AccordionItem key={question} value={question}>
              <AccordionTrigger style={styles.trigger}>
                <Text style={styles.question}>{question}</Text>
              </AccordionTrigger>
              <AccordionContent>
                <Text style={styles.answer}>{writeFacts(answer)}</Text>
              </AccordionContent>
            </AccordionItem>
          )
        })}
      </Accordion>
    </section>
  )
}

const styles = StyleSheet.create({
  trigger: {
    paddingVertical: 20,
  },
  question: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 20,
    fontWeight: '500',
    letterSpacing: -0.4,
    lineHeight: 28,
  },
  answer: {
    maxWidth: 560,
    paddingBottom: 10,
    color: design.mutedForeground,
    fontSize: 17,
    lineHeight: 27,
  },
})
