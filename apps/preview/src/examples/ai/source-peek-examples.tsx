import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import { SourcePeek } from 'touchmade/source-peek'

import copy from '@/copy/source-peek.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const firstSource = copy.sources.slice(0, 1)
const secondSource = copy.sources.slice(1, 2)

export function SourcePeekExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.groupNote} title={copy.groupTitle}>
        <ExampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <Text style={styles.smallWords}>
            {copy.oneSentence}
            <SourcePeek label="1" sources={firstSource} />
          </Text>
        </ExampleCase>

        <ExampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <Text style={styles.largeWords}>
            {copy.manySentence}
            <SourcePeek label="1–3" sources={copy.sources} />
          </Text>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.useNote} title={copy.useTitle}>
        <ExampleCase api={copy.heldApi} name={copy.heldName} span="half">
          <HeldPeek />
        </ExampleCase>

        <ExampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <DirectionProvider direction="rtl" entrance="none">
            <Text style={styles.words}>
              {copy.rtlSentence}
              <SourcePeek
                words={{
                  close: copy.rtlCloseLabel,
                  nextSource: copy.rtlNextLabel,
                  open: copy.rtlOpenLabel,
                  previousSource: copy.rtlPreviousLabel,
                  sourceNumber: writeSourceNumber,
                }}
                label="1–2"
                sources={copy.rtlSources}
              />
            </Text>
          </DirectionProvider>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function writeSourceNumber(sourceNumber: string): string {
  return `${copy.rtlSourceLabel} ${sourceNumber}`
}

function HeldPeek() {
  const [isOpen, setIsOpen] = useState(false)

  function showProof() {
    setIsOpen(true)
  }

  return (
    <View style={styles.held}>
      <Text style={styles.words}>
        {copy.heldSentence}
        <SourcePeek
          label="2"
          onOpenChange={setIsOpen}
          open={isOpen}
          sources={secondSource}
        />
      </Text>

      <Button
        entrance="none"
        label={copy.heldButton}
        onPress={showProof}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  smallWords: {
    color: design.foreground,
    fontSize: 14,
    lineHeight: 21,
  },
  words: {
    color: design.foreground,
    fontSize: 16,
    lineHeight: 25,
  },
  largeWords: {
    color: design.foreground,
    fontSize: 21,
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 28,
  },
  held: {
    alignItems: 'flex-start',
    gap: 14,
  },
})
