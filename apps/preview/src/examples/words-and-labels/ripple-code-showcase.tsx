import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { RippleCode } from 'touchmade/ripple-code'

import copy from '@/copy/ripple-code.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function RippleCodeShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.row}>
        <Text style={looks.title}>{copy.showcase.heading}</Text>
        <Text style={looks.quiet}>{copy.showcase.place}</Text>
      </View>

      <View style={looks.code}>
        <RippleCode
          entrance="none"
          label={copy.showcase.label}
          size="xl"
          text={copy.showcase.pass}
        />
      </View>

      <View style={looks.words}>
        <Text style={looks.guest}>{copy.showcase.guest}</Text>
        <View style={looks.row}>
          <Text style={looks.quiet}>{copy.showcase.visit}</Text>
          <Text style={looks.time}>{copy.showcase.time}</Text>
        </View>
      </View>

      <Text style={looks.hint}>{copy.showcase.hint}</Text>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    lineHeight: 18,
  },
  // The plate of the code stays white, so in the dark it lies on the sheet like
  // a printed card.
  code: {
    alignItems: 'center',
  },
  words: {
    gap: 4,
  },
  guest: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  time: {
    color: design.foreground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
  hint: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: design.border,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
})
