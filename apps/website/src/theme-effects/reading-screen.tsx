import { StyleSheet, Text, View } from 'react-native'
import Svg, { G, Path } from 'react-native-svg'
import { design } from 'touchmade/design'
import { drawSunAndMoon } from 'touchmade/parts/sun-and-moon'
import type { ThemeMode } from 'touchmade/theme-toggle'

import copy from '@/components/theme/theme-toggle/words.json'

import {
  READING_SCREEN,
  SCREEN_PADDING,
  TOGGLE_SIDE,
} from './reading-screen-size'

interface PartOfScreenProps {
  themeMode: ThemeMode
}

interface ReadingScreenProps extends PartOfScreenProps {
  // A scene draws the toggle itself.
  hasToggle?: boolean
}

// A page of a reading app. It is shown small, so everything on it is large.
export function ReadingScreen({
  themeMode,
  hasToggle = true,
}: ReadingScreenProps) {
  return (
    <View style={styles.screen}>
      <View style={styles.bar}>
        <Text style={styles.chapter}>{copy.showcaseChapter}</Text>
        {hasToggle && (
          <View style={styles.toggle}>
            <SunOrMoon themeMode={themeMode} />
          </View>
        )}
      </View>

      <Harbor themeMode={themeMode} />

      <View style={styles.story}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <View style={styles.line} />
        <View style={[styles.line, styles.lastLine]} />
      </View>
    </View>
  )
}

function SunOrMoon({ themeMode }: PartOfScreenProps) {
  const { disc, rays, rayWidth } = drawSunAndMoon(Number(themeMode == 'dark'))

  return (
    <Svg fill="none" height={36} viewBox="0 0 16 16" width={36}>
      <Path d={disc} stroke={design.foreground} strokeWidth={1.5} />
      <Path
        d={rays}
        stroke={design.foreground}
        strokeLinecap="round"
        strokeWidth={rayWidth}
      />
    </Svg>
  )
}

// The sky over the ferry shows the same sun or moon as the toggle.
function Harbor({ themeMode }: PartOfScreenProps) {
  const { disc, rays, rayWidth } = drawSunAndMoon(Number(themeMode == 'dark'))
  const lightInTheSky = pickLightInTheSky(themeMode)

  return (
    <View style={styles.harbor}>
      <Svg fill="none" height={190} viewBox="0 0 568 190" width={568}>
        <G transform="translate(62 2) scale(7)">
          <Path d={disc} fill={lightInTheSky} />
          <Path
            d={rays}
            stroke={lightInTheSky}
            strokeLinecap="round"
            strokeWidth={rayWidth / 2}
          />
        </G>
        <Path d={FAR_HILLS} fill={design.switchTrack} />
        <Path d={FERRY_CABIN} fill={design.background} />
        <Path d={FERRY_HULL} fill={design.foreground} />
        <Path d={FERRY_WINDOWS} fill={design.mutedForeground} />
        <Path
          d={WAVES}
          stroke={design.mutedForeground}
          strokeLinecap="round"
          strokeWidth={4}
        />
      </Svg>
    </View>
  )
}

function pickLightInTheSky(themeMode: ThemeMode) {
  if (themeMode == 'dark') {
    return design.foreground
  }

  return design.background
}

const FAR_HILLS =
  'M0 128C60 96 120 92 190 112S330 84 400 98 520 112 568 88V140H0Z'
const FERRY_CABIN = 'M286 106V84a8 8 0 0 1 8-8h30V56h26v20h64a8 8 0 0 1 8 8v22Z'
const FERRY_HULL = 'M250 106h216l-26 38a10 10 0 0 1-8 4H282a10 10 0 0 1-9-5Z'
const FERRY_WINDOWS = 'M302 86h16v10h-16ZM334 86h16v10h-16ZM366 86h16v10h-16Z'
const WAVES =
  'M36 150h110M178 150h56M476 150h60M90 170h70M206 170h160M404 170h76'

const styles = StyleSheet.create({
  screen: {
    ...READING_SCREEN,
    gap: 24,
    padding: SCREEN_PADDING,
    backgroundColor: design.background,
  },
  bar: {
    height: TOGGLE_SIDE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chapter: {
    color: design.mutedForeground,
    fontSize: 28,
  },
  toggle: {
    width: TOGGLE_SIDE,
    height: TOGGLE_SIDE,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: design.border,
    borderRadius: 18,
  },
  harbor: {
    height: 190,
    overflow: 'hidden',
    borderRadius: 24,
    backgroundColor: design.secondary,
  },
  story: {
    alignItems: 'flex-start',
    gap: 16,
  },
  title: {
    color: design.foreground,
    fontSize: 42,
    fontWeight: '600',
    letterSpacing: -1,
    lineHeight: 50,
  },
  line: {
    width: '100%',
    height: 10,
    borderRadius: 5,
    backgroundColor: design.switchTrack,
  },
  lastLine: {
    width: '62%',
  },
})
