import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import {
  type CatalogueEntry,
  catalogueEntries,
  pickEntriesInGroup,
} from '@/docs/catalogue'
import {
  CATALOGUE_GRID_GAP,
  CATALOGUE_PAGE_GAP,
  CATALOGUE_PAGE_MAX_WIDTH,
  CatalogueCard,
} from '@/docs/catalogue-card'
import en from '@/en.json'

const screenEntries = pickEntriesInGroup(catalogueEntries, 'screen')

function showCatalogueCard(entry: CatalogueEntry) {
  return <CatalogueCard key={entry.name} entry={entry} />
}

export function ScreensScreen() {
  return (
    <View style={looks.page}>
      <Text style={looks.title}>{en.screensTitle}</Text>
      <Text style={looks.paragraph}>{en.screensBody}</Text>
      <View style={looks.grid}>{screenEntries.map(showCatalogueCard)}</View>
    </View>
  )
}

const looks = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: CATALOGUE_PAGE_MAX_WIDTH,
    alignSelf: 'center',
    gap: CATALOGUE_PAGE_GAP,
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
    gap: CATALOGUE_GRID_GAP,
  },
})
