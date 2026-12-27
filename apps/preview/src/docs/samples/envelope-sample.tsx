import { design } from 'base-native/design'
import { Envelope } from 'base-native/envelope'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/envelope.json'

export function EnvelopeSample() {
  return (
    <Envelope
      label={copy.showcaseOpen}
      sealLetter={copy.showcaseSealLetter}
      style={looks.envelope}
    >
      <Text style={looks.title}>{copy.sampleTitle}</Text>
      <Text style={looks.text}>{copy.sampleText}</Text>
    </Envelope>
  )
}

const looks = StyleSheet.create({
  envelope: {
    width: 200,
  },
  title: {
    color: design.foreground,
    fontFamily: 'Georgia',
    fontSize: 18,
    lineHeight: 23,
    textAlign: 'center',
  },
  text: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
})
