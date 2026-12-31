import { Suspense, use } from 'react'
import { StyleSheet, View } from 'react-native'
import { Spinner } from 'touchmade/spinner'

import copy from '@/copy/design-editor.json'
import type { LateParts } from '@/docs/window/late-parts'

interface LatePartProps<Props extends object> {
  view: LateParts<'view', Props>
  viewProps: Props
}

// For a view whose script may still be on its way when somebody opens it.
export function LatePart<Props extends object>(props: LatePartProps<Props>) {
  return (
    <Suspense
      fallback={
        <View style={styles.waiting}>
          <Spinner label={copy.loadingPart} />
        </View>
      }
    >
      <ArrivedPart {...props} />
    </Suspense>
  )
}

// Inside of a Suspense of its own it can wait without a sign, for a small thing.
export function ArrivedPart<Props extends object>({
  view,
  viewProps,
}: LatePartProps<Props>) {
  const { Part } = useArrivedPart(view)

  return <Part {...viewProps} />
}

// A lost script is asked for again as long as somebody uses the page.
function useArrivedPart<Props extends object>(view: LateParts<'view', Props>) {
  const Part = use(view.loadUntilThere('view'))

  return { Part }
}

const styles = StyleSheet.create({
  waiting: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
