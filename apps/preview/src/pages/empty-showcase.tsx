import { Button } from 'base-native/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from 'base-native/empty'
import { PlusMark } from 'base-native/marks'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/empty.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function EmptyShowcase() {
  const [hasExpense, setHasExpense] = useState(false)

  function addExpense() {
    setHasExpense(true)
  }

  function removeExpense() {
    setHasExpense(false)
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      {hasExpense == false && (
        <Empty entrance="none">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PlusMark />
            </EmptyMedia>
            <EmptyTitle>{copy.showcaseEmptyTitle}</EmptyTitle>
            <EmptyDescription>{copy.showcaseEmptyLine}</EmptyDescription>
          </EmptyHeader>

          <EmptyContent>
            <Button
              entrance="none"
              label={copy.showcaseAdd}
              onPress={addExpense}
              size="small"
            />
          </EmptyContent>
        </Empty>
      )}

      {hasExpense && (
        <View style={looks.expense}>
          <View>
            <Text style={looks.label}>{copy.showcaseExpense}</Text>
            <Text style={looks.line}>{copy.showcaseExpenseLine}</Text>
          </View>

          <Button
            entrance="none"
            label={copy.showcaseRemove}
            onPress={removeExpense}
            size="small"
            variant="outline"
          />
        </View>
      )}
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  expense: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  label: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
