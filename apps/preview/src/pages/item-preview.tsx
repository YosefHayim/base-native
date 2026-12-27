import { design } from 'base-native/design'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from 'base-native/item'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/item.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ItemPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <SampleCase api={copy.outlineApi} name={copy.outlineName} span="half">
          <View style={looks.place}>
            <Item entrance="none" variant="outline">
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
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  place: {
    width: '100%',
    maxWidth: design.dialogMaxWidth,
  },
  label: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
