import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from 'touchmade/empty'
import { PlusMark } from 'touchmade/marks'

import copy from '@/copy/empty.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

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
              size="sm"
            />
          </EmptyContent>
        </Empty>
      )}

      {hasExpense && (
        <View style={styles.expense}>
          <View>
            <Text style={styles.label}>{copy.showcaseExpense}</Text>
            <Text style={styles.line}>{copy.showcaseExpenseLine}</Text>
          </View>

          <Button
            entrance="none"
            label={copy.showcaseRemove}
            onPress={removeExpense}
            size="sm"
            variant="outline"
          />
        </View>
      )}
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  expense: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  label: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
