import { theme } from 'base-native/theme'
import { Link } from 'expo-router'
import type { ReactElement } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import type { CatalogueEntry } from './catalogue'

const cardBasis = 240

interface CatalogueCardProps {
  card: CatalogueEntry
}

function createCardCopy(card: CatalogueEntry) {
  return (
    <>
      <Text style={looks.name}>{card.name}</Text>
      <Text style={looks.line}>{card.line}</Text>
    </>
  )
}

export function CatalogueCard({ card }: CatalogueCardProps): ReactElement {
  // Slot copies the style object, and a stylesheet id does not spread.
  const cardLook = StyleSheet.flatten(looks.card)

  switch (card.kind) {
    case 'coming':
      return <View style={cardLook}>{createCardCopy(card)}</View>

    case 'live':
      return (
        <Link href={card.href} asChild>
          <Pressable style={cardLook}>{createCardCopy(card)}</Pressable>
        </Link>
      )
  }
}

const looks = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: cardBasis,
    gap: theme.actionGap,
    padding: theme.dialogPadding,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  name: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
  },
})
