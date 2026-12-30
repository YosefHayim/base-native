import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ShowMore } from 'touchmade/show-more'

import copy from '@/copy/show-more.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const INGREDIENTS_HEIGHT = 92

interface Ingredient {
  name: string
  amount: string
}

export function ShowMoreExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.cutNote} title={copy.cutTitle}>
        <ExampleCase api={copy.linesApi} name={copy.linesName} span="half">
          <ShowMore entrance="none" lines={2} style={styles.fullWidth}>
            {copy.linesWords}
          </ShowMore>
        </ExampleCase>

        <ExampleCase api={copy.heightApi} name={copy.heightName} span="half">
          <ShowMore
            entrance="none"
            height={INGREDIENTS_HEIGHT}
            words={{ showLess: copy.heightLess, showMore: copy.heightMore }}
            style={styles.fullWidth}
          >
            <View>{copy.ingredients.map(showIngredient)}</View>
          </ShowMore>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.startNote} title={copy.startTitle}>
        <ExampleCase api={copy.openApi} name={copy.openName} span="half">
          <ShowMore defaultOpen={true} entrance="none" style={styles.fullWidth}>
            {copy.openWords}
          </ShowMore>
        </ExampleCase>

        <ExampleCase api={copy.shortApi} name={copy.shortName} span="half">
          <ShowMore entrance="none" style={styles.fullWidth}>
            {copy.shortWords}
          </ShowMore>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.colorNote} title={copy.colorTitle}>
        <ExampleCase api={copy.colorApi} name={copy.colorName} span="half">
          <View style={styles.card}>
            <ShowMore entrance="none" fadeColor={design.secondary}>
              {copy.colorWords}
            </ShowMore>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function showIngredient(ingredient: Ingredient) {
  return (
    <View key={ingredient.name} style={styles.ingredient}>
      <Text style={styles.ingredientWords}>{ingredient.name}</Text>
      <Text style={styles.amount}>{ingredient.amount}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
  card: {
    width: '100%',
    padding: 16,
    borderRadius: design.radiusExtraLarge,
    borderCurve: 'continuous',
    backgroundColor: design.secondary,
  },
  ingredient: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  ingredientWords: {
    color: design.foreground,
    fontSize: 14,
  },
  amount: {
    color: design.mutedForeground,
    fontSize: 14,
  },
})
