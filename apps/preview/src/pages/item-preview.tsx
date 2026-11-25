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
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ItemPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <SampleCase api={copy.outlineApi} name={copy.outlineName} span="half">
          <Item entrance="none" style={looks.row} variant="outline">
            <ItemMedia variant="icon">
              <Text style={looks.label}>{copy.mediaMark}</Text>
            </ItemMedia>

            <ItemContent>
              <ItemTitle>{copy.rowTitle}</ItemTitle>
              <ItemDescription>{copy.rowDescription}</ItemDescription>
            </ItemContent>

            <ItemActions>
              <Text style={looks.label}>{copy.actionLabel}</Text>
            </ItemActions>
          </Item>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  row: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
