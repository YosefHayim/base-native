import { theme } from 'base-native/theme'
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native'

import type { CatalogueHref } from '../docs/catalogue'
import { catalogueSamples } from '../docs/catalogue-samples'
import { type ComponentGroup, componentGroups } from '../docs/component-groups'
import { docsColors } from '../docs/docs-colors'
import { HoverLink } from '../docs/hover-link'
import { SampleFrame } from '../docs/samples/sample-frame'

const windowWidthForSamples = 1000

interface GroupRowProps {
  group: ComponentGroup
}

const shownSamples: Record<string, readonly CatalogueHref[]> = {
  forms: ['/components/masked-field', '/components/wheel-picker'],
  navigation: ['/components/tab-bar', '/components/index-bar'],
  overlays: ['/components/image-viewer', '/components/action-sheet'],
  data: ['/components/chart', '/components/timeline'],
  chat: ['/components/message', '/components/attachment'],
}

export function GroupIndex() {
  const shownGroups = componentGroups.filter(function hasSamples(group) {
    return group.id in shownSamples
  })

  return <View style={looks.rows}>{shownGroups.map(showGroup)}</View>
}

function showGroup(group: ComponentGroup) {
  return <GroupRow key={group.id} group={group} />
}

function GroupRow({ group }: GroupRowProps) {
  const viewport = useWindowDimensions()
  const hasRoomForSamples = viewport.width >= windowWidthForSamples
  const sampleHrefs = shownSamples[group.id] ?? []
  const firstSampleHref = sampleHrefs.slice(0, 1)

  if (hasRoomForSamples == false) {
    return (
      <HoverLink
        accessibilityLabel={group.title}
        href={`/components#${group.id}`}
        hoveredStyle={looks.hoveredRow}
        style={looks.narrowRow}
      >
        <View style={looks.narrowHeading}>
          <Text style={looks.title}>{group.title}</Text>
          <Text style={looks.count}>{group.hrefs.length}</Text>
        </View>
        <Text style={looks.line}>{group.line}</Text>

        {firstSampleHref.map(showSample)}
      </HoverLink>
    )
  }

  return (
    <HoverLink
      accessibilityLabel={group.title}
      href={`/components#${group.id}`}
      hoveredStyle={looks.hoveredRow}
      style={looks.row}
    >
      <View style={looks.words}>
        <Text style={looks.title}>{group.title}</Text>
        <Text style={looks.line}>{group.line}</Text>
      </View>

      <View style={looks.samples}>{sampleHrefs.map(showSample)}</View>

      <Text style={looks.count}>{group.hrefs.length}</Text>
    </HoverLink>
  )
}

function showSample(href: CatalogueHref) {
  const Sample = catalogueSamples[href]

  return (
    <View key={href} style={looks.sample}>
      <SampleFrame>
        <Sample />
      </SampleFrame>
    </View>
  )
}

const looks = StyleSheet.create({
  rows: {
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
  },
  narrowRow: {
    gap: 4,
    paddingTop: 28,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
  },
  narrowHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hoveredRow: {
    borderBottomColor: theme.foreground,
  },
  words: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: theme.foreground,
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.9,
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
  samples: {
    flexDirection: 'row',
    gap: 16,
  },
  sample: {
    width: 260,
    alignSelf: 'center',
  },
  count: {
    width: 44,
    color: theme.mutedForeground,
    fontSize: 20,
    fontVariant: ['tabular-nums'],
    textAlign: 'right',
  },
})
