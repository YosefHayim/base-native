import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { MultiSelect } from 'touchmade/multi-select'

import copy from '@/copy/multi-select.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function MultiSelectShowcase() {
  return (
    <ShowcaseSheet>
      <View>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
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

const styles = StyleSheet.create({
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
