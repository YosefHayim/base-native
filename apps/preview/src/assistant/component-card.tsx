import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import { catalogueEntries, pickLiveEntries } from '@/docs/catalogue'
import { CommandLine } from '@/docs/command-line'
import { docsColors } from '@/docs/docs-colors'
import { GallerySample } from '@/docs/gallery-sample'
import { HoverLink } from '@/docs/hover-link'

interface ComponentCardProps {
  name: string
  installCommand: string
}

// The component itself, living, with its page and the command that adds it.
export function ComponentCard({ name, installCommand }: ComponentCardProps) {
  const liveEntries = pickLiveEntries(catalogueEntries)
  const entry = liveEntries.find(function hasName({ href }) {
    return href == `/components/${name}`
  })

  // This page was opened before the component came to the website.
  if (entry == null) {
    return null
  }

  return (
    <View style={looks.card}>
      <HoverLink
        accessibilityLabel={entry.name}
        href={entry.href}
        hoveredStyle={looks.hoveredHead}
        style={looks.head}
      >
        <View inert={true}>
          <GallerySample href={entry.href} />
        </View>
        <View style={looks.name}>
          <Text style={looks.nameWords}>{entry.name}</Text>
          <Icon height={16} name="arrow-right" width={16} />
        </View>
      </HoverLink>

      <View style={looks.commands}>
        {installCommand.split('\n').map(function showCommand(command) {
          return <CommandLine isPlain command={command} key={command} />
        })}
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: design.background,
  },
  head: {
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
  },
  hoveredHead: {
    backgroundColor: design.secondary,
  },
  name: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  nameWords: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
  commands: {
    paddingStart: 14,
    backgroundColor: docsColors.stage,
  },
})
