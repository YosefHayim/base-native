import { usePathname } from 'expo-router'
import { useEffect } from 'react'
import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'

import { docsColors } from './docs-colors'
import type { DocsLink } from './docs-groups'
import { HoverLink } from './hover-link'

interface DocsNavLinkProps {
  link: DocsLink
}

const GROUP_OPENS_IN = 300

// The first and the last names of the list fade out in this height.
const SOFT_EDGE = 56

export function scrollListToCurrentPage() {
  if (typeof document == 'undefined') {
    return
  }

  const list = document.querySelector('#docs-list-groups')
  const listLink = list?.querySelector('a[aria-current]')

  if (list == null || listLink == null) {
    return
  }

  const listEdges = list.getBoundingClientRect()
  const linkEdges = listLink.getBoundingClientRect()
  const isWellInside =
    linkEdges.top > listEdges.top + SOFT_EDGE &&
    linkEdges.bottom < listEdges.bottom - SOFT_EDGE

  const listMiddle = listEdges.top + listEdges.height / 2
  const linkMiddle = linkEdges.top + linkEdges.height / 2

  // The list only moves for a page that nobody pressed in it. Only the list:
  // scrollIntoView would also move the whole page.
  if (isWellInside == false) {
    list.scrollTop += linkMiddle - listMiddle
  }
}

export function DocsNavLink({ link }: DocsNavLinkProps) {
  const pathname = usePathname()
  const isCurrent = pathname == link.href

  useEffect(
    function followCurrentPage() {
      if (isCurrent == false) {
        return
      }

      // A folded group first has to open.
      const timer = setTimeout(scrollListToCurrentPage, GROUP_OPENS_IN)

      return function stopTimer() {
        clearTimeout(timer)
      }
    },
    [isCurrent],
  )

  return (
    <HoverLink
      href={link.href}
      hoveredStyle={looks.hovered}
      isCurrent={isCurrent}
      style={[looks.link, isCurrent && looks.current]}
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
    borderRadius: 9,
  },
  hovered: {
    backgroundColor: docsColors.fill,
  },
  current: {
    backgroundColor: docsColors.accentSoft,
  },
  label: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 20,
  },
  currentLabel: {
    color: docsColors.accent,
    fontWeight: '600',
  },
})
