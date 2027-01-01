import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import type { QrCodeSize } from 'touchmade/qr-code'
import { RippleCode } from 'touchmade/ripple-code'

import copy from '@/copy/ripple-code.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface SizeCase {
  api: string
  name: string
  size: QrCodeSize
}

const sizeCases: readonly SizeCase[] = [
  { api: copy.smallApi, name: copy.smallName, size: 'sm' },
  { api: copy.mediumApi, name: copy.mediumName, size: 'md' },
  { api: copy.largeApi, name: copy.largeName, size: 'lg' },
  { api: copy.extraApi, name: copy.extraName, size: 'xl' },
]

export function RippleCodeExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        {sizeCases.map(function showSize({ api, name, size }) {
          return (
            <ExampleCase api={api} key={size} name={name} span="half">
              <RippleCode
                entrance="none"
                label={`${copy.title}, ${name}`}
                size={size}
                text={copy.sample}
              />
            </ExampleCase>
          )
        })}
      </ExampleGroup>

      <ExampleGroup note={copy.useNote} title={copy.useTitle}>
        <ExampleCase api={copy.pressApi} name={copy.pressName} span="half">
          <BoardingCode />
        </ExampleCase>

        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <RippleCode
            entrance="none"
            label={copy.longLabel}
            size="xl"
            text={copy.longText}
          />
        </ExampleCase>

        <ExampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <DirectionProvider direction="rtl" entrance="none">
            <View style={styles.withWords}>
              <RippleCode
                entrance="none"
                label={copy.rtlLabel}
                size="lg"
                text={copy.rtlText}
              />
              <Text style={styles.words}>{copy.rtlLine}</Text>
            </View>
          </DirectionProvider>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function BoardingCode() {
  const [isTicketOpen, setIsTicketOpen] = useState(false)

  function openTicket() {
    setIsTicketOpen(true)
  }

  return (
    <View style={styles.withWords}>
      <RippleCode
        entrance="none"
        label={copy.pressLabel}
        onPress={openTicket}
        size="lg"
        text={copy.pressText}
      />
      {isTicketOpen && <Text style={styles.words}>{copy.pressOpen}</Text>}
      {isTicketOpen == false && (
        <Text style={styles.words}>{copy.pressClosed}</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  withWords: {
    alignItems: 'center',
    gap: 12,
  },
  words: {
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    lineHeight: 18,
    textAlign: 'center',
  },
})
