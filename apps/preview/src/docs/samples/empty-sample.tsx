import { Button } from 'base-native/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from 'base-native/empty'
import { PlusMark } from 'base-native/marks'
import { theme } from 'base-native/theme'
import { StyleSheet } from 'react-native'

import copy from '@/copy/empty.json'

import { FittedSample } from './sample-frame'

export function EmptySample() {
  return (
    <FittedSample
      sampleHeight={emptySampleHeight}
      sampleWidth={emptySampleWidth}
    >
      <Empty entrance="none" style={looks.frame}>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <PlusMark color={theme.foreground} />
          </EmptyMedia>
          <EmptyTitle>{copy.featuredTitle}</EmptyTitle>
          <EmptyDescription>{copy.featuredDescription}</EmptyDescription>
        </EmptyHeader>

        <EmptyContent>
          <Button entrance="none" label={copy.featuredAction} />
        </EmptyContent>
      </Empty>
    </FittedSample>
  )
}

const looks = StyleSheet.create({
  frame: {
    width: '100%',
  },
})

// The control sets a font size and no line height. The system font adds 3.
const SYSTEM_LINE_EXTRA = 3
const labelLineHeight = theme.labelSize + SYSTEM_LINE_EXTRA
const titleLineHeight = theme.titleSize + SYSTEM_LINE_EXTRA

const emptyHeaderGapCount = 3 - 1
const DESCRIPTION_LINE_COUNT = 2
const emptyHeaderHeight =
  40 +
  titleLineHeight +
  labelLineHeight * DESCRIPTION_LINE_COUNT +
  theme.actionGap * emptyHeaderGapCount
// Card content on the narrow grid, before the frame scales it.

const emptySampleWidth = 220
const emptySampleHeight =
  theme.dialogPadding * 2 +
  1 * 2 +
  emptyHeaderHeight +
  theme.dialogGap +
  theme.controlHeight
