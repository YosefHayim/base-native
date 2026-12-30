import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { HoverLink } from '@/docs/shell/hover-link'
import { docsColors } from '@/docs/theme/docs-colors'
import type { CatalogueEntry } from './component-groups'
import { GalleryCardPicture } from './gallery-card-picture'

interface CatalogueCardProps {
  entry: CatalogueEntry
  isShownFirst: boolean
  isFarDown: boolean
}

export function CatalogueCard({
  entry,
  isShownFirst,
  isFarDown,
}: CatalogueCardProps) {
  return (
    <HoverLink
      accessibilityLabel={entry.name}
      href={entry.href}
      hoveredStyle={styles.hoveredCard}
      style={styles.card}
    >
      <GalleryCardPicture
        href={entry.href}
        isFarDown={isFarDown}
        isShownFirst={isShownFirst}
      />

      <View style={styles.caption}>
        <Text numberOfLines={1} style={styles.name}>
          {entry.name}
        </Text>
      </View>
    </HoverLink>
  )
}

const styles = StyleSheet.create({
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
