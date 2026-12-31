import { Pressable, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { StatusButton } from '../../buttons/status-button/status-button'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { RefreshIcon } from '../../icons/single/refresh-glyph'
import { Text } from '../../words-and-labels/text/text'
import type { PictureSize } from './rules'
import type { PictureWords } from './words'

interface BrokenPictureProps {
  label: string
  words: PictureWords
  box: PictureSize
  retrying: boolean
  onTryAgain: () => void
}

// Says what should be here, so the picture's meaning isn't lost with it.
export function BrokenPicture({
  label,
  words,
  box,
  retrying,
  onTryAgain,
}: BrokenPictureProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const spokenButton = words.tryAgainNamed.replace('{label}', label)
  const hasRoomForWords =
    box.width >= ROOM_FOR_WORDS.width && box.height >= ROOM_FOR_WORDS.height

  if (hasRoomForWords == false) {
    return (
      <Pressable
        accessibilityHint={words.broken}
        accessibilityLabel={spokenButton}
        accessibilityRole="button"
        aria-busy={retrying}
        disabled={retrying}
        hitSlop={readTouchMargin(box)}
        onPress={onTryAgain}
        style={[styles.face, retrying && styles.retrying]}
      >
        <RefreshIcon
          color={design.mutedForeground}
          height={pickSignSide(box)}
          width={pickSignSide(box)}
        />
      </Pressable>
    )
  }

  return (
    <View style={[styles.face, styles.roomyFace]}>
      {box.height >= ROOM_FOR_SIGN && (
        <BrokenSign ink={design.mutedForeground} />
      )}

      <View style={styles.words}>
        {label != '' && (
          <Text numberOfLines={2} style={styles.label}>
            {label}
          </Text>
        )}
        <Text numberOfLines={1} style={styles.line}>
          {words.broken}
        </Text>
      </View>

      <StatusButton
        entrance="none"
        label={words.tryAgain}
        words={{ loading: words.tryAgain }}
        onPress={onTryAgain}
        size="sm"
        status={pickStatus(retrying)}
        variant="outline"
      />
    </View>
  )
}

// A picture with a tear through it.
function BrokenSign({ ink }: { ink: string }) {
  return (
    <Svg fill="none" height={26} viewBox="0 0 28 26" width={28}>
      <Path
        d="M10.5 3h-4A3.5 3.5 0 0 0 3 6.5v13A3.5 3.5 0 0 0 6.5 23H11l2-5-3.5-4.5 3-5zM17 3h4.5A3.5 3.5 0 0 1 25 6.5v13a3.5 3.5 0 0 1-3.5 3.5h-4l2-5-3.5-4.5 3-5z"
        stroke={ink}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
      />
    </Svg>
  )
}

const ROOM_FOR_WORDS = { width: 190, height: 120 }
const ROOM_FOR_SIGN = 168

function pickStatus(isRetrying: boolean) {
  if (isRetrying) {
    return 'loading'
  }

  return 'idle'
}

function pickSignSide(box: PictureSize): number {
  const shorterSide = Math.min(box.width, box.height)

  return Math.min(Math.max(shorterSide * 0.3, 14), 22)
}

function readTouchMargin(box: PictureSize): number {
  const shorterSide = Math.min(box.width, box.height)

  return Math.max((TOUCH_SIDE - shorterSide) / 2, 0)
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    face: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.secondary,
    },
    roomyFace: {
      gap: 12,
      paddingHorizontal: 20,
    },
    retrying: {
      opacity: design.disabledOpacity,
    },
    words: {
      alignItems: 'center',
      gap: 2,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: design.labelSize + 6,
      textAlign: 'center',
    },
    line: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: design.labelSize + 5,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
