import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from 'base-native/item'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/item.json'

import { FittedSample } from './sample-frame'

export function ItemSample() {
  return (
    <FittedSample sampleHeight={sampleHeight} sampleWidth={sampleWidth}>
      <Item entrance="none" style={looks.plate} variant="outline">
        <ItemMedia variant="icon">
          <Text style={looks.words}>{copy.mediaMark}</Text>
        </ItemMedia>

        <ItemContent>
          <ItemTitle>{copy.rowTitle}</ItemTitle>
          <ItemDescription>{copy.rowDescription}</ItemDescription>
        </ItemContent>

        <ItemActions>
          <Text style={looks.words}>{copy.actionLabel}</Text>
        </ItemActions>
      </Item>
    </FittedSample>
  )
}

const outlineBorderWidth = 1
const copyStackHeight = theme.labelSize + theme.captionGap + theme.labelSize
const stackHeight = Math.max(theme.controlHeightSmall, copyStackHeight)
const sampleWidth = theme.dialogMaxWidth
const sampleHeight =
  outlineBorderWidth +
  outlineBorderWidth +
  theme.dialogPadding +
  theme.dialogPadding +
  stackHeight

const looks = StyleSheet.create({
  plate: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
  },
  words: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
