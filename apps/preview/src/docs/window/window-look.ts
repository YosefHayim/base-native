import type { TextStyle, ViewStyle } from 'react-native'

// How something looks in every window narrower than `below`.
export interface WindowLook {
  below: number
  look: ViewStyle | TextStyle
}

export interface WindowRulesProps {
  id: string
  windowLooks: readonly WindowLook[]
}
