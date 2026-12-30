import { type Href, usePathname } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { BrandWord } from 'touchmade/brand-mark'
import { design } from 'touchmade/design'

import { CookieSettingsLink } from '@/consent/cookie-settings-link'
import { kitVersion } from '@/docs/component-page/facts'
import { docsColors } from '@/docs/theme/docs-colors'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import {
  narrowestWindowWithTopLinks,
  pageSide,
  pageSideLooks,
  pageStart,
} from '@/docs/window/window-widths'
import en from '@/en.json'
import { useSupportPage } from '@/support/support-page'
import { guideLinks } from './docs-groups'
import { githubUrl, npmUrl, siteUrl } from './docs-urls'
import { FooterNews } from './footer-news'
import { HoverLink } from './hover-link'
import { WebsiteSigns } from './website-signs'

interface FooterLink {
  label: string
  href: Href
}

interface FooterGroup {
  title: string
  links: readonly FooterLink[]
}

const footerGroups: readonly FooterGroup[] = [
  {
    title: en.footerLibrary,
    links: [
      { label: en.topComponentsLink, href: '/components' },
      { label: en.topIconsLink, href: '/components/icon' },
      { label: en.footerIllustrations, href: '/components/illustrations' },
      { label: en.footerDesignEditor, href: '/design' },
      { label: en.footerScreens, href: '/components#screens' },
      { label: en.footerEntrances, href: '/components/entrance' },
    ],
  },
  {
    title: en.footerStart,
    links: [
      ...guideLinks,
      { label: en.pricingLink, href: '/pricing' },
      { label: en.footerAgentText, href: `${siteUrl}/llms.txt` },
    ],
  },
  {
    title: en.footerProject,
    links: [
      { label: en.footerReleases, href: `${githubUrl}/releases` },
      { label: en.footerIssues, href: `${githubUrl}/issues` },
      {
        label: en.footerVersion.replace('{version}', kitVersion),
        href: npmUrl,
      },
    ],
  },
  {
    title: en.footerLegal,
    links: [
      { label: en.footerTerms, href: '/terms' },
      { label: en.footerLicense, href: '/license' },
      { label: en.footerRefunds, href: '/refunds' },
      { label: en.footerPrivacy, href: '/privacy' },
    ],
  },
]

export interface DocsFooterProps {
  // The front page and the pricing page have no list beside them.
  isBesideList: boolean
}

// The one footer of the whole website.
export function DocsFooter({ isBesideList }: DocsFooterProps) {
  const pagePath = usePathname()

  // The front page has the newsletter right above, so it isn't asked twice.
  const needsNews = pagePath != '/'

  return (
    <WindowBox
      id="docs-footer"
      role="contentinfo"
      style={[styles.footer, isBesideList == false && styles.footerAlone]}
      windowLooks={pageSideLooks}
    >
      {needsNews && (
        <View style={[styles.news, isBesideList == false && styles.newsAlone]}>
          <FooterNews />
        </View>
      )}

      <WindowBox
        id="docs-footer-columns"
        style={[styles.columns, isBesideList == false && styles.columnsAlone]}
        windowLooks={columnsLooks}
      >
        <WindowBox
          id="docs-footer-brand"
          style={styles.brand}
          windowLooks={brandLooks}
        >
          <BrandWord label={en.productName} />
          <Text style={styles.line}>{en.footerLine}</Text>
          <View style={styles.signs}>
            <WebsiteSigns />
          </View>
        </WindowBox>

        {footerGroups.map(showGroup)}
      </WindowBox>
    </WindowBox>
  )
}

function showGroup(group: FooterGroup) {
  return (
    <View
      key={group.title}
      accessibilityLabel={group.title}
      role="navigation"
      style={styles.group}
    >
      <Text style={styles.groupTitle}>{group.title}</Text>
      {group.links.map(showLink)}
      {group.title == en.footerProject && <SupportLink />}
      {group.title == en.footerLegal && (
        <CookieSettingsLink
          hoveredStyle={styles.hoveredLink}
          labelStyle={styles.linkLabel}
          style={styles.link}
        />
      )}
    </View>
  )
}

// The lasting way to support the library, also after the invitation was closed.
function SupportLink() {
  const supportPage = useSupportPage()

  if (supportPage == '') {
    return null
  }

  return showLink({ label: en.footerSupport, href: supportPage })
}

function showLink(link: FooterLink) {
  return (
    <HoverLink
      key={link.label}
      href={link.href}
      hoveredStyle={styles.hoveredLink}
      style={styles.link}
    >
      <Text style={styles.linkLabel}>{link.label}</Text>
    </HoverLink>
  )
}

const styles = StyleSheet.create({
  footer: {
    marginTop: 'auto',
    paddingStart: pageStart,
    paddingEnd: pageSide,
    paddingTop: 40,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
    backgroundColor: docsColors.stage,
  },
  footerAlone: {
    paddingStart: pageSide,
  },
  news: {
    width: '100%',
    maxWidth: 1120,
  },
  newsAlone: {
    maxWidth: 1240,
    alignSelf: 'center',
  },
  columns: {
    width: '100%',
    maxWidth: 1120,
    flexDirection: 'row',
    gap: 24,
  },
  columnsAlone: {
    maxWidth: 1240,
    alignSelf: 'center',
  },
  brand: {
    flex: 1,
    alignItems: 'flex-start',
  },
  line: {
    marginTop: 10,
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 21,
  },
  signs: {
    marginTop: 8,
    marginStart: -13,
  },
  group: {
    width: 148,
  },
  groupTitle: {
    alignSelf: 'flex-start',
    marginBottom: 2,
    color: design.foreground,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 20,
  },
  // Big enough for a finger, while the lines stay close to each other.
  link: {
    minWidth: 44,
    height: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    marginBottom: -8,
    borderRadius: 4,
  },
  hoveredLink: {
    opacity: 0.6,
  },
  linkLabel: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 20,
  },
})

const columnsLooks: WindowLook[] = [
  {
    below: narrowestWindowWithTopLinks,
    look: { flexWrap: 'wrap', columnGap: 12, rowGap: 28 },
  },
]

const brandLooks: WindowLook[] = [
  { below: narrowestWindowWithTopLinks, look: { flexBasis: '100%' } },
]
