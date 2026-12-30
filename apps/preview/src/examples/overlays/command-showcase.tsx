import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from 'touchmade/command'
import { design } from 'touchmade/design'

import copy from '@/copy/command.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

interface Recipe {
  name: string
  cookingTime: string
}

const quickRecipes: readonly Recipe[] = [
  { name: copy.showcaseShakshuka, cookingTime: copy.showcaseShakshukaTime },
  { name: copy.showcaseNoodles, cookingTime: copy.showcaseNoodlesTime },
]

const slowRecipes: readonly Recipe[] = [
  { name: copy.showcaseRisotto, cookingTime: copy.showcaseRisottoTime },
  { name: copy.showcaseSoup, cookingTime: copy.showcaseSoupTime },
]

export function CommandShowcase() {
  const [dinnerName, setDinnerName] = useState<string | null>(null)

  function showRecipe(recipe: Recipe) {
    function chooseRecipe() {
      setDinnerName(recipe.name)
    }

    return (
      <CommandItem
        key={recipe.name}
        selected={recipe.name == dinnerName}
        value={recipe.name}
        onPress={chooseRecipe}
      >
        <Text style={styles.recipe}>{recipe.name}</Text>
        <CommandShortcut>{recipe.cookingTime}</CommandShortcut>
      </CommandItem>
    )
  }

  function readHeadline() {
    if (dinnerName == null) {
      return copy.showcaseNothing
    }

    return dinnerName
  }

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.day}>{copy.showcaseDay}</Text>
        <ShowcaseTitle>{readHeadline()}</ShowcaseTitle>
      </View>

      <Command entrance="none">
        <CommandInput placeholder={copy.showcaseSearch} />

        <CommandList>
          <CommandEmpty>{copy.showcaseEmpty}</CommandEmpty>

          <CommandGroup>
            <Text style={styles.heading}>{copy.showcaseQuick}</Text>
            {quickRecipes.map(showRecipe)}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup>
            <Text style={styles.heading}>{copy.showcaseSlow}</Text>
            {slowRecipes.map(showRecipe)}
          </CommandGroup>
        </CommandList>
      </Command>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  words: {
    gap: 6,
  },
  day: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  heading: {
    color: design.mutedForeground,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: design.actionGap,
    paddingVertical: design.captionGap,
  },
  recipe: {
    color: design.foreground,
    fontSize: 14,
  },
})
