import type { Href } from 'expo-router'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import { BrandIcon } from 'touchmade/brand-icon'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import en from '../en.json'
import { docsColors } from './docs-colors'
import { githubUrl, npmUrl } from './docs-urls'
import { HoverLink } from './hover-link'

const signSide = 18

// GitHub, npm and Docs look the same at the top and at the bottom of a page.
export function WebsiteSigns() {
  return (
    <View style={looks.signs} testID="website-signs">
      <SignLink href={githubUrl} label={en.topGithubLink}>
        <BrandIcon
          color={design.foreground}
          height={signSide}
          name="github"
          width={signSide}
        />
      </SignLink>
      <SignLink href={npmUrl} label={en.npmLink}>
        <NpmSign />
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
      hoveredStyle={looks.hoveredSign}
      style={looks.sign}
    >
      {children}
    </HoverLink>
  )
}

// The mark of npm from Simple Icons, which are free to use (CC0).
function NpmSign() {
  return (
    <Svg aria-hidden height={17} viewBox="0 0 24 24" width={17}>
      <Path
        d="M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.130 5.323l13.837.019-.009 13.836h-3.464l.01-10.382h-3.456L12.040 19.170H5.113z"
        fill={design.foreground}
      />
    </Svg>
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

const looks = StyleSheet.create({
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
