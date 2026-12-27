import { design } from 'base-native/design'
import { usePathname } from 'expo-router'
import { useEffect } from 'react'
import { StyleSheet, Text } from 'react-native'

import type { DocsLink } from './docs-groups'
import { HoverLink } from './hover-link'

interface DocsNavLinkProps {
  link: DocsLink
  rowHeight: 'mouse' | 'finger'
}

export function DocsNavLink({ link, rowHeight }: DocsNavLinkProps) {
  const pathname = usePathname()
  const isCurrent = pathname == link.href

  useEffect(
    function scrollMenuToCurrentPage() {
      if (isCurrent == false || typeof document == 'undefined') {
        return
      }

      const menuLink = document.querySelector(
        `[role="navigation"] a[href$="${link.href}"]`,
      )

      menuLink?.scrollIntoView({ block: 'nearest' })
    },
    [isCurrent, link.href],
  )

  return (
    <HoverLink
      href={link.href}
      hoveredStyle={looks.hovered}
      style={[
        looks.link,
        rowHeight == 'finger' && looks.fingerLink,
        isCurrent && looks.current,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[looks.label, isCurrent && looks.currentLabel]}
      >
        {link.label}
      </Text>
    </HoverLink>
  )
}

const looks = StyleSheet.create({
  link: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: design.radiusMedium,
  },
  fingerLink: {
    paddingVertical: 12,
  },
  hovered: {
    backgroundColor: design.accent,
  },
  current: {
    backgroundColor: design.secondary,
  },
  label: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
    lineHeight: 20,
  },
  currentLabel: {
    color: design.foreground,
    fontWeight: '500',
  },
})
