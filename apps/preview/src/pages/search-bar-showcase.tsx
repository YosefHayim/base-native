import { SearchBar } from 'base-native/search-bar'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/search-bar.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Recipe {
  name: string
  detail: string
}

interface RecipeListProps {
  recipes: readonly Recipe[]
  typedWords: string
}

export function SearchBarShowcase() {
  const [typedWords, setTypedWords] = useState('')
  const soughtWords = typedWords.trim().toLowerCase()

  const matchingRecipes = copy.showcase.recipes.filter(
    function isMatch(recipe) {
      return recipe.name.toLowerCase().includes(soughtWords)
    },
  )

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcase.title}</Text>
        <SearchBar
          entrance="none"
          placeholder={copy.showcase.placeholder}
          size="lg"
          value={typedWords}
          onChangeText={setTypedWords}
        />
      </View>

      <RecipeList recipes={matchingRecipes} typedWords={typedWords} />
    </ShowcaseSheet>
  )
}

function RecipeList({ recipes, typedWords }: RecipeListProps) {
  if (recipes.length == 0) {
    return (
      <View accessibilityLiveRegion="polite" style={[looks.list, looks.empty]}>
        <Text style={looks.recipeName}>{copy.showcase.emptyTitle}</Text>
        <Text style={looks.hint}>
          {copy.showcase.emptyStart} “{typedWords.trim()}”.
        </Text>
        <Text style={looks.hint}>{copy.showcase.emptyHint}</Text>
      </View>
    )
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={looks.list}>
      {recipes.map(function showRecipe(recipe) {
        return (
          <View key={recipe.name} style={looks.recipe}>
            <Text style={looks.recipeName}>{recipe.name}</Text>
            <Text style={looks.detail}>{recipe.detail}</Text>
          </View>
        )
      })}
    </ScrollView>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 14,
  },
  title: {
    color: theme.foreground,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  list: {
    height: 296,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  recipe: {
    justifyContent: 'center',
    gap: 2,
    minHeight: 60,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  recipeName: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  detail: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
  hint: {
    color: theme.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
})
