import { useLocalSearchParams } from 'expo-router'
import { useEffect } from 'react'
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { design } from 'touchmade/design'

import {
  type CatalogueLiveEntry,
  writeWithComponentCount,
} from '@/docs/catalogue'
import { CatalogueCard } from '@/docs/catalogue-card'
import { type ComponentGroup, componentGroups } from '@/docs/component-groups'
import { listGroupEntries } from '@/docs/docs-groups'
import { useSamplesTogether } from '@/docs/gallery-sample'
import { PageTitle } from '@/docs/page-title'
import { useReportLostSamples } from '@/docs/use-report-lost-samples'
import en from '@/en.json'

// As many as the largest window shows before anybody scrolls.
const FIRST_CARD_COUNT = 15

const firstEntries = listFirstEntries(componentGroups)

interface GalleryCellProps {
  entry: CatalogueLiveEntry
  isShownFirst: boolean
}

export function ComponentsScreen() {
  // What stands behind the # in the address.
  const { '#': linkedId = '' } = useLocalSearchParams<{ '#'?: string }>()
  const entriesShownFirst = listEntriesShownFirst(linkedId)

  useSamplesTogether(
    entriesShownFirst.map(function readHref(entry) {
      return entry.href
    }),
  )

  useReportLostSamples()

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
    <View style={looks.page}>
      <PageTitle title={writeWithComponentCount(en.componentsSearchTitle)} />

      <View style={looks.heading}>
        <Text aria-level={1} role="heading" style={looks.title}>
          {en.componentsTitle}
        </Text>
        <Text style={looks.paragraph}>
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
  return groups.flatMap(listGroupEntries).slice(0, FIRST_CARD_COUNT)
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
  entriesShownFirst: readonly CatalogueLiveEntry[]
}

function GallerySection({ group, entriesShownFirst }: GallerySectionProps) {
  const entries = listGroupEntries(group)

  return (
    <View id={group.id} style={looks.group}>
      <View style={looks.groupHeading}>
        <Text aria-level={2} role="heading" style={looks.groupTitle}>
          {group.title}
        </Text>
        <Text style={looks.groupLine}>{group.line}</Text>
      </View>

      <View style={looks.grid}>
        {entries.map(function showCard(entry) {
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
    <View style={[looks.cell, pickCellWidth(viewport.width)]}>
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
    return looks.thirdCell
  }

  if (windowWidth >= 640) {
    return looks.halfCell
  }

  return looks.fullCell
}

const cellGap = 8

const looks = StyleSheet.create({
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
