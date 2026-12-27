import { design } from 'base-native/design'
import { StyleSheet, Text, View } from 'react-native'

import type { CatalogueLiveEntry } from './catalogue'
import { catalogueSamples } from './catalogue-samples'
import { docsColors } from './docs-colors'
import { HoverLink } from './hover-link'
import { SampleFrame } from './samples/sample-frame'

interface CatalogueCardProps {
  entry: CatalogueLiveEntry
}

export function CatalogueCard({ entry }: CatalogueCardProps) {
  const Sample = catalogueSamples[entry.href]

  return (
    <HoverLink
      accessibilityLabel={entry.name}
      href={entry.href}
      hoveredStyle={looks.hoveredCard}
      style={looks.card}
    >
      <SampleFrame>
        <Sample />
      </SampleFrame>

      <View style={looks.caption}>
        <Text numberOfLines={1} style={looks.name}>
          {entry.name}
        </Text>
      </View>
    </HoverLink>
  )
}

const looks = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: design.background,
  },
  hoveredCard: {
    borderColor: design.ring,
  },
  caption: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
    borderBottomLeftRadius: 13,
    borderBottomRightRadius: 13,
    backgroundColor: docsColors.stage,
  },
  name: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
