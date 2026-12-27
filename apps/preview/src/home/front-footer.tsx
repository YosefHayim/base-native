import { BrandMark } from 'base-native/brand-mark'
import { design } from 'base-native/design'
import type { Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/home.json'
import { docsColors } from '@/docs/docs-colors'
import { githubUrl, npmUrl } from '@/docs/docs-urls'
import { HoverLink } from '@/docs/hover-link'
import { WindowBox } from '@/docs/window-box'
import type { WindowLook } from '@/docs/window-look'
import en from '@/en.json'

import { narrowWindow } from './window-widths'

interface FooterColumn {
  title: string
  links: { label: string; href: Href }[]
}

const footerColumns: FooterColumn[] = [
  {
    title: copy.footerLibrary,
    links: [
      { label: en.topComponentsLink, href: '/components' },
      { label: copy.footerDesignEditor, href: '/design' },
      { label: en.topIconsLink, href: '/components/icon' },
    ],
  },
  {
    title: copy.footerStart,
    links: [
      { label: copy.start, href: '/getting-started' },
      { label: copy.footerButton, href: '/components/button' },
      { label: copy.footerEntrances, href: '/components/entrance' },
    ],
  },
  {
    title: copy.footerProject,
    links: [
      { label: en.topGithubLink, href: githubUrl },
      { label: en.npmLink, href: npmUrl },
      { label: copy.footerIssues, href: `${githubUrl}/issues` },
    ],
  },
]

export function FrontFooter() {
  return (
    <WindowBox
      id="front-footer"
      role="contentinfo"
      style={looks.footer}
      windowLooks={footerLooks}
    >
      <WindowBox
        id="front-footer-brand"
        style={looks.brand}
        windowLooks={brandLooks}
      >
        <BrandMark />
        <Text style={looks.brandName}>{en.productName}</Text>
      </WindowBox>

      {footerColumns.map(function showColumn(column) {
        return (
          <View
            key={column.title}
            accessibilityLabel={column.title}
            role="navigation"
            style={looks.column}
          >
            <Text style={looks.columnTitle}>{column.title}</Text>
            {column.links.map(function showLink(link) {
              return (
                <HoverLink
                  key={link.label}
                  href={link.href}
                  hoveredStyle={looks.hoveredLink}
                  style={looks.link}
                >
                  <Text style={looks.linkLabel}>{link.label}</Text>
                </HoverLink>
              )
            })}
          </View>
        )
      })}
    </WindowBox>
  )
}

const looks = StyleSheet.create({
  footer: {
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    flexDirection: 'row',
    columnGap: 52,
    rowGap: 32,
    paddingHorizontal: 28,
    paddingTop: 48,
    paddingBottom: 72,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  brand: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 10,
  },
  brandName: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '600',
  },
  column: {
    width: 140,
  },
  columnTitle: {
    marginBottom: 4,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '600',
  },
  link: {
    minWidth: 44,
    height: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    borderRadius: 4,
  },
  hoveredLink: {
    opacity: 0.6,
  },
  linkLabel: {
    color: design.mutedForeground,
    fontSize: 14,
  },
})

const footerLooks: WindowLook[] = [
  {
    below: narrowWindow,
    look: { flexWrap: 'wrap', columnGap: 24, paddingInline: 20 },
  },
]

const brandLooks: WindowLook[] = [
  { below: narrowWindow, look: { flexBasis: '100%' } },
]
