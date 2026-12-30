import { StyleSheet, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { scrollsUpAndDown } from '../device/web-touches'
import {
  PriceTugCaptions,
  PriceTugGaps,
  type PriceTugProps,
  PriceTugRoot,
  PriceTugRope,
  PriceTugStage,
  PriceTugTag,
} from './price-tug-parts'

export function PriceTug(settings: PriceTugProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <PriceTugRoot
      {...settings}
      disabledStyle={styles.disabled}
      frameStyle={styles.frame}
    >
      <PriceTugCaptions
        captionStyle={styles.caption}
        labelStyle={styles.captionLabel}
        priceStyle={styles.captionPrice}
        style={styles.captions}
      />

      <PriceTugStage disabledStyle={styles.stageDisabled} style={styles.stage}>
        <PriceTugRope
          height={STAGE_HEIGHT}
          mirroredStyle={styles.mirrored}
          style={styles.drawing}
        />

        <PriceTugGaps style={styles.gap} wordsStyle={styles.gapWords} />

        <PriceTugTag
          filledPriceStyle={styles.tagPriceFilled}
          filledTagStyle={styles.tagFilled}
          hangingStyle={styles.hanging}
          priceStyle={styles.tagPrice}
          style={styles.tagWithString}
          tagStyle={styles.tag}
        >
          {/* The string that the tag hangs from. */}
          <View style={styles.string}>
            <Svg height={32} viewBox="0 0 16 32" width={16}>
              <Circle
                cx={8}
                cy={24}
                fill={design.background}
                r={3.5}
                stroke={design.ring}
                strokeWidth={1.5}
              />
              <Path
                d="M8 4 C4 10 5 18 8 24 M8 4 C12 10 11 18 8 24"
                fill="none"
                stroke={design.mutedForeground}
                strokeLinecap="round"
                strokeWidth={1.25}
              />
            </Svg>
          </View>
        </PriceTugTag>
      </PriceTugStage>
    </PriceTugRoot>
  )
}

const STAGE_HEIGHT = 144
const HANGING_WIDTH = 160
const GAP_WIDTH = 96

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    captions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 8,
      marginBottom: 8,
    },
    caption: {
      flexShrink: 1,
      gap: 2,
    },
    captionLabel: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    captionPrice: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    stage: {
      width: '100%',
      height: STAGE_HEIGHT,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    stageDisabled: {
      cursor: 'auto',
    },
    drawing: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      pointerEvents: 'none',
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    gap: {
      position: 'absolute',
      width: GAP_WIDTH,
      marginStart: -GAP_WIDTH / 2,
      alignItems: 'center',
      pointerEvents: 'none',
    },
    gapWords: {
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    hanging: {
      position: 'absolute',
      top: 0,
      width: HANGING_WIDTH,
      marginStart: -HANGING_WIDTH / 2,
      alignItems: 'center',
      pointerEvents: 'none',
      transformOrigin: 'top center',
    },
    tagWithString: {
      alignItems: 'center',
      paddingTop: 15,
    },
    string: {
      position: 'absolute',
      top: 0,
      height: 32,
    },
    tag: {
      minWidth: 72,
      alignItems: 'center',
      paddingTop: 20,
      paddingBottom: 10,
      paddingHorizontal: 14,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.accent,
      boxShadow: design.panelShadow,
    },
    tagFilled: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    tagPrice: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 24,
    },
    tagPriceFilled: {
      color: design.primaryForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
