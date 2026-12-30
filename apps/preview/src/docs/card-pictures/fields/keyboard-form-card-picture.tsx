import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ChevronDownMark, ChevronUpMark } from 'touchmade/marks'

import copy from '@/copy/keyboard-form.json'

// The bar only shows while somebody types, so the still picture draws it.
export function KeyboardFormCardPicture() {
  return (
    <View aria-hidden style={styles.screen}>
      <View style={styles.field} />
      <View style={[styles.field, styles.fieldFocused]}>
        <Text style={styles.words}>{copy.streetValue}</Text>
      </View>

      <View style={styles.bar}>
        <ChevronUpMark color={design.foreground} />
        <ChevronDownMark color={design.foreground} />
        <Text style={styles.count}>{copy.sampleCount}</Text>
        <Text style={styles.done}>{copy.sampleDone}</Text>
      </View>
      <View style={styles.keyboard}>
        <View style={styles.keys} />
        <View style={styles.keys} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    width: 200,
    alignSelf: 'center',
    gap: 8,
    overflow: 'hidden',
    paddingTop: 10,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 14,
    backgroundColor: design.background,
  },
  field: {
    height: 28,
    justifyContent: 'center',
    marginHorizontal: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: design.input,
    borderRadius: 7,
  },
  fieldFocused: {
    borderColor: design.ring,
  },
  words: {
    color: design.foreground,
    fontSize: 11,
  },
  bar: {
    height: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    borderTopWidth: 1,
    borderColor: design.border,
  },
  count: {
    flex: 1,
    color: design.mutedForeground,
    fontSize: 11,
  },
  done: {
    color: design.foreground,
    fontSize: 11,
    fontWeight: '600',
  },
  keyboard: {
    gap: 5,
    marginTop: -8,
    padding: 8,
    backgroundColor: design.secondary,
  },
  keys: {
    height: 12,
    borderRadius: 3,
    backgroundColor: design.background,
  },
})
