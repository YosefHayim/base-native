import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { CompareChanges } from 'touchmade/compare-changes'
import { design } from 'touchmade/design'

import copy from '@/copy/compare-changes.json'
import { docsColors } from '@/docs/theme/docs-colors'

export function CompareChangesShowcase() {
  return (
    <View style={styles.sheet}>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <CompareChanges
        after={copy.agreementAfter}
        before={copy.agreementBefore}
        entrance="none"
        label={copy.showcaseLabel}
      />

      <View style={styles.answer}>
        <Button
          entrance="none"
          label={copy.showcaseButton}
          onPress={stayHere}
        />
      </View>
    </View>
  )
}

function stayHere() {}

const styles = StyleSheet.create({
  sheet: {
    width: '100%',
    maxWidth: 760,
    gap: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  answer: {
    alignItems: 'flex-start',
  },
})
