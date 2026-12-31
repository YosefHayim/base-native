import { StyleSheet, View } from 'react-native'

import { measureEdgeFromCorner, placeMark } from './mark-places'
import { measurePlanMark, PlanMark, PlanRing } from './plan-drawing'
import { PlanLabel } from './plan-label'
import type { ShownPlanLook } from './shown-plan'
import type { AvatarSize } from './size'

interface PlanLayerProps {
  plan: ShownPlanLook
  size: AvatarSize
  avatarSide: number
  // The gap between the mark and the picture it lies on.
  haloWidth: number
}

// Lies on top of the picture and takes no room, so nothing moves when it comes.
export function PlanLayer({
  plan,
  size,
  avatarSide,
  haloWidth,
}: PlanLayerProps) {
  const { markSide, labelHeight, labelFontSize } = PLAN_SIZES[size]
  const markPlace = placeMark(avatarSide, measurePlanMark(markSide, haloWidth))

  if (plan.form == 'label') {
    const edgeFromCorner = measureEdgeFromCorner(avatarSide)
    const outerHeight = labelHeight + haloWidth * 2
    // Higher than a mark, because a wide word would cover the face.
    const labelMiddle = edgeFromCorner / 3

    return (
      <View
        style={[
          styles.placed,
          {
            top: labelMiddle - outerHeight / 2,
            [plan.corner]: edgeFromCorner - outerHeight * LABEL_SHARE_OUTSIDE,
            width: avatarSide * LONGEST_LABEL_SHARE,
          },
        ]}
      >
        <PlanLabel
          fontSize={labelFontSize}
          haloWidth={haloWidth}
          height={labelHeight}
          plan={plan}
        />
      </View>
    )
  }

  return (
    <>
      {plan.form == 'ring' && (
        <View style={[styles.placed, { inset: -haloWidth }]}>
          <PlanRing
            avatarSide={avatarSide}
            color={plan.color}
            lineWidth={haloWidth}
            state={plan.state}
          />
        </View>
      )}
      <View
        style={[styles.placed, { top: markPlace, [plan.corner]: markPlace }]}
      >
        <PlanMark
          color={plan.color}
          haloWidth={haloWidth}
          shape={plan.shape}
          side={markSide}
          state={plan.state}
        />
      </View>
    </>
  )
}

// The smallest picture has no label, because nobody could read it.
const PLAN_SIZES = {
  sm: { markSide: 10, labelHeight: 0, labelFontSize: 0 },
  md: { markSide: 12, labelHeight: 12, labelFontSize: 8 },
  lg: { markSide: 15, labelHeight: 14, labelFontSize: 9 },
  xl: { markSide: 24, labelHeight: 21, labelFontSize: 13 },
}

// A long word may stand out on both sides, and is cut off after that.
const LONGEST_LABEL_SHARE = 1.5
// How much of the height of a label lies outside the edge, sideways.
const LABEL_SHARE_OUTSIDE = 0.7

const styles = StyleSheet.create({
  placed: {
    position: 'absolute',
  },
})
