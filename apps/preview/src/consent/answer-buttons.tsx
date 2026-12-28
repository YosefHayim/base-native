import { StyleSheet } from 'react-native'
import { Button } from 'touchmade/button'

import type { Consent } from './use-consent'
import { words } from './words'

interface AnswerButtonsProps {
  consent: Consent
}

// Two buttons of the kit with the same look and the same size. Nothing before
// the answer says that one of them is better.
export function AnswerButtons({ consent }: AnswerButtonsProps) {
  return (
    <div className="consent-buttons" inert={consent.answer != null}>
      <Button
        entrance="none"
        label={words.no}
        style={looks.answer}
        variant="secondary"
        onPress={consent.sayNo}
      />
      <Button
        entrance="none"
        label={words.ok}
        style={looks.answer}
        variant="secondary"
        onPress={consent.sayOk}
      />
    </div>
  )
}

const looks = StyleSheet.create({
  answer: {
    flexGrow: 1,
    flexBasis: 0,
  },
})
