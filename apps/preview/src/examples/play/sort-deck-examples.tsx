import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Item, ItemContent, ItemTitle } from 'touchmade/item'
import { SortDeck } from 'touchmade/sort-deck'

import copy from '@/copy/sort-deck.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface NamedLine {
  id: string
  name: string
  line: string
}

function toCard({ id, name, line }: NamedLine) {
  return {
    id,
    label: `${name}, ${line}`,
    content: (
      <View style={styles.side}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.line}>{line}</Text>
      </View>
    ),
  }
}

export function SortDeckExamples() {
  const recipeCards = copy.recipes.map(toCard)
  const taskCards = copy.tasks.map(toCard)

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <ExampleCase api={copy.twoApi} name={copy.twoName} span="half">
          <SortDeck
            cardHeight={170}
            items={recipeCards}
            sides={copy.twoSides}
          />
        </ExampleCase>

        <ExampleCase api={copy.threeApi} name={copy.threeName} span="half">
          <SortDeck
            cardHeight={170}
            items={taskCards}
            sides={copy.threeSides}
          />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <SortDeck
            cardHeight={170}
            empty={
              <Item>
                <ItemContent>
                  <ItemTitle>{copy.emptyWords}</ItemTitle>
                </ItemContent>
              </Item>
            }
            items={[]}
            sides={copy.threeSides}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  side: {
    flex: 1,
    justifyContent: 'flex-end',
    gap: 4,
  },
  name: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
})
