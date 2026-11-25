import { theme } from 'base-native/theme'
import { Link } from 'expo-router'
import type { ReactElement } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import en from '../en.json'
import type { CatalogueEntry, CatalogueLiveEntry } from './catalogue'
import { ButtonThumb } from './thumbs/button-thumb'
import { CatalogueStage } from './thumbs/catalogue-stage'

const cardBasis = 220

interface CatalogueCardProps {
  card: CatalogueEntry
}

function createCardCopy(card: CatalogueEntry) {
  const isGenericLine = card.line == en.catalogueReadyLine
  if (isGenericLine) {
    return <Text style={looks.name}>{card.name}</Text>
  }

  return (
    <>
      <Text style={looks.name}>{card.name}</Text>
      <Text style={looks.line}>{card.line}</Text>
    </>
  )
}

interface LiveCatalogueCardProps {
  card: CatalogueLiveEntry
}

function LiveCatalogueCard({ card }: LiveCatalogueCardProps) {
  // Slot copies the style object, and a stylesheet id does not spread.
  const cardLook = StyleSheet.flatten(looks.card)

  const isButtonCard = card.href == '/components/button'

  if (isButtonCard) {
    return (
      <Link href={card.href} asChild>
        <Pressable style={cardLook}>
          <CatalogueStage>
            <ButtonThumb />
          </CatalogueStage>
          {createCardCopy(card)}
        </Pressable>
      </Link>
    )
  }

  return (
    <Link href={card.href} asChild>
      <Pressable style={cardLook}>{createCardCopy(card)}</Pressable>
    </Link>
  )
}

export function CatalogueCard({ card }: CatalogueCardProps): ReactElement {
  const cardLook = StyleSheet.flatten(looks.card)

  switch (card.kind) {
    case 'coming':
      return <View style={cardLook}>{createCardCopy(card)}</View>

    case 'live':
      return <LiveCatalogueCard card={card} />
  }
}

const looks = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: cardBasis,
    gap: theme.captionGap,
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.background,
  },
  name: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '600',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
