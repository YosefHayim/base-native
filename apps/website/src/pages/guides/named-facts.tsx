import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { GuideText } from '@/docs/guide/guide-text'
import { docsColors } from '@/docs/theme/docs-colors'

interface NamedFact {
  id: string
  name: string
  line: string
}

interface NamedFactsProps {
  facts: readonly NamedFact[]
}

// Short things to know, one below the other. A name may hold code.
export function NamedFacts({ facts }: NamedFactsProps) {
  return <View>{facts.map(showFact)}</View>
}

function showFact({ id, name, line }: NamedFact) {
  return (
    <View key={id} style={styles.fact}>
      <Text style={styles.name} testID="guide-fact">
        {name}
      </Text>
      <GuideText lines={[line]} />
    </View>
  )
}

const styles = StyleSheet.create({
  fact: {
    gap: 6,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  name: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 26,
  },
})
