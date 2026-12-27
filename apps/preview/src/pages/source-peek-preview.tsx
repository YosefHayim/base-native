import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { DirectionProvider } from 'base-native/direction'
import { SourcePeek } from 'base-native/source-peek'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/source-peek.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const firstSource = copy.sources.slice(0, 1)
const secondSource = copy.sources.slice(1, 2)

export function SourcePeekPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.groupNote} title={copy.groupTitle}>
        <SampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <Text style={looks.smallWords}>
            {copy.oneSentence}
            <SourcePeek label="1" sources={firstSource} />
          </Text>
        </SampleCase>

        <SampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <Text style={looks.largeWords}>
            {copy.manySentence}
            <SourcePeek label="1–3" sources={copy.sources} />
          </Text>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.useNote} title={copy.useTitle}>
        <SampleCase api={copy.heldApi} name={copy.heldName} span="half">
          <HeldPeek />
        </SampleCase>

        <SampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <DirectionProvider direction="rtl" entrance="none">
            <Text style={looks.words}>
              {copy.rtlSentence}
              <SourcePeek
                closeLabel={copy.rtlCloseLabel}
                label="1–2"
                nextLabel={copy.rtlNextLabel}
                openLabel={copy.rtlOpenLabel}
                previousLabel={copy.rtlPreviousLabel}
                sourceLabel={copy.rtlSourceLabel}
                sources={copy.rtlSources}
              />
            </Text>
          </DirectionProvider>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function HeldPeek() {
  const [isOpen, setIsOpen] = useState(false)

  function showProof() {
    setIsOpen(true)
  }

  return (
    <View style={looks.held}>
      <Text style={looks.words}>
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

const looks = StyleSheet.create({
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
