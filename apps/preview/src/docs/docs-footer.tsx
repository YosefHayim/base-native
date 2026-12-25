import { BrandMark } from 'base-native/brand-mark'
import { theme } from 'base-native/theme'
import type { Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import en from '../en.json'
import { docsColors } from './docs-colors'
import { githubUrl, npmUrl } from './docs-urls'
import { HoverLink } from './hover-link'

interface DocsFooterProps {
  isNarrow: boolean
}

interface FooterLinkProps {
  href: Href
  label: string
}

export function DocsFooter({ isNarrow }: DocsFooterProps) {
  return (
    <View
      role="contentinfo"
      style={[looks.footer, isNarrow && looks.narrowFooter]}
    >
      <View style={looks.brand}>
        <BrandMark />
        <Text style={looks.line}>{en.footerLine}</Text>
      </View>

      <View style={looks.links}>
        <FooterLink href="/getting-started" label={en.gettingStartedLink} />
        <FooterLink href="/components" label={en.topComponentsLink} />
        <FooterLink href={githubUrl} label={en.topGithubLink} />
        <FooterLink href={npmUrl} label={en.npmLink} />
      </View>
    </View>
  )
}

function FooterLink({ href, label }: FooterLinkProps) {
  return (
    <HoverLink href={href} hoveredStyle={looks.hoveredLink} style={looks.link}>
      <Text style={looks.linkLabel}>{label}</Text>
    </HoverLink>
  )
}

const looks = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 20,
    marginTop: 'auto',
    paddingHorizontal: 48,
    paddingVertical: 28,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  narrowFooter: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  line: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginHorizontal: -10,
  },
  link: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.radiusMedium,
  },
  hoveredLink: {
    backgroundColor: theme.accent,
  },
  linkLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
