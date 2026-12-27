import { Icon } from 'base-native/icon'
import { theme } from 'base-native/theme'
import { THEME_SPREADS } from 'base-native/theme-toggle'
import { useReducedMotion } from 'base-native/use-reduced-motion'
import { useEffect, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import copy from '@/copy/theme-toggle.json'
import { docsColors } from '@/docs/docs-colors'
import { effectClock } from '@/theme-effects/clock'
import { EffectBox } from '@/theme-effects/effect-box'

interface PauseButtonProps {
  isPaused: boolean
  onPress: () => void
}

export function ThemeToggleShowcase() {
  const isMotionReduced = useReducedMotion()
  const [isPaused, setIsPaused] = useState(false)
  const [wallWidth, setWallWidth] = useState(WALL_WIDTH_ON_WIDE_WINDOW)
  const columns = countColumns(wallWidth)
  const boxWidth = fitBoxWidth(wallWidth, columns)

  useEffect(
    function pauseOrResume() {
      if (isPaused) {
        effectClock.pause()
      } else {
        effectClock.resume()
      }
    },
    [isPaused],
  )

  function togglePause() {
    setIsPaused(isPaused == false)
  }

  function measureWall(event: LayoutChangeEvent) {
    setWallWidth(event.nativeEvent.layout.width)
  }

  return (
    <View style={looks.showcase}>
      <View style={looks.top}>
        <Text style={looks.hint}>{copy.showcaseHint}</Text>
        {isMotionReduced == false && (
          <PauseButton isPaused={isPaused} onPress={togglePause} />
        )}
      </View>

      <View
        accessibilityLabel={copy.showcaseGrid}
        role="group"
        style={looks.wall}
        onLayout={measureWall}
      >
        {THEME_SPREADS.map(function showBox(spread, place) {
          return (
            <EffectBox
              key={spread}
              place={place}
              spread={spread}
              width={boxWidth}
            />
          )
        })}
      </View>
    </View>
  )
}

function PauseButton({ isPaused, onPress }: PauseButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      style={looks.pauseButton}
      onPress={onPress}
    >
      {isPaused && <Icon name="play" width={16} />}
      {isPaused == false && <Icon name="pause" width={16} />}
      <Text style={looks.pauseLabel}>{pickPauseLabel(isPaused)}</Text>
    </Pressable>
  )
}

function pickPauseLabel(isPaused: boolean) {
  if (isPaused) {
    return copy.showcasePlay
  }

  return copy.showcasePause
}

function countColumns(wallWidth: number) {
  if (wallWidth < NARROWEST_WALL_WITH_THREE) {
    return 2
  }

  return 3
}

// A box is 4 wide and 3 high. In whole pixels, no thin line of the old theme is
// left at its edges.
function fitBoxWidth(wallWidth: number, columns: number) {
  const widest = (wallWidth - GAP * (columns - 1)) / columns

  return Math.floor(widest / 4) * 4
}

const GAP = 16
const NARROWEST_WALL_WITH_THREE = 480

// The page is built before the wall can be measured, so it starts with this.
const WALL_WIDTH_ON_WIDE_WINDOW = 718

const looks = StyleSheet.create({
  showcase: {
    width: '100%',
    gap: 24,
  },
  top: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 16,
  },
  hint: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 230,
    color: theme.mutedForeground,
    fontSize: 14,
    lineHeight: 21,
  },
  wall: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  pauseButton: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
  },
  pauseLabel: {
    minWidth: 42,
    color: theme.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
})
