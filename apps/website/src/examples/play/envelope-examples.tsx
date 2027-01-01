import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Envelope } from 'touchmade/envelope'

import copy from '@/copy/envelope.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface LetterProps {
  title: string
  text: string
  sender?: string
}

export function EnvelopeExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.wayNote} title={copy.wayTitle}>
        <ExampleCase api={copy.sealedApi} name={copy.sealedName} span="half">
          <Envelope sealLetter={copy.sealedLetter}>
            <Letter
              sender={copy.sealedSender}
              text={copy.sealedText}
              title={copy.sealedTitle}
            />
          </Envelope>
        </ExampleCase>

        <ExampleCase api={copy.appApi} name={copy.appName} span="half">
          <VoucherEnvelope />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.letterNote} title={copy.letterTitle}>
        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <Envelope defaultOpen sealLetter={copy.longLetter}>
            <Letter
              sender={copy.longSender}
              text={copy.longText}
              title={copy.longTitle}
            />
          </Envelope>
        </ExampleCase>

        <ExampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <Envelope label={copy.plainOpen}>
            <Letter text={copy.plainText} title={copy.plainTitle} />
          </Envelope>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function VoucherEnvelope() {
  const [isOpen, setIsOpen] = useState(false)

  function switchOpen() {
    setIsOpen(isOpen == false)
  }

  return (
    <View style={styles.voucher}>
      <Envelope
        onOpenChange={setIsOpen}
        open={isOpen}
        sealLetter={copy.appLetter}
      >
        <Letter
          sender={copy.appCode}
          text={copy.appText}
          title={copy.appTitle}
        />
      </Envelope>

      <Button
        entrance="none"
        label={pickVoucherLabel(isOpen)}
        onPress={switchOpen}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

function Letter({ title, text, sender }: LetterProps) {
  return (
    <View style={styles.letter}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{text}</Text>
      {sender != null && <Text style={styles.sender}>{sender}</Text>}
    </View>
  )
}

function pickVoucherLabel(isOpen: boolean): string {
  if (isOpen) {
    return copy.appClose
  }

  return copy.appOpen
}

const styles = StyleSheet.create({
  voucher: {
    width: '100%',
    alignItems: 'center',
    gap: 20,
  },
  letter: {
    gap: 8,
  },
  title: {
    color: design.foreground,
    fontFamily: 'Georgia',
    fontSize: 21,
    letterSpacing: -0.4,
    lineHeight: 27,
  },
  text: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 21,
  },
  sender: {
    marginTop: 4,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
})
