import { StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../text/text'
import { TagClose, type TagProps } from './parts'

export function Tag({ label, onRemove, words, style, entrance }: TagProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Entrance preset={entrance} style={style}>
      <View style={[styles.tag, onRemove != null && styles.closableTag]}>
        <Text numberOfLines={1} style={styles.label}>
          {label}
        </Text>
        {onRemove != null && (
          <TagClose
            label={label}
            words={words}
            onRemove={onRemove}
            style={styles.close}
            pressedStyle={styles.closePressed}
          >
            <Svg
              aria-hidden
              height={CROSS_SIZE}
              viewBox="0 0 12 12"
              width={CROSS_SIZE}
            >
              <Path
                d="M3 3 L9 9 M9 3 L3 9"
                stroke={design.mutedForeground}
                strokeLinecap="round"
                strokeWidth={CROSS_LINE_WIDTH}
              />
            </Svg>
          </TagClose>
        )}
      </View>
    </Entrance>
  )
}

const CROSS_SIZE = 12
const CROSS_LINE_WIDTH = 1.5

// The circle around the cross, which is pressed.
const CLOSE_SIZE = 18

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    tag: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      maxWidth: '100%',
      minHeight: 26,
      gap: design.captionGap,
      backgroundColor: design.secondary,
      borderRadius: 13,
      paddingHorizontal: 11,
    },
    closableTag: {
      paddingEnd: 4,
    },
    label: {
      flexShrink: 1,
      color: design.secondaryForeground,
      fontSize: 13,
      fontWeight: '500',
    },
    close: {
      alignItems: 'center',
      justifyContent: 'center',
      width: CLOSE_SIZE,
      height: CLOSE_SIZE,
      borderRadius: CLOSE_SIZE / 2,
    },
    closePressed: {
      backgroundColor: design.secondaryPressed,
    },
  })

  return styles
}

prepareStyles(createStyles)
