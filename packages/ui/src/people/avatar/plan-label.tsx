import { StyleSheet, View } from 'react-native'

import type { Design } from '../../design/design/design'
import { useDesign } from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'
import { pickReadableInk } from './plan-shapes'
import type { ShownPlanLook } from './shown-plan'

interface PlanLabelProps {
  plan: ShownPlanLook
  height: number
  fontSize: number
  haloWidth: number
}

export function PlanLabel({
  plan,
  height,
  fontSize,
  haloWidth,
}: PlanLabelProps) {
  const design = useDesign()
  const { plate, ink, facet } = pickLabelColors(plan, design)

  return (
    <View
      style={[
        styles.halo,
        plan.corner == 'start' && styles.haloAtStart,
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
            borderColor: plan.color,
            borderRadius: height / 2,
            height,
            paddingHorizontal: height / 3,
          },
        ]}
      >
        <View
          style={[
            styles.facet,
            { backgroundColor: facet, end: -height / 3, width: height * 0.8 },
          ]}
        />
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={[styles.word, { color: ink, fontSize }]}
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

const styles = StyleSheet.create({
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
  facet: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    transform: [{ skewX: '-24deg' }],
  },
  word: {
    fontWeight: '700',
    letterSpacing: 0.2,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
})
