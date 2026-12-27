import { StyleSheet, View } from 'react-native'

import { Icon } from './icon'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

interface CheckoutProblemProps {
  message: string
}

// Only drawn. The checkout says every change once, in one place, because an
// iPhone doesn't know alerts and live regions.
export function CheckoutProblem({ message }: CheckoutProblemProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.problem}>
      <Icon color={theme.destructive} height={16} name="warning" width={16} />
      <Text style={looks.words}>{message}</Text>
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    problem: {
      flexDirection: 'row',
      gap: 8,
    },
    words: {
      flex: 1,
      color: theme.destructive,
      fontSize: 14,
      lineHeight: 18,
    },
  })

  return looks
}

prepareLooks(describeLooks)
