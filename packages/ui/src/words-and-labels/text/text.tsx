import { type ComponentProps, createContext, useContext } from 'react'
import {
  Animated,
  Text as PhoneText,
  TextInput as PhoneTextInput,
  Platform,
  type StyleProp,
  StyleSheet,
  type TextStyle,
} from 'react-native'
import type { DesignFont, FontPerWeight } from '../../design/design/design'
import { useDesign } from '../../design/design-provider'
import { SharedDirection } from '../../design/shared-direction'
import { useFieldFocus } from '../../hooks/use-field-focus'

const SharedIsInsideText = createContext(false)

// A web page has one main heading. A whole screen that is only shown inside
// such a page takes a lower level for its own title.
export const SharedHeadingLevel = createContext<number | undefined>(undefined)

// React Native's Text in the font of the design. Every text of the kit is one.
export function Text({
  style,
  children,
  ...textProps
}: ComponentProps<typeof PhoneText>) {
  const { font } = useDesign()
  const direction = useContext(SharedDirection)
  const isInsideText = useContext(SharedIsInsideText)
  const pageHeadingLevel = useContext(SharedHeadingLevel)
  const look = addSide(direction, style)
  let headingLevel: number | undefined

  if (textProps.role == 'heading') {
    headingLevel = pageHeadingLevel
  }

  if (font == null) {
    return (
      <PhoneText aria-level={headingLevel} style={look} {...textProps}>
        {children}
      </PhoneText>
    )
  }

  return (
    <PhoneText
      aria-level={headingLevel}
      style={addFont({ font, style: look, isInsideText })}
      {...textProps}
    >
      <SharedIsInsideText value={true}>{children}</SharedIsInsideText>
    </PhoneText>
  )
}

// For words that move or fade.
export const AnimatedText = Animated.createAnimatedComponent(Text)

interface TextInputProps extends ComponentProps<typeof PhoneTextInput> {
  // For a field that is its own frame: how it looks while somebody types in it.
  focusedLook?: StyleProp<TextStyle>
}

// The same for a field to type in.
export function TextInput({
  style,
  focusedLook,
  onBlur,
  onFocus,
  ...otherProps
}: TextInputProps) {
  const { font } = useDesign()
  const direction = useContext(SharedDirection)
  const { isFocused, enterField, leaveField } = useFieldFocus()
  const look = [
    addSide(direction, style),
    focusedLook != null && styles.withoutBrowserRing,
    isFocused && readFocusedLook(focusedLook),
  ]

  const fieldProps: ComponentProps<typeof PhoneTextInput> = {
    ...otherProps,
    onBlur(event) {
      leaveField()
      onBlur?.(event)
    },
    onFocus(event) {
      enterField()
      onFocus?.(event)
    },
  }

  if (font == null) {
    return <PhoneTextInput style={look} {...fieldProps} />
  }

  return (
    <PhoneTextInput
      style={addFont({ font, style: look, isInsideText: false })}
      {...fieldProps}
    />
  )
}

// In a browser each text takes its side from its own first letter, so an English
// name would stand on the left of a Hebrew app. On a phone it already stands
// where the app starts.
function addSide(
  direction: 'ltr' | 'rtl',
  style: StyleProp<TextStyle>,
): StyleProp<TextStyle> {
  if (Platform.OS == 'web' && direction == 'rtl') {
    return [styles.fromTheRight, style]
  }

  return style
}

const styles = StyleSheet.create({
  fromTheRight: {
    textAlign: 'right',
  },
  withoutBrowserRing: {
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
})

// Android drops the padding of a field that gets a shadow, so there only the
// line of the field changes.
function readFocusedLook(
  focusedLook: StyleProp<TextStyle>,
): StyleProp<TextStyle> {
  if (Platform.OS != 'android') {
    return focusedLook
  }

  const { boxShadow, ...lineLook } = StyleSheet.flatten(focusedLook) ?? {}

  return lineLook
}

interface FontPlace {
  font: DesignFont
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
