import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native'

// What places the tabs inside their list. A ScrollView refuses some of these.
const LOOKS_OF_THE_TABS = [
  'alignContent',
  'alignItems',
  'backgroundColor',
  'columnGap',
  'gap',
  'justifyContent',
  'rowGap',
]

function isLookOfTheTabs([name]: [string, unknown]): boolean {
  return LOOKS_OF_THE_TABS.includes(name) || name.startsWith('padding')
}

function isLookOfTheLane(look: [string, unknown]): boolean {
  return isLookOfTheTabs(look) == false
}

// The style of a list in a row lands on two parts: the tabs that scroll, and
// the lane that they scroll in.
export function pickTabsLook(style: StyleProp<ViewStyle>): ViewStyle {
  const looks = Object.entries(StyleSheet.flatten(style) ?? {})

  return Object.fromEntries(looks.filter(isLookOfTheTabs))
}

export function pickLaneLook(style: StyleProp<ViewStyle>): ViewStyle {
  const looks = Object.entries(StyleSheet.flatten(style) ?? {})

  return Object.fromEntries(looks.filter(isLookOfTheLane))
}
