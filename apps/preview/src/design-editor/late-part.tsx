import { type ReactNode, Suspense } from 'react'
import { StyleSheet, View } from 'react-native'
import { Spinner } from 'touchmade/spinner'

// For a part whose script only comes when somebody opens it.
export function LatePart({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <View style={styles.waiting}>
          <Spinner />
        </View>
      }
    >
      {children}
    </Suspense>
  )
}

const styles = StyleSheet.create({
  waiting: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
