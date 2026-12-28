import { useDeferredValue, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { type AppDesign, design } from 'touchmade/design'

import copy from '@/copy/home.json'
import {
  type CatalogueLiveEntry,
  writeWithComponentCount,
} from '@/docs/catalogue'
import { type ComponentGroup, componentGroups } from '@/docs/component-groups'
import { docsColors } from '@/docs/docs-colors'
import { listGroupEntries } from '@/docs/docs-groups'
import { GallerySample, useSamplesTogether } from '@/docs/gallery-sample'
import { HoverLink } from '@/docs/hover-link'
import { WindowBox } from '@/docs/window-box'
import type { WindowLook } from '@/docs/window-look'

import { FrontSection } from './front-section'
import { GroupLossBoundary } from './group-loss-boundary'
import { ShownDesign } from './shown-design'
import { mediumWindow, narrowWindow } from './window-widths'

const shownAtOnce = 9
const shownOnPhone = 4

interface GroupBrowserProps {
  shownDesign: AppDesign
}

export function GroupBrowser({ shownDesign }: GroupBrowserProps) {
  const [chosenId, setChosenId] = useState('forms')
  // The last group stays until the samples of the next one are there.
  const shownId = useDeferredValue(chosenId)

  const chosenGroups = componentGroups.filter(function isChosen(group) {
    return group.id == shownId
  })

  return (
    <FrontSection
      name="groups"
      title={writeWithComponentCount(copy.groupsTitle)}
      titleEnd={copy.groupsTitleEnd}
    >
      <WindowBox
        id="front-browser"
        style={looks.browser}
        windowLooks={browserLooks}
      >
        <WindowBox
          accessibilityLabel={copy.groups}
          id="front-group-names"
          role="group"
          style={looks.groups}
          windowLooks={groupsLooks}
        >
          {componentGroups.map(function showGroupName(group) {
            return (
              <GroupName
                key={group.id}
                group={group}
                isChosen={group.id == chosenId}
                onChoose={setChosenId}
              />
            )
          })}
        </WindowBox>

        <ShownDesign design={shownDesign}>
          {chosenGroups.map(function showGroup(group) {
            return (
              <GroupLossBoundary key={group.id}>
                <GroupTiles group={group} />
              </GroupLossBoundary>
            )
          })}
        </ShownDesign>
      </WindowBox>
    </FrontSection>
  )
}

interface GroupNameProps {
  group: ComponentGroup
  isChosen: boolean
  onChoose: (groupId: string) => void
}

function GroupName({ group, isChosen, onChoose }: GroupNameProps) {
  const [isHovered, setIsHovered] = useState(false)

  const isMarked = isChosen || isHovered

  return (
    <Pressable
      accessibilityLabel={`${group.title}, ${group.hrefs.length}`}
      accessibilityRole="button"
      aria-pressed={isChosen}
      style={[looks.group, isMarked && looks.markedGroup]}
      onHoverIn={function markGroup() {
        setIsHovered(true)
      }}
      onHoverOut={function unmarkGroup() {
        setIsHovered(false)
      }}
      onPress={function chooseGroup() {
        onChoose(group.id)
      }}
    >
      <Text style={[looks.groupTitle, isMarked && looks.markedTitle]}>
        {group.title}
      </Text>
      <Text style={looks.groupCount}>{group.hrefs.length}</Text>
    </Pressable>
  )
}

function GroupTiles({ group }: { group: ComponentGroup }) {
  const entries = listGroupEntries(group)
  const shownEntries = entries.slice(0, shownAtOnce)

  useSamplesTogether(
    shownEntries.map(function readHref(entry) {
      return entry.href
    }),
  )

  const wholeGroupLabel = copy.wholeGroup
    .replace('{count}', String(entries.length))
    .replace('{group}', group.title)

  return (
    <View style={looks.tiles}>
      <View style={looks.grid}>
        {shownEntries.map(function showTile(entry, position) {
          return (
            <WindowBox
              key={entry.href}
              id={`front-tile-${position}`}
              style={looks.cell}
              windowLooks={pickCellLooks(position)}
            >
              <Tile entry={entry} />
            </WindowBox>
          )
        })}
      </View>

      {entries.length > shownEntries.length && (
        <HoverLink
          href={`/components#${group.id}`}
          hoveredStyle={looks.hoveredWholeGroup}
          style={looks.wholeGroup}
        >
          <Text style={looks.wholeGroupLabel}>{wholeGroupLabel}</Text>
        </HoverLink>
      )}
    </View>
  )
}

function Tile({ entry }: { entry: CatalogueLiveEntry }) {
  return (
    <HoverLink
      accessibilityLabel={entry.name}
      href={entry.href}
      hoveredStyle={looks.hoveredTile}
      style={looks.tile}
    >
      <View aria-hidden inert>
        <GallerySample isShownFirst href={entry.href} />
      </View>

      <Text numberOfLines={1} style={looks.tileName}>
        {entry.name}
      </Text>
    </HoverLink>
  )
}

function pickCellLooks(position: number) {
  if (position < shownOnPhone) {
    return cellLooks
  }

  return laterCellLooks
}

const halfGap = 8

const looks = StyleSheet.create({
  browser: {
    flexDirection: 'row',
    gap: 40,
  },
  groups: {
    width: 220,
  },
  group: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  markedGroup: {
    backgroundColor: docsColors.fill,
  },
  groupTitle: {
    color: design.mutedForeground,
    fontSize: 15,
    fontWeight: '500',
  },
  markedTitle: {
    color: design.foreground,
  },
  groupCount: {
    color: docsColors.faint,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  tiles: {
    flex: 1,
    minWidth: 0,
    gap: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    margin: -halfGap,
  },
  cell: {
    width: '33.333%',
    padding: halfGap,
  },
  tile: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
  },
  hoveredTile: {
    borderColor: docsColors.faint,
  },
  tileName: {
    paddingHorizontal: 18,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
  wholeGroup: {
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
  },
  hoveredWholeGroup: {
    backgroundColor: docsColors.fill,
  },
  wholeGroupLabel: {
    color: design.mutedForeground,
    fontSize: 14,
    fontWeight: '500',
  },
})

// Beside the groups there is no room left for two whole samples.
const narrowestWindowWithGroupsBeside = 940

const browserLooks: WindowLook[] = [
  {
    below: narrowestWindowWithGroupsBeside,
    look: { flexDirection: 'column' },
  },
]

// Then the groups are one row that scrolls to both edges of the screen.
const groupsLooks: WindowLook[] = [
  {
    below: narrowestWindowWithGroupsBeside,
    look: {
      width: 'auto',
      flexDirection: 'row',
      marginInline: -20,
      paddingInline: 20,
      overflow: 'scroll',
    },
  },
]

const cellLooks: WindowLook[] = [
  { below: mediumWindow, look: { width: '50%' } },
  { below: narrowWindow, look: { width: '100%' } },
]

const laterCellLooks: WindowLook[] = [
  { below: mediumWindow, look: { width: '50%' } },
  { below: narrowWindow, look: { display: 'none' } },
]
