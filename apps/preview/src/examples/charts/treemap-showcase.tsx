import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import { Treemap } from 'touchmade/treemap'

import copy from '@/copy/treemap.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function TreemapShowcase() {
  return (
    <ShowcaseSheet>
      <Treemap
        entrance="none"
        formatValue={writeEuros}
        label={copy.sampleLabel}
        parts={copy.spending}
      />

      <Text style={styles.note}>{copy.showcaseSubtitle}</Text>
    </ShowcaseSheet>
  )
}

export function writeEuros(amount: number) {
  return copy.money.replace('{amount}', amount.toLocaleString('en-GB'))
}

const styles = StyleSheet.create({
  note: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
    textAlign: 'center',
  },
})
