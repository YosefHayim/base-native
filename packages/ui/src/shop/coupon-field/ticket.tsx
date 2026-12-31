import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { CloseIcon } from '../../icons/single/close-glyph'
import { PercentIcon } from '../../icons/single/percent-glyph'
import { WarningIcon } from '../../icons/single/warning-glyph'
import { Text } from '../../words-and-labels/text/text'

interface CouponTicketProps {
  code: string
  savings: string
  description: string | undefined
  // Why it saves nothing any more. Then the savings are not shown.
  problem: string | undefined
  removeLabel: string
  onRemove: () => void
}

// A code that works lies in the order like a paper coupon.
export function CouponTicket({
  code,
  savings,
  description,
  problem,
  removeLabel,
  onRemove,
}: CouponTicketProps) {
  const styles = useStyles(createStyles)
  const isValid = problem == null

  function pickRemoveLook({ pressed }: PressableStateCallbackType) {
    return [styles.remove, pressed && styles.pressed]
  }

  return (
    <View style={styles.ticket}>
      <View style={styles.stub}>
        {isValid && <PercentIcon color="foreground" height={20} width={20} />}
        {isValid == false && (
          <WarningIcon color="destructive" height={20} width={20} />
        )}
      </View>

      <TicketSeam />

      <View style={styles.body}>
        <View style={styles.words}>
          <Text style={styles.code}>{code}</Text>
          {isValid && <Text style={styles.savings}>{savings}</Text>}
          {isValid && description != null && (
            <Text style={styles.description}>{description}</Text>
          )}
          {isValid == false && <Text style={styles.problem}>{problem}</Text>}
        </View>

        <Pressable
          accessibilityLabel={removeLabel}
          accessibilityRole="button"
          style={pickRemoveLook}
          onPress={onRemove}
        >
          <CloseIcon color="mutedForeground" height={16} width={16} />
        </Pressable>
      </View>
    </View>
  )
}

// A bite out of the paper above and below, and the holes between them. The two
// other pieces of the ticket can grow with large letters, so this one can too.
export function TicketSeam() {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <View aria-hidden style={styles.seam}>
      <Svg height={BITE_RADIUS} width={SEAM_WIDTH}>
        <Path
          d={`M0 0 A${BITE_RADIUS} ${BITE_RADIUS} 0 0 0 ${SEAM_WIDTH} 0 V${BITE_RADIUS} H0 Z`}
          fill={design.secondary}
        />
      </Svg>

      <View style={styles.holes}>
        {HOLES.map(function showHole(hole) {
          return <View key={hole} style={styles.hole} />
        })}
      </View>

      <Svg height={BITE_RADIUS} width={SEAM_WIDTH}>
        <Path
          d={`M0 ${BITE_RADIUS} A${BITE_RADIUS} ${BITE_RADIUS} 0 0 1 ${SEAM_WIDTH} ${BITE_RADIUS} V0 H0 Z`}
          fill={design.secondary}
        />
      </Svg>
    </View>
  )
}

const BITE_RADIUS = 7
const SEAM_WIDTH = BITE_RADIUS * 2
const HOLES = [1, 2, 3, 4, 5, 6]

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    ticket: {
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    stub: {
      width: 46,
      alignItems: 'center',
      justifyContent: 'center',
      borderStartStartRadius: design.radiusLarge,
      borderEndStartRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    seam: {
      width: SEAM_WIDTH,
    },
    holes: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'space-evenly',
      backgroundColor: design.secondary,
    },
    hole: {
      width: 2,
      height: 4,
      borderRadius: 1,
      backgroundColor: design.switchTrack,
    },
    body: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingStart: 8,
      paddingEnd: 4,
      borderStartEndRadius: design.radiusLarge,
      borderEndEndRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    words: {
      flex: 1,
      gap: 1,
      paddingVertical: 12,
      paddingEnd: 4,
    },
    code: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
      letterSpacing: 0.6,
      lineHeight: 20,
    },
    savings: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    description: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 13,
      lineHeight: 18,
    },
    remove: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    pressed: {
      backgroundColor: design.secondaryPressed,
    },
  })

  return styles
}

prepareStyles(createStyles)
