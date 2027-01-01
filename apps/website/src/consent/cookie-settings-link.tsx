import type { StyleProp, TextStyle, ViewStyle } from 'react-native'

export interface CookieSettingsLinkProps {
  style: StyleProp<ViewStyle>
  hoveredStyle: StyleProp<ViewStyle>
  labelStyle: StyleProp<TextStyle>
}

// The app on a phone has no cookies.
export function CookieSettingsLink(_props: CookieSettingsLinkProps) {
  return null
}
