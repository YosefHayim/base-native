import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from 'base-native/command'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/command.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
        <Text style={looks.recipe}>{recipe.name}</Text>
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
      <View style={looks.words}>
        <Text style={looks.day}>{copy.showcaseDay}</Text>
        <Text style={looks.headline}>{readHeadline()}</Text>
      </View>

      <Command entrance="none">
        <CommandInput placeholder={copy.showcaseSearch} />

        <CommandList>
          <CommandEmpty>{copy.showcaseEmpty}</CommandEmpty>

          <CommandGroup>
            <Text style={looks.heading}>{copy.showcaseQuick}</Text>
            {quickRecipes.map(showRecipe)}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup>
            <Text style={looks.heading}>{copy.showcaseSlow}</Text>
            {slowRecipes.map(showRecipe)}
          </CommandGroup>
        </CommandList>
      </Command>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  words: {
    gap: 6,
  },
  day: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  headline: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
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
