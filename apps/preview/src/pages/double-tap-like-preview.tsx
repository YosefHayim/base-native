import { DoubleTapLike } from 'base-native/double-tap-like'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/double-tap-like.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { MadeiraPicture } from '@/pages/expanding-card-pictures'

interface SquareProps {
  children: ReactNode
}

export function DoubleTapLikePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.buttonNote} title={copy.buttonTitle}>
        <SampleCase api={copy.cornerApi} name={copy.cornerName} span="half">
          <DoubleTapLike label={copy.cornerLabel}>
            <Square>
              <MadeiraPicture place="waterfall" />
            </Square>
          </DoubleTapLike>
        </SampleCase>

        <SampleCase api={copy.noneApi} name={copy.noneName} span="half">
          <DoubleTapLike button="none" label={copy.noneLabel}>
            <Square>
              <MadeiraPicture place="headland" />
            </Square>
          </DoubleTapLike>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.lookNote} title={copy.lookTitle}>
        <SampleCase api={copy.likedApi} name={copy.likedName} span="half">
          <DoubleTapLike defaultLiked label={copy.likedLabel} size="lg">
            <Square>
              <MadeiraPicture place="peaks" />
            </Square>
          </DoubleTapLike>
        </SampleCase>

        <SampleCase api={copy.colorApi} name={copy.colorName} span="half">
          <DoubleTapLike color={copy.color} label={copy.colorLabel} size="sm">
            <Square>
              <MadeiraPicture place="waterfall" />
            </Square>
          </DoubleTapLike>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function Square({ children }: SquareProps) {
  return <View style={looks.square}>{children}</View>
}

const looks = StyleSheet.create({
  square: {
    aspectRatio: 1,
  },
})
