import { Pressable, StyleSheet, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'

import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Spinner } from '../feedback/spinner'
import type { PlacesMapWords } from './places-map-words'

interface PlacesMapButtonsProps {
  words: PlacesMapWords
  canZoomIn: boolean
  canZoomOut: boolean
  // Without it there is no button for it.
  onFindMyPlace: (() => void) | undefined
  isFindingMyPlace: boolean
  onZoom: (steps: number) => void
}

export function PlacesMapButtons({
  words,
  canZoomIn,
  canZoomOut,
  onFindMyPlace,
  isFindingMyPlace,
  onZoom,
}: PlacesMapButtonsProps) {
  const looks = useLooks(describeLooks)

  function handleZoomIn() {
    onZoom(1)
  }

  function handleZoomOut() {
    onZoom(-1)
  }

  return (
    <View style={looks.buttons}>
      <View style={looks.plate}>
        <MapButton
          disabled={canZoomIn == false}
          label={words.zoomIn}
          onPress={handleZoomIn}
          sign="M10 4V16M4 10H16"
        />
        <View style={looks.line} />
        <MapButton
          disabled={canZoomOut == false}
          label={words.zoomOut}
          onPress={handleZoomOut}
          sign="M4 10H16"
        />
      </View>

      {onFindMyPlace != null && (
        <View style={looks.plate}>
          <MapButton
            isBusy={isFindingMyPlace}
            label={words.myPlace}
            onPress={onFindMyPlace}
            sign="M10 1.5V4.5M10 15.5V18.5M1.5 10H4.5M15.5 10H18.5"
            hasRing
          />
        </View>
      )}
    </View>
  )
}

interface MapButtonProps {
  label: string
  sign: string
  hasRing?: boolean
  isBusy?: boolean
  disabled?: boolean
  onPress: () => void
}

function MapButton({
  label,
  sign,
  hasRing = false,
  isBusy = false,
  disabled = false,
  onPress,
}: MapButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-busy={isBusy}
      aria-disabled={disabled}
      disabled={disabled || isBusy}
      onPress={onPress}
      style={function pickStyle({ pressed }) {
        return [
          looks.button,
          pressed && looks.pressed,
          disabled && looks.disabled,
        ]
      }}
    >
      {isBusy && <Spinner entrance="none" size="sm" />}
      {isBusy == false && (
        <Svg
          fill="none"
          height={20}
          stroke={design.foreground}
          strokeLinecap="round"
          strokeWidth={1.5}
          viewBox="0 0 20 20"
          width={20}
        >
          <Path d={sign} />
          {hasRing && <Circle cx={10} cy={10} r={5.5} />}
        </Svg>
      )}
    </Pressable>
  )
}

const BUTTON_SIDE = 44

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    buttons: {
      gap: 8,
    },
    plate: {
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    line: {
      height: 1,
      marginHorizontal: 10,
      backgroundColor: design.border,
    },
    button: {
      width: BUTTON_SIDE,
      height: BUTTON_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      outlineOffset: -4,
    },
    pressed: {
      backgroundColor: design.accent,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return looks
}

prepareLooks(describeLooks)
