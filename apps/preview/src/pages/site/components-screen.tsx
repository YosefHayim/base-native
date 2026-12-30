import { useLocalSearchParams } from 'expo-router'
import { useEffect } from 'react'
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { design } from 'touchmade/design'

import { writeWithComponentCount } from '@/docs/catalogue/catalogue'
import { CatalogueCard } from '@/docs/catalogue/catalogue-card'
import {
  type CatalogueEntry,
  type ComponentGroup,
  componentGroups,
} from '@/docs/catalogue/component-groups'
import { useCardPicturesTogether } from '@/docs/catalogue/gallery-card-picture'
import { useReportLostCardPictures } from '@/docs/catalogue/use-report-lost-card-pictures'
import { PageTitle } from '@/docs/shell/page-title'
import en from '@/en.json'

// As many as the largest window shows before anybody scrolls.
const FIRST_CARD_COUNT = 15

const firstEntries = listFirstEntries(componentGroups)

interface GalleryCellProps {
  entry: CatalogueEntry
  isShownFirst: boolean
}

export function ComponentsScreen() {
  // What stands behind the # in the address.
  const { '#': linkedId = '' } = useLocalSearchParams<{ '#'?: string }>()
  const entriesShownFirst = listEntriesShownFirst(linkedId)

  useCardPicturesTogether(
    entriesShownFirst.map(function readHref(entry) {
      return entry.href
    }),
  )

  useReportLostCardPictures()

  useEffect(
    function scrollToLinkedGroup() {
      if (typeof document == 'undefined') {
        return
      }

      document.getElementById(linkedId)?.scrollIntoView({ block: 'start' })
    },
    [linkedId],
  )

  return (
    <View style={styles.page}>
      <PageTitle title={writeWithComponentCount(en.componentsSearchTitle)} />

      <View style={styles.heading}>
        <Text aria-level={1} role="heading" style={styles.title}>
          {en.componentsTitle}
        </Text>
        <Text style={styles.paragraph}>
          {writeWithComponentCount(en.componentsBody)}
        </Text>
      </View>

      {componentGroups.map(function showGroup(group) {
        return (
          <GallerySection
            key={group.id}
            entriesShownFirst={entriesShownFirst}
            group={group}
          />
        )
      })}
    </View>
  )
}

function listFirstEntries(groups: readonly ComponentGroup[]) {
  const entries = groups.flatMap(function listComponents(group) {
    return group.components
  })

  return entries.slice(0, FIRST_CARD_COUNT)
}

// A link such as /components#screens opens the page at that group.
function listEntriesShownFirst(linkedId: string) {
  const linkedPosition = componentGroups.findIndex(function isLinked(group) {
    return group.id == linkedId
  })

  if (linkedPosition == -1) {
    return firstEntries
  }

  const linkedAndLaterGroups = componentGroups.slice(linkedPosition)

  return listFirstEntries(linkedAndLaterGroups)
}

interface GallerySectionProps {
  group: ComponentGroup
  entriesShownFirst: readonly CatalogueEntry[]
}

function GallerySection({ group, entriesShownFirst }: GallerySectionProps) {
  return (
    <View id={group.id} style={styles.group}>
      <View style={styles.groupHeading}>
        <Text aria-level={2} role="heading" style={styles.groupTitle}>
          {group.title}
        </Text>
        <Text style={styles.groupLine}>{group.line}</Text>
      </View>

      <View style={styles.grid}>
        {group.components.map(function showCard(entry) {
          return (
            <GalleryCell
              key={entry.href}
              entry={entry}
              isShownFirst={entriesShownFirst.includes(entry)}
            />
          )
        })}
      </View>
    </View>
  )
}

function GalleryCell({ entry, isShownFirst }: GalleryCellProps) {
  const viewport = useWindowDimensions()

  return (
    <View style={[styles.cell, pickCellWidth(viewport.width)]}>
      <CatalogueCard
        entry={entry}
        isFarDown={firstEntries.includes(entry) == false}
        isShownFirst={isShownFirst}
      />
    </View>
  )
}

function pickCellWidth(windowWidth: number) {
  if (windowWidth >= 1180) {
    return styles.thirdCell
  }

  if (windowWidth >= 640) {
    return styles.halfCell
  }

  return styles.fullCell
}

const cellGap = 8

const styles = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: 1100,
    gap: 40,
  },
  heading: {
    gap: 12,
  },
  title: {
    color: design.foreground,
    fontSize: 40,
    fontWeight: '600',
    letterSpacing: -1.2,
    lineHeight: 46,
  },
  paragraph: {
    maxWidth: 560,
    color: design.mutedForeground,
    fontSize: 17,
    lineHeight: 27,
  },
  group: {
    gap: 18,
    paddingTop: 24,
  },
  groupHeading: {
    gap: 4,
  },
  groupTitle: {
    color: design.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  groupLine: {
    color: design.mutedForeground,
    fontSize: 15,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    margin: -cellGap,
  },
  cell: {
    padding: cellGap,
  },
  thirdCell: {
    width: '33.333%',
  },
  halfCell: {
    width: '50%',
  },
  fullCell: {
    width: '100%',
  },
})
