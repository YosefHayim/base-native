import type { Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import { HoverLink } from '@/docs/shell/hover-link'

export interface LegalLink {
  label: string
  href: Href
}

export function LegalLinks({ links }: { links: readonly LegalLink[] }) {
  return (
    <View style={styles.links}>
      {links.map(function showLink({ label, href }) {
        return (
          <HoverLink
            key={label}
            hoveredStyle={styles.hovered}
            href={href}
            style={styles.link}
          >
            <Text style={styles.label}>{label}</Text>
          </HoverLink>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 20,
  },
  link: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: 4,
  },
  label: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 24,
    textDecorationLine: 'underline',
  },
  hovered: {
    opacity: 0.6,
  },
})
