import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { readDeviceColor } from '@/docs/docs-colors'

interface FactPlateProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

// The one material of the six scenes: a plate with light on its upper edge and
// its shade below.
export function FactPlate({ children, style }: FactPlateProps) {
  return <View style={[looks.plate, style]}>{children}</View>
}

const rim = readDeviceColor('plateRim')
const line = readDeviceColor('plateLine')
const shade = readDeviceColor('plateShade')

const looks = StyleSheet.create({
  plate: {
    position: 'absolute',
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: readDeviceColor('plate'),
    boxShadow: `inset 0px 1px 0px ${rim}, 0px 0px 0px 1px ${line}, 0px 22px 36px -16px ${shade}`,
  },
})
