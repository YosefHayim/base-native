import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from 'touchmade/item'

import copy from '@/copy/item.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function ItemExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <ExampleCase api={copy.outlineApi} name={copy.outlineName} span="half">
          <View style={styles.place}>
            <Item entrance="none" variant="outline">
              <ItemMedia variant="icon">
                <Text style={styles.label}>{copy.mediaMark}</Text>
              </ItemMedia>

              <ItemContent>
                <ItemTitle>{copy.rowTitle}</ItemTitle>
                <ItemDescription>{copy.rowDescription}</ItemDescription>
              </ItemContent>

              <ItemActions>
                <Text style={styles.label}>{copy.actionLabel}</Text>
              </ItemActions>
            </Item>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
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
