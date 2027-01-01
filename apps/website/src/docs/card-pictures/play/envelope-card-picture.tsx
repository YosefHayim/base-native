import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import { Envelope } from 'touchmade/envelope'

import copy from '@/copy/envelope.json'

export function EnvelopeCardPicture() {
  return (
    <Envelope
      label={copy.showcaseOpen}
      sealLetter={copy.showcaseSealLetter}
      style={styles.envelope}
    >
      <Text style={styles.title}>{copy.sampleTitle}</Text>
      <Text style={styles.text}>{copy.sampleText}</Text>
    </Envelope>
  )
}

const styles = StyleSheet.create({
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
