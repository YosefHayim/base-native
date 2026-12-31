// What lies on the edge of an avatar: the paid plan and the presence.
import { useContext, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import type { PlanLook } from '../people-look'
import { PresenceMark } from '../presence-mark'
import { placeMark } from './mark-places'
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
  // The gap between a drawing and the picture it lies on.
  haloWidth: number
  // For an app whose design names no look.
  usualLook: PlanLook
}

// The part of a plan that lies on the picture.
export function AvatarPlan(props: AvatarPlanProps) {
  const { name, shownPlan } = useContext(SharedAvatarShown)
  const size = useContext(SharedAvatarSize)
  const arrival = usePlanEntrance()

  if (shownPlan == null) {
    return null
  }

  const { look, spokenPlan, ...plan } = shownPlan
  const { usualLook, ...sizes } = props
  const { Above } = look ?? usualLook

  // A picture with a name says "Maya Cohen, Pro" by itself. Without one, a
  // screen reader has to hear the plan here.
  if (name == null) {
    return (
      <Entrance pointerEvents="none" preset={arrival} style={styles.above}>
        <View
          accessible={true}
          aria-label={spokenPlan}
          role="img"
          style={styles.above}
        >
          <Above {...plan} {...sizes} size={size} />
        </View>
      </Entrance>
    )
  }

  return (
    <Entrance pointerEvents="none" preset={arrival} style={styles.above}>
      <View aria-hidden={true} style={styles.above}>
        <Above {...plan} {...sizes} size={size} />
      </View>
    </Entrance>
  )
}

// The part that comes out from behind the picture. Most looks have none.
export function AvatarPlanBehind(props: AvatarPlanProps) {
  const { shownPlan } = useContext(SharedAvatarShown)
  const size = useContext(SharedAvatarSize)
  const arrival = usePlanEntrance()

  if (shownPlan == null) {
    return null
  }

  const { look, spokenPlan: _, ...plan } = shownPlan
  const { usualLook, ...sizes } = props
  const { Behind } = look ?? usualLook

  if (Behind == null) {
    return null
  }

  return (
    <Entrance pointerEvents="none" preset={arrival} style={styles.behind}>
      <View aria-hidden={true} style={styles.behind}>
        <Behind {...plan} {...sizes} size={size} />
      </View>
    </Entrance>
  )
}

// The app often knows the name before it knows the plan. Such a late plan fades
// in, so it doesn't jump into view.
function usePlanEntrance(): EntrancePreset {
  const { shownPlan } = useContext(SharedAvatarShown)
  const [cameWithTheAvatar] = useState(shownPlan != null)

  if (cameWithTheAvatar) {
    return 'none'
  }

  return 'fade'
}

// Above the photo, and below a badge and the presence, so these two lie on top
// of a plan.
const PLAN_LAYER = 2

const styles = StyleSheet.create({
  above: {
    ...StyleSheet.absoluteFill,
    zIndex: PLAN_LAYER,
  },
  behind: StyleSheet.absoluteFill,
})
