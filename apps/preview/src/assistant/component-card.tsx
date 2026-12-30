import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { GalleryCardPicture } from '@/docs/catalogue/gallery-card-picture'
import { CommandLine } from '@/docs/component-page/command-line'
import { HoverLink } from '@/docs/shell/hover-link'
import { docsColors } from '@/docs/theme/docs-colors'

import { findKnownComponent } from './known-component'

interface ComponentCardProps {
  name: string
  installCommand: string
}

// The component itself, living, with its page and the command that adds it.
export function ComponentCard({ name, installCommand }: ComponentCardProps) {
  const entry = findKnownComponent(name)

  if (entry == null) {
    return null
  }

  return (
    <View style={styles.card}>
      <HoverLink
        accessibilityLabel={entry.name}
        href={entry.href}
        hoveredStyle={styles.hoveredHead}
        style={styles.head}
      >
        <View inert={true}>
          <GalleryCardPicture href={entry.href} />
        </View>
        <View style={styles.name}>
          <Text style={styles.nameWords}>{entry.name}</Text>
          <Icon height={16} name="arrow-right" width={16} />
        </View>
      </HoverLink>

      <View style={styles.commands}>
        {installCommand.split('\n').map(function showCommand(command) {
          return <CommandLine isPlain command={command} key={command} />
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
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
