import { usePathname } from 'expo-router'
import { useEffect } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Sign } from '@/docs/signs/sign'
import { docsColors } from '@/docs/theme/docs-colors'
import type { DocsLink } from './docs-groups'
import { HoverLink } from './hover-link'
import { listVisitor } from './list-visitor'

interface DocsNavLinkProps {
  link: DocsLink
  // A folded group doesn't draw its signs, so 322 of them cost nothing.
  hasSign: boolean
}

export const SIGN_SIZE = 20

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

export function DocsNavLink({ link, hasSign }: DocsNavLinkProps) {
  const pathname = usePathname()
  const isCurrent = pathname == link.href

  useEffect(
    function followCurrentPage() {
      if (isCurrent == false) {
        return
      }

      const arrivalTime = performance.now()

      function showCurrentPage() {
        if (listVisitor.hasMovedSince(arrivalTime) == false) {
          scrollListToCurrentPage()
        }
      }

      // A folded group first has to open.
      const timer = setTimeout(showCurrentPage, GROUP_OPENS_IN)

      return function stopTimer() {
        clearTimeout(timer)
      }
    },
    [isCurrent],
  )

  return (
    <HoverLink
      href={link.href}
      isCurrent={isCurrent}
      style={[styles.link, isCurrent && styles.current]}
    >
      <View style={styles.sign}>
        {hasSign && <Sign href={link.href} size={SIGN_SIZE} />}
      </View>
      <Text
        numberOfLines={1}
        style={[styles.label, isCurrent && styles.currentLabel]}
      >
        {link.label}
      </Text>
    </HoverLink>
  )
}

const styles = StyleSheet.create({
  link: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    borderRadius: 9,
  },
  current: {
    backgroundColor: docsColors.accentSoft,
  },
  sign: {
    width: SIGN_SIZE,
    height: SIGN_SIZE,
  },
  label: {
    flex: 1,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 20,
  },
  currentLabel: {
    color: docsColors.accent,
    fontWeight: '600',
  },
})
