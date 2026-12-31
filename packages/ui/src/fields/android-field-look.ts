import { type StyleProp, StyleSheet, type TextStyle } from 'react-native'

// Android drops the padding of a field that gets a shadow, so there the ring
// needs a frame around the field. The frame takes everything that places or
// draws the box. The field keeps its words, and its padding to be pressed on.
export function splitFieldLook(style: StyleProp<TextStyle>) {
  const {
    color,
    cursor,
    fontFamily,
    fontSize,
    fontStyle,
    fontVariant,
    fontWeight,
    includeFontPadding,
    letterSpacing,
    lineHeight,
    padding,
    paddingBottom,
    paddingEnd,
    paddingHorizontal,
    paddingLeft,
    paddingRight,
    paddingStart,
    paddingTop,
    paddingVertical,
    textAlign,
    textAlignVertical,
    textDecorationColor,
    textDecorationLine,
    textDecorationStyle,
    textShadowColor,
    textShadowOffset,
    textShadowRadius,
    textTransform,
    verticalAlign,
    writingDirection,
    ...frameLook
  } = StyleSheet.flatten(style) ?? {}

  const wordsLook = {
    // As high as the frame, whatever height the frame has.
    flexGrow: 1,
    flexShrink: 1,
    color,
    cursor,
    fontFamily,
    fontSize,
    fontStyle,
    fontVariant,
    fontWeight,
    includeFontPadding,
    letterSpacing,
    lineHeight,
    padding,
    paddingBottom,
    paddingEnd,
    paddingHorizontal,
    paddingLeft,
    paddingRight,
    paddingStart,
    paddingTop,
    paddingVertical,
    textAlign,
    textAlignVertical,
    textDecorationColor,
    textDecorationLine,
    textDecorationStyle,
    textShadowColor,
    textShadowOffset,
    textShadowRadius,
    textTransform,
    verticalAlign,
    writingDirection,
  }

  return { frameLook, wordsLook }
}
