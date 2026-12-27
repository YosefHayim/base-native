import { type ComponentProps, createContext, useContext } from 'react'
import {
  Animated,
  Text as PhoneText,
  TextInput as PhoneTextInput,
  type StyleProp,
  StyleSheet,
  type TextStyle,
} from 'react-native'

import type { FontPerWeight, ThemeFont } from './theme'
import { useTheme } from './theme-provider'

const sharedIsInsideText = createContext(false)

// React Native's Text in the font of the theme. Every text of the kit is one.
export function Text({
  style,
  children,
  ...textProps
}: ComponentProps<typeof PhoneText>) {
  const { font } = useTheme()
  const isInsideText = useContext(sharedIsInsideText)

  if (font == null) {
    return (
      <PhoneText style={style} {...textProps}>
        {children}
      </PhoneText>
    )
  }

  return (
    <PhoneText style={addFont({ font, style, isInsideText })} {...textProps}>
      <sharedIsInsideText.Provider value={true}>
        {children}
      </sharedIsInsideText.Provider>
    </PhoneText>
  )
}

// For words that move or fade.
export const AnimatedText = Animated.createAnimatedComponent(Text)

// The same for a field to type in.
export function TextInput({
  style,
  ...fieldProps
}: ComponentProps<typeof PhoneTextInput>) {
  const { font } = useTheme()

  if (font == null) {
    return <PhoneTextInput style={style} {...fieldProps} />
  }

  return (
    <PhoneTextInput
      style={addFont({ font, style, isInsideText: false })}
      {...fieldProps}
    />
  )
}

interface FontPlace {
  font: ThemeFont
  style: StyleProp<TextStyle>
  isInsideText: boolean
}

export function addFont({
  font,
  style,
  isInsideText,
}: FontPlace): StyleProp<TextStyle> {
  const { fontWeight, ...look } = StyleSheet.flatten(style) ?? {}

  // A font that was chosen on purpose stays, such as the one for code.
  if (look.fontFamily != null) {
    return style
  }

  // Words inside a text already have its font.
  if (isInsideText && (fontWeight == null || typeof font == 'string')) {
    return style
  }

  if (typeof font == 'string') {
    return [style, { fontFamily: font }]
  }

  // The file already is as heavy as its name says. With a weight next to it,
  // Android shows the font of the phone and iOS may pick another file.
  return { ...look, fontFamily: pickFontForWeight(font, fontWeight) }
}

function pickFontForWeight(
  font: FontPerWeight,
  fontWeight: TextStyle['fontWeight'],
): string {
  switch (String(fontWeight)) {
    case '500':
    case 'medium':
      return font.medium

    case '600':
    case 'semibold':
      return font.semibold

    case '700':
    case '800':
    case '900':
    case 'bold':
    case 'heavy':
    case 'black':
      return font.bold

    default:
      return font.regular
  }
}
