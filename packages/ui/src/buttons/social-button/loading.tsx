import { useState } from 'react'
import { Animated, type LayoutChangeEvent, StyleSheet } from 'react-native'

import type { BrandIconName } from '../icons/brand-icon-registry'
import type { SocialButtonLoadingEffect } from './social-button'
import { BarsEffect } from './social-button-bars'
import { BeamsEffect } from './social-button-beams'
import { CursorEffect } from './social-button-cursor'
import { EdgeEffect } from './social-button-edge'
import { GlassEffect } from './social-button-glass'
import type { AskedGlow } from './social-button-glow'
import type { LoadingPaint, LoadingSceneProps } from './social-button-light'
import { QuietEffect } from './social-button-quiet'
import { RelayEffect } from './social-button-relay'
import { SquaresEffect } from './social-button-squares'
import { LIGHT_LEAVES_MILLISECONDS, useFade } from './social-button-status'
import { TilesEffect } from './social-button-tiles'
import { VoiceEffect } from './social-button-voice'
import { useIsRightToLeftButton } from './social-button-words'

interface LoadingLayerProps {
  effect: SocialButtonLoadingEffect
  isShown: boolean
  paint: LoadingPaint
  glow: AskedGlow
  radius: number
  contentWidth: number
}

interface LoadingEffectProps extends LoadingSceneProps {
  effect: SocialButtonLoadingEffect
}

interface PlateSize {
  width: number
  height: number
}

// The one frame around every loading effect. It measures the button once, and
// fades the effect in and out.
export function LoadingLayer({
  effect,
  isShown,
  paint,
  glow,
  radius,
  contentWidth,
}: LoadingLayerProps) {
  const { isPresent, opacity } = useFade(isShown, LIGHT_LEAVES_MILLISECONDS)
  const [size, setSize] = useState<PlateSize | null>(null)
  const isRightToLeft = useIsRightToLeftButton()

  // The logo and the words begin where the button begins.
  function findContentMiddle(plateWidth: number): number {
    if (isRightToLeft) {
      return plateWidth - contentWidth / 2
    }

    return contentWidth / 2
  }

  function measurePlate(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setSize({ width, height })
  }

  if (isPresent == false) {
    return null
  }

  return (
    <Animated.View
      aria-hidden
      onLayout={measurePlate}
      style={[styles.layer, { opacity }]}
    >
      {size != null && (
        <LoadingEffect
          contentMiddle={findContentMiddle(size.width)}
          contentWidth={contentWidth}
          effect={effect}
          glow={glow}
          height={size.height}
          paint={paint}
          radius={radius}
          width={size.width}
        />
      )}
    </Animated.View>
  )
}

function LoadingEffect({ effect, ...scene }: LoadingEffectProps) {
  switch (effect) {
    case 'edge':
      return <EdgeEffect {...scene} />

    case 'glass':
      return <GlassEffect {...scene} />

    case 'squares':
      return <SquaresEffect {...scene} />

    case 'bars':
      return <BarsEffect {...scene} />

    case 'tiles':
      return <TilesEffect {...scene} />

    case 'voice':
      return <VoiceEffect {...scene} />

    case 'cursor':
      return <CursorEffect {...scene} />

    case 'relay':
      return <RelayEffect {...scene} />

    case 'beams':
      return <BeamsEffect {...scene} />

    case 'quiet':
      return <QuietEffect {...scene} />
  }
}

export function pickPlatformEffect(
  platform: BrandIconName,
): SocialButtonLoadingEffect {
  switch (platform) {
    case 'google':
      return 'edge'

    case 'apple':
      return 'glass'

    case 'github':
      return 'squares'

    case 'spotify':
      return 'bars'

    case 'microsoft':
      return 'tiles'

    case 'discord':
      return 'voice'

    case 'figma':
      return 'cursor'

    case 'slack':
      return 'relay'

    case 'twitter':
      return 'beams'

    default:
      return 'quiet'
  }
}

const styles = StyleSheet.create({
  // One step out, so it also covers the border of the plate.
  layer: {
    position: 'absolute',
    top: -1,
    bottom: -1,
    start: -1,
    end: -1,
    pointerEvents: 'none',
  },
})
