import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Icon } from '../icons/icon'
import { Text } from '../words-and-labels/text'

interface CheckoutProblemProps {
  message: string
}

// Only drawn. The checkout says every change once, in one place, because an
// iPhone doesn't know alerts and live regions.
export function CheckoutProblem({ message }: CheckoutProblemProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.problem}>
      <Icon
        color={design.destructiveInk}
        height={16}
        name="warning"
        width={16}
      />
      <Text style={looks.words}>{message}</Text>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    problem: {
      flexDirection: 'row',
      gap: 8,
    },
    words: {
      flex: 1,
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: 18,
    },
  })

  return looks
}

prepareLooks(describeLooks)
