import { Button } from 'base-native/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from 'base-native/empty'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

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
            <Text style={looks.mark}>{copy.featuredMark}</Text>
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
  mark: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '500',
  },
})

// The control sets a font size and no line height. The system font adds 3.
const systemLineExtra = 3
const labelLineHeight = theme.labelSize + systemLineExtra
const titleLineHeight = theme.titleSize + systemLineExtra
const emptyBorderWidth = 1
const emptyMediaSide = 40
const emptyHeaderChildCount = 3
const emptyHeaderGapCount = emptyHeaderChildCount - 1
const descriptionLineCount = 2
const emptyHeaderHeight =
  emptyMediaSide +
  titleLineHeight +
  labelLineHeight * descriptionLineCount +
  theme.actionGap * emptyHeaderGapCount
// Card content on the narrow grid, before the frame scales it.
const narrowCardContentWidth = 220
const emptySampleWidth = narrowCardContentWidth
const emptySampleHeight =
  theme.dialogPadding * 2 +
  emptyBorderWidth * 2 +
  emptyHeaderHeight +
  theme.dialogGap +
  theme.controlHeight
