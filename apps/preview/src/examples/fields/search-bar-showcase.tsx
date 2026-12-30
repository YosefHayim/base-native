import { useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { SearchBar } from 'touchmade/search-bar'

import copy from '@/copy/search-bar.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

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
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcase.title}</Text>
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
      <View
        accessibilityLiveRegion="polite"
        style={[styles.list, styles.empty]}
      >
        <Text style={styles.recipeName}>{copy.showcase.emptyTitle}</Text>
        <Text style={styles.hint}>
          {copy.showcase.emptyStart} “{typedWords.trim()}”.
        </Text>
        <Text style={styles.hint}>{copy.showcase.emptyHint}</Text>
      </View>
    )
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={styles.list}>
      {recipes.map(function showRecipe(recipe) {
        return (
          <View key={recipe.name} style={styles.recipe}>
            <Text style={styles.recipeName}>{recipe.name}</Text>
            <Text style={styles.detail}>{recipe.detail}</Text>
          </View>
        )
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 14,
  },
  title: {
    color: design.foreground,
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
    borderBottomColor: design.border,
  },
  recipeName: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  detail: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  hint: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
})
