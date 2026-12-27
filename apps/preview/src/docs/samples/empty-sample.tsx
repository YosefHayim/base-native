import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from 'base-native/empty'
import { PlusMark } from 'base-native/marks'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/empty.json'

import { FittedSample } from './sample-frame'

export function EmptySample() {
  return (
    <FittedSample
      sampleHeight={emptySampleHeight}
      sampleWidth={emptySampleWidth}
    >
      <View style={looks.page}>
        <Empty entrance="none">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PlusMark color={design.foreground} />
            </EmptyMedia>
            <EmptyTitle>{shortTitle}</EmptyTitle>
            <EmptyDescription>{shortDescription}</EmptyDescription>
          </EmptyHeader>

          <EmptyContent>
            <Button entrance="none" label={copy.featuredAction} />
          </EmptyContent>
        </Empty>
      </View>
    </FittedSample>
  )
}

const shortTitle = 'No files yet'
const shortDescription = 'Add one to begin.'
const emptySampleWidth = 260
const emptySampleHeight = 228

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})
