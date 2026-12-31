import type { StyleProp, ViewStyle } from 'react-native'

import { HeadedPart } from './dashboard-headed-part'
import { NumberLines } from './dashboard-screen/lines'
import type { DashboardNumber } from './dashboard-screen/parts'

interface DashboardNumbersProps {
  numbers: readonly DashboardNumber[]
  title?: string | undefined
  style?: StyleProp<ViewStyle>
}

// Quiet lines of numbers, one under the other, with or without a heading.
export function DashboardNumbers({
  numbers,
  title,
  style,
}: DashboardNumbersProps) {
  if (numbers.length == 0) {
    return null
  }

  return (
    <HeadedPart title={title} style={style}>
      <NumberLines numbers={numbers} />
    </HeadedPart>
  )
}
