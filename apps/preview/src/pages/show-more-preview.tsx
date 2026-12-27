import { design } from 'base-native/design'
import { ShowMore } from 'base-native/show-more'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/show-more.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const INGREDIENTS_HEIGHT = 92

interface Ingredient {
  name: string
  amount: string
}

export function ShowMorePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.cutNote} title={copy.cutTitle}>
        <SampleCase api={copy.linesApi} name={copy.linesName} span="half">
          <ShowMore entrance="none" lines={2} style={looks.fullWidth}>
            {copy.linesWords}
          </ShowMore>
        </SampleCase>

        <SampleCase api={copy.heightApi} name={copy.heightName} span="half">
          <ShowMore
            entrance="none"
            height={INGREDIENTS_HEIGHT}
            lessLabel={copy.heightLess}
            moreLabel={copy.heightMore}
            style={looks.fullWidth}
          >
            <View>{copy.ingredients.map(showIngredient)}</View>
          </ShowMore>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.startNote} title={copy.startTitle}>
        <SampleCase api={copy.openApi} name={copy.openName} span="half">
          <ShowMore defaultOpen={true} entrance="none" style={looks.fullWidth}>
            {copy.openWords}
          </ShowMore>
        </SampleCase>

        <SampleCase api={copy.shortApi} name={copy.shortName} span="half">
          <ShowMore entrance="none" style={looks.fullWidth}>
            {copy.shortWords}
          </ShowMore>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.colorNote} title={copy.colorTitle}>
        <SampleCase api={copy.colorApi} name={copy.colorName} span="half">
          <View style={looks.card}>
            <ShowMore entrance="none" fadeColor={design.secondary}>
              {copy.colorWords}
            </ShowMore>
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function showIngredient(ingredient: Ingredient) {
  return (
    <View key={ingredient.name} style={looks.ingredient}>
      <Text style={looks.ingredientWords}>{ingredient.name}</Text>
      <Text style={looks.amount}>{ingredient.amount}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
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
