import { BrandMark } from 'base-native/brand-mark'
import { theme } from 'base-native/theme'
import { Link, usePathname } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import en from '../en.json'
import { type DocsGroup, type DocsLink, docsGroups } from './docs-groups'

const footerMaxWidth = 1040
const footerScreenCount = 4
const columnWidth = 160

interface DocsFooterProps {
  isNarrow: boolean
}

interface FooterLinkProps {
  link: DocsLink
}

function isFooterComponent(link: DocsLink) {
  if (link.href == '/components/accordion') {
    return true
  }

  if (link.href == '/components/button') {
    return true
  }

  if (link.href == '/components/context-menu') {
    return true
  }

  return false
}

function findGroup(title: string): DocsGroup | null {
  function hasTitle(group: DocsGroup) {
    return group.title == title
  }

  const found = docsGroups.find(hasTitle)
  const isMissing = found == null

  if (isMissing) {
    return null
  }

  return found
}

function createComponentColumn(group: DocsGroup | null): DocsGroup | null {
  const isMissing = group == null

  if (isMissing) {
    return null
  }

  const picked = group.links.filter(isFooterComponent)
  const indexLink: DocsLink = {
    href: '/components',
    label: en.componentsLink,
  }

  return {
    title: group.title,
    links: [indexLink, ...picked],
  }
}

function createScreenColumn(group: DocsGroup | null): DocsGroup | null {
  const isMissing = group == null

  if (isMissing) {
    return null
  }

  return {
    title: group.title,
    links: group.links.slice(0, footerScreenCount),
  }
}

function isGroup(group: DocsGroup | null): group is DocsGroup {
  return group != null
}

function createFooterColumns(): DocsGroup[] {
  const documentation = findGroup(en.sectionsGroup)
  const componentGroup = findGroup(en.componentsGroup)
  const screenGroup = findGroup(en.screensGroup)
  const componentColumn = createComponentColumn(componentGroup)
  const screenColumn = createScreenColumn(screenGroup)

  return [documentation, componentColumn, screenColumn].filter(isGroup)
}

function FooterLink({ link }: FooterLinkProps) {
  const pathname = usePathname()
  const isCurrent = pathname == link.href

  function pickLabelLook() {
    if (isCurrent) {
      return looks.currentLabel
    }

    return looks.linkLabel
  }

  const chosenLabelLook = pickLabelLook()

  return (
    <Link href={link.href}>
      <Text style={chosenLabelLook}>{link.label}</Text>
    </Link>
  )
}

function showFooterLink(link: DocsLink) {
  return <FooterLink key={link.href} link={link} />
}

function showColumn(group: DocsGroup) {
  return (
    <View key={group.title} style={looks.column}>
      <Text style={looks.columnTitle}>{group.title}</Text>
      {group.links.map(showFooterLink)}
    </View>
  )
}

function pickFooterLook(isNarrow: boolean) {
  if (isNarrow) {
    return looks.narrow
  }

  return looks.wide
}

function pickBandLook(isNarrow: boolean) {
  if (isNarrow) {
    return looks.bandNarrow
  }

  return looks.band
}

function pickColumnsLook(isNarrow: boolean) {
  if (isNarrow) {
    return looks.columnsStacked
  }

  return looks.columns
}

export function DocsFooter({ isNarrow }: DocsFooterProps) {
  const footerLook = pickFooterLook(isNarrow)
  const bandLook = pickBandLook(isNarrow)
  const columnsLook = pickColumnsLook(isNarrow)
  const columns = createFooterColumns()

  return (
    <View style={footerLook}>
      <View style={looks.inner}>
        <View style={bandLook}>
          <View style={looks.brandBlock}>
            <View style={looks.brandRow}>
              <BrandMark />
              <Text style={looks.product}>{en.productName}</Text>
            </View>
            <Text style={looks.line}>{en.footerLine}</Text>
          </View>
          <View style={columnsLook}>{columns.map(showColumn)}</View>
        </View>
        <Text style={looks.bottom}>{en.productName}</Text>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  wide: {
    alignSelf: 'stretch',
    width: '100%',
    marginTop: 'auto',
    borderTopWidth: 1,
    borderTopColor: theme.border,
    paddingHorizontal: 48,
    paddingTop: 36,
    paddingBottom: 28,
  },
  narrow: {
    alignSelf: 'stretch',
    width: '100%',
    marginTop: 'auto',
    borderTopWidth: 1,
    borderTopColor: theme.border,
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 24,
  },
  inner: {
    width: '100%',
    maxWidth: footerMaxWidth,
    alignSelf: 'center',
    gap: 28,
  },
  band: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: 32,
    width: '100%',
  },
  bandNarrow: {
    gap: 28,
    width: '100%',
  },
  brandBlock: {
    gap: 8,
    maxWidth: 280,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  product: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '600',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  columns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 28,
    marginLeft: 'auto',
  },
  columnsStacked: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 28,
  },
  column: {
    width: columnWidth,
    gap: 2,
  },
  columnTitle: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
    marginBottom: 4,
  },
  linkLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 28,
  },
  currentLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    lineHeight: 28,
    fontWeight: '500',
  },
  bottom: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
