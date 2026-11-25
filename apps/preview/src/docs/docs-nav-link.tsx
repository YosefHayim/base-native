import { theme } from 'base-native/theme'
import { Link, usePathname } from 'expo-router'
import { useEffect } from 'react'
import { StyleSheet, Text } from 'react-native'

import type { DocsLink } from './docs-groups'

interface DocsNavLinkProps {
  link: DocsLink
}

function scrollSidebarToHref(href: string) {
  const isDocumentMissing = typeof document == 'undefined'

  if (isDocumentMissing) {
    return
  }

  const sidebarLink = document.querySelector(`a[href="${href}"]`)
  const isMissing = sidebarLink == null

  if (isMissing) {
    return
  }

  sidebarLink.scrollIntoView({ block: 'nearest' })
}

export function DocsNavLink({ link }: DocsNavLinkProps) {
  const pathname = usePathname()
  const isCurrent = pathname == link.href

  useEffect(
    function scrollSidebarToCurrent() {
      const isNotCurrent = isCurrent == false

      if (isNotCurrent) {
        return
      }

      scrollSidebarToHref(link.href)
    },
    [isCurrent, link.href],
  )

  function pickLinkLook() {
    if (isCurrent) {
      return looks.current
    }

    return looks.rest
  }

  const chosenLinkLook = pickLinkLook()

  function pickLabelLook() {
    if (isCurrent) {
      return looks.currentLabel
    }

    return looks.restLabel
  }

  const chosenLabelLook = pickLabelLook()

  return (
    <Link href={link.href} style={chosenLinkLook}>
      <Text style={chosenLabelLook}>{link.label}</Text>
    </Link>
  )
}

const looks = StyleSheet.create({
  rest: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: theme.radiusMedium,
  },
  current: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  restLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  currentLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
