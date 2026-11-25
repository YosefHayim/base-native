import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import {
  type CatalogueEntry,
  catalogueEntries,
  pickEntriesInGroup,
} from '@/docs/catalogue'
import {
  CatalogueCard,
  catalogueGridGap,
  cataloguePageGap,
  cataloguePageMaxWidth,
} from '@/docs/catalogue-card'
import en from '@/en.json'

const componentEntries = pickEntriesInGroup(catalogueEntries, 'component')

function showCatalogueCard(entry: CatalogueEntry) {
  return <CatalogueCard key={entry.name} entry={entry} />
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
    width: '100%',
    maxWidth: cataloguePageMaxWidth,
    alignSelf: 'center',
    gap: cataloguePageGap,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  paragraph: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    lineHeight: 24,
    maxWidth: 560,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: catalogueGridGap,
  },
})
