import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import copy from '@/copy/theme-toggle.json'
import { docsColors } from '@/docs/theme/docs-colors'
import { PageThemeToggle } from '@/docs/theme/page-theme-toggle'
import { effectClock } from '@/theme-effects/clock'
import { EffectBox, SceneBox } from '@/theme-effects/effect-box'
import { SHOWN_SCENE_NAMES, SHOWN_SPREADS } from '@/theme-effects/shown-effects'
import { useAllScenes } from '@/theme-effects/use-all-scenes'
import { readSceneStartTime, readStartTime } from '@/theme-effects/wall'

interface PauseButtonProps {
  isPaused: boolean
  onPress: () => void
}

export function ThemeToggleShowcase() {
  const isMotionReduced = useReducedMotion()
  const [isPaused, setIsPaused] = useState(false)
  const findScene = useAllScenes()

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

  return (
    <View style={styles.showcase}>
      <View style={styles.top}>
        <PageThemeToggle label={copy.themeLabel} />
        <Text style={styles.hint}>{copy.showcaseHint}</Text>
        {isMotionReduced == false && (
          <PauseButton isPaused={isPaused} onPress={togglePause} />
        )}
      </View>

      <View
        accessibilityLabel={copy.showcaseGrid}
        id="theme-effects-wall"
        role="group"
        style={styles.wall}
      >
        {SHOWN_SCENE_NAMES.map(function showScene(name, place) {
          return (
            <SceneBox
              key={name}
              name={name}
              scene={findScene(name)}
              startTime={readSceneStartTime(place)}
            />
          )
        })}

        {SHOWN_SPREADS.map(function showBox(spread, place) {
          return (
            <EffectBox
              key={spread}
              spread={spread}
              startTime={readStartTime(SHOWN_SCENE_NAMES.length + place)}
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
      style={styles.pauseButton}
      onPress={onPress}
    >
      {isPaused && <Icon name="play" width={16} />}
      {isPaused == false && <Icon name="pause" width={16} />}
      <Text style={styles.pauseLabel}>{pickPauseLabel(isPaused)}</Text>
    </Pressable>
  )
}

function pickPauseLabel(isPaused: boolean) {
  if (isPaused) {
    return copy.showcasePlay
  }

  return copy.showcasePause
}

const styles = StyleSheet.create({
  // Kept at the top of its frame, so it doesn't move while the page arrives.
  showcase: {
    width: '100%',
    gap: 24,
    marginBottom: 'auto',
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
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 21,
  },
  wall: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 16,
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
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
})
