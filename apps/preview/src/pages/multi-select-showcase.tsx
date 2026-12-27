import { design } from 'base-native/design'
import { MultiSelect } from 'base-native/multi-select'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/multi-select.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function MultiSelectShowcase() {
  return (
    <ShowcaseSheet>
      <View>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <MultiSelect
        defaultValue={copy.toppingsChosen}
        entrance="none"
        label={copy.toppingsLabel}
        limit={4}
        options={copy.toppings}
        placeholder={copy.toppingsPlaceholder}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
