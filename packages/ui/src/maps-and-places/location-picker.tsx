import { StyleSheet, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { Button } from '../buttons/button'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { Skeleton } from '../feedback/skeleton'
import { Spinner } from '../feedback/spinner'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  type LocationPickerProps,
  MapPinArea,
  MyPlaceButton,
  type PlaceWords,
  useLocationPicker,
} from './location-picker-parts'
import { LocationPickerPin } from './location-picker-pin'

export type {
  LocationPickerMap,
  PickedLocation,
} from './location-picker-parts'
export type { MapPoint } from './location-picker-points'
export type { LocationPickerWords } from './location-picker-words'
export type { FindAddress, PickedAddress } from './use-found-address'

interface PlaceLinesProps {
  place: PlaceWords | null
  problem: string | undefined
  isMoving: boolean
}

export function LocationPicker(settings: LocationPickerProps) {
  const { onFindMyPlace, disabled = false, style, entrance } = settings
  const picker = useLocationPicker(settings)
  const styles = useStyles(createStyles)
  const { words } = picker

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <View style={styles.map}>
        {picker.map}

        <MapPinArea
          moveMap={picker.moveMap}
          style={styles.pinLayer}
          words={words}
        >
          <LocationPickerPin lifted={picker.isMoving} />
        </MapPinArea>

        {onFindMyPlace != null && (
          <MyPlaceButton
            disabled={disabled}
            isLooking={picker.isLookingForMyPlace}
            label={words.myPlace}
            onPress={picker.goToMyPlace}
            pressedStyle={styles.pressed}
            style={styles.myPlace}
          >
            {picker.isLookingForMyPlace && (
              <Spinner entrance="none" size="sm" />
            )}
            {picker.isLookingForMyPlace == false && <MyPlaceSign />}
          </MyPlaceButton>
        )}
      </View>

      <View style={styles.panel}>
        <PlaceLines
          isMoving={picker.isMoving}
          place={picker.place}
          problem={picker.problem}
        />

        {picker.hasFailed && (
          <Button
            entrance="none"
            label={words.tryAgain}
            onPress={picker.tryAgain}
            size="lg"
            variant="outline"
          />
        )}

        <Button
          disabled={picker.cannotConfirm}
          entrance="none"
          label={words.confirm}
          onPress={picker.confirm}
          size="lg"
        />
      </View>

      <Announcement words={picker.news} />
    </Entrance>
  )
}

// Always the same height, so the map above never moves by itself.
function PlaceLines({ place, problem, isMoving }: PlaceLinesProps) {
  const styles = useStyles(createStyles)

  if (place == null) {
    return (
      <View aria-hidden={true} style={[styles.lines, isMoving && styles.faded]}>
        <View style={styles.titleRoom}>
          <Skeleton entrance="none" style={styles.titleSkeleton} />
        </View>
        <View style={styles.lineRoom}>
          <Skeleton entrance="none" style={styles.lineSkeleton} />
        </View>
      </View>
    )
  }

  return (
    <View style={[styles.lines, isMoving && styles.faded]}>
      <Text numberOfLines={1} style={styles.title}>
        {place.title}
      </Text>

      {problem != null && (
        <Text numberOfLines={1} style={[styles.line, styles.problem]}>
          {problem}
        </Text>
      )}
      {problem == null && (
        <Text numberOfLines={1} style={styles.line}>
          {place.line}
        </Text>
      )}
    </View>
  )
}

function MyPlaceSign() {
  const design = useDesign()

  return (
    <Svg
      fill="none"
      height={22}
      stroke={design.foreground}
      strokeLinecap="round"
      strokeWidth={1.75}
      viewBox="0 0 24 24"
      width={22}
    >
      <Circle cx={12} cy={12} r={7} />
      <Path d="M12 2V5M12 19V22M2 12H5M19 12H22" />
      <Circle cx={12} cy={12} fill={design.foreground} r={2.5} stroke="none" />
    </Svg>
  )
}

const DEFAULT_HEIGHT = 520
const MY_PLACE_SIDE = 48

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      height: DEFAULT_HEIGHT,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    map: {
      flex: 1,
      overflow: 'hidden',
      backgroundColor: design.secondary,
    },
    pinLayer: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      outlineOffset: -4,
    },
    myPlace: {
      position: 'absolute',
      end: 14,
      bottom: 14,
      width: MY_PLACE_SIDE,
      height: MY_PLACE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: MY_PLACE_SIDE / 2,
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    pressed: {
      transform: [{ scale: 0.95 }],
    },
    panel: {
      gap: 14,
      padding: 18,
      borderTopWidth: 1,
      borderTopColor: design.border,
      backgroundColor: design.background,
    },
    lines: {
      gap: 2,
    },
    faded: {
      opacity: 0.45,
    },
    title: {
      color: design.foreground,
      fontSize: 20,
      lineHeight: 26,
      fontWeight: '600',
      letterSpacing: -0.4,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 20,
    },
    problem: {
      color: design.destructiveInk,
      fontWeight: '500',
    },
    titleRoom: {
      height: 26,
      justifyContent: 'center',
    },
    lineRoom: {
      height: 20,
      justifyContent: 'center',
    },
    titleSkeleton: {
      width: 190,
      height: 18,
    },
    lineSkeleton: {
      width: 130,
      height: 13,
    },
  })

  return styles
}

prepareStyles(createStyles)
