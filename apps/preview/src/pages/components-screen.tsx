import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import {
  type CatalogueEntry,
  catalogueEntries,
  pickEntriesInGroup,
} from '@/docs/catalogue'
import { CatalogueCard } from '@/docs/catalogue-card'
import en from '@/en.json'

const cataloguePageGap = 32
const cataloguePageMaxWidth = 960
const catalogueGridGap = 24

const componentEntries = pickEntriesInGroup(catalogueEntries, 'component')

function showCatalogueCard(card: CatalogueEntry) {
  return <CatalogueCard key={card.name} card={card} />
}

export function ComponentsScreen() {
  return (
    <View style={looks.page}>
      <Text style={looks.title}>{en.componentsTitle}</Text>
      <Text style={looks.paragraph}>{en.componentsBody}</Text>
      <View style={looks.grid}>{componentEntries.map(showCatalogueCard)}</View>
    </View>
  )
}

const looks = StyleSheet.create({
  page: {
    gap: cataloguePageGap,
    maxWidth: cataloguePageMaxWidth,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  paragraph: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: catalogueGridGap,
  },
})
