import type { Href } from 'expo-router'
import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'

import { HoverLink } from './hover-link'

interface ActionLinkProps {
  href: Href
  label: string
  size: 'sm' | 'lg'
}

// The one filled link in a place: the next step.
export function ActionLink({ href, label, size }: ActionLinkProps) {
  const isSmall = size == 'sm'

  return (
    <HoverLink
      href={href}
      hoveredStyle={styles.hovered}
      style={[styles.link, isSmall && styles.smallLink]}
    >
      <Text style={[styles.label, isSmall && styles.smallLabel]}>{label}</Text>
    </HoverLink>
  )
}

const styles = StyleSheet.create({
  link: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: design.foreground,
  },
  smallLink: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  hovered: {
    opacity: 0.86,
  },
  label: {
    color: design.background,
    fontSize: 15,
    fontWeight: '500',
  },
  smallLabel: {
    fontSize: 14,
  },
})
