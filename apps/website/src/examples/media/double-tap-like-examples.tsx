import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { DoubleTapLike } from 'touchmade/double-tap-like'

import copy from '@/copy/double-tap-like.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'

interface SquareProps {
  children: ReactNode
}

export function DoubleTapLikeExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.buttonNote} title={copy.buttonTitle}>
        <ExampleCase api={copy.cornerApi} name={copy.cornerName} span="half">
          <DoubleTapLike label={copy.cornerLabel}>
            <Square>
              <MadeiraPicture place="waterfall" />
            </Square>
          </DoubleTapLike>
        </ExampleCase>

        <ExampleCase api={copy.noneApi} name={copy.noneName} span="half">
          <DoubleTapLike button="none" label={copy.noneLabel}>
            <Square>
              <MadeiraPicture place="headland" />
            </Square>
          </DoubleTapLike>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.lookNote} title={copy.lookTitle}>
        <ExampleCase api={copy.likedApi} name={copy.likedName} span="half">
          <DoubleTapLike defaultLiked label={copy.likedLabel} size="lg">
            <Square>
              <MadeiraPicture place="peaks" />
            </Square>
          </DoubleTapLike>
        </ExampleCase>

        <ExampleCase api={copy.colorApi} name={copy.colorName} span="half">
          <DoubleTapLike color={copy.color} label={copy.colorLabel} size="sm">
            <Square>
              <MadeiraPicture place="waterfall" />
            </Square>
          </DoubleTapLike>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function Square({ children }: SquareProps) {
  return <View style={styles.square}>{children}</View>
}

const styles = StyleSheet.create({
  square: {
    aspectRatio: 1,
  },
})
