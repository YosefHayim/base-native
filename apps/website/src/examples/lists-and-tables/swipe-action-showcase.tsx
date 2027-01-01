import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { SwipeAction, type SwipeRest } from 'touchmade/swipe-action'

import copy from '@/copy/swipe-action.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

interface Memo {
  title: string
  detail: string
}

export function SwipeActionShowcase() {
  const [memos, setMemos] = useState<readonly Memo[]>(copy.showcaseMemos)
  const [pinnedTitle, setPinnedTitle] = useState('')
  const isChanged =
    memos.length < copy.showcaseMemos.length || pinnedTitle != ''

  function restoreMemos() {
    setMemos(copy.showcaseMemos)
    setPinnedTitle('')
  }

  function showMemo(memo: Memo, position: number) {
    function runButton(buttonName: string) {
      if (buttonName == 'pin') {
        setPinnedTitle(memo.title)
        return
      }

      setMemos(
        memos.filter(function isOtherMemo(other) {
          return other.title != memo.title
        }),
      )
    }

    let detail = memo.detail

    if (memo.title == pinnedTitle) {
      detail = `${copy.showcasePinned} · ${memo.detail}`
    }

    return (
      <SwipeAction
        defaultRest={pickStartingRest(position)}
        description={detail}
        entrance="none"
        key={memo.title}
        leadingButtons={[{ name: 'pin', label: copy.pin }]}
        onButtonPress={runButton}
        title={memo.title}
        trailingButtons={[
          { name: 'delete', label: copy.delete, variant: 'destructive' },
        ]}
      />
    )
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.hint}>{copy.showcaseHint}</Text>

        {isChanged && (
          <View style={styles.undo}>
            <Button
              label={copy.showcaseRestore}
              onPress={restoreMemos}
              size="sm"
              variant="ghost"
            />
          </View>
        )}
      </View>

      <View style={styles.list}>{memos.map(showMemo)}</View>
    </ShowcaseSheet>
  )
}

// The first line starts open, so the page shows what a swipe reveals.
function pickStartingRest(position: number): SwipeRest {
  if (position == 0) {
    return 'trailing'
  }

  return 'shut'
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  hint: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  // Holds three lines, so deleting does not move the sheet.
  list: {
    minHeight: 217,
    gap: 8,
  },
  // Beside the title and out of flow, so it needs no room of its own.
  undo: {
    position: 'absolute',
    top: -4,
    end: 0,
  },
})
