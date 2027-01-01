import type { Href } from 'expo-router'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { docsColors } from '@/docs/theme/docs-colors'
import en from '@/en.json'
import { githubUrl, npmUrl } from './docs-urls'
import { HoverLink } from './hover-link'
import { WebsiteMark } from './website-mark'

const signSide = 18

// A full square looks larger than a round sign of the same width.
const npmSide = 17

// GitHub, npm and Docs look the same at the top and at the bottom of a page.
// The brands keep their own colors: GitHub is black or white, npm is red.
export function WebsiteSigns() {
  return (
    <View style={styles.signs} testID="website-signs">
      <SignLink href={githubUrl} label={en.topGithubLink}>
        <WebsiteMark name="github" width={signSide} />
      </SignLink>
      <SignLink href={npmUrl} label={en.npmLink}>
        <WebsiteMark name="npm" width={npmSide} />
      </SignLink>
      <SignLink href="/getting-started" label={en.topDocsLink}>
        <Icon height={signSide} name="book" width={signSide} />
      </SignLink>
    </View>
  )
}

interface SignLinkProps {
  href: Href
  label: string
  children: ReactNode
}

function SignLink({ href, label, children }: SignLinkProps) {
  return (
    <HoverLink
      accessibilityLabel={label}
      href={href}
      hoveredStyle={styles.hoveredSign}
      style={styles.sign}
    >
      {children}
    </HoverLink>
  )
}

// Signs the kit doesn't have, on the same square and with the same line.
export function TabletSign() {
  return (
    <LineSign>
      <Rect height="15" rx="2.5" width="20" x="2" y="4.5" />
      <Path d="M10.5 16.5h3" />
    </LineSign>
  )
}

export function WebSign() {
  return (
    <LineSign>
      <Rect height="16" rx="3" width="20" x="2" y="4" />
      <Path d="M2 9h20M5.5 6.5h.01M8.5 6.5h.01" />
    </LineSign>
  )
}

export function PhoneSign() {
  return (
    <LineSign>
      <Rect height="19" rx="3.5" width="11" x="6.5" y="2.5" />
      <Path d="M10.75 5h2.5" />
    </LineSign>
  )
}

// The two phones differ by their corners and by the camera.
export function IphoneSign() {
  return (
    <LineSign>
      <Rect height="19" rx="4" width="11" x="6.500" y="2.500" />
      <Path d="M10.750 5.500h2.500" />
    </LineSign>
  )
}

export function AndroidPhoneSign() {
  return (
    <LineSign>
      <Rect height="19" rx="1.750" width="11" x="6.500" y="2.500" />
      <Path d="M12 5.500h.01" />
    </LineSign>
  )
}

export function BothPhonesSign() {
  return (
    <LineSign>
      <Rect height="16" rx="3" width="8.500" x="2" y="4" />
      <Rect height="16" rx="1.500" width="8.500" x="13.500" y="4" />
      <Path d="M5.750 6.750h1M17.750 6.750h.01" />
    </LineSign>
  )
}

interface RightToLeftSignProps {
  color: string
}

export function RightToLeftSign({ color }: RightToLeftSignProps) {
  return (
    <LineSign color={color}>
      <Path d="M20 5H9M20 10H4M20 15h-8M9 19H4m0 0 2.500-2.500M4 19l2.500 2.500" />
    </LineSign>
  )
}

interface LineSignProps {
  color?: string
  children: ReactNode
}

function LineSign({ color = design.foreground, children }: LineSignProps) {
  return (
    <Svg
      aria-hidden
      fill="none"
      height={signSide}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
      width={signSide}
    >
      {children}
    </Svg>
  )
}

const styles = StyleSheet.create({
  signs: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sign: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  hoveredSign: {
    backgroundColor: docsColors.fill,
  },
})
