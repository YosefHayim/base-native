import { StyleSheet, Text } from 'react-native'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from 'touchmade/accordion'
import { design } from 'touchmade/design'

import words from '@/copy/pricing.json'
import { writeFacts } from '@/legal/facts'
import { isOnSale } from '@/sale/checkout-link'
import { readPricingQuestions } from '@/sale/words'

import { pickPlace } from './pick-place'

const questions = readPricingQuestions(isOnSale)
const firstQuestion = pickPlace(questions, 0)

export function Questions() {
  return (
    <section id="pricing-questions">
      <h2>{words.questionsTitle}</h2>
      <div>
        <Accordion defaultValue={firstQuestion.question} type="single">
          {questions.map(function showQuestion({ question, answer }) {
            return (
              <AccordionItem key={question} value={question}>
                <AccordionTrigger>
                  <Text style={styles.question}>{question}</Text>
                </AccordionTrigger>
                <AccordionContent>
                  <Text style={styles.answer}>{writeFacts(answer)}</Text>
                </AccordionContent>
              </AccordionItem>
            )
          })}
        </Accordion>
      </div>
    </section>
  )
}

const styles = StyleSheet.create({
  question: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
    lineHeight: 26,
  },
  answer: {
    maxWidth: 600,
    color: design.mutedForeground,
    fontSize: 16,
    lineHeight: 25,
  },
})
