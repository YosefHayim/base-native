// The marks on the edge of an avatar: the paid plan above, the presence below.
import { useContext, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { PresenceMark } from '../presence-mark'
import { placeMark } from './mark-places'
import { PlanLayer } from './plan-layer'
import { SharedAvatarShown } from './shown'
import { SharedAvatarSize } from './size'

interface AvatarPresenceProps {
  avatarSide: number
  ringWidth: number
  side: number
  style: StyleProp<ViewStyle>
}

export function AvatarPresence({
  avatarSide,
  ringWidth,
  side,
  style,
}: AvatarPresenceProps) {
  const { presence, markLabel } = useContext(SharedAvatarShown)
  const place = placeMark(avatarSide, side + ringWidth * 2)

  if (presence == null) {
    return null
  }

  return (
    <PresenceMark
      label={markLabel}
      presence={presence}
      ringWidth={ringWidth}
      side={side}
      style={[style, { bottom: place, end: place }]}
    />
  )
}

interface AvatarPlanProps {
  avatarSide: number
  // The gap between the mark and the picture it lies on.
  haloWidth: number
}

export function AvatarPlan({ avatarSide, haloWidth }: AvatarPlanProps) {
  const { name, shownPlan } = useContext(SharedAvatarShown)
  const size = useContext(SharedAvatarSize)
  // The app often knows the name before it knows the plan.
  const [cameWithTheAvatar] = useState(shownPlan != null)
  const arrival = pickPlanArrival(cameWithTheAvatar)

  if (shownPlan == null) {
    return null
  }

  const drawnPlan = (
    <PlanLayer
      avatarSide={avatarSide}
      haloWidth={haloWidth}
      plan={shownPlan}
      size={size}
    />
  )

  // A picture with a name says "Maya Cohen, Pro" by itself. Without one, a
  // screen reader has to hear the plan here.
  if (name == null) {
    return (
      <Entrance pointerEvents="none" preset={arrival} style={styles.plan}>
        <View
          accessible={true}
          aria-label={shownPlan.spokenPlan}
          role="img"
          style={styles.plan}
        >
          {drawnPlan}
        </View>
      </Entrance>
    )
  }

  return (
    <Entrance pointerEvents="none" preset={arrival} style={styles.plan}>
      <View aria-hidden={true} style={styles.plan}>
        {drawnPlan}
      </View>
    </Entrance>
  )
}

// A plan that the app hears about later fades in, so it doesn't jump into view.
function pickPlanArrival(cameWithTheAvatar: boolean): EntrancePreset {
  if (cameWithTheAvatar) {
    return 'none'
  }

  return 'fade'
}

// Above the photo, and below a badge and the presence, so these two lie on top
// of the ring of a plan.
const PLAN_LAYER = 2

const styles = StyleSheet.create({
  plan: {
    ...StyleSheet.absoluteFill,
    zIndex: PLAN_LAYER,
  },
})
