import { StyleSheet, View } from 'react-native'
import { useDesign } from 'touchmade/design-provider'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { ProblemScreen } from 'touchmade/problem-screen'
import { Spinner } from 'touchmade/spinner'

interface WaitingScreenProps {
  hasFailed: boolean
  insets: ScreenInsets
  onRetry: () => void
  onBack: () => void
}

// Stands there until the data of a screen has arrived.
export function WaitingScreen({
  hasFailed,
  insets,
  onRetry,
  onBack,
}: WaitingScreenProps) {
  const { background } = useDesign()

  if (hasFailed) {
    return (
      <ProblemScreen
        insets={insets}
        kind="broken"
        onGoBack={onBack}
        onRetry={onRetry}
      />
    )
  }

  return (
    <View style={[styles.page, { backgroundColor: background }]}>
      <Spinner />
    </View>
  )
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
