import { createContext, useContext } from 'react'
import { StyleSheet, View } from 'react-native'

import type { Design } from '../../design/design/design'
import { useDesign } from '../../design/design-provider'
import { useWords } from '../../hooks/use-words'
import { Text } from '../../words-and-labels/text/text'
import {
  findShownPlan,
  type PlanForm,
  type PlanState,
  pickPlanForm,
  sayPlan,
  writePlanLabel,
} from './plan'
import { measurePlanMark, PlanMark, PlanRing } from './plan-drawing'
import { type PlanShape, pickReadableInk, planDrawings } from './plan-shapes'
import type { AvatarSize } from './size'
import { englishAvatarWords } from './words'

type PlanCorner = 'start' | 'end'

export interface AvatarPlanSettings {
  // The plan the person pays for, such as "Pro". A screen reader says it after
  // the name. Leave it out while the app doesn't know it yet.
  plan?: string | undefined
  planForm?: PlanForm
  planShape?: PlanShape
  // Written like #6d4fe6, in place of the color of the shape.
  planColor?: string | undefined
  planState?: PlanState
  // The upper corner it lies in. Choose the start when an unread number has the
  // end.
  planCorner?: PlanCorner
  // The picture of the person who looks at it. Only they see a trial, a failed
  // payment and an ended plan.
  ownPicture?: boolean
}

export interface ShownPlanLook {
  shape: PlanShape
  form: PlanForm
  state: PlanState
  color: string
  corner: PlanCorner
  labelText: string
  spokenPlan: string
}

export interface PlanSizes {
  markSide: number
  labelHeight: number
  labelFontSize: number
}

interface PlanLayerProps extends PlanSizes {
  plan: ShownPlanLook
  avatarSide: number
  haloWidth: number
}

// The next picture of a group would cover the mark, so a group shows none.
export const SharedIsInGroup = createContext(false)

export function useShownPlan(
  {
    plan,
    planForm = 'mark',
    planShape = 'gem',
    planColor,
    planState = 'active',
    planCorner = 'end',
    ownPicture = false,
  }: AvatarPlanSettings,
  avatarSize: AvatarSize,
): ShownPlanLook | undefined {
  const design = useDesign()
  const words = useWords('avatar', englishAvatarWords)
  const isInGroup = useContext(SharedIsInGroup)

  const shownPlan = findShownPlan({ plan, planState, ownPicture, isInGroup })

  if (shownPlan == null) {
    return undefined
  }

  let color = planColor ?? planDrawings[planShape].color

  if (shownPlan.state == 'paymentFailed') {
    color = design.destructive
  }

  if (shownPlan.state == 'ended') {
    color = design.mutedForeground
  }

  return {
    shape: planShape,
    form: pickPlanForm(planForm, avatarSize),
    state: shownPlan.state,
    color,
    corner: planCorner,
    labelText: writePlanLabel(shownPlan, words),
    spokenPlan: sayPlan(shownPlan, words),
  }
}

// Lies on top of the picture and takes no room, so nothing moves when it comes.
export function PlanLayer({
  plan,
  avatarSide,
  haloWidth,
  markSide,
  labelHeight,
  labelFontSize,
}: PlanLayerProps) {
  // How far the round edge is from the corner of the square around it, where
  // the middle of the mark lies: 12 points on a picture of 80.
  const edgeFromCorner = (avatarSide / 2) * (1 - Math.SQRT1_2)
  const markPlace = edgeFromCorner - measurePlanMark(markSide, haloWidth) / 2

  if (plan.form == 'label') {
    const outerHeight = labelHeight + haloWidth * 2
    // Higher than a mark, because a wide word would cover the face.
    const labelMiddle = edgeFromCorner / 3

    return (
      <View
        style={[
          styles.labelRoom,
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
        <View style={[styles.ring, { inset: -haloWidth }]}>
          <PlanRing
            avatarSide={avatarSide}
            color={plan.color}
            lineWidth={haloWidth}
            state={plan.state}
          />
        </View>
      )}
      <View style={[styles.mark, { top: markPlace, [plan.corner]: markPlace }]}>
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

interface PlanLabelProps {
  plan: ShownPlanLook
  height: number
  fontSize: number
  haloWidth: number
}

function PlanLabel({ plan, height, fontSize, haloWidth }: PlanLabelProps) {
  const design = useDesign()
  const { plate, ink, facet } = pickLabelColors(plan, design)

  return (
    <View
      style={[
        styles.labelHalo,
        plan.corner == 'start' && styles.labelHaloAtStart,
        {
          backgroundColor: design.background,
          borderRadius: height,
          padding: haloWidth,
        },
      ]}
    >
      <View
        style={[
          styles.label,
          {
            backgroundColor: plate,
            borderColor: plan.color,
            borderRadius: height / 2,
            height,
            paddingHorizontal: height / 3,
          },
        ]}
      >
        <View
          style={[
            styles.labelFacet,
            { backgroundColor: facet, end: -height / 3, width: height * 0.8 },
          ]}
        />
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={[styles.labelText, { color: ink, fontSize }]}
        >
          {plan.labelText}
        </Text>
      </View>
    </View>
  )
}

// One end is cut like the shapes. It always moves away from the color of the
// word, so the word stays easy to read.
function pickLabelColors({ state, color }: ShownPlanLook, design: Design) {
  switch (state) {
    case 'active':
    case 'team': {
      const { ink, facet } = pickReadableInk(color)

      return { plate: color, ink, facet }
    }

    case 'paymentFailed':
      return {
        plate: color,
        ink: design.destructiveForeground,
        facet: design.transparent,
      }

    case 'trial':
      return {
        plate: design.background,
        ink: design.foreground,
        facet: design.transparent,
      }

    case 'ended':
      return {
        plate: design.background,
        ink: design.mutedForeground,
        facet: design.transparent,
      }
  }
}

// A long word may stand out on both sides, and is cut off after that.
const LONGEST_LABEL_SHARE = 1.5
// How much of the height of a label lies outside the edge, sideways.
const LABEL_SHARE_OUTSIDE = 0.7

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
  },
  mark: {
    position: 'absolute',
  },
  labelRoom: {
    position: 'absolute',
  },
  // A free margin keeps it at the corner of the mark. On a web page that only
  // says dir="rtl", alignItems would send it to the other side.
  labelHalo: {
    maxWidth: '100%',
    marginStart: 'auto',
  },
  labelHaloAtStart: {
    marginStart: 0,
    marginEnd: 'auto',
  },
  label: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
  },
  labelFacet: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    transform: [{ skewX: '-24deg' }],
  },
  labelText: {
    fontWeight: '700',
    letterSpacing: 0.2,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
})
