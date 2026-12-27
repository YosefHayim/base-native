import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { Icon } from './icon'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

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
  const looks = useLooks(describeLooks)
  const isValid = problem == null

  function pickRemoveLook({ pressed }: PressableStateCallbackType) {
    return [looks.remove, pressed && looks.pressed]
  }

  return (
    <View style={looks.ticket}>
      <View style={looks.stub}>
        {isValid && (
          <Icon color="foreground" height={20} name="percent" width={20} />
        )}
        {isValid == false && (
          <Icon color="destructive" height={20} name="warning" width={20} />
        )}
      </View>

      <TicketSeam />

      <View style={looks.body}>
        <View style={looks.words}>
          <Text style={looks.code}>{code}</Text>
          {isValid && <Text style={looks.savings}>{savings}</Text>}
          {isValid && description != null && (
            <Text style={looks.description}>{description}</Text>
          )}
          {isValid == false && <Text style={looks.problem}>{problem}</Text>}
        </View>

        <Pressable
          accessibilityLabel={removeLabel}
          accessibilityRole="button"
          style={pickRemoveLook}
          onPress={onRemove}
        >
          <Icon color="mutedForeground" height={16} name="close" width={16} />
        </Pressable>
      </View>
    </View>
  )
}

// A bite out of the paper above and below, and the holes between them. The two
// other pieces of the ticket can grow with large letters, so this one can too.
function TicketSeam() {
  const theme = useTheme()
  const looks = useLooks(describeLooks)

  return (
    <View aria-hidden style={looks.seam}>
      <Svg height={BITE_RADIUS} width={SEAM_WIDTH}>
        <Path
          d={`M0 0 A${BITE_RADIUS} ${BITE_RADIUS} 0 0 0 ${SEAM_WIDTH} 0 V${BITE_RADIUS} H0 Z`}
          fill={theme.secondary}
        />
      </Svg>

      <View style={looks.holes}>
        {HOLES.map(function showHole(hole) {
          return <View key={hole} style={looks.hole} />
        })}
      </View>

      <Svg height={BITE_RADIUS} width={SEAM_WIDTH}>
        <Path
          d={`M0 ${BITE_RADIUS} A${BITE_RADIUS} ${BITE_RADIUS} 0 0 1 ${SEAM_WIDTH} ${BITE_RADIUS} V0 H0 Z`}
          fill={theme.secondary}
        />
      </Svg>
    </View>
  )
}

const BITE_RADIUS = 7
const SEAM_WIDTH = BITE_RADIUS * 2
const HOLES = [1, 2, 3, 4, 5, 6]
const TOUCH_SIDE = 44

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    ticket: {
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    stub: {
      width: 46,
      alignItems: 'center',
      justifyContent: 'center',
      borderStartStartRadius: theme.radiusLarge,
      borderEndStartRadius: theme.radiusLarge,
      backgroundColor: theme.secondary,
    },
    seam: {
      width: SEAM_WIDTH,
    },
    holes: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'space-evenly',
      backgroundColor: theme.secondary,
    },
    hole: {
      width: 2,
      height: 4,
      borderRadius: 1,
      backgroundColor: theme.switchTrack,
    },
    body: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingStart: 8,
      paddingEnd: 4,
      borderStartEndRadius: theme.radiusLarge,
      borderEndEndRadius: theme.radiusLarge,
      backgroundColor: theme.secondary,
    },
    words: {
      flex: 1,
      gap: 1,
      paddingVertical: 12,
      paddingEnd: 4,
    },
    code: {
      color: theme.secondaryForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      letterSpacing: 0.6,
      lineHeight: 20,
    },
    savings: {
      color: theme.secondaryForeground,
      fontSize: theme.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    description: {
      color: theme.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    problem: {
      color: theme.destructive,
      fontSize: 13,
      lineHeight: 18,
    },
    remove: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radiusMedium,
    },
    pressed: {
      backgroundColor: theme.secondaryPressed,
    },
  })

  return looks
}

prepareLooks(describeLooks)
