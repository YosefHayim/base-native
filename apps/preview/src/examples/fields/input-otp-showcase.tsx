import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from 'touchmade/input-otp'
import { Announcement } from 'touchmade/parts/announcement'

import copy from '@/copy/input-otp.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const CORRECT_CODE = '482913'

export function InputOTPShowcase() {
  const [code, setCode] = useState('48')
  const isComplete = code.length == CORRECT_CODE.length
  const isCorrect = code == CORRECT_CODE
  const isWrong = isComplete && isCorrect == false

  function handleAgain() {
    setCode('')
  }

  return (
    <ShowcaseSheet>
      <Text style={styles.title}>{copy.showcaseTitle}</Text>
      <Text style={styles.line}>{copy.showcaseNote}</Text>

      <View style={styles.code}>
        <InputOTP
          entrance="none"
          invalid={isWrong}
          maxLength={CORRECT_CODE.length}
          success={isCorrect}
          value={code}
          onChangeText={setCode}
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </View>

      <Announcement words={readAnswer(isCorrect, isWrong)} />
      <View style={styles.answer}>
        {isCorrect && <Text style={styles.sent}>{copy.showcaseSent}</Text>}

        {isWrong && <Text style={styles.error}>{copy.showcaseWrong}</Text>}

        {isComplete == false && (
          <Text style={styles.line}>{copy.showcaseWaiting}</Text>
        )}
      </View>

      <Button
        entrance="none"
        disabled={code == ''}
        label={copy.showcaseAgain}
        variant="outline"
        onPress={handleAgain}
      />
    </ShowcaseSheet>
  )
}

function readAnswer(isCorrect: boolean, isWrong: boolean) {
  if (isCorrect) {
    return copy.showcaseSent
  }

  if (isWrong) {
    return copy.showcaseWrong
  }

  return ''
}

const styles = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  code: {
    alignSelf: 'center',
  },
  // Every answer takes the same room, so the button under it stays in place.
  answer: {
    minHeight: 20,
    justifyContent: 'center',
  },
  sent: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
    textAlign: 'center',
  },
  error: {
    color: design.destructiveInk,
    fontSize: 13,
    textAlign: 'center',
  },
})
