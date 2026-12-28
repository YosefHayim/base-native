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
import { PageTitle } from '@/docs/page-title'
import en from '@/en.json'

interface GalleryCellProps {
  entry: CatalogueLiveEntry
  isShownFirst: boolean
}

export function ComponentsScreen() {
  useEffect(function scrollToLinkedGroup() {
    if (typeof document == 'undefined') {
      return
    }

    const groupId = window.location.hash.slice(1)

    document.getElementById(groupId)?.scrollIntoView({ block: 'start' })
  }, [])

  return (
    <View style={looks.page}>
      <PageTitle title={en.componentsTitle} />

      <View style={looks.heading}>
        <Text aria-level={1} role="heading" style={looks.title}>
          {en.componentsTitle}
        </Text>
        <Text style={looks.paragraph}>
          {writeWithComponentCount(en.componentsBody)}
        </Text>
      </View>

      {componentGroups.map(showGroup)}
    </View>
  )
}

function showGroup(group: ComponentGroup, groupPosition: number) {
  const entries = listGroupEntries(group)

  return (
    <View key={group.id} id={group.id} style={looks.group}>
      <View style={looks.groupHeading}>
        <Text aria-level={2} role="heading" style={looks.groupTitle}>
          {group.title}
        </Text>
        <Text style={looks.groupLine}>{group.line}</Text>
      </View>

      <View style={looks.grid}>
        {entries.map(function showCard(entry, position) {
          return (
            <GalleryCell
              key={entry.href}
              entry={entry}
              isShownFirst={groupPosition == 0 && position < CARDS_SHOWN_FIRST}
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
      <CatalogueCard entry={entry} isShownFirst={isShownFirst} />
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

// As many as a large window shows below the heading.
const CARDS_SHOWN_FIRST = 9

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
