import { StyleSheet, View } from 'react-native'

import type { Design } from '../../design/design/design'
import { useDesign } from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'
import { measureEdgeFromCorner } from '../avatar/mark-places'
import { pickReadableInk, planColors } from '../avatar/plan-colors'
import type { PlanDrawingProps, PlanLook } from '../avatar/plan-look'
import { PlanMark } from '../plan-mark/plan-mark'
import { fitsOnPicture } from './word-width'

const LABEL_SIZES = {
  md: { height: 12, fontSize: 8 },
  lg: { height: 14, fontSize: 9 },
  xl: { height: 21, fontSize: 13 },
}

// How much of the height of a label lies outside the edge, sideways.
const LABEL_SHARE_OUTSIDE = 0.7

// The name of the plan in words.
export const labelPlans: PlanLook = {
  name: 'label',
  Above: PlanLabel,
}

function PlanLabel(props: PlanDrawingProps) {
  const design = useDesign()
  const { size, avatarSide, corner, haloWidth, label } = props

  // Nobody could read a word on the smallest picture.
  if (size == 'sm') {
    return <PlanMark {...props} />
  }

  const { height, fontSize } = LABEL_SIZES[size]
  const sidePadding = height / 3

  if (fitsOnPicture({ label, fontSize, sidePadding, avatarSide }) == false) {
    return <PlanMark {...props} />
  }

  const { plate, line, ink } = pickLabelColors(props, design)
  const edgeFromCorner = measureEdgeFromCorner(avatarSide)
  const outerHeight = height + haloWidth * 2
  // Higher than a mark, because a wide word would cover the face.
  const labelMiddle = edgeFromCorner / 3

  return (
    <View
      style={[
        styles.placed,
        {
          top: labelMiddle - outerHeight / 2,
          [corner]: edgeFromCorner - outerHeight * LABEL_SHARE_OUTSIDE,
          width: avatarSide + haloWidth * 2,
        },
      ]}
    >
      <View
        style={[
          styles.halo,
          corner == 'start' && styles.haloAtStart,
          {
            backgroundColor: design.background,
            borderRadius: height,
            padding: haloWidth,
          },
        ]}
      >
        <View
          style={[
            styles.plate,
            {
              backgroundColor: plate,
              borderColor: line,
              borderRadius: height / 2,
              height,
              paddingHorizontal: sidePadding,
            },
          ]}
        >
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={[styles.word, { color: ink, fontSize }]}
          >
            {label}
          </Text>
        </View>
      </View>
    </View>
  )
}

function pickLabelColors(
  { state, pattern, color }: PlanDrawingProps,
  design: Design,
) {
  const planColor = color ?? planColors[pattern]

  switch (state) {
    case 'active':
    case 'team':
      return {
        plate: planColor,
        line: planColor,
        ink: pickReadableInk(planColor),
      }

    case 'paymentFailed':
      return {
        plate: design.destructive,
        line: design.destructive,
        ink: design.destructiveForeground,
      }

    case 'trial':
      return {
        plate: design.background,
        line: planColor,
        ink: design.foreground,
      }

    case 'ended':
      return {
        plate: design.background,
        line: design.mutedForeground,
        ink: design.mutedForeground,
      }
  }
}

const styles = StyleSheet.create({
  placed: {
    position: 'absolute',
  },
  // A free margin keeps it at the corner of the mark. On a web page that only
  // says dir="rtl", alignItems would send it to the other side.
  halo: {
    maxWidth: '100%',
    marginStart: 'auto',
  },
  haloAtStart: {
    marginStart: 0,
    marginEnd: 'auto',
  },
  plate: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
  },
  word: {
    fontWeight: '700',
    letterSpacing: 0.2,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
})
