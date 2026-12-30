import { StyleSheet, View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import type { ColorMode, Corners, Density, Design } from 'touchmade/design'
import { prepareStyles, useDesign, useStyles } from 'touchmade/design-provider'

const GLYPH_SIDE = 18
const GLYPH_STROKE = 1.5

const glyphRadius: Record<Corners, number> = { square: 0, soft: 6, round: 14 }
const glyphLineGap: Record<Density, number> = {
  compact: 2.5,
  regular: 4.5,
  roomy: 6.5,
}

export function CornersGlyph({ corners }: { corners: Corners }) {
  const styles = useStyles(createStyles)

  const borderTopStartRadius = glyphRadius[corners]

  return <View style={[styles.corner, { borderTopStartRadius }]} />
}

export function DensityGlyph({ density }: { density: Density }) {
  const styles = useStyles(createStyles)

  const gap = glyphLineGap[density]

  return (
    <View style={[styles.lines, { gap }]}>
      <View style={styles.line} />
      <View style={styles.line} />
      <View style={styles.line} />
    </View>
  )
}

export function ColorModeGlyph({ colorMode }: { colorMode: ColorMode }) {
  const design = useDesign()

  return (
    <Svg fill="none" height={GLYPH_SIDE} viewBox="0 0 16 16" width={GLYPH_SIDE}>
      {colorMode == 'light' && (
        <>
          <Circle
            cx="8"
            cy="8"
            r="2.6"
            stroke={design.foreground}
            strokeWidth={GLYPH_STROKE}
          />
          <Path
            d="M8 1.4v1.7M8 12.9v1.7M1.4 8h1.7M12.9 8h1.7M3.3 3.3l1.2 1.2M11.5 11.5l1.2 1.2M3.3 12.7l1.2-1.2M11.5 4.5l1.2-1.2"
            stroke={design.foreground}
            strokeLinecap="round"
            strokeWidth={GLYPH_STROKE}
          />
        </>
      )}

      {colorMode == 'dark' && (
        <Path
          d="M8.6 2.1a5.4 5.4 0 1 0 5.3 7.6A4.5 4.5 0 0 1 8.6 2.1Z"
          stroke={design.foreground}
          strokeLinejoin="round"
          strokeWidth={GLYPH_STROKE}
        />
      )}

      {colorMode == 'system' && (
        <>
          <Rect
            height="8.5"
            rx="1.5"
            stroke={design.foreground}
            strokeWidth={GLYPH_STROKE}
            width="12"
            x="2"
            y="2.5"
          />
          <Path
            d="M5.5 13.8h5"
            stroke={design.foreground}
            strokeLinecap="round"
            strokeWidth={GLYPH_STROKE}
          />
        </>
      )}
    </Svg>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    corner: {
      width: GLYPH_SIDE,
      height: GLYPH_SIDE,
      borderTopWidth: GLYPH_STROKE,
      borderStartWidth: GLYPH_STROKE,
      borderColor: design.foreground,
    },
    lines: {
      width: GLYPH_SIDE,
      height: GLYPH_SIDE,
      justifyContent: 'center',
    },
    line: {
      height: GLYPH_STROKE,
      backgroundColor: design.foreground,
    },
  })

  return styles
}

prepareStyles(createStyles)
