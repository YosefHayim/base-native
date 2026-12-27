import { design } from 'base-native/design'
import { Item, ItemContent, ItemTitle } from 'base-native/item'
import { SortDeck } from 'base-native/sort-deck'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/sort-deck.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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
      <View style={looks.side}>
        <Text style={looks.name}>{name}</Text>
        <Text style={looks.line}>{line}</Text>
      </View>
    ),
  }
}

export function SortDeckPreview() {
  const recipeCards = copy.recipes.map(toCard)
  const taskCards = copy.tasks.map(toCard)

  return (
    <SampleBoard>
      <SampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <SampleCase api={copy.twoApi} name={copy.twoName} span="half">
          <SortDeck
            cardHeight={170}
            items={recipeCards}
            sides={copy.twoSides}
          />
        </SampleCase>

        <SampleCase api={copy.threeApi} name={copy.threeName} span="half">
          <SortDeck
            cardHeight={170}
            items={taskCards}
            sides={copy.threeSides}
          />
        </SampleCase>

        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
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
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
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
