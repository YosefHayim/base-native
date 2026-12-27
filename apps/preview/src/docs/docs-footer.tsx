import { BrandMark } from 'base-native/brand-mark'
import { design } from 'base-native/design'
import type { Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import en from '../en.json'
import { docsColors } from './docs-colors'
import { githubUrl, npmUrl } from './docs-urls'
import { HoverLink } from './hover-link'
import { WindowBox } from './window-box'
import type { WindowLook } from './window-look'
import { narrowestWindowWithMenu } from './window-widths'

interface FooterLinkProps {
  href: Href
  label: string
}

export function DocsFooter() {
  return (
    <WindowBox
      id="docs-footer"
      role="contentinfo"
      style={looks.footer}
      windowLooks={footerLooks}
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
    </WindowBox>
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
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  line: {
    flexShrink: 1,
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginHorizontal: -10,
  },
  link: {
    minWidth: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: design.radiusMedium,
  },
  hoveredLink: {
    backgroundColor: design.accent,
  },
  linkLabel: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})

const footerLooks: WindowLook[] = [
  {
    below: narrowestWindowWithMenu,
    look: {
      flexDirection: 'column',
      alignItems: 'flex-start',
      paddingInline: 20,
    },
  },
]
