import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'touchmade/select'

import copy from '@/copy/select.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function SelectShowcase() {
  const [category, setCategory] = useState(copy.showcaseStart)
  const [isSaved, setIsSaved] = useState(false)

  function handleCategoryChange(picked: string) {
    setCategory(picked)
    setIsSaved(false)
  }

  function handleSavePress() {
    setIsSaved(true)
  }

  return (
    <ShowcaseSheet>
      <View>
        <Text style={styles.amount}>{copy.showcaseAmount}</Text>
        <Text style={styles.line}>{copy.showcaseExpense}</Text>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{copy.showcaseCategory}</Text>

        <Select
          entrance="none"
          value={category}
          onValueChange={handleCategoryChange}
        >
          <SelectTrigger label={copy.showcaseCategory} style={styles.trigger}>
            <SelectValue placeholder={copy.showcasePlaceholder} />
          </SelectTrigger>

          <SelectContent position="popper">
            {copy.showcaseCategories.map(function showCategory(name) {
              return (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>
      </View>

      <Button
        entrance="none"
        disabled={isSaved}
        label={readSaveLabel(isSaved, category)}
        onPress={handleSavePress}
      />
    </ShowcaseSheet>
  )
}

function readSaveLabel(isSaved: boolean, category: string) {
  if (isSaved) {
    return `${copy.showcaseSaved} ${category}`
  }

  return copy.showcaseSave
}

const styles = StyleSheet.create({
  amount: {
    color: design.foreground,
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.8,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
  trigger: {
    width: 180,
  },
})
